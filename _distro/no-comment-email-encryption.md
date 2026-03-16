# Distribution Template: Enhancing No-Comment with Email Encryption

**Source**: 2025-03-08-no-comment-email-encryption.md
**Words**: ~1727 | **Code blocks**: 5 | **Tone**: technical, security-focused
**Original research**: Yes (author's implementation of client-side RSA encryption for comment system)

## Core Message

Static site comment systems store emails in plaintext in your Git repo. I implemented client-side RSA encryption using the Web Crypto API: emails are encrypted in the browser before submission, stored encrypted in GitLab, and only decrypted server-side (AWS Lambda) when needed for notifications. The August 2025 update solves the problem where encrypted emails broke Akismet spam detection.

## Hacker News

**Title**: Client-Side RSA Encryption for Static Site Comment Emails (Web Crypto API)

**Submission**: Link post.

**Comment talking points**:
- Problem: static site comments store emails as plaintext JSON files in Git repos
- Solution: encrypt email in browser with RSA-OAEP (Web Crypto API), decrypt server-side only for notifications
- Architecture spans GitLab Pages, Cloudflare Workers, AWS Lambda, AWS Parameter Store, AWS SES
- August 2025 update: Akismet was flagging encrypted emails as spam. Fix: temporary decryption in Worker for spam check, store encrypted.
- Caveats: no key rotation mechanism, Web Crypto API not available in older browsers (fails silently to plaintext), RSA-OAEP padding fallback debugging is painful

**Prepare for**:
- "Overkill for a blog" - Maybe. But the plaintext email problem is real for any static site with comments.
- "Just use a database" - Then it's not a static site anymore.
- "The public key is in the HTML" - Yes, that's how asymmetric encryption works.

## Reddit

### r/netsec

**Text post:**

**Title: Client-side RSA encryption for protecting emails in static site comment systems**

Static site comment systems (Staticman, No-Comment, similar) store comment data as JSON files in your Git repo. This includes email addresses in plaintext. Anyone with repo access can read them.

I implemented client-side encryption to fix this. The approach:

1. 4096-bit RSA keypair generated with OpenSSL
2. Public key embedded in client-side JavaScript
3. Browser encrypts the email field using Web Crypto API (RSA-OAEP, SHA-256) before form submission
4. Encrypted email stored in GitLab merge request as base64 blob
5. Private key stored in AWS Parameter Store
6. AWS Lambda (triggered by GitLab webhook on merge) decrypts email and sends notification via SES

Only the email field is encrypted. Name and message stay plaintext for display and moderation.

Interesting problem I hit 5 months later: after the upstream project added Akismet spam filtering, Akismet received base64 blobs instead of email addresses and flagged everything as spam. Fix: temporary in-memory decryption in the Cloudflare Worker for spam checking, then store the encrypted version. This means the private key now needs to be available in the Worker too, not just in Lambda.

Other caveats:
- No key rotation mechanism. Compromised key means all historical emails are readable. You'd need to regenerate, update HTML, update Worker secret. Past emails stay encrypted with old key.
- Web Crypto API isn't available in older browsers. The form still submits: emails just go through unencrypted. No user-facing warning.
- RSA-OAEP with 4096-bit key: max payload is 446 bytes. Fine for normal emails. Very long strings in the email field will cause silent encryption failure.
- Debugging decryption failures between OAEP and PKCS1 padding is painful: error messages don't indicate which padding was expected.

### r/privacy

**Text post:**

**Title: Protecting commenter emails on static sites with browser-side RSA encryption**

If you run a static site blog with a comment system, your readers' email addresses are probably stored in plaintext in your Git repository. Anyone with repo access (including bots scraping public repos) can harvest them.

I built a client-side encryption layer for the No-Comment comment system:

- Email is encrypted in the browser using the Web Crypto API before the form is submitted
- 4096-bit RSA key, RSA-OAEP padding
- Encrypted email stored in the Git repo (base64 blob)
- Only decrypted server-side when actually needed (email notifications)
- Name and message stay in plaintext (they're meant for public display anyway)

The result: even if someone gains access to the repository, email addresses are unreadable without the private key.

Limitations I want to be honest about:
- The public key is in your page source. That's by design (it's a public key), but there's no key rotation mechanism.
- Older browsers without Web Crypto API fall back to submitting plaintext emails. No warning to the user.
- The architecture spans multiple services (GitLab Pages, Cloudflare Workers, AWS Lambda, AWS Parameter Store). More moving parts means more potential failure points.

The code is open source and contributed upstream to the No-Comment project.

## LinkedIn

**Post** (link goes in first comment, NOT in body):

Static site comment systems have a privacy problem: email addresses are stored as plaintext JSON files in your Git repository.

I built client-side RSA encryption to fix this. Emails are encrypted in the browser using the Web Crypto API before form submission. The encrypted data is stored in GitLab. Decryption happens only server-side when needed for notifications.

Architecture: GitLab Pages + Cloudflare Workers + AWS Lambda + AWS Parameter Store.

An interesting challenge came 5 months later: the upstream project added Akismet spam filtering. Akismet received encrypted blobs instead of emails and flagged everything as spam. The fix: temporary in-memory decryption in the Worker for spam checking, keeping the encrypted version in storage.

The privacy guarantee: email addresses are never stored in plaintext anywhere in the pipeline after leaving the browser.

#Privacy #Encryption #WebSecurity #OpenSource #StaticSites

**First comment**: "Full implementation with Web Crypto API code, Lambda decryption, and the Akismet compatibility fix: [link]"

## Contextual Notes

- Medium-high distribution priority: novel technical solution with real privacy implications
- The Akismet conflict and resolution adds a real-world depth
- Pairs well with the No-Comment commenting post (distribute together or sequentially)
- Author: 25+ years IT, active open source contributor
