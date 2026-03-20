# Distribution Template: FreeBSD VM on Headless Linux

**Source**: 2026-02-23-freebsd-vm-headless-linux-cloud-init.md
**Words**: ~2500 | **Code blocks**: 12+ | **Tone**: technical, practical, self-deprecating
**Original research**: Yes (real debugging session, all gotchas hit firsthand)

## Hacker News

**Title**: FreeBSD 15.0 on a Headless Linux Host: Cloud-Init, nftables, and Everything I Got Wrong

**Submission**: Link post.

**First comment**: "The FreeBSD part was straightforward. The Linux firewall debugging took longer than the actual FreeBSD setup. If you run nftables with policy drop AND have Docker installed, your libvirt VMs need to survive both firewalls. Two rule syntaxes, zero coordination."

## Reddit

### r/freebsd

**Text post:**

Just got FreeBSD 15.0 running as a VM on a headless Linux host (SSH only, no GUI). Wanted to share what I learned because some of it was not obvious - and some of it I got wrong on the first try.

FreeBSD ships 4 qcow2 cloud image variants. The ones WITHOUT "BASIC-CLOUDINIT" in the name have no root password, no SSH keys, no DHCP, and no serial console. If you boot one on a headless host, your VM is running but you literally cannot reach it. I made that mistake first.

The BASIC-CLOUDINIT images use nuageinit, FreeBSD's native C implementation of cloud-init. You create a NoCloud seed ISO with your SSH keys and a user-data config. It works well, but I initially had two things wrong:

- I thought nuageinit didn't support the `network:` directive. It does - I should have read the man page more carefully. `dhcp4: true` works natively.
- I also thought `packages:` didn't work. Turns out I had a typo in my user-data. The `packages: [sudo]` directive installs packages on first boot just fine.

Thanks to the r/freebsd community for both corrections.

The biggest surprise was the Linux host side. I run nftables with `policy drop` and have Docker installed. The VM booted fine but got zero network. Turns out:

1. nftables input chain was dropping DHCP from virbr0 (needs `iif "virbr0" accept`)
2. nftables forward chain had policy drop with zero rules
3. Docker's iptables-legacy ALSO has FORWARD policy DROP

A packet from the VM has to survive both nftables AND iptables-legacy. libvirt creates its own nftables table but can't touch your custom `inet filter` table. Two firewalls, two rule syntaxes, and zero coordination between them.

Anyone else running FreeBSD VMs on a strict Linux host? Curious if there's a cleaner approach than punching holes in both firewalls.

### r/homelab

**Text post:**

Heads up for anyone running libvirt VMs on a Linux host with Docker: you might have two firewalls fighting you without knowing it.

I was setting up a FreeBSD 15.0 VM and the guest couldn't get a DHCP lease. The VM was running fine, libvirt's dnsmasq was listening, the bridge interface existed. Everything looked right. But no network.

Turns out: nftables (my custom rules) has `policy drop` on input and forward. Docker installs iptables-legacy with FORWARD policy DROP. A packet from the VM needs to survive BOTH. libvirt creates its own nftables table with the right rules, but it can't modify your custom table.

Fix: add explicit `iif "virbr0" accept` rules in both nftables (input + forward) and iptables-legacy (DOCKER-USER chain).

I spent a good while staring at this before it clicked. The VM part took 15 minutes, the firewall debugging took the rest of the afternoon.

### r/linux

**Text post:**

TIL: if you run both nftables and iptables-legacy (which Docker installs), forwarded packets traverse BOTH. Both have independent FORWARD chains. Both can have policy DROP. A packet must be explicitly allowed in each.

Found this out the hard way trying to get a libvirt VM online. libvirt creates its own nftables table (`ip libvirt_network`) with proper rules, but your custom `inet filter` table is a separate table at the same hook priority. Both are evaluated independently.

The fix: add `iif "virbr0" accept` to your nftables input and forward chains, AND add rules in Docker's `DOCKER-USER` chain in iptables-legacy.

I think this is the single most confusing networking setup on modern Linux - two firewalls, two rule syntaxes, and zero coordination between them.

## LinkedIn

**Post** (link in first comment):

Spent an afternoon debugging why a FreeBSD VM couldn't get a DHCP lease on a headless Linux host.

The short version: if you run nftables with `policy drop` AND have Docker installed, your libvirt VMs need to be explicitly allowed in BOTH nftables and iptables-legacy. A packet traverses both. If either drops it, it's gone.

libvirt creates its own nftables table for VM networking. It can't modify your custom table. So your strict firewall quietly drops the DHCP requests from your VM bridge. Everything looks right, nothing works.

I also got a few things wrong about FreeBSD's cloud-init (nuageinit) - the r/freebsd community corrected me on both DHCP config and package installation. I should have read the man page more carefully.

Documented the whole thing with the corrections inline.

#FreeBSD #Linux #libvirt #nftables #QEMU #DevOps #Virtualization

**First comment**: "Full guide: [link]"

## Contextual Notes

- Companion to the FreeBSD orchestration series (environment setup)
- The nftables + Docker double firewall angle is the most broadly useful content
- Different subreddits get different angles: r/freebsd gets the nuageinit details, r/linux gets the firewall story, r/homelab gets the practical VM setup
- Post updated to reflect series pivot away from Podman/ocijail toward native tools
