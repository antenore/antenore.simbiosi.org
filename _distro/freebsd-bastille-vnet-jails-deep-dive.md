# Distribution Template: Bastille VNET Jails Deep Dive

**Source**: freebsd-bastille-vnet-jails-deep-dive.md
**Words**: ~2200 | **Code blocks**: 20+ | **Tone**: technical walkthrough, practitioner perspective
**Original research**: Yes (all commands tested on FreeBSD 15.0 VM)
**Status**: DRAFT - publish after final review

## Hacker News

**Title**: Bastille on FreeBSD 15.0: VNET Jails, Bastillefiles, and Multi-Service Networking

**Submission**: Link post.

**First comment**: "Full walkthrough of setting up two VNET jails on FreeBSD 15.0 with Bastille: nginx reverse proxy in one jail forwarding to a backend in another. Bastillefiles work well (PKG, CP, SYSRC, SERVICE in one template). The main friction is networking: Bastille doesn't set up bridges for VNET, PF blocks bridge traffic by default, and the default route points to the wrong gateway. All fixable, but not documented. Also tested ZFS snapshots, live clone, export, thin vs thick jails."

**Prepare for**:
- "Just use Docker" - Different goals. Jails give you OS-level isolation with near-zero overhead. 0.039ms jail-to-jail latency.
- "Why not Pot/Nomad?" - Different post. Bastille is single-node simplicity, Pot+Nomad is orchestration. Both have a place.
- "The networking is too manual" - Agreed. This is the main rough edge. Bastille's setup handles loopback jails well but VNET bridge config is DIY.

## Reddit

### r/freebsd

**Text post:**

Wrote up a full Bastille walkthrough after the comparison post got some good discussion. This one goes deeper: two VNET jails on a bridge, nginx reverse proxy in one forwarding to a backend in the other, Bastillefiles with CP directives, ZFS snapshots and rollback, live clone, export.

The part that took the most time was networking. Bastille's setup creates a loopback for shared-IP jails, but VNET on a bridge needs manual work: create bridge, assign gateway IP, enable forwarding, rewrite PF rules. The generated pf.conf blocks bridge traffic by default and the jail's default route points to the host's external gateway instead of the bridge.

Some things I found useful:
- Thin jails with nginx: 76 MB. Thick jails: 374 MB (full release copy).
- `bastille clone -l` does a live ZFS clone of a running jail. The clone starts immediately.
- `bastille rdr` does NOT work with VNET jails. PF rdr rules directly.
- VNET jail names can't contain hyphens or underscores (epair naming).

### r/selfhosted

**Text post:**

If you're running services on FreeBSD and want jail-based isolation without the container ecosystem overhead: I wrote a walkthrough of Bastille with VNET jails.

Two jails on a bridge (nginx reverse proxy + backend), deployed via Bastillefiles (Bastille's version of Dockerfiles), with ZFS snapshots for rollback. The networking setup takes some PF work but once it's done, jail-to-jail latency is under 0.04ms.

Thin jails share the base system: 76 MB per jail vs 374 MB for a full copy. ZFS live clone lets you snapshot a running jail and spin up a copy without downtime.

Main rough edge: bridge networking is manual. Bastille handles loopback jails well but VNET needs DIY bridge + PF config.

## LinkedIn

**Post** (schedule for next week, not same day as CRA post):

Wrote a deep dive on Bastille for FreeBSD jail management. Two VNET jails on a bridge, nginx reverse proxy forwarding to a backend, deployed via Bastillefiles (think Dockerfiles for jails).

What works well: Bastillefiles deploy a service in one command (PKG, CP config, SYSRC, SERVICE start). ZFS snapshots and live clone are trivially easy. Thin jails share the base system - 76 MB per jail instead of 374 MB for a full copy.

What needs work: VNET bridge networking is entirely manual. Bastille's setup handles shared-IP jails but doesn't create bridges, configure PF for bridge traffic, or set the right default route for VNET jails.

Part of the FreeBSD jail orchestration series.

#FreeBSD #Bastille #Jails #VNET #ZFS #Containers

**First comment**: "Full walkthrough with every command and config file: [link]"

## Contextual Notes

- Fifth post in the FreeBSD orchestration series
- Follows from the comparison post where Bastille was tested briefly
- Pairs with the upcoming Pot+Nomad+Consul deep dive (Post 6)
- All commands are real copy-paste from the test session
- Framing: practical walkthrough, not advocacy. Show what works and what doesn't.
