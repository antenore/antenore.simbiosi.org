---
title: "ZFS as a Container Storage Backend: Snapshots, Volumes, and Rollback on FreeBSD"
layout: post
permalink: /freebsd-container-storage-zfs/
tags:
  - FreeBSD
  - containers
  - jails
  - ZFS
  - OCI
  - Podman
  - storage
category: blog
author: antenore
description: "ZFS as a container storage backend on FreeBSD: persistent volumes, snapshots for rollback, and how both Podman and Bastille use ZFS natively. This is where FreeBSD's container story gets genuinely interesting."
excerpt: "Both Podman and Bastille use ZFS for container storage. But can we use ZFS for persistent volumes, snapshot a running jail, and roll back? Testing ZFS as a real storage backend on FreeBSD 15.0."
keywords:
  - freebsd zfs container volumes
  - podman zfs storage driver
  - freebsd container persistent storage
  - zfs snapshot container rollback
  - freebsd jail zfs dataset
  - podman volume zfs freebsd
tech_entities:
  - FreeBSD
  - ZFS
  - Podman
  - ocijail
  - OCI
original_research: true
code_density: high
donation_context: "Testing storage means creating, snapshotting, breaking, and rolling back real data. If this saved you from losing yours, consider keeping the lab running."
donation_context_title: "Keep the Lab Running"
---

The [orchestration series](/freebsd-jail-orchestration/) has covered networking, native tools, and the Podman-to-Bastille pivot. Now I want to dig into the part where FreeBSD actually has an advantage: ZFS as a container storage backend.

## TL;DR

<!-- TODO: Summary after testing -->

## How Podman and Bastille Use ZFS

<!-- Post 2 showed each Podman image layer = ZFS dataset. Bastille creates a dataset per jail.
- zfs list -r zroot/containers AND zfs list -r zroot/bastille
- Show both dataset hierarchies
- Explain COW and clones
- Compare to OverlayFS on Linux
- Pot also uses ZFS - compare all three approaches
-->

## Persistent Volumes with ZFS Datasets

<!-- Test:
- podman volume create
- Where does it live on ZFS?
- Mount into a container
- Write data, stop container, start new container, verify data persists
-->

## Snapshots and Rollback

<!-- This is the FreeBSD advantage:
- Snapshot a running container's dataset
- Break something inside the container
- Roll back via zfs rollback
- Compare to docker commit (which is OCI-layer based, not filesystem)
-->

## Container Migration via ZFS Send/Receive

<!-- If this works:
- zfs send snapshot | zfs receive on another pool
- Start container from received dataset
- This would be a building block for multi-node orchestration
-->

## Bind Mounts vs ZFS Volumes

<!-- Test both:
- podman run -v /host/path:/container/path (bind mount)
- podman run -v volume_name:/container/path (named volume)
- Which uses ZFS natively? Which is just a directory?
-->

## Watch Out

<!-- Document gotchas as they come up -->

## What's Next

<!-- Scheduling: YAML manifest → jail creation. The beginnings of an orchestration layer. -->

---

**Sources and references:**
- [ZFS on FreeBSD Handbook](https://docs.freebsd.org/en/books/handbook/zfs/)
- [Podman volume documentation](https://docs.podman.io/en/latest/markdown/podman-volume.1.html)
- [containers-common ZFS storage](https://www.freshports.org/sysutils/containers-common/)
