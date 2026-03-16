# Distribution Template: ARIA: Governing AI Participation in Software Development

**Source**: 2025-03-06-aria-blog-post.md
**Words**: ~901 | **Code blocks**: 3 | **Tone**: technical, practitioner
**Original research**: Yes (ARIA is the author's own open-source project)

## Core Message

ARIA (Artificial Intelligence Regulation Interface & Agreements) is a framework for defining granular policies about how AI tools interact with your codebase. Think `.gitignore` for AI participation: path-based allow/deny rules, predefined models from GUARDIAN (maximum restriction) to PARTNER (maximum AI autonomy), and IDE integration for Cursor and Windsurf. Built from real governance experience, with honest caveats about what it doesn't enforce.

## Hacker News

**Title**: ARIA: A .gitignore-Style Framework for AI Code Participation Policies

**Submission**: Link post to GitHub repo (https://github.com/antenore/ARIA).

**Comment talking points**:
- The core idea: YAML policies that define per-path allow/deny rules for AI actions (suggest, review, generate, modify, commit)
- Five policy models from GUARDIAN (AI can barely read) to PARTNER (AI contributes freely with oversight)
- Honest limitations: nothing enforces `require: human_review` today. You need to wire enforcement yourself.
- Path conflict precedence is undocumented. If `/src/` allows full autonomy and `/src/security/` denies modification, the spec doesn't say which wins.
- IDE integration is generate-once, paste manually. No live sync.
- The AWS IAM analogy is useful for explaining the concept but breaks down quickly (no conditions, no evaluation logic, no NotAction)

**Prepare for**:
- "This is just a YAML file" - Fair. The value is the standard, not the complexity.
- "How is this different from .cursorrules?" - ARIA is IDE-agnostic and generates IDE-specific configs.
- "Nobody will adopt this" - Fair. It's early. Standards start somewhere.
- "AI doesn't respect these rules anyway" - Correct today. ARIA provides the policy layer, enforcement is separate.

## Reddit

### r/programming

**Text post:**

**Title: I built a policy framework for controlling AI participation in codebases (YAML-based, IDE-agnostic)**

I work in cloud governance and noticed we have no equivalent of IAM policies or SCPs for AI code assistants. Every AI tool has its own config format, and most teams either let AI do everything or nothing.

So I built ARIA: path-based YAML policies that define what AI can and can't do in your codebase.

How it works:
- Define defaults: `allow: [suggest, review, read]`, `deny: [modify, generate, commit]`
- Override per path: blog content gets more AI freedom, config files and security code get locked down
- Five preset models: GUARDIAN (AI barely reads), OBSERVER, ASSISTANT, COLLABORATOR, PARTNER (full autonomy with oversight)
- Generate IDE-specific rules for Cursor and Windsurf with `ariacli ide rules --ide cursor`

What it doesn't do (and I want to be upfront about this):
- Nothing enforces `require: human_review`. If your CI/CD doesn't check for it, AI commits freely. ARIA is a governance framework, not a gatekeeper.
- Conflicting path policies have no documented precedence. `/src/` allowing full autonomy and `/src/security/` denying modification: which wins? Not specified yet.
- IDE integration is manual. Generate once, paste into your IDE config. No live sync.

The IAM/SCP analogy works for explaining the concept to people who know AWS, but ARIA is much simpler: no conditions, no evaluation logic, just path-based allow/deny.

The repo is on GitHub. I'm using it on my own blog as a first real-world test. Feedback welcome.

### r/artificial

**Text post:**

**Title: How do you decide which parts of your codebase AI tools should be allowed to modify?**

Most teams I talk to either give AI assistants full access to their codebase or don't use them at all. There's no middle ground because there's no standard way to define granular AI participation policies.

I built a framework called ARIA to solve this. It's a YAML-based policy format where you define per-path rules for what AI can do: suggest, review, read, generate, modify, commit. Each with explicit human oversight requirements.

Example: AI can generate draft blog posts and suggest improvements, but can't modify configuration files or commit anything without human review. Security-sensitive paths are locked to human-only.

Five preset models from maximum restriction to maximum AI autonomy. Works with Cursor and Windsurf (generates IDE-specific config files).

The honest limitation: nothing enforces these policies today. ARIA defines what should happen, your CI/CD pipeline has to actually check. It's governance, not a gatekeeper.

Curious how others are handling this. Are you defining formal policies for AI participation, or is it ad-hoc?

## LinkedIn

**Post** (link goes in first comment, NOT in body):

How does your team decide which parts of the codebase AI tools can modify?

Most organizations I've worked with have no formal policy. AI assistants either get full access or none. There's no `.gitignore` equivalent for AI participation.

I built ARIA to fill that gap. It's a YAML-based framework that defines per-path rules for AI actions: what it can suggest, review, generate, or modify. Five preset models from "AI can barely read the code" to "full autonomy with human oversight."

Coming from cloud governance (SCPs, IAM policies), the parallel was obvious. Codebases need the same granular permission model for AI that cloud environments need for users.

The honest caveat: ARIA defines policy, not enforcement. If your CI/CD pipeline doesn't check for human review, the policy is just documentation. That's intentional: governance frameworks set the rules, tooling enforces them.

The project is open source on GitHub. I'm using it on my own projects and looking for feedback.

#AI #Governance #OpenSource #DevOps #SoftwareEngineering

**First comment**: "ARIA repo with documentation and template policies: [link]"

## Contextual Notes

- High-priority distribution target: novel concept, author's own project
- The .gitignore analogy is the hook: everyone understands it immediately
- Honest caveats (no enforcement, no path precedence) differentiate from typical "look at my project" posts
- The cloud governance background adds credibility
- Author: 25+ years IT, currently Kyndryl cloud governance, ARIA creator
