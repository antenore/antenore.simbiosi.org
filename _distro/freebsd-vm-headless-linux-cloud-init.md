# Distribution Template: FreeBSD VM on Headless Linux

**Source**: 2026-02-23-freebsd-vm-headless-linux-cloud-init.md
**Words**: ~2500 | **Code blocks**: 12+ | **Tone**: technical, practical, problem-solving
**Original research**: Yes (real debugging session, all gotchas hit firsthand)

## Hacker News

**Title**: Running FreeBSD 15.0 on a Headless Linux Host: Cloud-Init, nftables, and 7 Gotchas

**Submission**: Link post.

**First comment**: "The FreeBSD part was straightforward. The Linux firewall debugging took longer than the actual FreeBSD setup. If you run nftables with policy drop AND have Docker installed, your libvirt VMs need to survive both. A packet traverses nftables first, then iptables-legacy. If either drops it, it's gone."

## Reddit

### r/freebsd

**Text post:**

Just got FreeBSD 15.0 running as a VM on a headless Linux host (SSH only, no GUI). Wanted to share what I learned because some of it was not obvious.

FreeBSD ships 4 qcow2 cloud image variants. The ones WITHOUT "BASIC-CLOUDINIT" in the name have no root password, no SSH keys, no DHCP, and no serial console. If you boot one on a headless host, your VM is running but you literally cannot reach it. I made that mistake first.

The BASIC-CLOUDINIT images use nuageinit, which is FreeBSD's native C implementation of cloud-init (not the Python one from Linux). You create a NoCloud seed ISO with your SSH keys and a user-data config. It works, but:

- DHCP is NOT enabled by default. You need to add `sysrc ifconfig_vtnet0="DHCP"` in the `runcmd` section.
- Serial console settings go in `/boot/loader.conf` but only take effect after a reboot. First boot is SSH-only.
- nuageinit does NOT install packages. The `sudo:` directive in user-data configures sudoers, but sudo isn't in the base system. You need `su -l root` first to install it via pkg.

The biggest surprise was the Linux host side. I run nftables with `policy drop` and have Docker installed. The VM booted fine but got zero network. Turns out:

1. nftables input chain was dropping DHCP from virbr0 (needs `iif "virbr0" accept`)
2. nftables forward chain had policy drop with zero rules
3. Docker's iptables-legacy ALSO has FORWARD policy DROP

A packet from the VM has to survive both nftables AND iptables-legacy. If either drops it, it's gone. libvirt creates its own nftables table but can't touch your custom `inet filter` table.

After the firewall fixes: full internet from the VM in seconds.

Anyone else running FreeBSD VMs on a strict Linux host? Curious if there's a cleaner approach than punching holes in both firewalls.

### r/homelab

**Text post:**

Heads up for anyone running libvirt VMs on a Linux host with Docker: you might have two firewalls fighting you without knowing it.

I was setting up a FreeBSD 15.0 VM and the guest couldn't get a DHCP lease. The VM was running fine, libvirt's dnsmasq was listening, the bridge interface existed. But no network.

Turns out: nftables (my custom rules) has `policy drop` on input and forward. Docker installs iptables-legacy with FORWARD policy DROP. A packet from the VM needs to survive BOTH. libvirt creates its own nftables table (`ip libvirt_network`) with the right rules, but it can't modify your custom `inet filter` table.

Fix: add explicit `iif "virbr0" accept` rules in both nftables (input + forward) and iptables-legacy (DOCKER-USER chain).

Took me longer to figure out the firewall than to set up the entire FreeBSD VM.

### r/linux

**Text post:**

TIL: if you run both nftables and iptables-legacy (which Docker installs), forwarded packets traverse BOTH. Both have independent FORWARD chains. Both can have policy DROP. A packet must be explicitly allowed in each.

Found this out the hard way trying to get a libvirt VM online. libvirt creates its own nftables table (`ip libvirt_network`) with proper rules, but your custom `inet filter` table is a separate table at the same hook priority. Both are evaluated independently.

The fix: add `iif "virbr0" accept` to your nftables input and forward chains, AND add rules in Docker's `DOCKER-USER` chain in iptables-legacy.

I've been working with Linux for 25+ years and this one caught me off guard. The nftables + iptables-legacy coexistence when Docker is installed is the most confusing networking setup on modern Linux.

## LinkedIn

**Post** (link in first comment):

Spent an afternoon debugging why a FreeBSD VM couldn't get a DHCP lease on a headless Linux host.

The short version: if you run nftables with `policy drop` AND have Docker installed, your libvirt VMs need to be explicitly allowed in BOTH nftables and iptables-legacy. A packet traverses both. If either drops it, it's gone.

libvirt creates its own nftables table for VM networking. It can't modify your custom table. So your strict firewall happily drops the DHCP requests from your VM bridge.

I also learned that FreeBSD's cloud-init implementation (nuageinit) is a native C program, not the Python one from Linux. It works well, but DHCP isn't enabled by default and sudo isn't installed. Small things that cost 30 minutes each if you don't know about them.

7 gotchas total, documented with exact commands and fixes.

#FreeBSD #Linux #libvirt #nftables #QEMU #DevOps #Virtualization

**First comment**: "Full guide with all 7 gotchas: [link]"

## Contextual Notes

- Companion to the FreeBSD orchestration series (environment setup)
- The nftables + Docker double firewall angle is the most broadly useful content
- Different subreddits get different angles: r/freebsd gets the nuageinit details, r/linux gets the firewall story, r/homelab gets the practical VM setup
