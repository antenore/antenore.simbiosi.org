# Distribution Template: FreeBSD Jail Orchestration POC

**Source**: 2026-02-12-freebsd-jail-orchestration-poc.md
**Words**: ~2400 | **Code blocks**: 0 | **Tone**: technical, opinionated
**Original research**: Yes (landscape analysis + POC announcement)

## Core Message

FreeBSD has had jails since 2000 (before Linux cgroups), got official OCI spec support in Nov 2025, and has working container tooling (Podman, ocijail, Bastille). But nobody has built an orchestration layer that ties these pieces together. I'm building a POC to prove FreeBSD's primitives are sufficient for container orchestration.

## Hacker News

**Title**: FreeBSD Has Everything for Container Orchestration - So Why Doesn't It Exist?

**Submission**: Link post (standard for HN).

**Comment talking points** (post one as first comment for context):
- OCI Runtime Spec v1.3 added FreeBSD (unanimous 9-0 vote, Nov 2025)
- Jails predate Linux containers by 8 years, ZFS is natively superior to OverlayFS for container layers
- Doug Rabson demoed native K8s on FreeBSD in Aug 2023, the repo has 4 stars
- NOT trying to replace K8s. Proving the primitives work.
- CRA compliance angle: organizations need alternatives to Linux-only container workflows

**Prepare for**:
- "Why not just use Nomad + Pot?" - Acknowledge it, explain this goes further (native API)
- "Jails are not containers" - Reference the OCI spec itself, it disagrees
- "Nobody will use this in production" - Agree, it's a POC. Feasibility proof.
- "Just use Linux" - Monoculture is a risk. That's the point.

## Reddit

### r/freebsd (primary target)

**Text post:**

I've been looking into the FreeBSD container ecosystem and I'm genuinely surprised how many pieces already exist but are basically invisible outside the BSD community.

Quick summary of where things stand in 2026:

- **Isolation**: jails since 2000. Subtractive model (start with full system, restrict) vs Linux additive model (start with nothing, add capabilities). 26 years of production use.
- **OCI compliance**: ocijail by Doug Rabson. OCI-compatible runtime that uses jails. 96 GitHub stars. Required by the Podman and Buildah ports.
- **The big one**: FreeBSD was officially added to the OCI Runtime Specification v1.3 in November 2025. Unanimous 9-0 vote. The `freebsd` object in the spec defines how to implement containers using jails.
- **Images**: official OCI images on Docker Hub since 14.2-RELEASE. Static (5 MB), dynamic (16 MB), minimal (35 MB). Both amd64 and arm64.
- **Storage**: ZFS natively. Copy-on-write, instant cloning, checksumming. Better than OverlayFS for container layers.
- **Networking**: VNET + pf. Per-jail network stacks, packet filtering, NAT. All kernel-native.
- **Management**: Bastille (1000 stars, Bastillefiles), Pot (369 stars, Nomad driver)
- **K8s demo**: Doug Rabson showed a FreeBSD native K8s node with CRI-O in August 2023. `kubectl describe node freebsd0`. The repo has 4 stars.

The gap isn't technology. It's assembly. Nobody has tied these into a coherent orchestration layer that schedules jail-based containers, manages networking between them, and provides a declarative API.

I'm starting a POC to do that. FreeBSD-only, native primitives, OCI-compatible. I'll document the whole thing as a series. Not trying to replace Kubernetes: trying to prove the primitives are sufficient.

Anyone here worked with VNET jail networking at scale? Curious about the real-world limits.

### r/selfhosted

**Text post:**

For anyone running services on FreeBSD (or curious about it): the container ecosystem on FreeBSD is a lot more mature than I expected.

Podman runs on FreeBSD. There's an OCI-compatible runtime (ocijail) that uses jails for isolation. Official FreeBSD OCI images exist on Docker Hub (35 MB minimal). ZFS handles container storage natively, which means instant clones and snapshots for free.

The pitch for self-hosting: everything is in the base system or one `pkg install` away. No Docker daemon, no containerd, no shim processes. Podman talks to ocijail, ocijail creates a jail. ZFS for storage, pf for networking. Simpler stack than the Linux container zoo.

I'm building a POC to tie it all into an orchestration layer. The first step was just getting containers running and understanding the pieces. Turns out the building blocks are solid, the assembly is what's missing.

Anyone here self-hosting on FreeBSD with jails? How are you managing them?

### r/devops

**Text post:**

In case you missed it: the OCI Runtime Specification v1.3 (November 2025) officially added FreeBSD support. Unanimous 9-0 vote. The spec now defines a `freebsd` object for implementing containers using jails.

What that means in practice: Podman 5.7.1 runs on FreeBSD, using ocijail as the OCI runtime. You pull images from Docker Hub, run them, and underneath it's a FreeBSD jail with a VNET network stack and ZFS-backed storage.

I've been mapping the ecosystem. The pieces: ocijail (OCI runtime, 96 stars), Bastille (jail manager, 1000 stars), Pot (jail framework with a Nomad driver), containernetworking-plugins (pf-based CNI). A working K8s-on-FreeBSD demo from 2023 (4 stars). All real, all maintained, almost nobody knows about them.

What's missing: a coherent orchestration layer. Something that schedules containers, manages inter-container networking, handles storage provisioning. The Linux world has Kubernetes, Nomad, Docker Swarm. FreeBSD has all the primitives but nobody assembled them.

I'm starting a POC. The gap is assembly, not technology.

### r/kubernetes

**Text post:**

Interesting data point: in August 2023, Doug Rabson demonstrated a FreeBSD native Kubernetes node. CRI-O running on FreeBSD, `kubectl describe node freebsd0`, the whole thing. That repo has 4 stars.

In November 2025, FreeBSD was officially added to the OCI Runtime Spec v1.3 (unanimous vote). Podman runs on FreeBSD. There's an OCI-compatible runtime (ocijail) that creates FreeBSD jails instead of Linux namespaces/cgroups.

I'm investigating what it would actually take to get native container orchestration on FreeBSD. Not necessarily K8s itself (that's a 4M-line codebase), but something that proves the primitives work. The real blockers from what I've found: networking (no CNI ecosystem, no Calico/Cilium/Flannel equivalent) and rootless (everything runs as root).

Has anyone here looked at the FreeBSD CRI-O work or tried running K8s components on FreeBSD?

## LinkedIn

**Post** (link goes in first comment, NOT in body):

FreeBSD jails have been around since 2000: 8 years before Linux cgroups, 13 years before Docker.

In November 2025, FreeBSD was officially added to the OCI Runtime Specification v1.3. Unanimous vote.

Podman runs on FreeBSD. Official OCI images exist. ZFS, VNET, pf, rctl: all the building blocks for container orchestration are there.

So why, in 2026, is the standard answer to "containers on FreeBSD" still "run Linux VMs in bhyve"?

I looked into this and found that the pieces exist but are scattered and nearly invisible. ocijail (the OCI runtime for FreeBSD jails) has 96 GitHub stars. A working Kubernetes-on-FreeBSD demo from 2023 has 4.

I'm starting a POC to tie these together into a native FreeBSD orchestrator. Not to replace Kubernetes: to prove that FreeBSD's primitives are sufficient, and to document the journey.

With the EU Cyber Resilience Act pushing toward auditable, compliant infrastructure, having alternatives to Linux-only container workflows isn't a luxury. It's risk management.

#FreeBSD #Containers #CloudNative #OCI #OpenSource #DevOps

**First comment**: "Full landscape analysis with all the sources and version numbers: [link]"

**Notes**: Post during European morning (8-10 CET). Don't tag Doug Rabson unless already in contact.

## Contextual Notes

- Post 1 of a planned 6-part series
- The POC doesn't exist yet at this point: landscape analysis + commitment to build
- Tone: opinionated practitioner with receipts, not BSD zealotry
- Be transparent about being new to FreeBSD kernel internals while having deep infrastructure experience
