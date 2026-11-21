# Distribution Template: A trust on an SSO permission set grants the whole group

**Source**: 2026-12-01-permission-set-trust-grants-the-whole-group.md
**Words**: ~440 | **Code blocks**: 0 (one inline condition) | **Tone**: security finding, plain
**Original research**: No
**Priority**: high
**Status**: Ready for review

## Hacker News

HN: skip. The lesson is specific to IAM Identity Center and fits r/aws better than a general audience.

## Reddit

### r/aws

**Text post:**

Title: Trusting an AWSReservedSSO_* role grants everyone on that permission set

Pattern I found in a cross-org temporary grant: the target role trusted `aws:PrincipalArn` with ArnLike `AWSReservedSSO_<permission set>_*` from the source account, and the permission set got an inline sts:AssumeRole on the target role. It worked for the requester, so it looked done.

The permission set was assigned to a group of several dozen people. Identity Center creates one IAM role per permission set per account, shared by everyone assigned. The role ARN carries no user or group identity, so a condition on aws:PrincipalArn matches the whole group.

To scope it to one person, add a condition on aws:userid, which ends with the session name (usually the user's email for SSO):

`StringLike aws:userid "*:jane.doe@example.com"`

Functional tests don't catch this, because the requester's switch works. Check the assignment list of the permission set before you trust its role.

### r/sysadmin

**Text post:**

Title: "Temporary access for one person" via AWS SSO can be access for a whole group

If you hand out cross-account AWS access by trusting an Identity Center permission-set role, check who else is assigned to that permission set. The IAM role behind it is shared by everyone assigned, so the trust applies to all of them.

In my case the grant was meant for one requester and reached a group of several dozen, with Billing and Savings Plans policies on the target role. The per-person fix is a condition on aws:userid (it ends with the user's SSO session name). We made it a mandatory step in the procedure.

## LinkedIn

**Post**:

A cross-account trust that names an AWS SSO permission-set role is a trust on everyone assigned to that permission set.

IAM Identity Center creates one IAM role per permission set per account. Everyone assigned shares it, and the role ARN says nothing about which user is behind the session. So a temporary grant for one person, written as a trust on that role, also reaches the rest of the group.

The per-person key is aws:userid, which ends with the session name. And before trusting an SSO role, check the permission set's assignment list. The requester's own test passes either way.

#AWS #IAM #IdentityCenter #CloudSecurity #LeastPrivilege

**First comment**: "[link]"

## Contextual Notes

- Same switch-role topic as readonly-access-reads-data and switch-role-both-sides. Post one per week, not the same day.
- Keep it to the facts in the post. Do not add details about who the requester was or how long the grant stayed open.
