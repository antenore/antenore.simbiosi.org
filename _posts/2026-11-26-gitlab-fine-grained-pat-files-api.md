---
title: "GitLab 19.x demands Repository: Create for the Files API"
layout: post
tags:
  - gitlab
  - gitlab-api
  - fine-grained-pat
  - cloudflare-workers
category: blog
author: antenore
ai_assisted: true
description: "GitLab 19.x now refuses classic api tokens on the Repository Files API and requires the granular project permission Repository: Create."
permalink: /gitlab-fine-grained-pat-files-api/
excerpt: "A 403 insufficient_granular_scope on file creation is fixed by creating a new fine-grained token that grants Repository: Create."
keywords:
  - GitLab 19
  - Repository Files API
  - fine-grained personal access token
  - insufficient_granular_scope
  - Repository Create
  - Cloudflare Workers
  - merge request
tech_entities:
  - GitLab 19
  - Repository Files API
  - Cloudflare Workers
  - fine-grained PAT
original_research: false
code_density: low
updated_date: 2026-11-26
donation_context: "If this field note saved you an outage, consider supporting the blog."
---

GitLab 19.x now refuses classic `api` tokens on the Repository Files API `create` endpoint. A file-creation call that used to work returns `403 insufficient_granular_scope` and names the missing permission: `Repository: Create`. The fix is a new fine-grained personal access token scoped to the project.

I hit this in a Cloudflare Worker that creates "comment" merge requests. Submitting a comment returned "Sorry, there was an error", and the Worker log showed GitLab rejecting the file-creation call with that exact 403.

First I chased the wrong fixes. The token had been rotated in July and was still valid, so expiry was out. Removing `author_name` and `author_email` from the Files API body changed nothing; the 403 stayed byte-for-byte identical. Classic scopes `api` and `write_repository` looked right, and with the same token `GET` and `POST /repository/branches` succeeded. The token already had API-level write access. Only the file and commit step was refused.

Mapping the flow to fine-grained permissions made it clear: `GET` branch needs Branch: Read, `POST` branch needs Branch: Create, `POST` files needs Repository: Create, and `POST` merge_requests needs Merge Request: Create.

I created a new fine-grained token scoped to the project with Repository: Read and Create, Branch: Read and Create, and Merge Request: Create. Rotating the Cloudflare secret restored comment MRs.

Fine-grained grants are immutable: you cannot add a permission to an existing token, so you must create a new one. Branch: Create, Code: Push, or Commit: Create do not satisfy Repository: Create. When the 403 names the permission, read it literally.
