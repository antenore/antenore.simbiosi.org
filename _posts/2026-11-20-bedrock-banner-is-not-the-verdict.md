---
title: "The Bedrock AccessDenied banner is not the verdict"
layout: post
tags:
  - aws
  - Amazon Bedrock
  - IAM
  - CloudTrail
  - AWS Marketplace
category: blog
author: antenore
ai_assisted: true
description: "A model can answer in Bedrock while the Marketplace AccessDenied banner is on screen. Prove it with one real prompt."
permalink: /bedrock-banner-is-not-the-verdict/
excerpt: "CloudTrail showed no error on a stream that then failed. A one-word prompt was the only real proof."
keywords:
  - bedrock marketplace access denied
  - bedrock automatic model access
  - bedrock cloudtrail conversestream
  - aws bedrock model enable
  - bedrock marketplace subscribe scp
tech_entities:
  - Amazon Bedrock
  - AWS CloudTrail
  - AWS Marketplace
  - IAM
original_research: false
code_density: low
updated_date: 2026-11-20
donation_context: "If this saved you from chasing a banner that was not the real problem, consider a small contribution."
---

A model can answer in Bedrock while the red Marketplace AccessDenied banner is on screen. That
answer is not proof the model is enabled, and the banner is not proof it is blocked.

A colleague could not use Claude models in a sandbox account. Their playground showed this banner:

> Model access is denied due to IAM user or service role is not authorized to perform the required
> AWS Marketplace actions, aws-marketplace:ViewSubscriptions and aws-marketplace:Subscribe.

In the same screenshot the model had answered: Input: 8, Output: 39, 831 ms. Someone else said the
error was not linked to Marketplace access. I had to find out who was right.

CloudTrail fooled me first. A ConverseStream event with no errorCode looks like success. It only
means the request was routed. A model that was never enabled logged no error, then AccessDenied three
seconds later. Errors during a stream are not logged. I also quoted event times from the console as UTC, but the console
showed local time, one hour off. GetFoundationModelAvailability showed agreementAvailability AVAILABLE,
which only means the subscription exists, not that a call will succeed.

One real prompt settled it. I sent "hello" through the runtime API with a us. inference profile.
Haiku 5.5 answered at once. Haiku 4.5 showed the same banner on its first call, from an SCP-exempt
admin role, then answered on retry a few minutes later.

The AWS doc on automatic model access explains the pattern. The first call to a paid third-party
model starts the Marketplace subscription in the background, up to 15 minutes. During that window a
call can succeed and still show the banner. If the caller is denied aws-marketplace:Subscribe, the
subscription fails and later calls return AccessDenied.

The fix is to enable each model once per account with a principal that may subscribe, using
ListFoundationModelAgreementOffers and CreateFoundationModelAgreement. After that, normal roles
invoke without Marketplace permissions. Use the us. or global. profile, because a plain model ID
fails with "on-demand throughput isn't supported".

Prove a model works with one real prompt, sent from the role that will use it, at least 15 minutes
after the first call to that model. Keep CloudTrail for finding denials, and check the timezone
before you quote times to someone reading the same logs.
