# Distribution Template: Why SilverBullet's rich copy silently fails over plain HTTP

**Source**: 2026-11-30-silverbullet-rich-copy-secure-context.md
**Words**: ~220 | **Code blocks**: 0 | **Tone**: self-hosting gotcha
**Original research**: No
**Priority**: low
**Status**: Ready for review

## Hacker News

HN: skip. Narrow self-hosting tip; better as a Reddit text post.

## Reddit

### r/selfhosted

**Text post:**

Title: SilverBullet's "copy rich text" does nothing over plain HTTP, and why

SilverBullet's "Clipboard: Export Rich Text" command silently fails if you open it over plain HTTP on a LAN. The export calls navigator.clipboard.write([...]), and browsers only expose that in a secure context (HTTPS or localhost). No error shows in the UI.

Fixes: a Chromium flag for that exact origin, an SSH local forward to http://localhost:3000, or HTTPS in front of it.

## LinkedIn

**Post:**

SilverBullet's "copy rich text" command silently does nothing when the editor is served over plain HTTP. The export needs navigator.clipboard.write, which browsers only expose on HTTPS or localhost, and the UI shows no error. One browser flag or an SSH tunnel fixes it.

#SilverBullet #SelfHosted #BrowserSecurity

**First comment**: "[link]"
