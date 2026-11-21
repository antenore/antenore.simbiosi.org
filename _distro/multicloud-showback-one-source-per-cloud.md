# Distribution Template: One ownership source per cloud for multicloud showback

**Source**: 2026-12-18-multicloud-showback-one-source-per-cloud.md
**Words**: ~290 | **Code blocks**: 0 | **Tone**: design choice with numbers
**Original research**: No
**Priority**: low
**Status**: Ready for review

## Hacker News

HN: skip. Internal FinOps design choice, too narrow.

## Reddit

### r/FinOps

**Text post:**

Title: Classifying multicloud spend by owner: names and labels decayed, inventories held

Our multicloud dashboard needs a flag on every cost row: does this spend belong to our organization or to someone else on the same billing. Tags could not carry it, because nobody can make them mandatory across three clouds.

For GCP we first tried project names and an env label. Names covered 58% of spend, and 35 of 142 projects did not match the ownership list. The env label was provisioning metadata nobody maintained.

What worked was one source per cloud that someone already maintains for another reason:

- AWS: the BusinessUnit field of the account inventory, synced daily. A blank value lands as "Unclassified", which shows the gap.
- Azure: the subscription map the Azure team keeps for its own reporting. Our totals match theirs to the cent.
- GCP: the billing account id in a CASE expression.

Two checks we added: a monitor that counts unknown GCP billing accounts, because a new one would silently read as non-organization, and money totals before and after any change to the views. Row counts went up when the flag became a grouped column, which was correct. Enterprise support is billed on the payer, so it gets its own "Shared" value.

## LinkedIn

LinkedIn: skip. Covered better by the Reddit post; low general interest.

## Contextual Notes

- The post says "98 of 103 projects" for GCP agreement while the heuristic paragraph says 142 projects; the parent review flagged this as an open question. Do not quote the 98/103 figure until it is confirmed.
