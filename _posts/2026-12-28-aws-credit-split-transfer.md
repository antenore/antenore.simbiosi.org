---
title: "Splitting an AWS credit across accounts: what the new transfer feature does"
layout: post
tags:
  - AWS
  - billing
  - credits
  - AWS Organizations
category: blog
author: antenore
ai_assisted: true
description: "AWS now lets the management account split a credit and transfer the pieces to member accounts. A transferred credit has no monthly cap, and the split changes credit IDs and descriptions."
permalink: /aws-credit-split-transfer/
excerpt: "A promotional credit stuck on the payer account can now be split and moved to member accounts. Check what the split does to the original, and why a monthly amount means repeating the split and transfer every month."
keywords:
  - aws split credit
  - aws transfer credit to member account
  - aws credit sharing
  - promotional credit payer account
  - SplitCredit TransferCredit
tech_entities:
  - AWS Billing
  - AWS Organizations
  - AWS Lambda
  - boto3
original_research: false
code_density: low
updated_date: 2026-12-01
donation_context: "If this saved you a support case, consider a small contribution."
---

A promotional credit redeemed on an AWS Organizations management account used to stay there. If
credit sharing was off, it covered only the payer's own usage, which is usually small. Since
mid-November 2026 the management account can split a credit into new credits and transfer them to
member accounts, from the Billing console or the API (`SplitCredit` and `TransferCredit`, which
need boto3 1.44.10 or later).

I used it to give several member accounts a fixed share of one credit. The documented
rules: only the management account transfers, each new credit is at least $100, the new amounts
add up exactly to the remaining balance, a credit family can be split up to 100 times, a split
can't be undone, and a transferred credit can be transferred again, back to its old owner
included. Both API calls take a dry run flag. Run it right before each real call, with a
`clientToken`, and check what it returns.

Observed on one real run, so treat it as one data point:

- The original credit drops to a balance of zero and is shown as expired. Its end date is
  rewritten to the time of the split.
- The new credits get new credit IDs, returned in the order of the portions. Anything that refers
  to the old ID (budgets, alerts, scripts) needs updating.
- Each new credit takes the description you gave its portion. The original description, the
  promotion name, is gone, so use the portion description to say which account it is for.
- End date and eligible products carry over. Sharing stays off.
- A transfer keeps the credit ID. The estimated amount did not move right after the transfer.

Be careful with a request like "X per month for account A". A transferred credit has no monthly cap. It
pays the owner's eligible charges until it runs out. A monthly amount means someone splits and
transfers again every month, and unused amounts pile up. Ask why the business wants it monthly.
If it is a chargeback, a fixed and predictable reduction per account, monthly transfers are the
right design. If not, and the accounts spend more than their share anyway, one transfer in the same
proportions gives the same money with no recurring job.

The other option is to turn credit sharing on. Sharing is activated per account.
After the owner, a shared credit goes to the account with the highest spend, with no cap per
account. Credit-level sharing by Cost Category narrows which accounts can use it and says nothing
about how much each gets. One heavy account can burn the whole credit. Fixed amounts per account
exist only through split and transfer.

The docs don't say whether a credit transferred late in the month covers the receiving account's
usage from earlier in that month. Check the next invoice before you promise anyone a number.
