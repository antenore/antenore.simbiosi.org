# Distribution Template: Linux Compose Key Sequences

**Source**: 2022-08-02-linux-compose-key-sequences.md
**Words**: ~4812 | **Code blocks**: 0 | **Tone**: reference
**Original research**: No (reference table, original source hermit.org is offline)

## Core Message

A complete reference table of Linux compose key sequences for entering accented characters, currency symbols, and special Unicode characters. The original source (hermit.org) went offline: this page serves as an updated mirror. Updated March 2026 with Wayland compatibility notes.

**Distribution priority**: Low. This is a reference page, not an article. But it has perennial search value and the original source is offline. Light distribution only.

## Hacker News

**Skip.** Reference table, not a discussion-worthy article.

## Reddit

### r/linux

**Text post:**

**Title: Complete Linux compose key sequence reference (the hermit.org table, updated for Wayland)**

The best compose key reference table I've ever used was on hermit.org. That site is offline now.

I've been maintaining an updated copy with Wayland compatibility notes. If you type in multiple languages or need special characters regularly, the compose key is faster than hunting through character maps.

Quick primer if you haven't used it:
- Set a compose key (Menu key works well) in your DE settings
- Press Compose, then a sequence: `Compose + = + C` gives you the Euro sign
- `Compose + " + a` gives you `a`, `Compose + ~ + n` gives you `n`, etc.

Wayland notes:
- GNOME on Wayland (45+) supports XKB compose natively
- Sway and wlroots compositors support it too
- Some Wayland compositors don't: check before assuming it works
- On i3/Sway, set it in config: `input * xkb_options compose:ralt`

Non-QWERTY layouts: the sequences use the character on the keycap, not the physical key position. So `Compose + a + "` still produces `a` on AZERTY, QWERTZ, or Dvorak.

The full table has currency symbols, math operators, accented characters for most European languages, and typographic marks.

I keep this bookmarked as a daily reference since I write in English, French, and Italian.

## LinkedIn

**Skip.** Too niche for LinkedIn.

## Contextual Notes

- Low distribution priority: reference content, not thought leadership
- Perennial SEO value: people search for compose key sequences
- The multilingual angle (EN/FR/IT) is authentic to the author
- Original source being offline gives this page preservation value
- Author: trilingual (EN/FR/IT), Swiss-based
