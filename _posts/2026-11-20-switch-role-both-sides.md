---
title: "Switch Role fails when only one side was fixed"
layout: post
tags:
  - aws
  - IAM
  - assume role
  - switch role
  - IAM Identity Center
category: blog
author: antenore
ai_assisted: true
description: "A cross-account role switch needs both the trust policy and the caller's identity policy. Test both sides in the same change."
permalink: /switch-role-both-sides/
excerpt: "The trust policy was fine. The caller's permission set pointed at a different role. One read, one write, one reprovision."
keywords:
  - aws switch role both sides
  - cross account assume role trust policy
  - sts assumerole identity policy
  - identity center permission set assumerole
  - switch role not working
tech_entities:
  - aws
  - IAM
  - IAM Identity Center
  - STS
original_research: false
code_density: low
updated_date: 2026-11-20
donation_context: "If this saved you from a half-fix hiding for months, consider a small contribution."
---

A cross-account role switch needs both sides to allow it. If you fix the trust policy and wait for
the user to confirm, the half-fix hides for months while people route around it with worse
workarounds.

An engineer could not switch from their Identity Center session into a role in a different org to
renew licences. The caller sat behind permission set `platform-team` in account `111122223333`;
the target role was `renewals-admin` in account `444455556666`. The fix from months earlier had added
a trust statement on the target role, and the open item, "verify the user can assume via SSO", sat on waiting for
confirmation and was never closed. Nine months later the switch still failed, and in the
meantime the work had gone through temporary IAM users.

I re-read the trust policy first. It was intact, so that side was fine. The problem sat in the
caller's own permission set. Its only allow on the switch action pointed at a different role:

```
{
  "Effect": "Allow",
  "Action": "sts:AssumeRole",
  "Resource": "arn:aws:iam::*:role/build-role"
}
```

A cross-account AssumeRole needs both sides: the target role's trust policy and the caller's identity
policy. The earlier fix had changed one side only. The repair was one read, one write and one
reprovision: add `arn:aws:iam::444455556666:role/renewals-admin` to that statement and
reprovision the permission set to `111122223333`. I backed up the old policy first, and CloudTrail
showed no change to the permission set in the 90 days it keeps, so the gap was not a recent
regression. The user signed out of the SSO portal and back in, then switched. It worked first try.

Close the loop yourself when you grant a role switch: change and test both sides in the same change,
and don't close the ticket on waiting for confirmation. The permission set is shared by the whole SSO
group, so the identity-side grant lives as long as the trust statement and must be removed with it.
