# Distribution Template: The Bedrock AccessDenied banner is not the verdict

**Source**: 2026-11-20-bedrock-banner-is-not-the-verdict.md
**Words**: ~490 | **Code blocks**: 0 | **Tone**: debugging story, short
**Original research**: No
**Priority**: high
**Status**: Ready for review

## Hacker News

HN: skip. Narrow AWS console behaviour, better on r/aws.

## Reddit

### r/aws

**Text post:**

Title: Bedrock shows the Marketplace AccessDenied banner while the model answers

A model in the Bedrock playground answered (Input: 8, Output: 39, 831 ms) with the red banner on screen: "Model access is denied due to IAM user or service role is not authorized to perform the required AWS Marketplace actions".

What I learned debugging it:

- A ConverseStream event in CloudTrail with no errorCode only means the request was routed. Errors during a stream are not logged. A model that was never enabled logged no error, then returned AccessDenied three seconds later.
- GetFoundationModelAvailability returning agreementAvailability AVAILABLE means the subscription exists. It doesn't mean a call will succeed.
- With automatic model access, the first call to a paid third-party model starts the Marketplace subscription in the background, up to 15 minutes. In that window a call can succeed and still show the banner. If the caller is denied aws-marketplace:Subscribe, the subscription fails and later calls return AccessDenied.

The fix: enable each model once per account with a principal allowed to subscribe (ListFoundationModelAgreementOffers, CreateFoundationModelAgreement). After that, normal roles invoke without Marketplace permissions. Use a us. or global. inference profile, because a plain model ID fails with "on-demand throughput isn't supported".

To check that a model works, send one real prompt from the role that will use it, at least 15 minutes after the first call.

### r/ClaudeAI

**Text post:**

Title: Using Claude on Amazon Bedrock: why the AccessDenied banner can appear on a working model

If you run Claude models through Bedrock in an account with restricted Marketplace permissions: the first call to each model starts a Marketplace subscription in the background, which can take up to 15 minutes. During that time the playground can show the AccessDenied banner while the model still answers. If the role is denied aws-marketplace:Subscribe, the subscription fails and later calls are denied.

Enable each model once per account with a role that may subscribe (CreateFoundationModelAgreement). Then normal roles can call it. Call through a us. or global. inference profile: the plain model ID fails with "on-demand throughput isn't supported".

## LinkedIn

**Post:**

A Bedrock model answered a prompt while the console showed a red AccessDenied banner. Two people had two opposite explanations.

CloudTrail didn't settle it: a streaming call with no errorCode was only routed, and errors during the stream aren't logged. The AWS doc on automatic model access did. The first call to a paid third-party model starts the Marketplace subscription in the background, up to 15 minutes, and a call can succeed in that window.

Enable each model once per account with a principal that may subscribe. Then test with one real prompt from the role that will use it.

#AWS #AmazonBedrock #IAM #CloudTrail

**First comment**: "[link]"

## Contextual Notes

- Keep the colleague out of the story in comments. No account or org details.
- Expect questions on SCPs: the post only says the retry came from an SCP-exempt admin role. Don't add more.
