---
title: "Azure FOCUS exports count each reservation twice"
layout: post
tags:
  - Azure
  - FOCUS
  - FinOps
  - reservations
category: blog
author: antenore
ai_assisted: true
description: "In an Azure FOCUS export, usage rows and purchase rows carry different CommitmentDiscountId values for the same reservation. Count by reservation order instead."
permalink: /azure-focus-reservations-counted-twice/
excerpt: "A distinct count of CommitmentDiscountId in an Azure FOCUS export doubles the number of reservations and leaves half of them at $0. Group by the reservation order GUID."
keywords:
  - azure focus export reservations
  - CommitmentDiscountId
  - count azure reservations
  - finops hub commitments
  - reservation renewal report
tech_entities:
  - Microsoft Azure
  - FOCUS
  - FinOps hub
  - Azure Cost Management
  - Amazon Athena
original_research: false
code_density: medium
updated_date: 2026-12-01
donation_context: "If this kept a renewal report honest, consider a small contribution."
---

Count Azure reservations in a FOCUS cost export with `count(DISTINCT CommitmentDiscountId)` and you
get about twice the real number. About half of the rows show zero committed cost. The money totals
stay right, so nothing looks broken.

I ran into it while building a renewals view for procurement on top of a FinOps toolkit hub
(version 0.11), fed by a Cost Management FOCUS export. A list of commitments expiring in the next
180 days came back with about half of its rows at $0.

The id is the problem. In the export I checked (one billing account, November 2026), usage rows of
a reservation carry the full path:

```
.../reservationOrders/<order-guid>/reservations/<reservation-guid>
```

Purchase rows (the monthly installments, with BilledCost above zero and EffectiveCost at zero) and
Adjustment rows carry the same path cut after `reservations/`, with no reservation GUID. The two
sets never overlap, so a distinct count sees every reservation twice: once from its usage, once
from its billing.

Group by the order GUID instead. In Athena:

```sql
SELECT
  regexp_extract(lower(CommitmentDiscountId),
                 'reservationorders/([0-9a-f-]+)', 1) AS reservation_order,
  min(ChargePeriodStart)                              AS first_seen,
  sum(CASE WHEN ChargeSubcategory IN ('Used Commitment', 'Unused Commitment')
           THEN EffectiveCost ELSE 0 END)             AS commitment_cost
FROM focus_costs
WHERE lower(CommitmentDiscountId) LIKE '%/reservationorders/%'
GROUP BY 1
```

After the change every reservation had a cost, and the totals did not move, because the cut rows
carry an EffectiveCost of zero.

A renewal list also needs an end date, and the export has none. Estimate it as the start plus
`x_SkuTerm`, which is in months. For orders older than your data, the first month you see is not
the purchase date. The reservation name often contains the purchase date and is a better start.

This is one export from one billing account. To check yours, compare the distinct count of
`CommitmentDiscountId` with the count by order. If they differ, you have the same split.
