---
layout: post
title: "The Azure FinOps hub is not an archive"
description: "The hub keeps 13 months and deletes the raw CSVs it ingests. Read the ingestion container, not msexports, and keep your own copy as the archive."
tags:
  - Azure
  - FinOps hub
  - FOCUS
  - cost management
category: blog
author: antenore
ai_assisted: true
permalink: /azure-finops-hub-not-an-archive/
excerpt: "The Azure FinOps hub keeps 13 months and deletes the raw CSVs it ingests. Read the ingestion container, not msexports, and keep your own copy as the archive."
keywords:
  - azure finops hub
  - FOCUS parquet
  - msexports ingestion container
  - azure cost exports
  - finops hub retention
tech_entities:
  - Microsoft Azure
  - FinOps hub
  - FOCUS
  - AWS Glue
  - Amazon Athena
original_research: false
code_density: low
updated_date: 2026-11-18
donation_context: "If this saved you from losing a year of cost data, consider a small contribution."
---

The Azure FinOps hub is a pipeline, not an archive. By default it keeps 13 months and deletes the raw
CSVs it ingests.

We feed Azure cost into our dashboards from the hub: a Glue Python-shell job pulls FOCUS parquet with
a service principal into S3, and Athena reads it. Several things bit us, and none raised an error.

The obvious source is the msexports container, where Cost Management writes the exports. It is almost
empty. The hub ingests the raw CSVs and deletes them; only manifest.json survives. Read the ingestion
container instead. It holds per-month parquet, already deduplicated, and the per-month manifest is the
only authority on what was loaded.

Because the hub keeps only 13 months, it is not your backup. When we moved the source from one tenant
to another we emptied the S3 prefix and reloaded. The previous year was gone at the source and there
was no bucket versioning. That year is lost. Never wipe your copy: it holds months the hub already
pruned. The job rewrites only months present at the source, so for a source swap, move the old months
aside.

The service principal secret expires on a fixed date and the import then fails silently: the job
runs, the months just stop moving. A freshness check on max(billing_period) catches it. After the
tenant cutover two dependent SPICE datasets had no refresh schedule at all and showed old-tenant data
for eight weeks. Now any source change ends with `list_refresh_schedules` on every dependent dataset,
and the freshness monitor counts datasets with zero schedules.

Hub upgrades also rename FOCUS columns (`x_SkuMeterName` became `SkuMeter`) and change decimal to
real. A byte copy plus a crawler table breaks quietly. Back up the prefix and test-import before any
upgrade. Every one of these failed with green job states.
