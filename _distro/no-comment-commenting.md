# Distribution Template: No-Comment: Adding GitLab Support to a Static Comments Service

**Source**: 2025-03-07-no-comment-commenting.md
**Words**: ~908 | **Code blocks**: 4 | **Tone**: technical, practical
**Original research**: Yes (author's own GitLab implementation + security fix)

## Core Message

Staticman is dead. No-Comment is a Cloudflare Worker replacement that creates PRs/MRs from comment form submissions. It only supported GitHub. I forked it, added GitLab support, fixed an open redirect vulnerability, and contributed it upstream. No JavaScript on the client side, full moderation via merge requests, comments stored as data files in your repo.

## Hacker News

**Title**: No-Comment: A Cloudflare Worker Comment System for Static Sites (Now with GitLab)

**Submission**: Link post.

**Comment talking points**:
- Staticman is abandoned. No-Comment reimplements the concept as a Cloudflare Worker.
- I added GitLab support (the original only did GitHub) and fixed an open redirect vulnerability.
- Zero client-side JavaScript. Form POST to Cloudflare Worker, Worker creates MR, merge to publish.
- The redirect URL validation was missing entirely: any URL was accepted, potential phishing vector.
- Production issues: no rate limiting out of the box, emails stored in plaintext (fixed in follow-up post), abandoned branches pile up.

**Prepare for**:
- "Just use Disqus/Giscus" - Privacy. No third-party JS. Comments in your repo.
- "Staticman still works" - The hosted instance is down. Self-hosting requires a Node.js server. This is a Cloudflare Worker.

## Reddit

### r/selfhosted

**Text post:**

**Title: I built GitLab support for a Cloudflare Worker-based comment system (no JS, no third-party services)**

I run a Jekyll blog on GitLab Pages and wanted comments without Disqus, Giscus, or any third-party JavaScript. Staticman was the gold standard for this but it's been abandoned.

Found No-Comment by Geoff Williams: a Cloudflare Worker that accepts form submissions and creates pull requests with comment data files. Elegant, simple, and it runs on Cloudflare's free tier.

Problem: it only supported GitHub. My blog is on GitLab.

So I forked it and added GitLab support. The implementation needed:
- GitLab API client for creating branches, committing files, and opening merge requests
- Handling GitLab's project IDs (numeric vs URL-encoded paths: use numeric, trust me)
- Updated type system and configuration

While I was in there, I also noticed the redirect handling accepted any URL after comment submission. Open redirect vulnerability. Fixed that with domain allowlisting.

How it works in practice:
1. User fills out a form (name, email, message)
2. Form POSTs to my Cloudflare Worker
3. Worker creates a branch, commits a JSON data file, opens a merge request
4. I review and merge. Comment appears on next build.

No JavaScript required on the blog itself. Full moderation control. Comments are just files in my repo.

Things I learned running it in production:
- No rate limiting: a script could create hundreds of MRs. Add Cloudflare Turnstile or KV-based rate limiting.
- Emails are stored in plaintext in your repo. I built encryption for this (separate post).
- Rejected comments leave orphan branches. Clean them up periodically.
- GitLab URL-encoded project paths are fragile. One wrong encoding and MR creation fails silently. Use numeric IDs.

The PR to upstream is merged. Fork is at github.com/antenore/no-comment.

### r/webdev

**Text post:**

**Title: Zero-JS comment system for static sites using Cloudflare Workers (Staticman replacement)**

If you're running a static site (Jekyll, Hugo, 11ty) and want comments without third-party JS or a server, here's an approach that works:

A Cloudflare Worker receives form submissions and creates pull/merge requests with comment data files in your Git repo. When you merge, comments appear on the next build.

The project is No-Comment (originally by Geoff Williams, I added GitLab support). It runs on Cloudflare's free tier.

The architecture:
- HTML form on your site (no JavaScript needed for basic functionality)
- Form POSTs to a Cloudflare Worker
- Worker creates a branch, commits a JSON file with the comment data, opens a PR/MR
- You review and merge

Why I prefer this over alternatives:
- **vs Disqus**: No third-party JS, no tracking, comments in your repo
- **vs Giscus**: Works with GitLab, not tied to GitHub Discussions
- **vs Staticman**: Staticman is abandoned. No-Comment is a Cloudflare Worker (no Node.js server needed)

The real gotcha: emails end up in plaintext in your repo. Anyone with access can see them. I built client-side RSA encryption to fix this (separate project).

## LinkedIn

**Post** (link goes in first comment, NOT in body):

Adding comments to a static site shouldn't require third-party JavaScript, a tracking pixel, or giving your readers' data to an ad company.

I built GitLab support for No-Comment: a Cloudflare Worker that turns form submissions into merge requests. When I approve a comment, it becomes a data file in my repository. No JavaScript on the client side. Full moderation control.

The privacy angle matters: your readers' comments and email addresses stay in your infrastructure, not in someone else's database.

While adding GitLab support, I also found and fixed an open redirect vulnerability in the original project. Contributed both upstream.

Running on Cloudflare's free tier. Zero ongoing cost.

#OpenSource #Privacy #WebDev #StaticSites #CloudflareWorkers

**First comment**: "Implementation details and production lessons: [link]"

## Contextual Notes

- Medium distribution priority: niche audience (static site operators) but strong content
- The privacy angle resonates well in current climate
- Follow-up post about email encryption adds depth
- Author: former Remmina maintainer (2014-2023), active open source contributor
