# Distribution Template: Bastille VNET Jails Deep Dive

**Source**: freebsd-bastille-vnet-jails-deep-dive.md
**Words**: ~1800 | **Code blocks**: 15+ | **Tone**: honest practitioner walkthrough, opinionated on networking gaps
**Original research**: Yes (all commands tested on FreeBSD 15.0 VM)
**Status**: Ready for review

## Hacker News

**Title**: Bastille on FreeBSD 15.0: VNET Jails, Bastillefiles, and Multi-Service Networking

**Submission**: Link post.

**First comment**: "Tried setting up two VNET jails on a bridge with Bastille: nginx reverse proxy forwarding to a backend. The jail management and ZFS parts are genuinely good. But VNET networking is where it falls apart: Bastille doesn't create bridges, PF blocks bridge traffic by default, default route points to the wrong gateway, and `bastille rdr` doesn't work with VNET at all. All fixable with manual PF work, but it means Bastille's VNET support feels bolted on rather than integrated."

**Prepare for**:
- "Just use Docker" - Different goals. Jails give you OS-level isolation with near-zero overhead. 0.039ms jail-to-jail latency.
- "Why not Pot/Nomad?" - Different post coming. Bastille is single-node simplicity, Pot+Nomad is orchestration.
- "The networking is too manual" - Agreed, that's the main point. Once you set up the bridge and PF, it works. But the first time costs you hours on networking, not on Bastille.

## Reddit

### r/freebsd

**Text post:**

Spent an afternoon trying to get two VNET jails talking to each other through Bastille on FreeBSD 15.0. The jail management part is solid. The networking part is where you pay.

Bastille's setup creates a loopback for shared-IP jails, but VNET on a bridge needs manual work: create bridge, assign gateway IP, enable forwarding, rewrite PF rules. The generated pf.conf blocks bridge traffic by default and the jail's default route points to the host's external gateway instead of the bridge. Took me a while to figure out `set skip on $bridge_if` was what I needed.

Things that actually worked well:
- Bastillefiles: one command deploys a full service (PKG, CP config, SYSRC, SERVICE)
- Thin jails with nginx: 76 MB. Thick jails with nothing: 374 MB.
- `bastille clone -l` does a live ZFS clone. Starts immediately.
- `bastille rdr` does NOT work with VNET. PF rdr rules directly.
- VNET jail names can't contain hyphens or underscores (epair naming).

The post has every command and config file I used. If you're trying VNET jails with Bastille, the PF section will save you time.

### r/selfhosted

**Text post:**

If you're running services on FreeBSD and want jail-based isolation: I wrote up what actually happens when you try to run two VNET jails on a bridge with Bastille.

Short version: jail management is easy, ZFS integration is great, Bastillefiles deploy services in one command. But VNET bridge networking is entirely manual, and the default PF config blocks everything between jails. Most of my time went into PF, not Bastille.

Once the networking is set up, jail-to-jail latency is under 0.04ms and thin jails use 76 MB each instead of 374 MB for a full copy. ZFS live clone lets you duplicate a running jail without downtime.

## LinkedIn

**Post** (schedule for next week, not same day as CRA post):

Spent an afternoon with Bastille on FreeBSD 15.0, trying to get two VNET jails talking through a bridge. The jail management is solid: Bastillefiles deploy a service in one command, ZFS snapshots give instant rollback, thin jails use 76 MB instead of 374 MB.

But VNET networking is where it falls apart. Bastille doesn't create bridges, the generated PF rules block bridge traffic, and `bastille rdr` doesn't work with VNET at all. Every one of these is something Bastille could handle automatically. Maybe it will.

Full walkthrough with every command and config in the post.

#FreeBSD #Bastille #Jails #VNET #ZFS #Containers

**First comment**: "[link]"

## Contextual Notes

- Fifth post in the FreeBSD orchestration series
- Follows from the comparison post where Bastille was tested briefly
- Pairs with the upcoming Pot+Nomad+Consul deep dive (Post 6)
- All commands are real copy-paste from the test session
- Framing: honest about what works and what doesn't. Not a tutorial, a practitioner's experience.
- Rewritten 2026-04-13 with no-essay rules: doubt up front, gotchas woven into narrative, catalogue sections compressed.
