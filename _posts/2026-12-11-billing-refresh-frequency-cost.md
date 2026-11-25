---
layout: post
title: "Billing dashboards don't need real-time refreshes"
description: "Event-driven refreshes would have roughly tripled our Athena scans, about +$190 a month, chasing numbers that move for days anyway. Measure scan per refresh group before adding refreshes."
tags:
  - QuickSight
  - SPICE
  - Athena
  - aws
  - FinOps
category: blog
author: antenore
ai_assisted: true
permalink: /billing-refresh-frequency-cost/
excerpt: "Billing dashboards don't need real-time refreshes. Measure scan per refresh group before adding refreshes."
keywords:
  - quicksight refresh cost
  - athena scan cost
  - SPICE refresh frequency
  - CUR dashboard refresh
  - FinOps refresh
tech_entities:
  - Amazon QuickSight
  - SPICE
  - Amazon Athena
  - AWS Cost and Usage Report
original_research: false
code_density: low
updated_date: 2026-11-18
donation_context: "If this saved you from tripling your Athena bill, consider a small contribution."
---

A few hours of lag on billing data doesn't matter, and each refresh costs a real amount. I measured
it before building an event-driven refresher.

Athena keeps DataScannedInBytes per query, so one day of query history per workgroup, grouped by
hour, gives the cost of each refresh group. One full day of our cost dashboard refreshes scanned
620 GB, $3.10 at $5 per TB, about $93 a month. The stock datasets, summary, hourly and resource
views, took 410 GB of that, $2.05 per run. The multicloud ones took about 200 GB. The partner-tag and
credits datasets took 6 GB, three cents.

One refresh a day, timed after the source, is enough. The Lambda itself costs pennies. The trap is
what it triggers: the cost report arrives two or three times a day, so event-driven roughly triples
the Athena scans, about +$190 a month. And the numbers it would chase still move for one to three
days while estimates, late usage, and Savings Plan amortization settle. Month figures are final only
after the invoice.

SPICE refreshes have no per-refresh charge on Enterprise. The bill is the Athena scan behind each
refresh, so refresh frequency is a scan-volume decision.

The real lever was elsewhere: three stock views scan most of the history every day. Cutting their
window would save more than any schedule change.
