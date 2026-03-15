# Distribution Template: FreeBSD Jail Orchestration POC

**Source**: 2026-03-15-freebsd-jail-orchestration-poc.md
**Words**: ~2400 | **Code blocks**: 0 | **Tone**: technical, opinionated
**Original research**: Yes (landscape analysis + POC announcement)

## Core Message

FreeBSD has had jails since 2000 (before Linux cgroups), got official OCI spec support in Nov 2025, and has working container tooling (Podman, ocijail, Bastille). But nobody has built an orchestration layer that ties these pieces together. I'm building a POC to prove FreeBSD's primitives are sufficient for container orchestration.

## Hacker News

**Title**: FreeBSD Has Everything for Container Orchestration - So Why Doesn't It Exist?

**Submission notes**: Submit as link to blog post. Don't editorialize in the title, the post title works well for HN.

**Talking points for comments**:
- OCI Runtime Spec v1.3 added FreeBSD (unanimous 9-0 vote, Nov 2025)
- Jails predate Linux containers by 8 years, ZFS is natively superior to OverlayFS for container layers
- Doug Rabson demoed native K8s on FreeBSD in Aug 2023, the repo has 4 stars
- The gap isn't technology, it's assembly and visibility
- NOT trying to replace K8s. Proving the primitives work.
- CRA compliance angle: organizations need alternatives to Linux-only container workflows

**Likely HN reactions to prepare for**:
- "Why not just use Nomad + Pot?" - Acknowledge it exists, explain this goes further (native API, not wrapping an external scheduler)
- "Jails are not containers" - Reference vermaden's analysis, and the OCI spec itself
- "Nobody will use this in production" - Agree, it's a POC. The point is proving feasibility.
- "Just use Linux" - That's the whole point of the article: monoculture is a risk

## Reddit

### r/freebsd

**Title**: I'm building a Kubernetes-like orchestrator on FreeBSD using only native primitives (jails, ZFS, VNET, pf). Here's why I think it's possible.

**Context**: This is the main target. FreeBSD community will appreciate someone actually doing the work, not just talking about it. Mention the existing projects respectfully (Bastille, Pot, ocijail). Ask for feedback.

**Opening comment**: "I've been diving into the FreeBSD container ecosystem and was surprised how many pieces already exist but are basically invisible. ocijail has 96 stars. Doug Rabson's K8s demo has 4. I'm writing a series documenting a POC that ties these together. First post covers the landscape. Feedback welcome, especially from anyone who's worked with VNET jail networking at scale."

### r/selfhosted

**Title**: FreeBSD jails + ZFS + VNET as an alternative to Docker/K8s for self-hosting? Starting a POC.

**Context**: Self-hosters care about simplicity and ZFS. Angle: this isn't about enterprise K8s, it's about a simpler, more integrated stack for services you run yourself. FreeBSD's base system includes everything you need.

### r/devops

**Title**: OCI Spec v1.3 officially added FreeBSD (Nov 2025). I'm building a native container orchestrator on FreeBSD jails. Here's the current state of the ecosystem.

**Context**: DevOps audience cares about the OCI angle and practical tooling. Lead with the spec milestone, then the landscape analysis. Don't lead with "FreeBSD is better than Linux" - lead with "here's a gap that needs filling."

### r/kubernetes

**Title**: What would it take to run Kubernetes natively on FreeBSD? There was a working demo in 2023. I'm investigating.

**Context**: K8s audience is skeptical by default. Don't promise K8s-on-FreeBSD. Frame it as "here's what's been done, here's what I'm building, and here are the real blockers (networking, rootless)." Be honest about limitations.

### r/BSD

**Title**: Building a Kubernetes-like orchestrator on FreeBSD: landscape analysis and POC plan

**Context**: BSD community. Similar to r/freebsd but broader audience including OpenBSD/NetBSD people. Keep it FreeBSD-specific but acknowledge the broader BSD ecosystem.

## LinkedIn

**Post** (character limit ~3000):

FreeBSD jails have been around since 2000: 8 years before Linux cgroups, 13 years before Docker.

In November 2025, FreeBSD was officially added to the OCI Runtime Specification v1.3. Unanimous vote.

Podman runs on FreeBSD. Official OCI images exist. ZFS, VNET, pf, rctl: all the building blocks for container orchestration are there.

So why, in 2026, is the standard answer to "containers on FreeBSD" still "run Linux VMs in bhyve"?

I looked into this and found that the pieces exist but are scattered and nearly invisible. ocijail (the OCI runtime for FreeBSD jails) has 96 GitHub stars. A working Kubernetes-on-FreeBSD demo from 2023 has 4.

I'm starting a POC to tie these together into a native FreeBSD orchestrator. Not to replace Kubernetes: to prove that FreeBSD's primitives are sufficient, and to document the journey.

First post in the series covers the full landscape: what works, what doesn't, and what I'm building.

With the EU Cyber Resilience Act pushing the supply chain toward auditable, compliant infrastructure, having alternatives to Linux-only workflows isn't a luxury. It's risk management.

Link in comments.

#FreeBSD #Containers #CloudNative #OCI #OpenSource #DevOps

**Notes**: Post during European morning (8-10 CET) for EU+US overlap. Tag relevant connections working in BSD/cloud. Don't tag Doug Rabson unless you've already been in contact.

## Key Talking Points (all platforms)

- Jails since 2000, predating Linux containers by years
- OCI Runtime Spec v1.3 added FreeBSD officially (Nov 2025, unanimous)
- ocijail, Podman, Bastille, Pot: real working tools, but invisible
- Doug Rabson's K8s demo (4 stars) shows the ceiling is higher than people think
- ZFS is natively better than OverlayFS for container layers
- The gap is assembly and visibility, not technology
- CRA compliance creates real demand for non-Linux container infrastructure
- Author: 25+ years IT, Remmina maintainer, Kyndryl cloud governance, not a BSD purist - a practitioner

## Contextual Notes

- Author: Antenore Gatta, infrastructure engineer at Kyndryl, Remmina maintainer for 9 years
- Tone: opinionated practitioner with receipts, not vendor marketing, not BSD zealotry
- This is post 1 of a planned 6-part series
- The POC doesn't exist yet: this post is the landscape analysis and commitment to build it
- Be transparent about being new to FreeBSD kernel internals while having deep infrastructure experience
