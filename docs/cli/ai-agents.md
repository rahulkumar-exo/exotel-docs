---
id: ai-agents
title: "Use Exotel from Claude Code, Cursor, Codex and Other AI Coding Agents"
description: "One command connects your AI coding agent to Exotel: exotel init registers the Exotel MCP server and installs Exotel agent skills in Claude Code, Cursor, Codex, VS Code, Windsurf and Claude Desktop."
sidebar_label: Use with AI coding agents
sidebar_position: 3
---

# Use with AI coding agents

```bash
npx exotel-cli init
```

This one command:

1. **Logs you in**: Account SID, API key and API token, checked against the Exotel API.
2. **Connects the Exotel MCP server** (`https://mcp.exotel.com/mcp`) to every agent it finds on your machine. Agents run `exotel mcp proxy`, a local relay that adds your saved credentials to each request, so **no agent config file contains your token**. It backs up each config file before changing it.
3. **Installs Exotel agent skills**: short guides that teach the agent the Exotel workflows. They cover setup, voice bots, AgentStream, call control with ExoML, numbers, SIP trunking, flow webhooks, call records, campaigns, Voice SDKs, debugging and conversation quality.

Then open your agent and ask in plain words:

- *"What is my Exotel balance and which phone numbers do I have?"*
- *"Connect my OpenAI Realtime bot to a phone call with Exotel and test-call +91…"*
- *"Create an Exotel VoiceBot that confirms tomorrow's appointment, then test-call +91…"*
- *"Why did my last call fail?"*

The agent asks you before anything that changes your account or costs money, such as a call.

## Pick your agent

| Agent | Command | Then |
|---|---|---|
| Claude Code | `exotel init --client claude-code --agent claude` | Start `claude`, type `/mcp` **inside Claude Code**: `exotel` shows connected |
| Claude Code, one project only | `exotel init --client claude-code --scope project --agent claude --project` | `.mcp.json` holds no credentials (only `exotel mcp proxy`); each developer runs `exotel login` |
| Cursor | `exotel init --client cursor --agent cursor` | Settings → MCP → enable `exotel` |
| Codex CLI | `exotel init --client codex --agent codex` | Restart Codex |
| VS Code (Copilot agent mode) | `exotel init --client vscode --no-skills` | Command palette → *MCP: List Servers* → start `exotel` |
| Windsurf | `exotel init --client windsurf --no-skills` | Refresh MCP servers |
| Claude Desktop | `exotel init --client claude-desktop --no-skills` | Quit and reopen Claude Desktop |

Skills only (no MCP): `exotel skill install`. Check everything: `exotel doctor`.

**Disconnect:** `exotel logout` deletes your saved credentials, removes Exotel from every agent config it set up, and blanks the token in old config backups (`--keep-agents` keeps the agent entries).

## Why agents work well with the CLI

- **Plain output in terminals, JSON for agents.** Output is JSON when piped or with `--json`. Errors are JSON too, with `error`, `code` and, where Exotel gives one, a `hint`.
- **No surprises.** Every action that changes your account, costs money or rings a phone needs `--yes` or a "y" (exit code `3` otherwise), including MCP tools: only read-only tools run without asking. `--dry-run` shows the exact request.
- **Wrong input stops early.** An unknown command or option is rejected with a suggestion before anything is sent.
- **Secrets stay out of commands and config files.** Tokens are never taken as command-line arguments (use the prompt, an environment variable or `--api-token-stdin`), never written to agent configs, and only ever sent to `*.exotel.com` / `*.exotel.in` over HTTPS.

## Without Node.js

Use [Homebrew or the single-file download](/docs/cli/overview#install), then run the same `exotel init`.

## If the agent can't reach Exotel

| Symptom | Fix |
|---|---|
| `/mcp` shows Exotel **failed**, "OAuth" or "client registration 404" | The agent has an old entry that points straight at the server without credentials. Run `exotel mcp install --client <your agent> --force` to switch it to `exotel mcp proxy` |
| Exotel **failed** with "not logged in" | The proxy found no saved login. Run `exotel login` in a terminal, then restart the agent |
| `exotel` works in one folder but not another | An older project-level entry overrides it. In Claude Code: `claude mcp remove exotel -s local` in that folder |
| `401` / "Exotel rejected these credentials" | Copy key and token from the same row in API Settings; check the region (`exotel whoami`) |

More: [Troubleshooting](/docs/cli/troubleshooting) · [MCP server](/docs/mcp-server/overview)
