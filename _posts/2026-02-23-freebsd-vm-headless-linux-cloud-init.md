---
title: "FreeBSD 15.0 on a Headless Linux Host: Cloud-Init, nftables, and Everything I Got Wrong"
layout: post
permalink: /freebsd-vm-headless-linux/
tags:
  - FreeBSD
  - virtualization
  - libvirt
  - QEMU
  - cloud-init
  - nftables
  - ZFS
category: blog
author: antenore
description: "How to get FreeBSD 15.0 running on a headless Linux host with libvirt, cloud-init (nuageinit), and ZFS. The VM setup is the easy part - the real fight is your nftables firewall and Docker's iptables-legacy rules."
excerpt: "I needed a FreeBSD box and my only server is a headless Linux machine. The VM part took 15 minutes. The firewall debugging took the rest of the afternoon. Here's everything I got wrong so you don't have to."
keywords:
  - freebsd vm linux headless
  - freebsd cloud-init nuageinit
  - freebsd libvirt qemu setup
  - freebsd nftables firewall vm
  - freebsd zfs cloud image
  - virt-install freebsd 15
  - freebsd serial console vm
tech_entities:
  - FreeBSD
  - QEMU
  - libvirt
  - virt-install
  - nftables
  - iptables
  - Docker
  - ZFS
  - cloud-init
  - nuageinit
  - OVMF
  - dnsmasq
original_research: true
code_density: high
donation_context: "This guide came from a real afternoon of debugging. If it saved you a few hours, consider keeping the test infrastructure running."
donation_context_title: "Save Someone Else the Same Afternoon"
---

I needed a FreeBSD box to test jail orchestration, and my only server is a headless Linux machine I access over SSH. No monitor, no keyboard, no VGA. How hard can it be to boot a VM?

Turns out the VM part is easy. The part that ate my afternoon was my own Linux firewall.

This is a companion to the [FreeBSD jail orchestration series](/freebsd-jail-orchestration/) - you need a working FreeBSD before you can build anything on it. If your host runs nftables with `policy drop` (and especially if Docker is also installed), you'll want to read the firewall section before you start wondering why your VM boots into a network black hole.

## The Wrong Image Will Waste Your Afternoon

FreeBSD 15.0-RELEASE ships four qcow2 VM images. They look similar, they are NOT interchangeable:

| Image | Filesystem | Cloud-init | Headless-friendly |
|-------|-----------|------------|-------------------|
| `amd64-ufs.qcow2.xz` | UFS | No | No |
| `amd64-zfs.qcow2.xz` | ZFS | No | No |
| `amd64-BASIC-CLOUDINIT-ufs.qcow2.xz` | UFS | nuageinit | Yes |
| `amd64-BASIC-CLOUDINIT-zfs.qcow2.xz` | ZFS | nuageinit | Yes |

The non-CLOUDINIT images ship with no root password, no SSH keys, no DHCP client, and no serial console. If you boot one on a headless host, your VM is running but you have zero way to reach it. I learned this the hard way.

If you need ZFS (and you do, if you're planning to work with jails or bhyve), pick `BASIC-CLOUDINIT-zfs`. You cannot convert UFS to ZFS in-place after the fact.

Download from the [FreeBSD VM images directory](https://download.freebsd.org/releases/VM-IMAGES/15.0-RELEASE/amd64/Latest/):

```bash
wget -O ~/Downloads/FreeBSD-15.0-RELEASE-amd64-BASIC-CLOUDINIT-zfs.qcow2.xz \
  "https://download.freebsd.org/releases/VM-IMAGES/15.0-RELEASE/amd64/Latest/FreeBSD-15.0-RELEASE-amd64-BASIC-CLOUDINIT-zfs.qcow2.xz"
```

626 MB compressed, 2.7 GB decompressed.

## What You Need on the Linux Host

I'm running Manjaro (Arch-based), kernel 6.12. Nothing exotic - the standard libvirt/QEMU stack plus a few extras:

```bash
sudo pacman -S qemu-full libvirt virt-install dnsmasq edk2-ovmf cdrtools
sudo systemctl enable --now libvirtd
```

The one that's easy to miss is `edk2-ovmf` - FreeBSD cloud images are UEFI-only, so you need OVMF firmware. And `cdrtools` gives you `mkisofs` for building the cloud-init seed ISO. The rest is the usual libvirt setup.

You also need an SSH key (`ssh-keygen -t ed25519` if you don't have one).

## Cloud-Init: nuageinit, Not the Python One

If you've used cloud-init on Ubuntu or RHEL, forget most of what you know. FreeBSD has `nuageinit` - a native C implementation that reads a CD-ROM labeled `cidata` (the NoCloud datasource). It handles the basics: hostname, users, SSH keys, `write_files`, `runcmd`, and `packages`. It does NOT handle everything the Python cloud-init does, so don't get creative with the config.

Create two files in `/tmp/cidata/`:

**meta-data:**

```yaml
instance-id: freebsd-oci
local-hostname: freebsd-oci
```

**user-data:**

```yaml
#cloud-config
hostname: freebsd-oci
fqdn: freebsd-oci.local

ssh_pwauth: true

users:
  - name: freebsd
    shell: /bin/sh
    groups: wheel
    sudo: ALL=(ALL) NOPASSWD:ALL
    lock_passwd: false
    ssh_authorized_keys:
      - ssh-ed25519 AAAA... your-key-here

packages:
  - sudo

network:
  ethernets:
    vtnet0:
      dhcp4: true

write_files:
  - path: /boot/loader.conf.d/serial.conf
    content: |
      boot_multicons="YES"
      boot_serial="YES"
      comconsole_speed="115200"
      console="comconsole,vidconsole"
  - path: /etc/rc.conf.d/sshd
    content: |
      sshd_enable="YES"

runcmd:
  - echo '-S115200 -Dh' > /boot.config
  - service sshd enable
  - service sshd start
```

A few notes on the user-data:

- Serial console goes in `/boot/loader.conf.d/serial.conf`, not the main `loader.conf`. Cleaner, and you won't accidentally overwrite existing settings.
- **Update:** the `network:` block handles DHCP natively via nuageinit. I originally had `sysrc ifconfig_vtnet0="DHCP"` in `runcmd` because I didn't think nuageinit supported the `network:` directive. I was wrong - nuageinit's code (`/usr/libexec/nuageinit`, line 403) checks for `dhcp4: true` and writes the config. The man page even has an example. I should have read it more carefully. Thanks to the [r/freebsd thread](https://www.reddit.com/r/freebsd/comments/1rv8mnb/comment/oar7ye2/) for pushing me to actually look.
- Put your SSH key on both the `freebsd` user and `root`. Belt and suspenders.

Build the ISO:

```bash
mkisofs -output /var/lib/libvirt/images/freebsd-cidata.iso \
  -volid cidata -joliet -rock \
  /tmp/cidata/user-data /tmp/cidata/meta-data
```

## Prepare the Disk and Create the VM

```bash
# Decompress (keep the original)
xz -dk ~/Downloads/FreeBSD-15.0-RELEASE-amd64-BASIC-CLOUDINIT-zfs.qcow2.xz

# Copy to libvirt's image directory and resize
sudo cp ~/Downloads/FreeBSD-15.0-RELEASE-amd64-BASIC-CLOUDINIT-zfs.qcow2 \
  /var/lib/libvirt/images/freebsd-oci.qcow2
sudo qemu-img resize /var/lib/libvirt/images/freebsd-oci.qcow2 30G
```

The qcow2 is thin-provisioned: 30 GB virtual, 2.5 GB actual on disk.

Create the VM:

```bash
sudo virt-install \
  --name freebsd-oci \
  --memory 4096 \
  --vcpus 2 \
  --os-variant freebsd15.0 \
  --import \
  --disk path=/var/lib/libvirt/images/freebsd-oci.qcow2,format=qcow2 \
  --disk path=/var/lib/libvirt/images/freebsd-cidata.iso,device=cdrom \
  --network network=default \
  --graphics vnc,listen=127.0.0.1,port=5900 \
  --serial pty \
  --boot uefi \
  --noautoconsole
```

The flags that matter:

- `--os-variant freebsd15.0`: on up-to-date Arch, osinfo-db already includes FreeBSD 15.0. Many guides suggest `freebsd14.0` as a fallback: check with `osinfo-query os | grep freebsd` before defaulting to that.
- `--boot uefi`: FreeBSD cloud images require UEFI. libvirt automatically uses OVMF from `/usr/share/edk2/x64/`.
- `--graphics vnc,listen=127.0.0.1`: VNC bound to localhost only. You can tunnel it with `ssh -L 5900:127.0.0.1:5900` if you need visual access. SPICE does NOT work with FreeBSD on QEMU.
- `--noautoconsole`: critical for headless operation. Without this, virt-install tries to open an interactive console and hangs.

## The Firewall Problem (Where the Real Debugging Starts)

So the VM booted. I waited. And waited. No DHCP lease. `virsh net-dhcp-leases default` returned nothing for over 3 minutes.

I could confirm the VM was actually running (`virsh qemu-monitor-command freebsd-oci "info status" --hmp`), the network interface was attached, dnsmasq was listening on virbr0. Everything looked right. But no DHCP traffic was getting through, and I spent a good while staring at this before it clicked.

### Problem 1: nftables Blocking DHCP on the Bridge

My host has a strict nftables firewall:

```
chain input {
    type filter hook input priority filter; policy drop;
    ct state established,related accept
    iif lo accept
    ip saddr 192.168.1.0/24 accept
    # ... blocklists, GeoIP, etc.
}
```

The VM sends a DHCPDISCOVER from `0.0.0.0` on `virbr0`. That's not the loopback interface, and `0.0.0.0` is not in `192.168.1.0/24`. nftables drops it. dnsmasq never sees the request.

Here's the thing that's not obvious: libvirt creates its own nftables table (`ip libvirt_network`) with proper rules for the bridge. But it can't touch your custom `inet filter` table. The two tables are independent - both are evaluated, and if either one drops the packet, it's gone. So libvirt does everything right, and your firewall quietly undoes it.

Fix: accept all traffic on the bridge interface.

```bash
# Runtime (immediate)
sudo nft add rule inet filter input position 10 iif "virbr0" accept

# Persistent: add to /etc/nftables.conf, after "iif lo accept"
iif "virbr0" accept
```

After adding the rule and rebooting the VM: DHCP lease within 10 seconds.

### Problem 2: No Internet from the VM

SSH worked. The VM had an IP. But `ping 8.8.8.8` showed 100% packet loss. DNS resolution worked (dnsmasq handles that locally), but routed traffic couldn't leave the host.

Two firewalls were blocking forward traffic:

**nftables forward chain:**

```
chain forward {
    type filter hook forward priority filter; policy drop;
    # zero rules
}
```

**iptables-legacy (Docker):**

```
Chain FORWARD (policy DROP)
    DOCKER-USER -> DOCKER-FORWARD -> DROP
```

Docker installs iptables-legacy rules alongside your nftables. Both have a FORWARD chain, both default to DROP, and a packet must survive BOTH to be forwarded. I think this is the single most confusing networking setup on modern Linux - two firewalls, two rule syntaxes, and zero coordination between them.

Fix for nftables:

```bash
sudo nft add rule inet filter forward iif "virbr0" accept
sudo nft add rule inet filter forward oif "virbr0" ct state established,related accept
sudo nft add rule inet filter forward oif "virbr0" ip daddr 192.168.122.0/24 accept
```

Fix for iptables-legacy (Docker):

```bash
sudo iptables-legacy -I DOCKER-USER -i virbr0 -j ACCEPT
sudo iptables-legacy -I DOCKER-USER -o virbr0 -m conntrack --ctstate ESTABLISHED,RELATED -j ACCEPT
```

After both: full internet connectivity from the VM.

### Making the Rules Persistent

The nftables rules go in `/etc/nftables.conf`. Add `iif "virbr0" accept` after the loopback rule in the input chain, and add the three forward rules inside the forward chain.

The iptables-legacy rules (for Docker) are trickier - you need either a systemd service or to remove Docker entirely. Honestly, if you don't need Docker on this host, uninstalling it simplifies your firewall considerably. I'm seriously considering it.

## Post-Boot: sudo and the packages Directive

**Update:** my original version of this post claimed nuageinit doesn't install packages. I was wrong - Reddit user [EinalButtocks pointed out](https://www.reddit.com/r/freebsd/comments/1rv8mnb/comment/oar7ye2/) that the `packages:` directive works fine. I had a typo in my user-data and jumped to the wrong conclusion. Lesson learned: read the error message before blaming the tool. The user-data example above now includes `packages: [sudo]`, which installs sudo on first boot automatically.

If you're working from an older version of this guide without the `packages:` directive, you can bootstrap manually:

```bash
ssh freebsd@192.168.122.149
su -l root -c 'pkg install -y sudo'
su -l root -c 'echo "%wheel ALL=(ALL:ALL) NOPASSWD: ALL" > /usr/local/etc/sudoers.d/wheel'
```

Either way, the `sudo:` directive in the user config only creates sudoers entries: FreeBSD base doesn't ship sudo, so you need to install the binary separately via `packages:` or `pkg`.

## Final State

```
FreeBSD 15.0-RELEASE amd64 (GENERIC)
Hostname:  freebsd-oci.local
IP:        192.168.122.149 (DHCP via libvirt NAT)
ZFS pool:  zroot, 28.5 GB, ONLINE, healthy
User:      freebsd (wheel, sudo NOPASSWD)
SSH:       key-based auth
Internet:  full connectivity
Serial:    configured (works after first reboot)
```

SSH in, and you're on FreeBSD:

```bash
$ ssh freebsd@192.168.122.149
$ uname -a
FreeBSD freebsd-oci.local 15.0-RELEASE FreeBSD 15.0-RELEASE releng/15.0-n280995-7aedc8de6446 GENERIC amd64
$ zpool status -x
all pools are healthy
```

## Watch Out

Seven things that will bite you if you don't see them coming:

1. **Wrong image, no way in.** The non-CLOUDINIT images (without `BASIC-CLOUDINIT` in the name) have no root password, no SSH keys, no DHCP, no serial console. On a headless host, you're locked out. Use the CLOUDINIT variant.

2. **`virsh` needs sudo for network commands.** On Arch/Manjaro, `virsh net-list --all` returns empty without sudo. The networks exist but aren't visible to your user. Either use sudo consistently or set up polkit rules for the `libvirt` group.

3. **UFS to ZFS is a one-way street.** You cannot convert an existing UFS root to ZFS in-place. Choose the right image from the start.

4. **Serial console needs a reboot.** Cloud-init writes the serial config on first boot, but FreeBSD's bootloader reads `/boot/loader.conf` at boot time: the settings only apply on the NEXT boot. Your first boot has no serial output. Access via SSH or VNC tunnel.

5. **nftables `policy drop` blocks libvirt DHCP.** libvirt creates its own nftables table, but your custom `inet filter` table is evaluated independently. If your input chain drops traffic from `virbr0`, dnsmasq never sees the VM's DHCP requests. Add `iif "virbr0" accept` to your input chain.

6. **Docker and libvirt: double firewall.** Docker uses iptables-legacy with FORWARD policy DROP. nftables also has a forward chain. Your VM traffic must survive both. This is the most confusing part: a packet traverses nftables, then iptables-legacy, and if either drops it, it's gone. Explicitly allow `virbr0` in both.

7. **FreeBSD base doesn't include sudo.** The cloud-init `sudo:` directive only creates sudoers entries, it doesn't install the binary. Add `packages: [sudo]` to your user-data (nuageinit supports it), or install manually via `su -l root -c 'pkg install -y sudo'`. Thanks to [EinalButtocks on Reddit](https://www.reddit.com/r/freebsd/comments/1rv8mnb/comment/oar7ye2/) for the correction on `packages:` support.

## What's Next

This VM is the lab for the [FreeBSD jail orchestration series](/freebsd-jail-orchestration/). The ZFS pool is ready, the network works, and we have a clean FreeBSD 15.0 to build on. Next step is figuring out which jail management tool actually works well enough to recommend - I'm testing a few options and I'll write about the one that sticks.

---

**Sources and references:**
- [FreeBSD 15.0-RELEASE VM images](https://download.freebsd.org/releases/VM-IMAGES/15.0-RELEASE/amd64/Latest/)
- [nuageinit(7) man page](https://man.freebsd.org/cgi/man.cgi?query=nuageinit&sektion=7&n=1)
- [NoCloud datasource - cloud-init docs](https://docs.cloud-init.io/en/latest/reference/datasources/nocloud.html)
- [Arch Wiki: libvirt](https://wiki.archlinux.org/title/Libvirt)
- [nftables wiki](https://wiki.nftables.org/)
- [Docker and iptables](https://docs.docker.com/engine/network/packet-filtering-firewalls/)
