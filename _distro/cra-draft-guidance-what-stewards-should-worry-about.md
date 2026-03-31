# Distribution Template: CRA Draft Guidance - Steward Gaps

**Source**: 2026-03-20-cra-draft-guidance-what-stewards-should-worry-about.md
**Words**: ~1500 | **Code blocks**: 0 | **Tone**: technical compliance, practitioner perspective
**Original research**: Yes (direct review of EC draft guidance, coordination with FreeBSD Foundation)
**Timing note**: Consultation deadline extended to April 13, 2026 (was March 31). More time for engagement.

## Hacker News

**Title**: I Read the EU's 75-Page CRA Draft Guidance. Here's What Open Source Stewards Should Worry About.

**Submission**: Link post.

**First comment**: "I reviewed the EC's CRA draft guidance as a volunteer with the FreeBSD Foundation. Four gaps that affect every open source steward: (1) the steward definition is tied to 'publishing' but most foundations don't publish, (2) the 24h vulnerability reporting clock has no guidance for stewards at all, (3) the three-tier steward model doesn't handle foundations that span tiers, (4) no deduplication step for upstream vulnerability reports. Consultation has been extended to April 13. The ORC WG cra-hub repo has the process for commenting."

**Prepare for**:
- "This only applies to the EU" - CRA applies to any software placed on the EU market. US foundations with EU users are affected.
- "Stewards can't be fined anyway" - True, but being outside the framework entirely (point 1) means no recognized role at all. Also, the clock-start ambiguity creates real operational risk.
- "Just hire lawyers" - Small foundations can't. That's why community review matters.

## Reddit

### r/opensource (POSTED 2026-03-20)

**Text post:**

This is something important for maintainers of FL/OSS. It might sound political at first, but it's regulation that directly affects how foundations and maintainers operate.

I spent many hours reviewing the European Commission's draft guidance for the Cyber Resilience Act. The 75-page document is supposed to clarify how the CRA applies to open source. Some of it does. Some of it creates new problems.

Four gaps I found:

1. The steward definition is built around "publishing" and "exercising primary control." Most foundations (FreeBSD, Apache, Python) steward their projects without being the publisher. Release engineering is often volunteer-run, separate from the foundation. If publishing becomes the test for stewardship, these foundations could fall outside the CRA framework entirely.

2. The 24h/72h vulnerability reporting clock (Art. 14) is explained entirely in terms of manufacturers and "its product." A steward doesn't have "a product" - they support software in thousands of products. There's no guidance at all for when the clock starts for stewards.

3. The three-tier steward model doesn't handle organizations that span tiers. A foundation that provides IT infrastructure AND employs engineers (which is most of them) doesn't fit neatly into one tier.

4. Manufacturers must report vulnerabilities upstream, but there's no step to check if the vulnerability is already known. For widely-embedded projects, this means duplicate reports flooding volunteer security teams.

The consultation deadline has been extended to April 13, 2026. If you work with an open source foundation, the ORC WG cra-hub repo (github.com/orcwg/cra-hub) has the draft and the process for commenting.

If there's interest, I can share an article I wrote about it.

### r/freebsd

**Text post:**

I've been volunteering with the FreeBSD Foundation's CRA readiness effort this week - reviewing the EC's draft guidance for how the Cyber Resilience Act applies to open source.

One thing that stood out: the guidance ties steward responsibility to "publishing" FOSS. But the Foundation doesn't publish FreeBSD. The Project publishes. Release engineering is volunteer-run (Colin and Baptiste). The Foundation employs developers, funds infrastructure, and supports the security team - but governance and releases are separate.

If the guidance makes publishing the test for being a steward, the Foundation could technically fall outside the definition. Anne Dickison (Deputy Director) helped me understand the exact boundaries: Foundation provides staff support to the security team but doesn't manage it. Foundation provides infrastructure but doesn't own the release process.

This matters for the CRA because the steward classification determines your obligations. Being outside it means no obligations but also no recognized role. Not ideal when you're the legal entity behind the project.

The other big gap: the 24h vulnerability reporting clock (Art. 14) has zero guidance for stewards. All the explanatory text is about manufacturers and "its product." When a vuln is found in FreeBSD, who is "aware"? The volunteer security team? The Foundation staff member on that team? The Foundation as an organization? The guidance doesn't say.

Consultation extended to April 13. Comments go through the ORC WG: github.com/orcwg/cra-hub

## LinkedIn

**Post** (link in first comment, NOT today - schedule for Monday morning):

I spent this week reviewing the European Commission's 75-page draft guidance for the Cyber Resilience Act, as a volunteer with the FreeBSD Foundation.

Four gaps that affect every open source steward:

The steward definition is tied to "publishing" FOSS - but most foundations don't publish. The FreeBSD Foundation employs developers and funds infrastructure, but releases are handled by volunteers under Project governance. If publishing becomes the legal test, these foundations fall outside the framework.

The 24-hour vulnerability reporting clock has no guidance for stewards. Every word of the explanation is framed around manufacturers and "its product." A steward doesn't have a product. They support software in thousands of products. When does the clock start?

The three-tier steward model is too vague. Real foundations span multiple tiers. The guidance doesn't say what happens then.

And upstream vulnerability reporting has no deduplication step. For widely-embedded projects, this means volunteer security teams drowning in duplicate reports.

Consultation deadline extended to April 13, 2026.

#CyberResilienceAct #OpenSource #CRA #FreeBSD #Compliance #EURegulation

**First comment**: "Full analysis with links to the ORC WG feedback channels: [link]"

**Timing**: NOT Friday afternoon. Schedule for Monday 8-10 CET. Policy content gets better engagement early week.

## Contextual Notes

- First CRA-focused post on the blog. Establishes Antenore as practitioner in this space.
- Framing: advocacy for foundations doing the work, not critique of the regulation itself
- The para 193 (clock start) finding is the most novel - not yet widely discussed
- All feedback goes through formal ORC WG channels, not directly to EC
- Foundation = hero. The gaps are in the guidance, not in how foundations operate.
- Do NOT rush LinkedIn. The post is online, the social push can wait.
