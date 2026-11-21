# Distribution Template: No single AWS source lists every untagged resource

**Source**: 2026-11-23-no-single-aws-source-sees-untagged.md
**Words**: ~420 | **Code blocks**: 0 | **Tone**: comparison of sources with blind spots
**Original research**: No
**Priority**: high

**Tagging cluster plan** (this note overrides the per-platform sections below if they conflict):
six posts on one tagging campaign, so at most two per platform, one week apart at least.
1. Week 1: `cost-allocation-tags-no-history` on r/FinOps and LinkedIn. Its r/aws text: skip.
2. Week 2: `no-single-aws-source-sees-untagged` on r/aws. Its r/FinOps and LinkedIn texts: skip.
3. Week 3: `tag-at-the-source` on r/FinOps and LinkedIn. Its r/aws text: skip.
4. Week 5: `tag-policy-required-key-gotchas` combined text on r/aws.
5. `validate-gap-list-before-mailing` and `central-tagging-role-traps`: no own post, reply links only.

**Status**: Ready for review

## Hacker News

HN: skip. Too AWS-specific.

## Reddit

### r/aws

**Text post:**

Title: Finding resources missing a tag across an AWS org: blind spots of each native source

We needed, per account, the billable resources missing one tag across an organization, without writing into member accounts. No single service gave the full list.

- Organizations tag policy compliance report: only resources that have at least one tag, up to 48 hours behind, and 14 services aren't supported by tag policies at all.
- Config advanced query: misses log groups, FSx, Directory Service, ElastiCache, EMR, and returned zero EBS snapshots. You can't test "key missing" directly, so query everything and filter in code.
- Resource Explorer: `resourcetype:<type> -tag.key:<key>` finds resources missing a key even when they have other tags (`tag:none` finds fewer). It covers snapshots, log groups and FSx backups. The org-wide view needs Organizations integration and indexes in each account.

What worked: Config as the main source, EBS snapshots from the tag policy report, and an explicit list of the types we can't see yet in the mail to owners. A read-only live scan of five accounts confirmed the misses were all on the known-gaps list, mostly log groups and FSx backups.

### r/FinOps

Skip for this one. Use the r/FinOps slot for cost-allocation-tags-no-history, which is about the reporting side.

## LinkedIn

**Post:**

No AWS-native service gives you the complete list of resources missing a tag across an organization. The tag policy report skips untagged resources and 14 services. Config misses log groups, FSx and EBS snapshots. Resource Explorer covers those but needs indexes everywhere.

If a gap report built on one source is presented as complete, owners fix the list and think they're done. Say the blind spots in the mail, and check a few accounts against the live APIs first.

#AWS #Tagging #AWSConfig #FinOps

**First comment**: "[link]"

## Contextual Notes

- Anchor of the tagging cluster. If only one tagging post gets a Reddit text post, use this one and fold the best two gotchas from validate-gap-list-before-mailing and tag-policy-required-key-gotchas into it.
- Don't mention the number of organizations or accounts.
