---
title: "A Minimal Container Scheduler for FreeBSD: From YAML to Jails"
layout: post
permalink: /freebsd-container-scheduling/
tags:
  - FreeBSD
  - containers
  - jails
  - orchestration
  - scheduling
  - OCI
  - Podman
category: blog
author: antenore
description: "Building a minimal container scheduler on FreeBSD: read a YAML manifest, create pods and jails via Podman, manage lifecycle. The first step toward actual orchestration."
excerpt: "A container that runs is nice. A container that gets created from a declarative spec, restarted on failure, and cleaned up on shutdown is orchestration. Building a minimal scheduler on FreeBSD."
keywords:
  - freebsd container scheduler
  - freebsd jail orchestration yaml
  - podman pod declarative freebsd
  - freebsd container manifest
  - jail orchestration automation
tech_entities:
  - FreeBSD
  - Podman
  - ocijail
  - YAML
  - jail.conf
  - rc.d
  - OCI
original_research: true
code_density: high
donation_context: "Writing an orchestrator from scratch takes time and broken prototypes. If you're following along, consider keeping the lab running."
donation_context_title: "Keep the Lab Running"
---

> This is post 5 in the [FreeBSD jail orchestration series](/freebsd-jail-orchestration/). Post 4 covered [ZFS storage](/freebsd-container-storage-zfs/). Now: making containers declarative.

## TL;DR

<!-- TODO: Summary after implementation -->

## What "Scheduling" Means at the Simplest Level

<!-- Define the minimum:
- Read a YAML/JSON manifest describing desired containers
- Create pods/containers via Podman CLI
- Monitor health (is the process alive?)
- Restart on failure
- Clean up on shutdown
- This is NOT Kubernetes. It's the minimum viable orchestration loop.
-->

## The Manifest Format

<!-- Design a simple YAML format:
- Pod name, containers, images, ports, volumes
- Keep it close to podman pod create / podman run flags
- Show an example manifest for the webapp from post 3
-->

## Implementation: Shell or Something Else?

<!-- Options:
- Pure shell script (simplest, FreeBSD-native)
- Python (available on FreeBSD, more maintainable)
- Go or Rust (more robust, but heavier dependency)
- Start with shell, see where it breaks
-->

## Health Checks and Restart

<!-- Test:
- podman healthcheck
- What happens when a container crashes?
- conmon restart policy vs custom monitoring
- jail.conf's own restart capabilities
-->

## Integration with rc.d

<!-- FreeBSD's init system:
- Can we make pods start on boot via rc.d scripts?
- podman generate systemd exists on Linux, what's the FreeBSD equivalent?
- Manual rc.d script for a pod
-->

## Watch Out

<!-- Document gotchas -->

## What's Next

<!-- Multi-node: extending beyond a single host. Overlay networking across nodes. -->

---

**Sources and references:**
- [FreeBSD rc.d scripting](https://docs.freebsd.org/en/articles/rc-scripting/)
- [Podman generate systemd](https://docs.podman.io/en/latest/markdown/podman-generate-systemd.1.html)
- [jail.conf(5)](https://man.freebsd.org/cgi/man.cgi?jail.conf(5))
