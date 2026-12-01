# Distribution Template: Splitting an AWS credit across accounts

**Source**: 2026-12-28-aws-credit-split-transfer.md
**Words**: ~520 | **Code blocks**: 0 | **Tone**: practitioner report on a new AWS feature
**Original research**: No (observations from one real run, labelled)
**Priority**: high
**Status**: Ready for review

Check before posting: the last paragraph of the post may have been updated after the 7 December
invoice check. Align the "docs don't say" sentence below with it.

## Hacker News

HN: skip. AWS billing detail, low general interest.

## Reddit

### r/aws

**Text post:**

Title: Split/transfer credits to member accounts: notes from a real run

AWS added self-service split and transfer for credits in mid-November: the management account can split a credit into new credits and move them to member accounts (console, or SplitCredit / TransferCredit with boto3 1.44.10+). Useful if a promo credit landed on the payer with sharing off.

What I saw doing it once:
- The original credit goes to zero, shows as expired, and its end date is rewritten to the split time.
- The new credits get new IDs and take the description you give each portion. The original description (the promo name) is gone. Budgets or scripts that point to the old ID need updating.
- End date and eligible products carry over, sharing stays off.
- Transfer keeps the credit ID.

Two things people get wrong. A transferred credit has no monthly cap: "X per month per account" means splitting and transferring every month. And turning on credit sharing does not give fixed amounts: after the owner, the credit goes to the highest-spend account, and Cost Category sharing only limits which accounts.

Use the dry run flag before each real call. Splits can't be undone; transfers can be moved again.

Open question I haven't seen documented: does a credit transferred late in the month cover the receiving account's usage from earlier that month?

### r/FinOps

**Text post:**

Title: "Give each account X per month from the credit" means a split and transfer every month

With the new AWS split and transfer feature you can move parts of a credit from the payer to member accounts. A transferred credit has no monthly limit: it pays the account's eligible charges until it runs out.

So a monthly amount per account means a person (or a job) splits and transfers again every month, and unused amounts accumulate. Ask why the business wants it monthly. If it's chargeback, a predictable reduction per account, monthly transfers make sense. If it's just a way to spread money and the accounts spend more than their share anyway, one transfer in the same proportions does the same with no recurring work.

Credit sharing isn't an alternative for fixed amounts: after the owning account, a shared credit goes to the highest-spend account with no per-account cap.

## LinkedIn

**Post:**

AWS now lets the management account split a credit and transfer the pieces to member accounts. Promotional credits that used to sit unused on the payer can finally reach the accounts that spend.

Two notes from a real run. The split expires the original credit and creates new IDs, so anything that tracks the old ID breaks. And a transferred credit has no monthly cap, so "X per month per account" is a recurring process you have to own.

#AWS #FinOps #CloudCost

**First comment**: "[link]"

## Contextual Notes

- Do not mention the credit amount, promotion name or how it was obtained.
