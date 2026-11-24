# Distribution Template: GitLab 19.x demands Repository: Create for the Files API

**Source**: 2026-11-26-gitlab-fine-grained-pat-files-api.md
**Words**: ~280 | **Code blocks**: 0 | **Tone**: API gotcha
**Original research**: No
**Priority**: low
**Status**: Ready for review

## Hacker News

HN: skip. GitLab-specific API gotcha; better as a Reddit text post.

## Reddit

### r/gitlab

**Text post:**

Title: GitLab 19.x: the Files API create now needs the fine-grained permission Repository: Create

A Cloudflare Worker creating merge requests started failing with 403 insufficient_granular_scope. The 403 names the missing permission: Repository: Create. A classic api token no longer satisfies the Repository Files API create call on GitLab 19.x. Fine-grained grants are immutable, so you create a new token. Branch: Create and Code: Push do not satisfy Repository: Create.

## LinkedIn

**Post:**

GitLab 19.x now refuses classic api tokens on the Repository Files API create endpoint with insufficient_granular_scope and demands the granular permission Repository: Create. The 403 names the permission; grants are immutable, so you create a new token.

#GitLab #DevOps #CI

**First comment**: "[link]"
