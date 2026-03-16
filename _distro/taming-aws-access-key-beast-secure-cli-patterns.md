# Distribution Template: AWS Access Keys and Implementing Secure CLI Access Patterns

**Source**: 2025-03-14-taming-aws-access-key-beast-secure-cli-patterns.md
**Words**: ~1480 | **Code blocks**: 6 | **Tone**: technical, practitioner
**Original research**: Yes (real-world SCP patterns + implementation data)

## Core Message

Long-lived IAM access keys are an architectural problem, not a compliance one. The fix: IAM Identity Center for human CLI access, SCPs to block IAM user CLI usage, and role-based auth for service accounts. Includes a real SCP policy, a before/after metrics table, and honest caveats about the aws:UserAgent condition approach.

## Hacker News

**Title**: Eliminating Long-Lived AWS Access Keys with SCPs and IAM Identity Center

**Submission**: Link post.

**Comment talking points** (post one as first comment):
- The SCP uses aws:UserAgent to detect CLI/SDK usage and restrict it to SSO roles only
- AWS themselves warn against relying on aws:UserAgent as a primary control, but as defense-in-depth it works
- Before/after data: access keys >90 days went from 75% to <5%, orphaned keys eliminated
- The real insight: most organizations treat this as a compliance problem (rotate keys!) when it's an architecture problem (eliminate keys)
- OIDC federation for CI/CD takes 2-3 hours per system, not the 15 minutes AWS docs suggest

**Prepare for**:
- "UserAgent can be spoofed" - Agree, AWS says the same. It's one layer in defense-in-depth.
- "Just use Vault" - Different problem. This prevents key creation, Vault manages existing secrets.
- "SCPs break Lambda/service roles" - Addressed in the article with exception patterns.

## Reddit

### r/aws (primary target)

**Text post:**

**Title: How we eliminated long-lived IAM access keys across 100+ accounts**

We ran an access key audit and found what you'd expect: keys older than 365 days, keys belonging to former employees, keys with admin privileges that nobody remembered creating.

The standard advice is "rotate your keys" and "audit quarterly." We did that for a year. It didn't work. New keys got created faster than we could audit them.

The fix was architectural, not procedural:

1. **IAM Identity Center for all human CLI access.** `aws configure sso` gives temporary credentials that expire in 4-8 hours. No long-lived keys needed.

2. **SCP to block IAM user CLI access.** The policy detects CLI/SDK usage via the aws:UserAgent condition and allows it only from SSO roles. Everyone else gets denied.

3. **Service accounts use roles, not keys.** Lambda execution roles, EC2 instance profiles, OIDC federation for CI/CD. The goal: zero IAM users with access keys.

The SCP approach has a big caveat: AWS explicitly warns that aws:UserAgent can be spoofed. We use it as one layer in a defense-in-depth strategy, not as the sole control.

Results after 6 months: access keys >90 days dropped from 75% to under 5%. Users with admin access keys: from 20+ to zero. Orphaned keys: eliminated.

The hardest part wasn't the technical implementation. It was convincing teams that `aws configure sso` isn't harder than copying access keys into ~/.aws/credentials. Once people tried it, nobody went back.

A few gotchas we hit:
- Short token lifetimes (under 2 hours) cause complaints. 4-8 hours is the sweet spot.
- The SCP broke a Lambda function because the team named their role `my-lambda-role` instead of `lambda-my-role`. Wildcard patterns in exceptions assume consistent naming.
- OIDC federation setup for GitHub Actions took 3 hours, not the 15 minutes the docs claim.
- Cross-account role assumption can bypass your SCPs depending on trust relationship configuration. Test explicitly in multi-account setups.

### r/netsec

**Text post:**

**Title: SCP-based approach to killing long-lived AWS access keys (with caveats)**

Sharing an approach I've used in enterprise environments to eliminate long-lived IAM access keys. The technique: an SCP that detects CLI/SDK usage via the aws:UserAgent condition and restricts it to IAM Identity Center roles only.

Before the obvious response: yes, AWS explicitly warns against relying on aws:UserAgent as a primary security control. The User-Agent string can be spoofed. This is defense-in-depth, not a standalone solution.

The architecture:
- Human CLI access: IAM Identity Center only. Temporary credentials, 4-8 hour sessions, MFA enforced.
- Service accounts: IAM roles everywhere. Instance profiles, execution roles, OIDC federation. No IAM users with access keys.
- Detection: CloudTrail alerting on access key creation events.
- Prevention: SCP blocks non-SSO CLI usage.

The SCP policy condition:
```json
"StringLike": {"aws:UserAgent": ["*aws-cli*", "*boto*", "*AWS*"]},
"StringNotLike": {"aws:PrincipalARN": ["arn:aws:iam::*:role/aws-reserved/sso.amazonaws.com/AWSReservedSSO_*"]}
```

The approach eliminates the "forgotten key" problem entirely. No key rotation needed if there are no keys to rotate.

Production caveats I discovered:
- Cross-account role assumptions may not respect the calling account's SCP.
- Service role exceptions require consistent naming conventions. One team breaking the pattern breaks the exception.
- "Automated key rotation" is recommended everywhere but the automation to actually do it (rotate, update consumers, validate, revoke old) is a project in itself. Most orgs don't have it.

Curious if others have implemented similar SCP-based controls and what edge cases they hit.

## LinkedIn

**Post** (link goes in first comment, NOT in body):

Your AWS organization probably has access keys older than some of your employees' tenure.

I've worked with organizations that tried to fix this with rotation policies and quarterly audits. It doesn't work. New keys get created faster than you can audit them.

The fix is architectural:
- IAM Identity Center for all human CLI/SDK access
- SCPs that block IAM user programmatic access entirely
- OIDC federation and IAM roles for service accounts

One SCP policy eliminated 75% of our long-lived access key problem overnight. Not rotation. Elimination.

The catch: the approach uses aws:UserAgent detection, which AWS themselves warn can be spoofed. It's defense-in-depth, not a silver bullet.

The bigger insight: access key sprawl is an architecture problem, not a compliance problem. Organizations that treat it as compliance (audit, rotate, repeat) never get ahead.

#AWS #CloudSecurity #IAM #CloudGovernance #DevSecOps

**First comment**: "Full implementation details, SCP policy, before/after metrics, and the gotchas I hit in production: [link]"

## Contextual Notes

- High-priority distribution target: directly relevant to AWS practitioners
- The aws:UserAgent caveat is honest and differentiates from the typical "just do this" blog post
- Before/after metrics table adds credibility
- Author: 25+ years IT, currently Kyndryl cloud governance
