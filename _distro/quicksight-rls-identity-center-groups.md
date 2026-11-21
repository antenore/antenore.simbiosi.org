# Distribution Template: Use Identity Center groups as QuickSight row-level security

**Source**: 2026-12-16-quicksight-rls-identity-center-groups.md
**Words**: ~310 | **Code blocks**: 0 | **Tone**: how-it-works note
**Original research**: No
**Priority**: low
**Status**: Ready for review

## Hacker News

HN: skip. Too narrow.

## LinkedIn

LinkedIn: skip. Configuration detail with little interest outside QuickSight admins.

## Reddit

### r/aws

**Text post:**

Title: QuickSight RLS with Identity Center groups as GroupName

If QuickSight runs in Identity Center mode, Identity Center groups appear in QuickSight as groups and work as GroupName in an RLS rules dataset.

We had one RLS row per person in a CSV. Onboarding was manual, usernames had to match the SSO login case exactly, and sharing per person ran into the 100-identity share limit. We already had three groups per account (Administrator, PowerUser, ReadOnly), so a daily Lambda now writes one rule row per group with its account id. A small hand-kept file covers the users who see everything.

Things to know:

- Access has two parts. Membership of the reader group lets you open the dashboard. A rule row decides which rows you see. A group with no rule row gives an empty dashboard, and a rule row without the group gives nothing.
- The QuickSight ADMIN role does not bypass RLS.
- RLS is per dataset and matches on column name, so a dataset keyed on another column needs its own rules dataset.
- Check every dataset behind a dashboard has RLS before you share it with the reader group.
- A user who disappears from QuickSight with no DeleteUser in CloudTrail was removed upstream in Identity Center.

## Contextual Notes

- Pairs with the Identity Center permission set posts if someone asks about governing groups.
