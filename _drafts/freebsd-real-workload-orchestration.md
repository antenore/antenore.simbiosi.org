---
title: "Running a Real Multi-Service App on FreeBSD Jails: Web, Database, Cache"
layout: post
permalink: /freebsd-real-workload/
tags:
  - FreeBSD
  - containers
  - jails
  - orchestration
  - ZFS
  - OCI
  - Podman
category: blog
author: antenore
description: "Deploying a multi-service application (web server, database, cache) on FreeBSD using jail-based OCI containers. The final test: does the orchestration stack hold up under real workload?"
excerpt: "Blog posts and proof of concepts are nice, but the real question is whether FreeBSD's container stack can run a production-like workload. Web frontend, PostgreSQL, Redis, all in jails, all managed by Podman."
keywords:
  - freebsd container production workload
  - freebsd jail postgresql container
  - freebsd podman multi-service
  - freebsd container orchestration real workload
  - jail based web application freebsd
tech_entities:
  - FreeBSD
  - Podman
  - ocijail
  - PostgreSQL
  - Redis
  - nginx
  - ZFS
  - pf
original_research: true
code_density: high
donation_context: "Running a multi-service stack means real compute, real storage, and real debugging. If this series helped you evaluate FreeBSD for containers, consider keeping the lab running."
donation_context_title: "Keep the Lab Running"
---

> This is post 6 in the [FreeBSD jail orchestration series](/freebsd-jail-orchestration/). Previous posts covered [networking](/freebsd-container-networking/), [storage](/freebsd-container-storage-zfs/), and [scheduling](/freebsd-container-scheduling/). Now: does it work for real?

## TL;DR

<!-- TODO: Summary after testing -->

## The Stack

<!-- Target workload:
- nginx (reverse proxy, frontend)
- Application server (Python/Go/whatever has a FreeBSD OCI image)
- PostgreSQL (data)
- Redis (cache/sessions)
- All in pods or connected via networking from post 3
-->

## Building FreeBSD Container Images

<!-- The big gap: no pre-built app images on FreeBSD
- Buildah on FreeBSD
- Write a Containerfile/Dockerfile for FreeBSD
- Build a custom image with nginx + app
- Push to a registry
-->

## PostgreSQL in a Jail

<!-- Test:
- Is there a FreeBSD PostgreSQL OCI image? Probably not.
- Build one from freebsd-notoolchain + pkg install postgresql
- Persistent storage via ZFS volume
- Test data persistence across container restart
-->

## Performance: FreeBSD Jails vs Linux Containers

<!-- If time allows:
- Same workload on Linux Docker vs FreeBSD Podman
- Latency, throughput, resource usage
- ZFS vs OverlayFS for storage I/O
- Don't over-benchmark, just directional comparison
-->

## The Honest Assessment

<!-- After 6 posts:
- What works well enough for production (single-node)
- What needs more work (networking, rootless, image ecosystem)
- What's blocked (multi-node, Netavark, CNI deprecation)
- Where to contribute
-->

## Watch Out

<!-- Final gotchas list -->

---

**Sources and references:**
- [FreeBSD OCI images](https://download.freebsd.org/releases/OCI-IMAGES/)
- [Buildah on FreeBSD](https://www.freshports.org/sysutils/buildah/)
- [PostgreSQL on FreeBSD](https://www.freshports.org/databases/postgresql16-server/)
