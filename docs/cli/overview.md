---
id: overview
title: Exotel CLI
description: "Use Exotel from your terminal: place test calls, connect voice bots, manage numbers, call records, campaigns and SIP trunks, and set up Claude Code, Cursor or Codex, with one command-line tool (npm, Homebrew or a single file)."
sidebar_label: Overview & install
sidebar_position: 1
---

# Exotel CLI

`exotel` is Exotel's command-line tool. Use it to place a test call in a minute, put a voice bot on a phone call, manage numbers and SIP trunks, read call records and transcripts, and connect your AI coding agent (Claude Code, Cursor, Codex, VS Code, Windsurf, Claude Desktop) to Exotel.

```bash
npx exotel-cli init     # log in once and connect your coding agent
exotel call             # place a test call, step by step
```

## Install

| How | Command | Needs |
|---|---|---|
| **npm** | `npm install -g exotel-cli`, or run once without installing: `npx exotel-cli <command>` | Node.js 20+ |
| **Homebrew** (macOS, Linux) | `brew install exotel/tap/exotel` | Nothing else; includes tab-completion |
| **Single file** | Download `exotel-<version>-<os>-<arch>` from the [GitHub releases](https://github.com/exotel/ExotelMCP/releases) and put `exotel` on your `PATH` | Nothing else (macOS, Linux, Windows) |

If Homebrew can't find the formula yet, use npm: the formula and downloads appear with each GitHub release of the CLI.

Check it works:

```bash
exotel --version
exotel doctor
```

## Log in

```bash
exotel init     # login + connect your coding agents + install agent skills
exotel login    # login only
```

It asks for three values from your dashboard, **Settings → API Settings → API credentials** (only account Admins can see them):

| Your dashboard | Where to copy them from | Region to choose |
|---|---|---|
| `my.in.exotel.com` (Mumbai) | `https://my.in.exotel.com/<account_sid>/apisettings/site#api-credentials` | `in` |
| `my.exotel.com` (Singapore) | `https://my.exotel.com/<account_sid>/apisettings/site#api-credentials` | `sg` |

The CLI checks the values against the Exotel API before saving them to `~/.config/exotel/credentials.json` (readable only by you). Each API key has its own token: copy both from the same row.

For scripts and CI, use environment variables instead: `EXOTEL_ACCOUNT_SID`, `EXOTEL_API_KEY`, `EXOTEL_API_TOKEN`, `EXOTEL_API_BASE_URL`.

## What you can do

| Goal | Command |
|---|---|
| Place a test call (VoiceBot, App Bazaar flow or your own `wss://` bot) | `exotel call` → [Your first call](/docs/cli/first-call) |
| Put your own voice bot on a call | `exotel voice-ai connect --to … --stream-url wss://…` |
| Exotel-hosted VoiceBots: create, test, transcript | `exotel voicebot …` |
| Find, buy, route and release phone numbers | `exotel numbers …` |
| Call logs, details and recordings | `exotel calls …` |
| Outbound call campaigns | `exotel campaigns …` |
| SIP trunking in one command | `exotel trunk setup …` |
| Call control with the Legs API and ExoML | `exotel leg …`, `exotel bridge …`, `exotel exoml validate` |
| Which API should I use? What does this error mean? | `exotel ask "…"`, `exotel explain 408`, `exotel docs search …` |
| Connect Claude Code, Cursor, Codex… | `exotel init` → [Use with AI coding agents](/docs/cli/ai-agents) |
| Any other Exotel API or MCP tool | `exotel api GET /v1/Accounts/{sid}/…`, `exotel mcp call <tool> …` |

Every command and option: [Command reference](/docs/cli/commands).

## Friendly in a terminal, predictable in scripts

- **Readable output**: tables and plain answers in a terminal; JSON when piped or with `--json`.
- **Asks before every change**: anything that changes your account, costs money or rings a phone (calls, buying or releasing numbers, routing, campaigns). Read-only commands never ask. `--yes` skips the question in scripts; `--dry-run` shows the exact request without sending it.
- **Your token stays in one place**: `~/.config/exotel/credentials.json`, readable only by you, and it is only ever sent to Exotel over HTTPS. `exotel logout` deletes it.
- **Catches mistakes before anything runs**: `exotel numbers lsit` → *Did you mean: exotel numbers list*; an unknown option such as `--too` stops the command (*Did you mean --to?*).
- **Remembers defaults**: `exotel config set my-number +91…`, `exotel config set caller-id <ExoPhone>`.
- **Exit codes**: `0` ok, `1` error, `2` wrong usage, `3` needs confirmation, `4` not logged in.

## Tab-completion

Homebrew installs it for you. With npm:

```bash
exotel completion zsh > "${fpath[1]}/_exotel"                                        # zsh
exotel completion bash > ~/.exotel-completion.bash && echo 'source ~/.exotel-completion.bash' >> ~/.bashrc   # bash
exotel completion fish > ~/.config/fish/completions/exotel.fish                      # fish
```

## Update

```bash
npm install -g exotel-cli@latest    # npm
brew upgrade exotel                 # Homebrew
```
