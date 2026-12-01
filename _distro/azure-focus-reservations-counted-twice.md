# Distribution Template: Azure FOCUS exports count each reservation twice

**Source**: 2026-12-21-azure-focus-reservations-counted-twice.md
**Words**: ~330 | **Code blocks**: 2 | **Tone**: practitioner gotcha
**Original research**: No
**Priority**: low
**Status**: Ready for review

## Hacker News

HN: skip. Too niche for a link post.

## Reddit

### r/AZURE

**Text post:**

Title: FOCUS export: count reservations by order GUID, not CommitmentDiscountId

If you count reservations in a Cost Management FOCUS export with count(DISTINCT CommitmentDiscountId), check the result. In the export I looked at, the number came out about twice too high and half the "commitments" had zero cost.

Usage rows carry the full id, .../reservationOrders/<order>/reservations/<guid>. Purchase rows (the monthly installments) and Adjustment rows carry the same path cut after reservations/, with no reservation GUID. The two sets never overlap, so every reservation is counted twice.

Extracting the order GUID with regexp_extract(lower(CommitmentDiscountId), 'reservationorders/([0-9a-f-]+)', 1) and grouping on it gave one row per reservation, all with a cost, and the totals did not change.

The export also has no reservation end date. Start plus x_SkuTerm (months) is the estimate. For old orders the reservation name often holds the purchase date.

One export, one billing account. Has anyone seen the same split?

### r/FinOps

**Text post:**

Title: Renewal lists from Azure FOCUS data can be twice as long as they should

Building an "expiring in 180 days" view for procurement from an Azure FOCUS export, half the rows showed $0 commitments. The money totals were fine, which is why it took a while to notice.

Cause: CommitmentDiscountId differs between usage rows (full reservation id) and purchase/adjustment rows (id cut before the reservation GUID). A distinct count sees both. Grouping by the reservation order GUID fixes the count without changing any cost.

Quick check for your own data: compare count(DISTINCT CommitmentDiscountId) with the count by order. If they differ, your renewal and "expiring soon" numbers are inflated.

## LinkedIn

**Post:**

If your Azure reservation renewal list comes from a FOCUS export, check how it counts reservations.

In the export I worked with, usage rows and purchase rows carry different CommitmentDiscountId values for the same reservation. A distinct count doubled the number of commitments, and half of them showed zero cost. The totals were right, so no check on money caught it.

Grouping by the reservation order GUID gives one row per reservation. The query is in the post.

#FinOps #Azure #FOCUS

**First comment**: "[link]"

## Contextual Notes

- Same audience as the FinOps hub post (2026-12-07). Do not post both in the same week.
