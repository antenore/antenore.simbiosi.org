---
layout: post
title: "A Glue job can succeed and write nothing"
description: "Job state is a proxy. If the delta is empty, the job commits and exits 0. Alert on the age of the data, not the run state."
tags:
  - AWS Glue
  - BigQuery
  - GCP
  - data pipelines
  - monitoring
category: blog
author: antenore
ai_assisted: true
permalink: /glue-job-succeeded-nothing-written/
excerpt: "A Glue job can succeed and write nothing. Alert on the age of the data, not the run state."
keywords:
  - glue job succeeded no data
  - glue coalesce disk no space
  - athena bookmark truncation
  - data pipeline freshness monitoring
tech_entities:
  - AWS Glue
  - Amazon Athena
  - Google BigQuery
  - GCP
original_research: false
code_density: low
updated_date: 2026-11-18
donation_context: "If this saved you from a green job that silently stopped, consider a small contribution."
---

A Glue job that runs every day and reports SUCCEEDED can still write nothing. Our GCP billing feed
stopped growing on 23 June 2026 and we found out in September.

The script copies BigQuery billing into S3. With an empty delta it does job.commit() and exits 0, so
a day with no new rows and a broken feed look identical. The source was a manually refreshed mirror,
which made empty days normal.

A full reload then failed with DISK_NO_SPACE. Adding workers did nothing. The cause was coalesce(1):
one task holds the whole delta on local disk and the shuffle never moves to S3. repartition() on
billing account and export date gives a real shuffle and one file per partition.

Other traps from the same job. Never take the bookmark from Athena: millisecond truncation makes
max(export_time) earlier than the real one and the next run appends duplicates. Let the job write its
own bookmark. A new billing account keeps its original export_time, below the watermark, so the
incremental never loads its history. A FAILED run leaves partial parquet in the target and does not
move the bookmark, so the next run duplicates those rows. Delete the failed run's files before
rerunning. Don't turn on Glue retries until the script writes to staging first. The script also read
the source three times uncached; one persist() fixed it, and we sent that upstream to the sample
project.

The monitoring now checks the age of the data, newest partition per billing account, at 15:00 UTC
after every load. Job state is a proxy. Alert on the data itself.
