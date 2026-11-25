---
layout: post
title: "Time SPICE refreshes after the source, not before"
description: "23 of 31 scheduled datasets refreshed before their data arrived. The worst one showed GCP a full day old, every day. Walk each dataset to its base tables and set one refresh time per source."
tags:
  - QuickSight
  - SPICE
  - Athena
  - aws
  - data freshness
category: blog
author: antenore
ai_assisted: true
permalink: /spice-refresh-after-source/
excerpt: "Time SPICE refreshes after the source, not before. Walk each dataset to its base tables and set one refresh time per source."
keywords:
  - quicksight spice refresh
  - athena views data freshness
  - SPICE refresh schedule
  - AWS QuickSight freshness
  - source landing time
tech_entities:
  - Amazon QuickSight
  - SPICE
  - Amazon Athena
  - AWS Glue
original_research: false
code_density: low
updated_date: 2026-11-18
donation_context: "If this saved you from a dashboard that's quietly a day old, consider a small contribution."
---

A dashboard looked half refreshed because its SPICE refresh ran at 05:00 UTC while the source landed
at 06:32. When I checked, 23 of 31 scheduled datasets refreshed before the data they read had
arrived. The worst was GCP: the load ran at 13:00 UTC and every GCP dataset refreshed between 08:03
and 12:45. Every multicloud dashboard showed GCP a full day old, every day, and nobody noticed.

Dataset names lie. Several "multicloud" datasets read GCP through two or three layers of Athena
views. I walked each dataset's SQL down to the base tables: get the Glue table, follow VIRTUAL_VIEW
text recursively until a real S3 location. Then I took each source's landing time from S3 object
versions and Glue job runs over the last week. S3 versioning on the destination bucket made this
easy: `list_object_versions` gives the delivery history for free.

One fixed time per source, after it finishes: GCP readers at 13:45 UTC, cost report readers at 10:00
UTC, recommendation readers at 04:00 UTC. All in UTC. Some schedules were in America/New_York and
would have shifted an hour at every DST change.

Cost reports are awkward. They deliver two or three times a day at irregular times, and in eight days
the morning delivery landed anywhere between 04:47 and 10:53 UTC. 10:00 caught it seven days out of
eight. No fixed time catches all of it.

Job state says SUCCEEDED and the refresh says COMPLETED, so nothing alarms. Compare source landing
time against refresh time, per dataset, through the views.
