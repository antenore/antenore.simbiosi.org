---
title: "Whisper's Fixed 30-Second Window: Don't Cut Audio Too Short"
layout: post
tags:
  - whisper
  - faster-whisper
  - speech-to-text
  - audio-processing
category: blog
author: antenore
ai_assisted: true
description: "Whisper always encodes a fixed 30-second window, so short audio chunks cost nearly as much as 30 seconds each."
permalink: /whisper-short-chunks-slow/
excerpt: "Tiny chunks felt like the fast path for live transcription, but Whisper's fixed 30-second encode window made them the slow path."
keywords:
  - whisper
  - faster-whisper
  - speech-to-text
  - audio chunking
  - live transcription
  - local transcription
  - privacy
tech_entities:
  - Whisper
  - faster-whisper
  - getDisplayMedia
  - AudioWorklet
  - WebSocket
original_research: true
code_density: low
updated_date: 2026-12-10
donation_context: "If this saves you a debugging session, small donations help keep the blog going."
---

Recording or transcribing other people is regulated in most countries: GDPR (EU), LGPD (Brazil), DPDP Act (India), and US states that require all-party consent; at work you usually also need your employer's approval. Announce it the way meeting tools do ("I'm taking notes with an assistant"), or don't run it. Not legal advice: check local law and policy.

Whisper always encodes a fixed 30-second window, whatever input length you give it. I found this the hard way: cutting on every pause produced chunks of about eight words, three to four seconds each, and every one cost nearly as much as thirty seconds of audio. That's the lesson. Merge queued chunks up to about 28 seconds instead of cutting short.

The goal was live notes from a call on a locked-down laptop with no admin or installs, audio never leaving the machine and nothing recorded by default. Browser getDisplayMedia with systemAudio "include" captures the call audio with zero install; the operator's own microphone is left out. An AudioWorklet downsamples to 16 kHz int16, pushes samples over WebSocket to a Linux server, and faster-whisper feeds rolling notes to a small LLM every ~45 seconds while a larger LLM, running headless, reads your own documents and produces flags, questions, and a recap.

Measured on CPU only (Ryzen 7 laptop APU, 8 threads, int8, 33-second English sample, beam 1): small.en reached RTF 0.23, distil-large-v3 0.26, large-v3-turbo 0.30. All faster than real time on paper. The fixed 30-second window breaks that math in practice. In a real call, 12 short chunks queued, lag grew to one or two minutes, and the CPU sat at 93 C. The short chunks also hallucinated: the initial_prompt glossary echoed back as text, foreign-script garbage, repeated words.

The fix: merge queued chunks to ~28 seconds, cut only on a pause after at least 8 seconds, and hard cut at 25 seconds on the quietest frame. Pass the glossary as a natural sentence, not a "Glossary:" list. Drop segments with compression_ratio >= 2.4 or avg_logprob <= -1.0.

Status as of 2026-11-24: deployed, but observed for only one minute of a call, unverified at scale. I'd treat it as a strong hypothesis, not settled.
