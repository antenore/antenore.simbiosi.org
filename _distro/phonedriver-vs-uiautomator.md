# Distribution Template: phonedriver reads an Android screen in 9 ms, uiautomator takes 2 seconds

**Source**: 2026-12-23-phonedriver-vs-uiautomator.md
**Words**: ~550 | **Code blocks**: 0 (1 table) | **Tone**: measured review of a young OSS project
**Original research**: Yes (benchmark on an independent setup)
**Priority**: high
**Status**: Ready for review

Goal: visibility for a young open source project. Name it, link it, credit the author by GitHub
handle. Do not mention the author's age or the donation anywhere.

## Hacker News

Link post OK. Title: "phonedriver vs. uiautomator: an Android screen read in 9 ms instead of 2 s"

## Reddit

### r/androiddev

**Text post:**

Title: Measured phonedriver against uiautomator dump: 9 ms vs 1.9 s per screen read

phonedriver is a new open source tool (Rust, AGPL-3.0) that lets an AI agent drive an Android or iOS device through MCP or a CLI. Its README claims milliseconds where uiautomator dump takes seconds, so I measured it on my own setup: Linux host, Android 16 emulator, a React Native app.

p50, 20 runs each:
- screen read: 8.9 ms (snapshot) vs 1946 ms (uiautomator dump + cat)
- tap and see what changed: 482 ms vs 3933 ms (dump, find, input tap, dump)

The speed comes from a helper on the device that keeps the accessibility connection open.

One thing to know if you have existing uiautomator scripts: while the helper runs, uiautomator dump is killed with exit 137, because only one client gets the UiAutomation connection. "phonedriver daemon stop" frees it. Since 0.1.8, "phonedriver doctor" says this.

For React Native: the --audit small-target check reads accessibility bounds, so hitSlop is not seen and some findings can be false positives. The 0.1.8 output notes this too.

No stable channel yet; the author plans one after 0.1.8. I'd pin a version until then.

### r/reactnative

**Text post:**

Title: Driving a React Native app from an AI agent: phonedriver vs adb, measured

If you let an agent test your RN app on an Android emulator, plain adb costs about two seconds per screen read (uiautomator dump). phonedriver, a new open source MCP server and CLI, did it in about 9 ms on my setup, and a tap plus the list of what changed in under half a second.

The accessibility tree of an RN screen came out clean: roles, labels, password field masked. When I switched the app's language, the reply listed each changed label as one line instead of a full new dump.

Two RN-specific notes. The --audit check flags small tap targets from the accessibility bounds, and hitSlop does not change those, so expect some false positives (0.1.8 says so in the output). And while phonedriver runs, uiautomator dump stops working on that device; stop the daemon to get it back.

## LinkedIn

**Post:**

An AI agent driving an Android emulator through plain adb waits about two seconds every time it reads the screen.

phonedriver, a young open source project (Rust, AGPL-3.0), keeps a helper on the device and reads the screen in about 9 ms. I measured it on a different host and app than its author, and the numbers hold: roughly 200x on a screen read, 8x on a tap followed by what changed.

I also reported one trap for anyone with existing uiautomator scripts, and the author documented it in the next release within days.

Small projects like this one move fast and deserve users who report back.

#OpenSource #Android #AIagents #MCP

**First comment**: "[link]"

## Contextual Notes

- Possible follow-up comment in issue #43 with the post link, if Antenore wants the author to see it.
