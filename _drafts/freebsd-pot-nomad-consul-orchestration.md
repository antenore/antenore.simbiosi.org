---
title: "FreeBSD's Answer to Kubernetes: Pot, Nomad, and Consul on a Single Node"
layout: post
permalink: /freebsd-pot-nomad-consul/
tags:
  - FreeBSD
  - Pot
  - Nomad
  - Consul
  - jails
  - orchestration
  - ZFS
category: blog
author: antenore
description: "Full Pot+Nomad+Consul walkthrough on FreeBSD 15.0: building pot images, writing Nomad job files, Consul service discovery, and wiring it all together into a working orchestration stack."
excerpt: "Post 4 proved the Pot+Nomad+Consul stack works. This post goes end-to-end: building a pot image from scratch, writing Nomad job files, getting Consul DNS working, deploying two services that discover each other, and every configuration detail along the way."
keywords:
  - pot nomad freebsd tutorial
  - freebsd jail orchestration nomad
  - consul service discovery freebsd
  - nomad pot driver setup
  - freebsd kubernetes alternative
  - pot jail image export
tech_entities:
  - FreeBSD
  - Pot
  - Nomad
  - Consul
  - potnet
  - nomad-pot-driver
  - ZFS
  - pf
original_research: true
code_density: high
donation_context: "Standing up a full orchestration stack on FreeBSD took dozens of attempts and a lot of reading source code. If this walkthrough saves you that effort, consider keeping the lab running."
donation_context_title: "Keep the Lab Running"
---

> This is post 6 in the [FreeBSD jail orchestration series](/freebsd-jail-orchestration/). Post 4 compared [Bastille, Pot, and the Nomad stack](/freebsd-native-jail-tools/). This post is the Pot+Nomad+Consul deep dive.

## TL;DR

TODO: Full Pot+Nomad+Consul walkthrough with two services discovering each other.

## Notes for writing

Material available:
- Full test session: `freebsd-test-sessions/pot-session-2026-03-16.txt`
- Nomad+Consul session: `freebsd-test-sessions/nomad-consul-pot-session-2026-03-16.txt`
- Journal: `freebsd-vm-journal.md` Phase 2 and Phase 3

What to cover:
1. Pot setup from zero (pot.conf, PF, pot init)
2. Network model deep dive: potnet show, bridge1, PF NAT rules
3. Building a pot image: create single-type pot, install software, snapshot, export
4. Pot flavours (the pot equivalent of Bastillefiles)
5. Nomad config with pot driver
6. Consul config with DNS
7. Writing Nomad job files: the gotchas (image/pot/tag required, full path for command, daemon off)
8. Deploying two services: nginx frontend + API backend
9. Consul service discovery: API query, DNS resolution (with dnsmasq forwarding)
10. Health checks via Consul
11. Scaling: count = 2, see Nomad schedule a second pot

What NOT to cover (stays in Post 4):
- Comparison with Bastille (already done)
- Podman/CNI (previous posts)

Tests still needed on VM before writing:
- [ ] Consul DNS working (fix PF rules or dnsmasq forwarding)
- [ ] Two-service deployment (nginx + backend) with Consul discovery
- [ ] Pot flavours (alternative to manual image building)
- [ ] Nomad job with health check passing
- [ ] Scale count = 2 and see what happens
- [ ] Clean teardown: nomad job stop, pot cleanup
