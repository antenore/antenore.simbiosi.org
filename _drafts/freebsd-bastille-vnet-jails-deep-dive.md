---
title: "Bastille on FreeBSD 15.0: VNET Jails, Bastillefiles, and Zero-Fuss Networking"
layout: post
permalink: /freebsd-bastille-vnet-jails/
tags:
  - FreeBSD
  - Bastille
  - jails
  - VNET
  - ZFS
  - containers
category: blog
author: antenore
description: "Full Bastille walkthrough on FreeBSD 15.0: VNET jails, Bastillefiles, ZFS snapshots, multi-service setup. Everything I learned going deeper than the quick test in the comparison post."
excerpt: "The comparison post showed Bastille works. This post is what happens when you actually try to build something with it - multi-service setup, Bastillefiles, ZFS snapshots, and the gotchas that only show up when you push harder."
keywords:
  - bastille freebsd tutorial
  - bastille vnet jail setup
  - bastillefile example nginx
  - freebsd jail zfs bastille
  - bastille freebsd 15
  - freebsd jail automation bastille
tech_entities:
  - FreeBSD
  - Bastille
  - ZFS
  - VNET
  - epair
  - if_bridge
  - nginx
original_research: true
code_density: high
donation_context: "Every command in this post was tested on a real FreeBSD 15.0 VM. If it saved you a weekend of trial and error, consider keeping the lab running."
donation_context_title: "Keep the Lab Running"
---

The [comparison post](/freebsd-native-jail-tools/) showed Bastille works - VNET jails in two commands, networking without touching pf. But that was a quick test. This post is what happens when I actually try to build a multi-service setup with it, push the Bastillefile system, and see where the rough edges are.

## TL;DR

<!-- TODO: after testing. Keep it short and honest. -->

## Notes for writing

Material available:
- Full test session: `freebsd-test-sessions/bastille-session-2026-03-16.txt`
- Reproducible test script: `freebsd-test-sessions/bastille-test.sh`
- Journal: `freebsd-vm-journal.md` Phase 1

What to cover:
1. Complete setup from zero (reproducible)
2. Multi-service example: nginx reverse proxy (jail1) + backend app (jail2)
3. Bastillefile walkthrough: all directives with examples
4. ZFS snapshots and rollback
5. Thin vs thick jails
6. Networking deep dive: bridge inspection, epair pairs, routing tables inside jails
7. Destroying and cleaning up (including the ZFS busy gotcha)
8. Reproducible test script walkthrough

What NOT to cover (stays in Post 4):
- Comparison with Pot/Nomad (already done)
- Podman/CNI (previous posts)

Tests still needed on VM before writing:
- [ ] Multi-service setup (nginx + backend in separate jails)
- [ ] Bastillefile with CP directive (copy config files into jail)
- [ ] Thick jail creation and comparison with thin
- [ ] bastille clone / bastille export if available
- [ ] bastille rdr for port forwarding with isolated subnets
