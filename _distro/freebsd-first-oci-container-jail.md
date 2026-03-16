# Distribution Template: First OCI Container on FreeBSD

**Source**: 2026-03-16-freebsd-first-oci-container-jail.md
**Words**: ~2200 | **Code blocks**: 15+ | **Tone**: technical, practical, hands-on
**Original research**: Yes (hands-on setup and testing, all commands verified on FreeBSD 15.0)

## Core Message

Podman 5.7.1 + ocijail 0.4.0 on FreeBSD 15.0: OCI containers that are native FreeBSD jails. ZFS for storage, pf for networking, VNET for isolation. Every layer is native FreeBSD. Nginx serves pages from inside a jail-based container. The pieces fit together.

## Hacker News

**Title**: Your First OCI Container on FreeBSD Is a Jail (And That's the Point)

**Submission notes**: Link post. Title is direct and technical, works for HN without changes. This is post 2 in the series - the first post did well on discussion, this one has the hands-on proof.

**Talking points for comments**:
- `podman run` + `jls` shows the same process: OCI container == FreeBSD jail
- ZFS as container storage backend: each layer is a dataset, instant clones, built-in checksumming
- pf handles container NAT automatically via `<cni-nat>` table
- No Docker daemon, no containerd, no shim: Podman -> ocijail -> jail(2)
- Both Podman and Buildah are marked "experimental" on FreeBSD. Honest from the team.
- Official FreeBSD OCI images on Docker Hub, including 15.0

**Likely reactions**:
- "Cool but what about rootless?" - Known gap, documented by Foundation. Not a blocker for a POC.
- "Just use Docker on Linux" - Missing the point. This proves native orchestration is viable.
- "What about multi-container?" - Next posts cover networking and scheduling.
- "ZFS storage for containers is interesting" - Yes, and it's where FreeBSD really shines vs OverlayFS.

## Reddit

### r/freebsd

**Title**: Podman + ocijail on FreeBSD 15.0: your OCI container shows up in jls (full walkthrough)

**Opening comment**: "Post 2 in the series. Got Podman 5.7.1 and ocijail 0.4.0 running on FreeBSD 15.0. The highlight: run `podman run -d` and then run `jls`. Same process, both sides. Nginx serves pages from inside a jail-based container with ZFS storage and pf networking. Full walkthrough with every command and 3 new gotchas (image tags are 15.0 not 15.0-RELEASE, the runtime image is too minimal for real testing, and both tools are honestly marked experimental)."

### r/selfhosted

**Title**: Running Nginx in a FreeBSD jail via Podman - same OCI images, native isolation, ZFS storage

**Context**: Self-hosters who like ZFS will appreciate the storage backend story. Angle: simpler than Docker, no daemon, native to the OS. ZFS snapshots for rollback.

### r/devops, r/containers

**Title**: FreeBSD 15.0 + Podman 5.7.1: OCI containers backed by jails, ZFS, and pf. Here's the full setup.

**Context**: Practical, code-heavy. Lead with the architecture diagram. These communities want to see the commands work, not just the theory.

## LinkedIn

**Post** (under 3000 chars):

I got my first OCI container running natively on FreeBSD 15.0 today. Not through a Linux VM. Not through emulation. Native.

`podman run` pulls from Docker Hub. `jls` shows a FreeBSD jail. Same process, seen from two angles. That's the whole design: OCI container management using FreeBSD's native jail isolation.

The stack: Podman 5.7.1 talks OCI. ocijail 0.4.0 translates that into jail(2) system calls. ZFS provides the storage backend (each image layer is a ZFS dataset: copy-on-write, instant clones, checksumming). pf handles NAT. VNET gives each container its own network stack.

No Docker daemon. No containerd. No shim processes. Just Podman, ocijail, and the FreeBSD kernel.

I ran Nginx inside a jail-based container, serving pages, with full internet access. The whole setup: one `pkg install`, 4 config steps, and about 15 minutes.

Both Podman and Buildah are marked "experimental" on FreeBSD. I respect the honesty. The pieces work. Now we need to see how far they go.

This is post 2 in a series where I'm building toward a FreeBSD-native orchestration layer. Next: inter-container networking and service discovery.

Full walkthrough with every command: link in comments.

#FreeBSD #Containers #OCI #Podman #ZFS #CloudNative #DevOps

**Notes**: Post during European morning (8-10 CET). This is the one with the proof: actual commands, actual output. The ZFS storage angle is the most shareable technical detail.

## Key Talking Points (all platforms)

- OCI container == FreeBSD jail: same process visible in both `podman ps` and `jls`
- ZFS as container storage: each layer is a dataset, superior to OverlayFS
- pf for container NAT: automatic via `<cni-nat>` table, no per-container rules
- No daemon architecture: Podman -> ocijail -> jail(2), no containerd or shim
- Official FreeBSD OCI images on Docker Hub (tags: 15.0, not 15.0-RELEASE)
- Experimental but working: honest labeling from the FreeBSD team
- Nginx serving from a jail-based container: real workload, not just hello-world
- Author: 25+ years IT, former Remmina lead maintainer (2014-2023), Kyndryl cloud governance

## Contextual Notes

- This is post 2 (environment setup + first container) in the 6-part series
- Post 0: landscape analysis, post 1.5: headless VM setup, THIS: first container
- All commands verified on a real FreeBSD 15.0-RELEASE system
- The "container = jail" proof is the key visual for social media
- ZFS storage angle is the most technically interesting for BSD/infra audiences
