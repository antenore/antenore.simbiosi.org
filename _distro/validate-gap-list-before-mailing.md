# Distribution Template: Validate a Config-based gap list before you mail it

**Source**: 2026-11-25-validate-gap-list-before-mailing.md
**Words**: ~380 | **Code blocks**: 0 | **Tone**: short validation checklist
**Original research**: No
**Priority**: skip (bundled)

**Tagging cluster plan** (this note overrides the per-platform sections below if they conflict):
six posts on one tagging campaign, so at most two per platform, one week apart at least.
1. Week 1: `cost-allocation-tags-no-history` on r/FinOps and LinkedIn. Its r/aws text: skip.
2. Week 2: `no-single-aws-source-sees-untagged` on r/aws. Its r/FinOps and LinkedIn texts: skip.
3. Week 3: `tag-at-the-source` on r/FinOps and LinkedIn. Its r/aws text: skip.
4. Week 5: `tag-policy-required-key-gotchas` combined text on r/aws.
5. `validate-gap-list-before-mailing` and `central-tagging-role-traps`: no own post, reply links only.

**Status**: Ready for review

## Hacker News

HN: skip. Narrow AWS Config detail.

## Reddit

Bundled: the main point is folded into the r/FinOps text in `tag-at-the-source.md`. No separate post.

## LinkedIn

LinkedIn: skip.

## Contextual Notes

- Useful as a reply link when someone on r/aws asks why Config ARNs fail in the tagging API (`flow-log/` vs `vpc-flow-log/`, `eip-allocation/` vs `elastic-ip/`).
