# Distribution Template: Tag policies are a partial detective layer

**Source**: 2026-11-27-tag-policy-required-key-gotchas.md
**Words**: ~400 | **Code blocks**: 0 | **Tone**: gotcha list from a rollout day
**Original research**: No
**Priority**: low (bundle with central-tagging-role-traps)

**Tagging cluster plan** (this note overrides the per-platform sections below if they conflict):
six posts on one tagging campaign, so at most two per platform, one week apart at least.
1. Week 1: `cost-allocation-tags-no-history` on r/FinOps and LinkedIn. Its r/aws text: skip.
2. Week 2: `no-single-aws-source-sees-untagged` on r/aws. Its r/FinOps and LinkedIn texts: skip.
3. Week 3: `tag-at-the-source` on r/FinOps and LinkedIn. Its r/aws text: skip.
4. Week 5: `tag-policy-required-key-gotchas` combined text on r/aws.
5. `validate-gap-list-before-mailing` and `central-tagging-role-traps`: no own post, reply links only.

**Status**: Ready for review

## Hacker News

HN: skip. A list of AWS-specific gotchas, no wider interest.

## Reddit

### r/aws (combined with central-tagging-role-traps)

**Text post:**

Title: Gotchas from rolling out a mandatory tag: tag policies and a "tag-only" IAM role

Notes from setting up the AWS-native pieces for a mandatory tag.

Tag policies with a Required key:
- The policy's map name must match the tag key, or the create call only says it doesn't meet the requirements.
- 14 services aren't supported by tag policies at all: API Gateway, AppSync, Bedrock AgentCore, Cloud Directory, CloudHSM, CodeStar, Data Pipeline, Directory Service, DRS, MediaLive, MSK, OpenSearch, Security Hub, Storage Gateway.
- EBS and RDS snapshots and AMIs can't take a required key.
- The org-wide compliance report runs only from the management account in us-east-1, lists only resources with at least one tag, and refreshes about every 48 hours.
- `list_aws_service_access_for_organization` returns 20 per page. Reading only the first page once told us trusted access was off when it was on.

A central role that should only tag:
- `tag:TagResources` alone tags nothing. The Tagging API passes through, so the role also needs each service's own action (`ec2:CreateTags`, `rds:AddTagsToResource`, ...).
- A ForAllValues lock on `aws:TagKeys` fails open for services that don't populate that key. `elasticbeanstalk:UpdateTagsForResource` was the widest gap.
- The same lock rejects a whole call that mixes the allowed key with any other key. That's why Tag Editor said denied.
- `tag-resources` takes at most 20 ARNs per call. Tagging a Lambda bumps its LastModified.
- A StackSet never deploys to the management account, so the role is missing there.

Tag policies are one source for compliance. You still need a second source and fixes on the owner side.

## LinkedIn

LinkedIn: skip. Too detailed for the feed, and tag-at-the-source already covers the tagging story there.

## Contextual Notes

- Post the combined r/aws text about two weeks after tag-at-the-source.
- central-tagging-role-traps has no separate distribution, it is folded into this text.
