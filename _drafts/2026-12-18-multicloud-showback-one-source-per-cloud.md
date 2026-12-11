---
layout: post
title: "One ownership source per cloud for multicloud showback"
description: "Names and labels decay. Classify spend by owner using the systems people already maintain: one authoritative source per cloud, never a heuristic."
tags:
  - FinOps
  - multicloud
  - aws
  - Azure
  - GCP
  - showback
category: blog
author: antenore
ai_assisted: true
permalink: /multicloud-showback-one-source-per-cloud/
excerpt: "Names and labels decay. Classify spend by owner using one authoritative source per cloud."
keywords:
  - multicloud showback
  - cloud cost ownership
  - AWS BusinessUnit
  - azure subscription map
  - gcp billing account
tech_entities:
  - aws
  - Azure
  - GCP
  - Amazon Athena
original_research: false
code_density: low
updated_date: 2026-11-18
donation_context: "If this saved you a round of 'whose number is right', consider a small contribution."
---

A multicloud dashboard needs one flag on every cost row: does this spend belong to our organization
or to someone else on the same billing. Without it the headline number mixes internal IT with
customer and other business unit spend. Tags can't carry it, because nobody can mandate them across
three clouds.

For GCP the first idea was project names and an env label. Names covered 58% of spend and 35 of 142
projects didn't match the ownership list. The env label is provisioning metadata nobody maintains,
and the billing account we care about was the least labelled of all.

One authoritative source per cloud works. AWS: the BusinessUnit field of our account inventory,
synced daily into an Athena map. An account with a blank BusinessUnit lands as "Unclassified", which
is the gap signal. Azure: the subscription map the Azure team already maintains in Power BI, and our
Azure totals match theirs to the cent. GCP: the billing account id as a plain CASE, and 98 of 103
projects agree with the inventory.

The weak spot is anything new. A new GCP billing account would read as non-organization and nobody
would notice, so the monitor counts billing accounts it doesn't know.

When the flag became an expression in the views, row counts went up. That's correct: it's a grouped
column. Verify money totals before and after, never row counts. Enterprise support is billed on the
payer, so it gets its own "Shared" flag instead of landing on whoever owns the payer.

Ownership lives in the systems people already maintain for other reasons. Reuse those and keep one
source per cloud.
