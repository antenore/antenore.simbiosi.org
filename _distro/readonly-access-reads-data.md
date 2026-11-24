# Distribution Template: AWS ReadOnlyAccess reads data

**Source**: 2026-12-08-readonly-access-reads-data.md
**Words**: ~330 | **Code blocks**: 0 | **Tone**: short practitioner warning, policy facts
**Original research**: No (live policy documents read during a permission set build)
**Priority**: high
**Status**: Ready for review

## Hacker News

**Title**: AWS ReadOnlyAccess reads S3 objects, DynamoDB rows and logs

**Submission**: Link post.

**First comment**: "I was building a low-privilege landing permission set and started from ReadOnlyAccess, because that is what everyone calls read-only. The live policy (version 192) includes s3:Get*, dynamodb:Scan, dynamodb:Query, logs:FilterLogEvents and athena:GetQueryResults. ViewOnlyAccess (version 49) has none of them and only lists and describes. If your access standard treats production data access as privileged, a group on ReadOnlyAccess is a privileged group."

**Prepare for**:
- "Everyone knows this" - Many do. Recertification still tends to pass a group named ReadOnly as harmless, because of the name.
- "ViewOnlyAccess is too limited to be useful" - It is the baseline. Data reads go into an elevated role that is reviewed like other privileged access.
- "Version numbers change" - Yes. Read the current policy document before you rely on it.

## Reddit

### r/aws

**Text post:**

Title: ReadOnlyAccess includes data reads, ViewOnlyAccess doesn't

I was setting up a landing permission set for a switch-role model: users sign in with low privilege and assume account-owned roles for anything more. The obvious baseline was ReadOnlyAccess plus sts:AssumeRole.

Then I read the live policy documents. ReadOnlyAccess (version 192) includes:

- s3:Get*
- dynamodb:Scan and dynamodb:Query
- logs:FilterLogEvents
- athena:GetQueryResults

So it reads objects, table rows, log content and query results. ViewOnlyAccess (version 49) has none of these. It lists and describes resources and stops there.

The baseline became ViewOnlyAccess plus sts:AssumeRole on a role-name prefix. Data reads moved into an explicit elevated role.

If you certify a group because it is called ReadOnly, check the actions in the policy first.

### r/sysadmin

**Text post:**

Title: Access review trap: AWS "ReadOnlyAccess" can read production data

If you do access recertification for AWS and your standard says any access to production data is privileged: the AWS managed policy ReadOnlyAccess counts as privileged.

It includes s3:Get* (object content), dynamodb:Scan and Query (table rows), logs:FilterLogEvents (log content) and athena:GetQueryResults. The name makes it easy to approve as harmless.

The AWS managed policy that only lists and describes is ViewOnlyAccess. That is the one I now use for a read-only SSO baseline. Anything that needs to read data gets a separate role that goes through the privileged review.

## LinkedIn

**Post**:

The AWS managed policy called ReadOnlyAccess reads data.

I was building a low-privilege SSO baseline and read the live policy before using it. It includes s3:Get*, dynamodb:Scan, dynamodb:Query, logs:FilterLogEvents and athena:GetQueryResults. That means S3 objects, table rows, log content and query results.

ViewOnlyAccess has none of those actions. It lists and describes resources.

If your access-review standard treats production data access as privileged, a group on ReadOnlyAccess is a privileged group, whatever its name says. Check the policy actions before you certify it.

#AWS #IAM #LeastPrivilege #AccessReview #CloudSecurity

**First comment**: "[link]"

## Contextual Notes

- Broadest audience of the IAM posts: useful to anyone doing AWS access reviews.
- Pairs with permission-set-trust-grants-the-whole-group (same switch-role model). Space them at least one week apart.
- Version numbers (192, 49) are from November 2026. Recheck before posting if it is much later.
