---
layout: post
title: "The savings numbers were wrong and nothing threw an error"
description: "Almost every first attempt at the savings view was wrong: negative Azure savings, COH overstated by 25%, $56K missing from the stock summary. Fix the definitions, then cross-check against a number someone else owns."
tags:
  - FinOps
  - cost optimization
  - savings
  - FOCUS
  - aws
  - Azure
  - GCP
category: blog
author: antenore
ai_assisted: true
permalink: /savings-numbers-that-were-wrong/
excerpt: "Almost every first attempt at a savings view was wrong. Fix the definitions, then cross-check against a number someone else owns."
keywords:
  - finops savings math
  - FOCUS savings calculation
  - cost optimization hub overstated
  - azure savings ondemand
  - summary view null
tech_entities:
  - aws
  - Azure
  - GCP
  - Cost Optimization Hub
  - FOCUS
original_research: false
code_density: low
updated_date: 2026-11-18
donation_context: "If this saved you from a wrong savings number in front of management, consider a small contribution."
---

Savings figures go straight to management, so a wrong number costs credibility for months. When we
built the multicloud savings view, almost every first attempt was wrong, and none threw an error.

The naive formula, list cost minus effective cost summed over everything, gave minus $1.2M for Azure.
Purchase rows carry the amortized commitment and wreck the subtraction.

The fixes we kept as rules: gate savings to usage rows only. Azure listcost is 0 on commitment-based
usage rows, so use the on-demand cost there; that moved Azure realized savings from about $310K to
about $960K a month. AWS needs public price minus amortized, plus private pricing discounts and
credit lines; list minus effective fails because public on-demand sits below unblended on some lines.
Savings rate is savings over effective plus savings, and dividing by an under-populated list cost
inflates it. Keep credits in their own bucket: they expire, and a GCP account lost its grant
overnight.

Cost Optimization Hub lists mutually exclusive alternatives per resource, like Graviton and rightsize
on the same instance. A plain SUM overstated savings by about 25%. Keep the max per resource and
current type.

Don't build on the stock summary view. It drops every row with a NULL operation: credits, enterprise
support, Savings Plan recurring fees, one-off fees. That was $56K missing in one month. Read the raw
cost table with NULL-safe filters.

Commitment potential, the eligible on-demand spend, is an upper bound. It never goes on screen as
savings.

When a share looks wrong in QuickSight, check the Values well first. An empty one silently becomes
COUNT of rows. A pie once showed one cloud at 71% of spend when it was 3%.

The data was right every time. The definitions were wrong, and only a cross-check against a number
someone else owns caught them.
