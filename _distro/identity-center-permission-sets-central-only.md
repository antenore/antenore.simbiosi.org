# Distribution Template: Identity Center permission sets are central-only

**Source**: 2026-11-21-identity-center-permission-sets-central-only.md
**Words**: ~530 | **Code blocks**: 1 | **Tone**: design note with catches
**Original research**: No
**Priority**: high
**Status**: Ready for review

## Hacker News

HN: skip. AWS governance detail, better discussed on r/aws.

## Reddit

### r/aws

**Text post:**

Title: Stopping the permission set pile-up in IAM Identity Center

Account owners can't edit Identity Center permission sets. They live in the management account (or the delegated admin account), so every access nuance becomes a central ticket and, over time, one more group and permission set to recertify.

The model we moved to: one read-only permission set for everyone, plus an inline allow to switch into roles the account admins create, scoped to a name prefix:

```
{
  "Effect": "Allow",
  "Action": "sts:AssumeRole",
  "Resource": "arn:aws:iam::*:role/elevated-*"
}
```

The baseline uses ViewOnlyAccess. ReadOnlyAccess stays out because it reads data (S3 objects, DynamoDB rows, logs).

Catches we hit:

- With an account principal in the trust policy, the allow in the permission set is required.
- A zero-policy permission set only works if each trust names the exact `AWSReservedSSO_<permission-set>_<suffix>` role, and the suffix changes when the role is recreated.
- To tell people apart inside one group, key the trust on `aws:userid`, which ends with the session name.
- Role chaining caps the switched session at one hour.
- A pre-filled switch role link means users never touch the API.
- A restricted group next to a full admin group enforces nothing until full admin is removed.

### r/sysadmin

Skip. The audience overlap with r/aws is high and the content is AWS-only.

## LinkedIn

**Post:**

An AWS account owner can't edit an IAM Identity Center permission set. Every access nuance becomes a central ticket, and over time a new group to recertify.

The alternative: one view-only permission set for everyone, plus the right to switch into roles that account admins create and name in their own trust policies. The central team manages one group, the same everywhere. Owners manage their roles without a ticket.

It only improves least privilege once the full admin group goes away. Measure that overlap before claiming the benefit.

#AWS #IAM #IdentityCenter #LeastPrivilege

**First comment**: "[link]"

## Contextual Notes

- The counts in the post (permission sets, groups, accounts) are placeholders. Don't repeat them on social, they invite "which company" questions.
- Pairs with readonly-access-reads-data (26-11) and permission-set-trust-grants-the-whole-group (12-01). Post the Reddit text after 26-11 is live, so the ReadOnly remark can link there in a comment if asked.
