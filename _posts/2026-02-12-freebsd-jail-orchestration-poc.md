---
title: "FreeBSD Has Everything It Needs for Container Orchestration. So Why Doesn't It Exist Yet?"
layout: post
permalink: /freebsd-jail-orchestration/
tags:
  - FreeBSD
  - containers
  - jails
  - orchestration
  - kubernetes
  - OCI
  - cloud
category: blog
author: antenore
description: "FreeBSD jails predate Linux containers by years. With OCI spec v1.3 official support, all the primitives exist for native orchestration. I'm building a POC to prove it."
excerpt: "Jails since 2000, VNET, ZFS, pf, rctl, and now official OCI support. FreeBSD has all the building blocks for container orchestration, but nobody assembled them. I'm starting a POC to change that."
keywords:
  - freebsd container orchestration
  - freebsd jails kubernetes
  - ocijail freebsd
  - oci runtime spec freebsd
  - freebsd cloud native
  - jail orchestration
  - freebsd alternative kubernetes
tech_entities:
  - FreeBSD
  - OCI Runtime Specification
  - ocijail
  - Podman
  - Kubernetes
  - ZFS
  - VNET
  - pf
  - rctl
  - Bastille
  - Pot
  - Nomad
original_research: true
code_density: low
donation_context: "Running FreeBSD test nodes for this series has a real cost. If this landscape analysis saved you hours of research, consider keeping the servers running."
donation_context_title: "Keep the Test Nodes Running"
---

> This is the first post in a series where I build a Kubernetes-like orchestration layer on FreeBSD, using only native primitives. No Linux. No VMs. No "just run K8s in bhyve."

## TL;DR

FreeBSD jails have been around since 2000: 8 years before Linux cgroups, 13 years before Docker. In November 2025, FreeBSD was officially added to the OCI Runtime Specification v1.3 (unanimous vote, 9-0). Podman runs on FreeBSD. Official OCI images exist. ZFS, VNET, pf, rctl: all the primitives for container orchestration are there.

And yet, when you search for "Kubernetes on FreeBSD", you find workarounds running Linux VMs inside bhyve. The actual native work is scattered across a handful of repos with single-digit stars.

I'm going to build a proof of concept that ties these pieces together. Not a Kubernetes clone: a FreeBSD-native orchestrator that uses jails, ZFS, and VNET the way they were meant to be used.

## So, is FreeBSD ready or not?

Google "FreeBSD containers" and the answer is always the same: almost, but not quite.

[The Register](https://www.theregister.com/2024/12/05/freebsd_142/) (December 2024): "do still have to run it as root - even though rootless operation is one of Podman's selling points on Linux." Fair point, but rootless is a convenience feature, not a prerequisite for orchestration.

The [f3s project](https://foo.zone/gemfeed/2024-11-17-f3s-kubernetes-with-freebsd-part-1.html) (November 2024): an attempt at "Kubernetes with FreeBSD" that actually runs Linux VMs on a FreeBSD host via bhyve. The author gave up on native FreeBSD because the networking stack for containers isn't there. Honest, but it doesn't help.

FreeBSD forums in 2025: people [asking about Docker Compose on FreeBSD](https://forums.freebsd.org/threads/linux-docker-docker-compose-in-2025.99100/), getting pointed to Linuxulator workarounds.

It's always the same loop: someone tries to replicate the Linux container experience on FreeBSD 1:1, hits the gaps, and concludes FreeBSD isn't ready.

But that's the wrong question. The right question is: can FreeBSD do what containers actually DO, using its own primitives?

## What Actually Exists Today

Let's look at the building blocks, with real version numbers and dates.

### Isolation: jails (since 2000)

FreeBSD jails provide process isolation, filesystem isolation, and network isolation through a single `jail(2)` system call. Where Linux bolted on namespaces incrementally (mount 2002, PID 2006, network 2009, user 2013), FreeBSD had a coherent isolation model from day one.

The philosophical difference matters: Linux containers are additive (start with nothing, add capabilities). FreeBSD jails are subtractive (start with a full system, restrict). Both work. The subtractive model is which is simpler to audit.

### OCI Compliance: ocijail (2023-present)

[ocijail](https://github.com/dfr/ocijail) by Doug Rabson: an OCI-compatible runtime that uses jails as the isolation mechanism. Currently at v0.4.0, 96 stars, required by the Podman and Buildah ports on FreeBSD. Think of it as the FreeBSD equivalent of crun/runc.

And the big one: on November 4, 2025, FreeBSD was [officially added to the OCI Runtime Specification v1.3](https://opencontainers.org/posts/blog/2025-11-04-oci-runtime-spec-v1-3/). Unanimous vote. The `freebsd` object in the spec defines how to implement containers using jails. The FreeBSD Foundation called it [a watershed moment](https://freebsdfoundation.org/blog/freebsd-officially-supported-in-oci-runtime-specification-v1-3/). They're right.

### Container Images: official since FreeBSD 14.2

FreeBSD ships [official OCI images](https://download.freebsd.org/releases/OCI-IMAGES/) on Docker Hub and GHCR (available since 14.2-RELEASE, also for 15.0-RELEASE):
- Static: 5.45 MB (bare minimum)
- Dynamic: 15.9 MB (shared libraries)
- Minimal: 35.1 MB (shell + pkg)

Both amd64 and arm64.

### Storage: ZFS

This is where FreeBSD is years ahead of Linux in the container context. ZFS snapshots and clones are the perfect primitive for container layers: copy-on-write, instant cloning, built-in checksumming. Linux containers use OverlayFS or devicemapper. FreeBSD gets ZFS natively, with none of the kernel module drama.

### Networking: VNET + pf

VNET gives each jail its own network stack: routing tables, interfaces, firewall rules. Combined with pf for packet filtering and NAT, you have per-container networking that's more capable than what most Linux CNI plugins provide. The pieces are all kernel-native.

### Resource Limits: rctl + cpuset

`rctl(8)` for resource limits (CPU time, memory, open files, processes) and `cpuset` for CPU pinning. The equivalent of cgroups, built into the base system.

### Container Management: Bastille and Pot

[Bastille](https://github.com/BastilleBSD/bastille) (1,000 stars, last release February 2026): jail manager with Bastillefiles (think Dockerfile). Zero dependencies, pure shell. Supports thin/thick/empty containers and VNET.

[Pot](https://codeberg.org/bsdpot/pot) (369 stars, last release March 2025, [migrated from GitHub to Codeberg](https://github.com/bsdpot/pot)): jail framework with ZFS integration and, critically, a [Nomad driver](https://klarasystems.com/articles/cluster-provisioning-with-nomad-and-pot-on-freebsd/) for HashiCorp Nomad orchestration. Note: the GitHub repo is marked as no longer actively maintained; Codeberg is the canonical source.

### The K8s Demo

In August 2023, Doug Rabson [posted on Mastodon](https://mastodon.world/@dfr/110938553831383781): a FreeBSD native Kubernetes node running with CRI-O. Single-node, proof of concept, `kubectl describe node freebsd0` showing `os: freebsd`. At the [2024 Developer Summit](https://freebsdfoundation.org/blog/2024-freebsd-developer-summit-oci-containers-on-freebsd/), he was working on porting kubeadm and kube-proxy to FreeBSD.

That demo has 4 stars on GitHub. Almost nobody knows it exists.

## All the pieces, no glue

Look at the list above. Isolation, OCI compliance, images, storage, networking, resource limits, container management, even a working K8s node demo. All the pieces exist.

What's missing is someone putting them together into a coherent orchestration layer that:

1. Schedules jail-based containers across multiple FreeBSD nodes
2. Manages networking between them (service discovery, load balancing)
3. Handles storage provisioning via ZFS
4. Provides a declarative API (describe what you want, not how to get it)
5. Monitors health and restarts failed containers

That's what Kubernetes does on Linux. Not with alien technology: with syscalls, cgroups, and iptables. FreeBSD has equivalent primitives for every one of those.

## What I'm Building

I'm starting a POC for a FreeBSD-native orchestrator. Working name: still open. The constraints:

- **FreeBSD only.** No running Linux VMs to fake container support. Pure jails, no bhyve, no Linuxulator.
- **Native primitives.** jails for isolation, ZFS for storage, VNET + pf for networking, rctl for resource limits.
- **OCI-compatible.** Use ocijail as the runtime. Accept standard OCI images.
- **Simple first.** Single-node scheduler before multi-node. `jail.conf` generation before custom API servers.
- **Real workloads.** Run actual services (web server, database, monitoring) not just `echo hello`.

The goal is not to replace Kubernetes. K8s is a 4-million-line codebase with 10 years of production hardening. The goal is to prove that FreeBSD's primitives are sufficient for container orchestration, and to document the journey so others can build on it.

## Why Now

Three things converged:

1. **OCI spec v1.3** (November 2025) gave FreeBSD official standing in the container world. This isn't experimental anymore: it's standardized.

2. **The EU Cyber Resilience Act** (in force since December 2024, full requirements by December 2027) is pushing the entire software supply chain toward SBOM compliance and documented security practices. The FreeBSD Foundation [launched a CRA readiness project](https://freebsdfoundation.org/blog/getting-ready-for-the-cyber-resilience-act/) in February 2026. Organizations that embed FreeBSD need container workflows that are auditable and compliant. Linux isn't the only option: it just needs to not be the ONLY option with working tooling.

3. **Visibility.** The people building FreeBSD container infrastructure (Doug Rabson, Dave Cottlehuber, Ed Maste, the Bastille and Pot teams) are doing solid work. But it's invisible outside the BSD community. 96 stars on ocijail. 4 stars on the K8s demo. A 6-hour tutorial at EuroBSDCon 2024 that most people will never see. The documentation gap is as big as the code gap.

## Known Gotchas (Before I Even Start)

Based on the research and what others have hit before me, here's what I already know will bite:

**Rootless is not a thing yet.** Everything runs as root. On Linux, rootless Podman is mature and widely used. On FreeBSD, it's [a known gap](https://freebsdfoundation.org/blog/advancing-cloud-native-containers-on-freebsd-podman-testing-highlights/). For a POC this is acceptable. For production, it's a problem.

**Networking is the biggest blocker.** The 2024 Developer Summit identified it repeatedly. VNET gives you per-jail network stacks, pf gives you filtering and NAT, but there's no equivalent to Linux CNI plugins. No Calico, no Cilium, no Flannel. Inter-jail service discovery and load balancing: you build it yourself. This will likely be the hardest part of the series.

**OCI image compatibility has limits.** You can run FreeBSD OCI images on FreeBSD, and Linux images via Linuxulator, but you can't take an arbitrary Docker Hub image and expect it to work. The FreeBSD OCI images are [small and official](https://download.freebsd.org/releases/OCI-IMAGES/) but the ecosystem of pre-built FreeBSD container images is tiny compared to Linux.

**Podman on FreeBSD is "evaluation and non-critical production."** That's a direct quote from the [testing report](https://freebsdfoundation.org/blog/advancing-cloud-native-containers-on-freebsd-podman-testing-highlights/). They found networking stability issues, orchestration integration gaps, and the rootless limitation. Honest assessment from the Foundation: I respect that.

**rctl is not cgroups.** Resource limits work, but the granularity is different. cgroups v2 on Linux gives you hierarchical CPU/memory/IO control with pressure stall information. rctl is flatter. Whether this matters for a POC: probably not. For production orchestration: it will.

I'll document each of these as I hit them in practice. Theory is one thing, a running system is another.

## What's Next

This is the first post in a series. The plan:

1. **Environment setup**: FreeBSD 15.0, ZFS pool, ocijail, Podman. Get a container running. (Start with the [headless VM setup guide](/freebsd-vm-headless-linux/), then follow the [first container walkthrough](/freebsd-first-oci-container/).)
2. **Networking**: [Container networking on FreeBSD](/freebsd-container-networking/) - IP connectivity, port forwarding, pods, DNS service discovery gap, and the CNI deprecation risk.
3. **Native tools**: [Bastille, Pot, and the Nomad stack](/freebsd-native-jail-tools/) - FreeBSD-native jail tools that solve the CNI gaps without needing Linux container infrastructure.
4. **Deep dives**: Bastille for single-node deployments, Pot+Nomad+Consul for orchestration with service discovery.
5. **Real workload**: Deploy a multi-service application and stress test it.

I'll document everything: what works, what breaks, and what's missing. If you want to follow along or contribute, the code will be on GitLab.

I maintained [Remmina](https://remmina.org/) (the Linux remote desktop client) for 9 years and have been working in IT compliance and cloud governance at IBM and Kyndryl for over 16 years. I'm not a FreeBSD committer: I'm an infrastructure engineer who thinks FreeBSD deserves better cloud tooling than "just run Linux in a VM."

If you've done work in this space, or you think I'm wrong about something, I want to hear about it.

---

**Sources and references:**
- [OCI Runtime Spec v1.3 release](https://opencontainers.org/posts/blog/2025-11-04-oci-runtime-spec-v1-3/)
- [ocijail on GitHub](https://github.com/dfr/ocijail)
- [FreeBSD OCI Working Group](https://github.com/opencontainers/wg-freebsd-runtime)
- [FreeBSD Foundation OCI project](https://freebsdfoundation.org/project/oci-container-support/)
- [Podman testing on FreeBSD](https://freebsdfoundation.org/blog/advancing-cloud-native-containers-on-freebsd-podman-testing-highlights/)
- [Bastille](https://github.com/BastilleBSD/bastille) and [Pot](https://codeberg.org/bsdpot/pot)
- [FreeBSD Foundation CRA readiness](https://freebsdfoundation.org/blog/getting-ready-for-the-cyber-resilience-act/)
- [Dave Cottlehuber's OCI intro](https://people.freebsd.org/~dch/posts/2024-12-04-freebsd-containers/)
- [vermaden: Are FreeBSD Jails Containers?](https://vermaden.wordpress.com/2025/04/08/are-freebsd-jails-containers/)
