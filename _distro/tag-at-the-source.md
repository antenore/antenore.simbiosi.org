# Distribution Template: A central tagging sweep doesn't last

**Source**: 2026-12-02-tag-at-the-source.md
**Words**: ~390 | **Code blocks**: 0 | **Tone**: practitioner lesson plus a reference list of inheritance breakpoints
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

HN: skip. Useful mainly to people running AWS tagging campaigns, too narrow for a link post.

## Reddit

### r/aws

**Text post:**

Title: Where tag inheritance breaks in AWS (from a mandatory tag rollout)

We swept about 100 resource types centrally with Step Functions to apply a mandatory tag. It worked and it didn't last. A 90-day org CloudTrail analysis showed about 2% of create events carrying the key. AWS confirmed there is no account-level or payer-level tagging for it. Every new resource and every redeploy that rewrote tags reopened the gap.

So the tag has to come from whatever creates the resource. The places where it gets lost:

- Terraform `default_tags` does not reach volumes created by `aws_instance`. Use `volume_tags` or tag the block devices.
- CloudFormation: PropagateTagsToVolumeOnCreation on instances. Launch templates need a TagSpecification for both instance and volume.
- RDS and DocumentDB need CopyTagsToSnapshot, or automated snapshots are created untagged every day.
- FSx has "Copy tags to backups" off by default.
- AWS Backup, DLM and disaster recovery need the tag in the plan, policy or replication settings.
- CloudFormation stack-level tags propagate to every taggable resource. In the console you add them with Update stack and Use existing template.

Fix the creator first, then bulk-tag what exists.

### r/FinOps

**Text post:**

Title: Central tag sweeps for cost allocation don't hold

For a mandatory cost allocation tag on AWS we first tagged centrally: a state machine covering about 100 resource types. The numbers looked good for about two weeks. Over 90 days, only about 2% of create events carried the key, because new resources and redeploys kept arriving without it.

We changed the model. We don't write tags into other teams' resources. Owners get an announcement, a weekly gap list with a bulk command, a deadline, and a non-compliant mail after the deadline. Each owner also gets the specific inheritance breakpoints for the resource types on their own list (volumes, snapshots, backups, log groups are the usual ones).

Before mailing those lists, validate them against live APIs on a few accounts. Our first Config-based list had untaggable ARNs and snapshots that no longer existed, and owners judge the whole campaign by the first wrong line.

## LinkedIn

**Post**:

A central tagging sweep makes compliance numbers look good for a couple of weeks.

We tagged about 100 AWS resource types centrally for a mandatory tag. Over the next 90 days, about 2% of create events carried it. New resources and redeploys reopened the gap every day.

A mandatory tag holds when the thing that creates resources carries it: Terraform, CloudFormation, launch templates, backup plans. The gaps are almost always derived resources nobody declares, like volumes, snapshots, backups and log groups.

Fix the creator, then bulk-tag what exists.

#AWS #FinOps #Tagging #CloudGovernance #Terraform

**First comment**: "[link]"

## Contextual Notes

- Tagging cluster: tag-at-the-source (this one), validate-gap-list-before-mailing, tag-policy-required-key-gotchas, central-tagging-role-traps, plus no-single-aws-source-sees-untagged and cost-allocation-tags-no-history from the other batch.
- Distribute this one on its own. It carries the main lesson and the r/FinOps text already folds in the gap-list point.
- Suggested spacing: this post first, then one combined r/aws text post for tag policies plus the tagging role two weeks later (see tag-policy-required-key-gotchas). Do not post the other cluster items separately.
