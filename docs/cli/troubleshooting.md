---
id: troubleshooting
title: Exotel CLI Troubleshooting
description: "Fix common Exotel CLI problems: login 401, wrong region, command not found, MCP not connecting in your agent, Legs/ExoML errors, and what a call status or error code means."
sidebar_label: Troubleshooting
sidebar_position: 5
---

# Troubleshooting

Start with:

```bash
exotel doctor        # credentials, Exotel API, MCP server, detected agents
exotel whoami        # which account and region you are using
```

| Symptom | Cause and fix |
|---|---|
| `command not found: exotel` | Not installed globally. Run `npm install -g exotel-cli`, or prefix commands with `npx exotel-cli` |
| `Unknown command "balance,"` | A punctuation mark was copied with the command. The CLI suggests the right one |
| `Exotel rejected these credentials (HTTP 401)` | Key and token are from different rows, the key isn't active, or the region is wrong. Copy both from the same row in **Settings → API Settings**, then check `my.in.exotel.com` → `in`, `my.exotel.com` → `sg` |
| Saved login ignored | `EXOTEL_*` environment variables override the saved login. Check with `env \| grep ^EXOTEL_` |
| `Confirmation required` (exit code 3) | The action changes your account or costs money, and there's no terminal to ask. Add `--yes` once you're sure, or `--dry-run` to preview |
| `Refusing to send your Exotel credentials to …` | The API domain or `EXOTEL_MCP_URL` isn't an `https://*.exotel.com` / `*.exotel.in` address. Fix the region (`exotel whoami`); for a self-hosted MCP server set `EXOTEL_ALLOW_CUSTOM_HOST=1` |
| `--stream-url … is invalid` with `ws://` | Call audio must be encrypted: use your bot's `wss://` URL |
| `Unknown option --…` | A mistyped option. Nothing was sent; use the suggested spelling |
| Call ends as `no-answer`, `busy` or `failed` | `exotel explain <status>`, then `exotel calls get --call-sid <sid> --details` |
| Legs API `401` code `1010` | The API key has no Legs access: use the LP-enabled key from Exotel support |
| Legs API `503` code `1012` | The caller number isn't an LP number |
| Silence on a Legs call | An action was sent before `leg_answered`. Send it after that event (the CLI's `--listen` mode does this) |
| Your bot never gets a connection | The `wss://` URL isn't reachable from the internet, or the path is wrong |
| Agent shows the Exotel MCP server as failed | See [Use with AI coding agents](/docs/cli/ai-agents#if-the-agent-cant-reach-exotel) |
| Any status or error code | `exotel explain <code or word>`, e.g. `exotel explain 408`, `exotel explain 1012` |

Still stuck? Run the failing command with `--json` and send the output (it never contains your token) to Exotel support.
