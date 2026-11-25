---
title: "Validate a Config-based gap list before you mail it"
layout: post
tags:
  - AWS Config
  - tagging
  - compliance
  - resource tagging
  - aws
category: blog
author: antenore
ai_assisted: true
description: "Config hands you ARNs you can't tag, ghost snapshots, and org-owned resources. A five-account live diff catches them before 40 teams hit them."
permalink: /validate-gap-list-before-mailing/
excerpt: "Owners judge a tagging campaign by the first wrong line. A one-hour live diff on five accounts catches bad ARNs and ghost snapshots before 40 teams do."
keywords:
  - aws config arn quirks
  - tagging gap report validation
  - ghost rds snapshots
  - flow log arn
  - eip allocation arn
tech_entities:
  - AWS Config
  - Resource Groups Tagging API
  - Amazon RDS
  - Amazon VPC
original_research: false
code_density: low
updated_date: 2026-11-18
donation_context: "If this saved you a wave of support tickets, consider a small contribution."
---

Validate a Config-based tagging gap list against live APIs before you send it. Owners judge the
whole campaign by the first wrong line they hit.

After the first round of gap mails (40 accounts, 12,500 rows), owners replied that many reported
snapshots no longer existed, and one account's list included a firewall policy and a peering
connection that cost nothing. The bulk command feeds the attachment ARNs straight into the tagging
API, so any bad ARN fails loudly.

A read-only live scan of five accounts, matched ARN by ARN, found four traps. Config writes ARNs you
can't tag: flow logs as `flow-log/` and EIP allocations as `eip-allocation/`, where the real forms
are `vpc-flow-log/` and `elastic-ip/`. Rewrite them before the attachment. Config keeps some deleted
automated RDS snapshots; they live at most 35 days, so anything older is a ghost and can be skipped.
The rest rotate daily anyway, so the real fix is to enable snapshot tag copying on the database. The
EBS snapshot list can be about two days old (180 listed, 74 still existing after the owner's
cleanup), so tell owners a failed line for a deleted snapshot is fine. And about 420 VPC flow logs
were created centrally into the org log buckets, not by owners; Config exposes the log destination,
so filter those out in the query.

A one-hour diff on five accounts catches all of this before 40 teams turn it into support tickets.
