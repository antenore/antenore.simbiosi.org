# Distribution Template: Codex CLI with DeepSeek, empty sub-agent task

**Source**: 2026-11-22-codex-deepseek-subagents-empty-task.md
**Words**: ~450 | **Code blocks**: 0 (inline config keys) | **Tone**: troubleshooting note, dated
**Original research**: No (synthesis of openai/codex#36586 plus a local reproduction)
**Priority**: high (time-limited: post only while #36586 is open)
**Status**: Ready for review

## Hacker News

HN: skip. A workaround for an open bug in one tool is too narrow for a link post.

## Reddit

### r/DeepSeek

**Text post:**

Title: Codex CLI sub-agents get an empty task with DeepSeek: cause and three workarounds

If you use the official DeepSeek one-command setup for OpenAI Codex CLI and your sub-agents start, read the workspace and say they have no task: the task never reaches them.

Codex puts the sub-agent task inside an `encrypted_content` block of an `agent_message` item. That item type is part of the OpenAI Responses multi-agent beta. DeepSeek ignores it, so the child sees an empty payload. The text in that block is not even encrypted, so there is nothing for DeepSeek to fix. The bug is in Codex (openai/codex#36586, open since August).

What works today:

1. `multi_agent_version: "v1"` on the DeepSeek entries in `~/.codex/models.json`. You lose `followup_task`, `send_message`, `list_agents` and `interrupt_agent`.
2. The patched `codex-ds` binary (CCanxue/codex-deepseek-subagent-fix). Keeps V2, installs next to normal codex, but it is Linux x86_64 only and based on Codex 0.147.0.
3. Separate `codex exec` processes per phase from a shell script. No sub-agent tools at all.

The catalog change only applies to threads created after a cold restart. Resumed threads keep v2. Test with a sub-agent that must reply exactly PROBE_OK before you trust a pipeline.

### r/ChatGPTCoding

**Text post:**

Title: Codex CLI: spawn_agent succeeds but the sub-agent never gets its task (non-OpenAI providers)

Silent failure worth knowing if you run Codex with a custom Responses provider such as DeepSeek. `spawn_agent` returns success, the sub-agent replies that it has no task, `followup_task` does the same, and nothing logs an error. A writer/reviewer pipeline just does nothing.

Cause: for providers that do not send `encrypted_function_args`, Codex classifies the call wrongly and wraps the plaintext task in an `encrypted_content` block of an `agent_message` item, which only OpenAI's backend understands. Root cause and a rollout are in openai/codex#36586.

A client-side fix exists as a patch posted in the issue (3 November) but is not merged, because the repo only takes PRs from collaborators. Until then: downgrade the model entry to `multi_agent_version: "v1"` and open a new thread, use a patched build, or orchestrate separate `codex exec` runs yourself. Each costs something: v1 drops the V2 messaging tools, the patched build lags upstream, `codex exec` means writing your own orchestration.

## LinkedIn

LinkedIn: skip. Too narrow for that audience; the Reddit communities are where people hit it.

## Contextual Notes

- Time-limited. Before posting, check `gh issue view 36586 -R openai/codex --json state`. If closed, update the post first and do not distribute the workaround.
- r/DeepSeek first, r/ChatGPTCoding at least a few days later, different text as above.
- If someone asks for details, the blog link goes in a reply comment.
- Tracked in `TODO.md` under "Tracked upstream issues".
