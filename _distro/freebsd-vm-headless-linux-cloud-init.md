# Distribution Template: FreeBSD VM on Headless Linux

**Source**: 2026-03-16-freebsd-vm-headless-linux-cloud-init.md
**Words**: ~2500 | **Code blocks**: 12+ | **Tone**: technical, practical, problem-solving
**Original research**: Yes (real debugging session, all gotchas hit firsthand)

## Core Message

Running FreeBSD 15.0 on a headless Linux host with libvirt/QEMU and cloud-init. The FreeBSD part is easy. The Linux firewall part (nftables + Docker iptables-legacy) is where you'll lose 2 hours. 7 documented gotchas.

## Hacker News

**Title**: Running FreeBSD 15.0 on a Headless Linux Host: Cloud-Init, nftables, and 7 Gotchas

**Submission notes**: Link post. The firewall debugging story (nftables + Docker double firewall) is the HN-interesting part.

**Talking points**:
- FreeBSD cloud images come in 4 variants: pick the wrong one and you're locked out
- nuageinit (FreeBSD's native C cloud-init) works but has quirks
- nftables `policy drop` + Docker iptables-legacy = VM network black hole
- libvirt creates its own nftables table but can't modify yours
- Complete working setup in ~15 minutes once you know the steps

## Reddit

### r/freebsd

**Title**: Setting up a FreeBSD 15.0 VM on a headless Linux host with cloud-init and ZFS - full walkthrough + 7 gotchas

### r/homelab, r/selfhosted

**Title**: FreeBSD 15.0 VM on headless Linux (no GUI): cloud-init, nftables, and why your VM has no network

### r/linux

**Title**: TIL: nftables and iptables-legacy (Docker) both have FORWARD policy DROP - your libvirt VMs need to survive both

## LinkedIn

**Post**:

Spent an afternoon debugging why a FreeBSD VM couldn't get a DHCP lease on a headless Linux host. Turned out to be two firewalls fighting each other.

The short version: if you run nftables with `policy drop` AND have Docker installed, your libvirt VMs need to be explicitly allowed in BOTH nftables and iptables-legacy. A packet traverses both. If either drops it, it's gone.

libvirt creates its own nftables table for VM networking. It can't modify your custom table. So your strict firewall happily drops the DHCP requests from your VM bridge.

I documented the full setup: FreeBSD 15.0 cloud image selection (pick the wrong one and you're locked out), nuageinit configuration, serial console setup, and the firewall fixes. 7 gotchas total.

Full guide: link in comments.

#FreeBSD #Linux #libvirt #nftables #QEMU #DevOps #Virtualization

## Key Talking Points

- 4 FreeBSD cloud image variants: only 2 work headless (BASIC-CLOUDINIT)
- nuageinit: FreeBSD's native C cloud-init, not the Python one
- nftables + Docker = double firewall blocking VM traffic
- Serial console requires a reboot after cloud-init configures it
- nuageinit doesn't install sudo
- Complete working setup in ~15 minutes
