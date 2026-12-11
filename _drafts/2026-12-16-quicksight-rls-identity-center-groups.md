---
layout: post
title: "Use Identity Center groups as QuickSight row-level security"
description: "Identity Center groups show up in QuickSight as groups and work as GroupName in an RLS rules dataset. Reuse the groups you already govern instead of a per-person CSV."
tags:
  - QuickSight
  - row-level security
  - IAM Identity Center
  - aws
category: blog
author: antenore
ai_assisted: true
permalink: /quicksight-rls-identity-center-groups/
excerpt: "Identity Center groups show up in QuickSight as groups and work as GroupName in an RLS rules dataset. Reuse the groups you already govern."
keywords:
  - quicksight row level security
  - identity center groups GroupName
  - QuickSight RLS dataset
  - AWS IAM Identity Center
tech_entities:
  - Amazon QuickSight
  - AWS IAM Identity Center
  - AWS Lambda
original_research: false
code_density: low
updated_date: 2026-11-18
donation_context: "If this saved you from maintaining a per-person RLS CSV, consider a small contribution."
---

If QuickSight runs in Identity Center mode, use the groups you already govern for row-level security.
Identity Center groups show up in QuickSight as groups and work as GroupName in the RLS rules dataset.

Our cost dashboard shows every account in two AWS organizations, and each technical owner should see
only their accounts. The first version kept one RLS row per person in a CSV. Onboarding was manual and
usernames had to match the SSO login case exactly. Sharing dashboards per person was closed off by the
100-identity share limit. We already have three groups per account: Administrator, PowerUser and
ReadOnly.

The fix: a daily Lambda writes one rule row per group with its account id, plus a small hand-kept
file for the full-estate users. Access to cost data now follows access to the account, with no
per-person rows.

Two halves, and both must hold. Seeing the dashboard is membership of the reader group, self-requested
through the identity portal. Seeing data is a rule row. A user with the group and no row opens the
dashboard and it renders empty. A row without the group grants nothing.

I also confirmed the QuickSight ADMIN role does not bypass RLS. RLS is per dataset and matches by
column name, so datasets keyed on a different column need their own rules dataset. Before granting
the reader group on any new dashboard, check its datasets have RLS. Our multicloud dashboard has none
by design, so granting the group there would show all clouds to everyone.

A user vanishing from QuickSight with no DeleteUser in CloudTrail was removed upstream, in our case by
a missed access recertification. The fix is a re-request.
