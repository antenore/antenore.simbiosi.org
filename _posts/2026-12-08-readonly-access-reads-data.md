---
title: "AWS ReadOnlyAccess reads data. Use ViewOnlyAccess for a read-only baseline."
layout: post
tags:
  - aws
  - iam
  - least privilege
  - access review
  - sso
category: blog
author: antenore
ai_assisted: true
description: "The AWS managed ReadOnlyAccess policy includes data-read actions. ViewOnlyAccess does not, which is what a read-only SSO baseline should use."
permalink: /readonly-access-reads-data/
excerpt: "ReadOnlyAccess reads S3 objects, DynamoDB rows, logs, and query results. ViewOnlyAccess lists and describes only."
keywords:
  - aws readonlyaccess viewonlyaccess
  - iam read only policy data access
  - sso baseline viewonlyaccess
  - read only access review
  - aws least privilege baseline
tech_entities:
  - AWS Identity and Access Management (IAM)
  - AWS IAM Identity Center
original_research: false
code_density: low
updated_date: 2026-11-26
donation_context: "If this kept a data-reading baseline out of your accounts, consider a small contribution."
---

AWS ReadOnlyAccess reads data. ViewOnlyAccess doesn't, and that's the one to build a read-only SSO baseline on.

I was setting up a landing permission set for a switch-role model. Users sign in with low privilege, then assume account-owned roles for anything more. The obvious baseline looked like ReadOnlyAccess plus sts:AssumeRole, because everyone calls that policy "read-only".

Then I read the live policy documents. ReadOnlyAccess (version 192) includes s3:Get*, dynamodb:Scan, dynamodb:Query, logs:FilterLogEvents, and athena:GetQueryResults. It reads objects, rows, logs, and query results. It doesn't just describe configuration.

ViewOnlyAccess (version 49) has none of those actions. It lists and describes resources and stops there.

If your access-review standard treats any access to production data as privileged, a group on ReadOnlyAccess is a privileged group. Recertification easily treats it as harmless, because the name says "read-only". That's the trap.

So the baseline became ViewOnlyAccess plus sts:AssumeRole on a role-name prefix. Data reads moved into an explicit elevated role that gets reviewed like any privileged access.

"Read-only" in AWS naming doesn't mean "no data access". If you're building a least-privilege SSO baseline, or certifying a group named ReadOnly, check the policy actions. You're probably approving data access without knowing it.
