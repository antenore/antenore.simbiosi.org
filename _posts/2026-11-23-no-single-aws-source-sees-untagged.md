---
title: "No single AWS source lists every untagged resource"
layout: post
tags:
  - aws
  - tag policy
  - AWS Config
  - Resource Explorer
  - compliance
category: blog
author: antenore
ai_assisted: true
description: "Tag policy report, Config, and Resource Explorer each have blind spots. Compare them, say the gaps out loud, and validate against live APIs before mailing owners."
permalink: /no-single-aws-source-sees-untagged/
excerpt: "Every AWS-native source for tag compliance has a different blind spot. Pick one knowing what it misses and validate a few accounts against the live APIs."
keywords:
  - aws tagging compliance
  - tag policy report gaps
  - aws config untagged
  - resource explorer tag none
  - org-wide tag compliance
tech_entities:
  - AWS Organizations
  - AWS Config
  - AWS Resource Explorer
  - Resource Groups Tagging API
original_research: false
code_density: low
updated_date: 2026-11-23
donation_context: "If this saved you days on an org-wide tag compliance build, consider a small contribution."
---

> **Update (23 November 2026):** the sentence below, "Everything the report listed that still
> existed was really untagged," is no longer right. Config returns `tags: []` for some resource
> types even when the live resource is tagged. CodePipeline was the concrete case: Config showed
> zero tagged pipelines while `list-tags-for-resource` confirmed the ones we flagged already carried
> the key. The fix was to let the tag policy report's `Tags` column override Config and drop any row
> whose ARN carries the key there. The same check had a second trap: `MissingTagKeys` is empty for
> types the policy does not enforce, so "key not in `MissingTagKeys`" does not mean "key is present".

A single AWS service won't give you the complete list of resources missing a tag across an
organization. Every source we tried had a different blind spot.

We needed, per account, the billable resources missing a partner tag across two organizations,
without writing into member accounts. The obvious sources each missed something. The Organizations
tag policy compliance report only includes resources that ever had at least one tag, runs up to 48
hours behind, and 14 services aren't supported by tag policies at all. Config's advanced query
misses log groups, FSx, Directory Service, ElastiCache, EMR, and returns zero EBS snapshots; you
also can't test "key missing" directly, so you query everything and filter in code. Resource
Explorer's `resourcetype:<type> -tag.key:<key>` finds resources missing a key even when they carry
other tags, while `tag:none` finds fewer, and it covers snapshots, log groups and FSx backups. The
org-wide view needs Organizations integration and manual indexes in each account.

What worked: Config as the main source, EBS snapshots from the tag policy report, and an explicit
list in the owner mail of the resource types we can't see yet. Then we validated against a read-only
live scan of five accounts. Everything the report listed that still existed was really untagged, and everything it
missed was on the known-gaps list: log groups, up to 517 in one account, FSx backups, snapshots with
no tags.

If you build a gap report on one source and present it as complete, owners fix the list and think
they're done, while the biggest items stay untagged. Pick a source knowing its blind spots, say them
in the mail, and validate a few accounts against the live APIs first.
