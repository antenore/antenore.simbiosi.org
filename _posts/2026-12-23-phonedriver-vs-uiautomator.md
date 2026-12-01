---
title: "phonedriver reads an Android screen in 9 ms, uiautomator takes 2 seconds"
layout: post
tags:
  - Android
  - AI agents
  - MCP
  - testing
category: blog
author: antenore
ai_assisted: true
description: "I measured phonedriver against adb uiautomator on an Android emulator and a React Native app. The speed claim holds, and its helper blocks uiautomator while it runs."
permalink: /phonedriver-vs-uiautomator/
excerpt: "phonedriver gives an AI agent an Android screen read in milliseconds instead of seconds. Measured on a second setup, with one trap for existing uiautomator scripts."
keywords:
  - phonedriver
  - uiautomator dump slow
  - android mcp server
  - ai agent android emulator
  - uiautomator exit 137
tech_entities:
  - phonedriver
  - Android
  - adb
  - UiAutomator
  - React Native
  - Model Context Protocol
original_research: true
code_density: low
updated_date: 2026-12-01
donation_context: "If phonedriver saves you time, its author has said help with costs matters more than help with time."
---

[phonedriver](https://github.com/hridaya423/phonedriver) is a young open source tool (Rust,
AGPL-3.0, first release on 10 November 2026) that lets an AI agent drive an Android or iOS device,
as an MCP server or from the command line. Its README says a screen read takes milliseconds where
`adb shell uiautomator dump` takes about two seconds. I measured it on another host and another app,
and the claim holds. If you already have uiautomator scripts, there is one trap.

I used phonedriver 0.1.7 from npm on a Linux x86_64 host, with an Android 16 (API 36) emulator and a
React Native app on its login screen. Each command ran from a Python script, one warm-up and then 20
runs. Times are p50 / p95 in milliseconds.

| Operation | phonedriver | adb |
|---|---|---|
| Read the screen | 8.9 / 11.0 (`snapshot`) | 1946 / 1952 (`uiautomator dump` + `cat`) |
| Screenshot | 10.5 / 20.2 (`screenshot -o`) | 156 / 162 (`exec-out screencap -p`) |
| Tap, then see what changed | 482 / 488 (`tap <text>`) | 3933 / 3939 (dump, find, `input tap`, dump) |

The screenshot row is not the same work. phonedriver saves one pixel per point, 411x914 here, and
adb saves the full 1080x2400. The tap was the app's language switch, and phonedriver's reply listed
each translated label as one `~ old → new` line. An agent needs that list, and with adb it takes
a second full dump.

The speed comes from a helper that stays on the device and keeps the accessibility connection open.
adb starts a new process and writes an XML file on every read.

While that helper runs, `adb shell uiautomator dump` is killed with exit code
137. Android gives the UiAutomation connection to one client at a time, and phonedriver holds it,
so uiautomator scripts on the same device stop working. `phonedriver daemon stop` frees the
connection. In 0.1.7 this was not documented. I reported it in
[issue #43](https://github.com/hridaya423/phonedriver/issues/43), and since 0.1.8 the uiautomation
line of `phonedriver doctor` says it.

`snapshot --audit` flags tap targets under 48x48 from the bounds the accessibility tree reports.
React Native's `hitSlop` enlarges the touch area without changing
those bounds, so some findings on an RN app can be false positives. Since 0.1.8 the audit output
says so after the small-target findings.

Before running it, I read the npm launcher. It downloads the release binary from GitHub and checks
its SHA-256. I pinned the version instead of running `npx -y phonedriver`, and I skipped
`phonedriver init`, which edits the MCP config of every agent it finds.

The project is young. In late November almost all of its ~700 commits came
from one author, with eight releases in eleven days, issues fixed the same day, merged pull requests
from outside contributors, and benchmarks published with raw data and method. There is no stable
channel yet. In #43 the author, hridaya423, wrote that a split into stable and experimental releases
comes after 0.1.8, and that security and maintenance updates will continue long term. Pin a version
until that channel exists.
