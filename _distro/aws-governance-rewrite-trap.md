# Distribution Template: The rewrite that never ships

**Source**: 2026-12-02-aws-governance-rewrite-trap.md
**Words**: ~2300 | **Code blocks**: 0 | **Tone**: opinionated practitioner analysis, sourced
**Original research**: No
**Priority**: high
**Status**: Published 2026-12-02

## Hacker News

Link post. Title: "The rewrite that never ships: homegrown AWS compliance automation vs. the platform"

## Reddit

### r/aws

**Text post:**

Title: Security Hub CSPM is now managed with Organizations declarative policies. How many of you still run it from custom scripts?

On 13 November AWS made Organizations declarative policies the recommended way to manage Security Hub CSPM across an organization. The previous recommended model, central configuration, dates from November 2023. A few days later Config got managed conformance packs that AWS maintains per framework.

Two practical points if you plan the move:

- Declarative policies and central configuration are mutually exclusive, and the first declarative policy that governs any account disables central configuration for the whole organization. A "test on one account" policy is an org-wide switch. Only a policy on an empty OU leaves it enabled. Test in a sandbox organization.
- There is a console import tool for the delegated administrator that converts configuration policies into declarative policies and attaches them to the same targets.

There is also a third group: estates that never adopted central configuration and still enable Security Hub through their own automation. If that is you, the import tool does not apply; you go straight to declarative policies. Has anyone migrated from a script baseline directly? What broke?

### r/devops

**Text post:**

Title: Rewriting custom compliance automation before adopting the managed service is how you never adopt it

Pattern I want to discuss: a team owns old custom governance code (enable Security Hub in new accounts, push Config rules, suppress findings with Lambda). The managed alternative exists, but the plan is to clean up the custom code first. The rewrite becomes the project, and the platform moves again before it ends.

On AWS the gap is concrete: Config Guard rules (2022) replaced per-check Lambdas, Security Hub automation rules (2023) replaced suppression Lambdas, central configuration (2023) and now Organizations declarative policies (Nov 2026) replaced the "enable everywhere" scripts, and Control Tower exposes 750+ managed controls even without a full landing zone.

The order that works: adopt the managed baseline, map each script to the feature it duplicates, keep custom code only for real gaps, and give every remaining script a decommission date. How do you inventory custom governance code against the managed catalog, and who in your org owns that decision?

## LinkedIn

Skip by default for this post. If used, news and migration gotcha only:

AWS changed the recommended way to run Security Hub across an organization twice in three years: central configuration in 2023, AWS Organizations declarative policies in November 2026. One gotcha: the first declarative policy that governs any account disables central configuration for the whole organization, so test in a sandbox organization.

#AWS #CloudSecurity #CloudGovernance

**First comment**: "[link]"

## Contextual Notes

- Strong search intent: "should I move to Security Hub declarative policies", "central configuration vs declarative policies", "custom Config rules vs conformance packs".
- Facts dated as of early December 2026; recheck the declarative policy and managed conformance pack pages before publishing.
