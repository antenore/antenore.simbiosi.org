---
title: "The Cost Optimization Hub data export skips days"
layout: post
tags:
  - AWS
  - Data Exports
  - Cost Optimization Hub
  - FinOps
category: blog
author: antenore
ai_assisted: true
description: "A BCM Data Exports export of Cost Optimization Hub recommendations refreshes when the source data does, so some calendar days get no file while every execution reports success."
permalink: /coh-data-export-skips-days/
excerpt: "A daily history built from Cost Optimization Hub exports loses days with a healthy export and no failed delivery. Fill a day from the previous one only when the next day proves it was skipped."
keywords:
  - cost optimization hub data export
  - bcm data exports refresh cadence
  - SYNCHRONOUS refresh
  - missing date partition
  - recommendation history
tech_entities:
  - AWS Data Exports
  - AWS Cost Optimization Hub
  - Amazon S3
  - Amazon Athena
original_research: false
code_density: low
updated_date: 2026-12-01
donation_context: "If this explains a hole in your history table, consider a small contribution."
---

An AWS Data Exports export of Cost Optimization Hub recommendations does not write one file per
day. Build a daily history on it and some days go missing, while the export says HEALTHY and every
execution says DELIVERY_SUCCESS.

I keep a daily history of recommendations from the exports of several management accounts. Each
export writes under a `date=YYYY-MM-DD/` partition, and the capture job stores a day only when
every source has a file for it. One source had no file for three days in a week. Waiting did not
help. Those dates never arrived.

In the export definition, `get_export` shows `RefreshCadence` with
`Frequency: SYNCHRONOUS`, the only value the API allows. The API model describes it as "The export
refreshes each time the source data updates, up to three times daily." The date partition follows
the execution. On the source with gaps, `list_executions` showed runs near midnight UTC, some just
before and some just after, and twice in ten days about 48 hours apart. A UTC day with no execution
gets no folder. Another source ran every evening at about the same time and had no gaps. That is
one observation of one account; the cadence depends on when AWS refreshes the data.

There are three ways to handle it.

1. Accept the holes. Simple, but the trend breaks once or twice a week.
2. When a source has no file for a day, reuse its previous day. At the early morning run, another
   source's file for the same day may simply not be there yet, so you freeze the day with stale
   data almost every day.
3. Reuse a source's file from day D-1 for day D only when that source already has a file for D+1.
   The later file proves it skipped D. A source that is only late keeps D waiting for a later run.

I chose the third and log a `CARRIED_FORWARD` marker on every filled day, so the history shows
which days are copies. Reusing the previous day is valid here because a recommendation export is a
snapshot of current state. For an export of usage or cost it would not be.
