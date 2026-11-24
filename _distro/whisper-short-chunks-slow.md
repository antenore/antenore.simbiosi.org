# Distribution Template: Whisper's Fixed 30-Second Window: Don't Cut Audio Too Short

**Source**: 2026-12-10-whisper-short-chunks-slow.md
**Words**: ~390 | **Code blocks**: 0 | **Tone**: measured gotcha + privacy
**Original research**: Yes
**Priority**: high
**Status**: Ready for review

## Hacker News

HN: yes. Original measured results (RTF, queue lag, CPU) plus a consent-first local transcription setup; a concrete, non-obvious trap.

## Reddit

### r/LocalLLaMA

**Text post:**

Title: Whisper is slow because of short chunks, not the model

Whisper always encodes a fixed 30-second window, whatever the input length. Cutting live audio on every pause gave chunks of ~8 words (3-4 s), and each one cost nearly as much as 30 s of audio. In a real call that meant 12 queued chunks, 1-2 minutes of lag, and CPU at 93 C. Merging chunks up to ~28 s fixed it.

Measured on CPU (faster-whisper, int8): small.en RTF 0.23, distil-large-v3 0.26, large-v3-turbo 0.30.

## LinkedIn

**Post:**

Live transcription felt slow and hot until I found the real cause: Whisper always encodes a fixed 30-second window, so short chunks cost nearly as much as full ones. Merging chunks fixed the lag and the hallucinations. Local, consent-first, zero-install capture on a locked-down laptop.

#Whisper #SpeechToText #Privacy

**First comment**: "[link]"
