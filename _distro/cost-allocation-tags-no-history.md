# Distribution Template: Cost allocation tags have no history

**Source**: 2026-11-20-cost-allocation-tags-no-history.md
**Words**: ~410 | **Code blocks**: 0 | **Tone**: short gotcha with the reporting fix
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

HN: skip. Single AWS billing gotcha.

## Reddit

### r/FinOps

**Text post:**

Title: Don't send tag compliance mails from CUR in the month you activate the tag

A cost allocation tag only appears on CUR line items generated after activation. Lines from before stay untagged. If your dashboard computes tag status per line item, a resource that the owner tagged the day before activation shows as untagged for the whole month.

We saw it right after activating a partner tag: the dashboard reported hundreds of untagged resources on one account, while a live read showed 91% of that "untagged" cost already carried the tag.

What we changed on the reporting side:

- take each resource's status from its latest line item and apply it to the month;
- add a "not seen since activation" state;
- report the share of cost carrying the tag as a separate measure, meaningful from the next full month.

For outreach in an activation month, use a live tag read or latest-line status.

### r/aws

**Text post:**

Title: Cost allocation tag backfill and what it can't fix

StartCostAllocationTagBackfill (management account, Billing -> Cost allocation tags -> Backfill tags) goes back up to 12 months, once per 24 hours. It only adds the tag where the resource carried it at usage time. Usage from before the owner tagged the resource stays untagged.

Combined with the fact that newly activated cost allocation tags only appear on CUR lines generated after activation, per-line CUR tag status is misleading for the month a tag is activated or fixed. A live read through the Resource Groups Tagging API, or the latest line item per resource, gives the current state.

## LinkedIn

**Post:**

The day you activate an AWS cost allocation tag, every older CUR line stays untagged.

Our dashboard told owners they were non-compliant the day after they had tagged everything. A live read showed 91% of the "untagged" cost already carried the tag. Backfill helps only where the resource already had the tag at usage time.

In the month a tag is activated, measure "is it tagged now", and keep the monthly cost share for the next full month.

#FinOps #AWS #CostAllocation #Tagging

**First comment**: "[link]"

## Contextual Notes

- Part of the tagging cluster: no-single-aws-source-sees-untagged, validate-gap-list-before-mailing, tag-policy-required-key-gotchas, central-tagging-role-traps, tag-at-the-source. Space them at least a week apart, or bundle the Reddit posts.
- The tag key in the post is an example pattern. Don't discuss the partner program in comments.
