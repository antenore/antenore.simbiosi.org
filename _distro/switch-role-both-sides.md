# Distribution Template: Switch Role fails when only one side was fixed

**Source**: 2026-11-20-switch-role-both-sides.md
**Words**: ~470 | **Code blocks**: 1 | **Tone**: short incident story
**Original research**: No
**Priority**: low
**Status**: Ready for review

## Recommendation

Don't distribute alone. "Cross-account AssumeRole needs both the trust policy and the identity policy" is well known to the r/aws audience, and the story part is the internal ticket. Bundle it with permission-set-trust-grants-the-whole-group (12-01): that post covers the same kind of grant and has the stronger lesson. At most, add one line there: "and test the caller's side in the same change, or the half-fix hides for months".

## Hacker News

HN: skip.

## Reddit

Skip as a standalone post.

## LinkedIn

Skip as a standalone post.

## Contextual Notes

- If someone asks in a thread about Switch Role failing after a trust policy fix, the post is a fair link to give in a comment.
