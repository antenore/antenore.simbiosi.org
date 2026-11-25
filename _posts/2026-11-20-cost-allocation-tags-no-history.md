---
layout: post
title: "Cost allocation tags have no history"
description: "The day you activate a cost allocation tag, every past CUR line stays untagged. Measure 'is it tagged now', not the month's allocation."
tags:
  - aws
  - cost allocation tags
  - CUR
  - FinOps
  - billing
category: blog
author: antenore
ai_assisted: true
permalink: /cost-allocation-tags-no-history/
excerpt: "A newly activated cost allocation tag makes CUR dashboards report 'untagged' for the whole month. Use live reads or latest-line status, not per-line CUR status."
keywords:
  - aws cost allocation tags
  - cost allocation tag backfill
  - CUR untagged
  - AWS CUR tagging
  - FinOps tag compliance
tech_entities:
  - aws
  - Cost and Usage Report
  - Cost allocation tags
  - Resource Groups Tagging API
original_research: false
code_density: low
updated_date: 2026-11-20
donation_context: "If this saved you from telling owners they're non-compliant when they aren't, consider a small contribution."
---

A cost allocation tag only appears on CUR lines written after you activate it. Every line from
before activation stays untagged forever, so a dashboard that computes status per line will tell
owners they're non-compliant when they already fixed things.

We hit this right after activating a partner cost allocation tag, `aws-apn-id-111122223333` as an
example of the partner key pattern. The cost dashboard showed one account with about 320 untagged
resources and $18.9K of untagged cost for the month, while our own gap report listed 41. The owners
had tagged everything the day before.

A live read settled it: 91% of the "untagged" cost already carried the tag. The cause was the cost
allocation tag, activated on 17 November 2026. Cost allocation tags appear only on CUR line items
generated after activation, and the dashboard computed status per line item. A resource fixed on the
16th looked untagged for the whole month.

Fix the reporting side: take each resource's status from its latest line item and apply it to the
month, add a "not seen since activation" state, and keep the share of cost carrying the tag as a
separate measure that only becomes meaningful from the next full month.

Backfill, `StartCostAllocationTagBackfill` in the management account (Billing -> Cost allocation
tags -> Backfill tags), goes back up to 12 months, once per 24 hours. It only adds the tag where the
resource carried it at usage time, so usage from before the owner tagged the resource stays untagged.

Never use per-line CUR tag status for outreach in the month a tag is activated or fixed. Use a live
tag read or latest-line status.
