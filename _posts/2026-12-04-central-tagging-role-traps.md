---
title: "A 'tag-only' IAM role is never tag-only"
layout: post
tags:
  - AWS IAM
  - tagging
  - least privilege
  - compliance
category: blog
author: antenore
ai_assisted: true
description: "The Tagging API is a pass-through, so TagResources also needs each service's own tag action. And a TagKeys condition can fail open."
permalink: /central-tagging-role-traps/
excerpt: "TagResources alone can't tag anything. The pass-through permissions, fail-open conditions, and per-service exceptions decide what a tag-only role can really do."
keywords:
  - iam tag only role
  - tagging api pass through
  - aws TagKeys condition fail open
  - tagresources permissions
  - least privilege tagging
tech_entities:
  - AWS IAM
  - Resource Groups Tagging API
  - AWS Organizations
original_research: false
code_density: low
updated_date: 2026-11-18
donation_context: "If this saved you from a tag-only role that quietly tags everything, consider a small contribution."
---

A "tag-only" IAM role is never actually tag-only. The Resource Groups Tagging API is a pass-through,
so TagResources also needs each service's own tag action, and a TagKeys condition can fail open.

A billing colleague needed to put a partner key on resources in every account. The shortcut was the
existing admin role with `tag:*`. It could not tag anything, because `tag:TagResources` alone is not
enough: each service needs its own action, like `ec2:CreateTags` or `rds:AddTagsToResource`.

We built a dedicated role, `tagging-role`, deployed with a StackSet to all members: read-only access
plus an inline policy holding the tag actions of all the relevant services, locked with ForAllValues
on TagKeys to the partner keys only. It carries no SCP-exemption tag, and the SCP protects the role by name.
Some gaps we accepted and documented. For services that don't populate `aws:TagKeys`, the lock fails
open; the widest is `elasticbeanstalk:UpdateTagsForResource`. CodeBuild has no tag-only action, only
UpdateProject. API Gateway needs a PATCH or POST guarded by a Null TagKeys condition.

ForAllValues rejects a whole call that mixes the partner key with any other key. That's what made Tag
Editor say denied. And a StackSet never lands in the management account, so the role doesn't exist
there.

For bulk work, `tag-resources` takes at most 20 ARNs per call, so batch per region. On S3 it adds the
key and keeps the bucket's other tags. Tagging a Lambda bumps its LastModified, which confuses people
looking for who changed the function.

This sounds like a ten-minute IAM job. The pass-through permissions, fail-open conditions, and
per-service exceptions decide what the role can really do, so write the gaps into the change record.
