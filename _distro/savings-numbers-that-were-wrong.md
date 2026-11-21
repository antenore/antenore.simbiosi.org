# Distribution Template: The savings numbers were wrong and nothing threw an error

**Source**: 2026-11-18-savings-numbers-that-were-wrong.md
**Words**: ~450 | **Code blocks**: 0 | **Tone**: practitioner notes, list of definition errors
**Original research**: No
**Priority**: high
**Status**: Ready for review

## Hacker News

HN: skip. Too specific to FOCUS and AWS billing tables for a link post.

## Reddit

### r/FinOps

**Text post:**

Title: Savings math mistakes in a multicloud FOCUS view that returned no errors

Building a multicloud savings view, almost every first version of the numbers was wrong, and every query ran fine. The definitions we ended up with:

- Compute savings on usage rows only. Purchase rows carry the amortized commitment, and including them made Azure savings come out negative.
- Azure ListCost is 0 on commitment-based usage rows. Use the on-demand cost there, or realized savings are heavily understated.
- For AWS, list minus effective fails because public on-demand is below unblended on some lines. Public price minus amortized, plus private pricing discounts and credit lines, worked.
- Savings rate = savings / (effective + savings). Dividing by an under-populated list cost inflates it.
- Keep credits in their own bucket. They expire. A GCP account lost its grant overnight.
- Commitment potential (eligible on-demand spend) is an upper bound. Don't show it as savings.

What caught each mistake was a cross-check against a number someone else owns, never the query itself.

### r/aws

**Text post:**

Title: Two AWS cost data traps: Cost Optimization Hub sums and the summary view

Two things that overstated or understated our numbers without any error:

1. Cost Optimization Hub lists mutually exclusive alternatives per resource, for example Graviton migration and rightsizing on the same instance. A plain SUM of estimated savings overstated the total by about 25%. Keep the max per resource and current type.
2. The stock summary view drops every row with a NULL operation: credits, enterprise support, Savings Plan recurring fees, one-off fees. Read the raw cost table with NULL-safe filters instead.

Bonus QuickSight one: if a pie chart share looks wrong, check the Values well. An empty one silently becomes a count of rows. We had one cloud shown at 71% of spend when it was 3%.

## LinkedIn

**Post:**

Savings numbers go to management, so a wrong one costs credibility for months.

Building a multicloud savings view, almost every first attempt was wrong, and no query failed. Purchase rows made Azure savings negative. Azure list cost is 0 on commitment usage rows. Cost Optimization Hub alternatives summed to 25% more than reality. The stock summary view dropped credits and support fees.

The data was right every time. The definitions were wrong, and only a cross-check against a number someone else owns caught them.

#FinOps #FOCUS #AWS #Azure #CloudCost

**First comment**: "[link]"

## Contextual Notes

- First of the FinOps cluster. Related: billing-refresh-frequency-cost, spice-refresh-after-source, multicloud-showback-one-source-per-cloud.
- All money figures in the post are placeholders. Don't quote other figures in comments.
- Don't post on the same day as the r/aws post for cost-allocation-tags-no-history.
