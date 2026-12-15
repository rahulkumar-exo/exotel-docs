---
id: changelog
title: Changelog
description: "Exotel API changelog — monthly updates, new features, and platform improvements."
sidebar_label: Changelog
sidebar_position: 3
---

# Changelog

Track all API changes, new features, deprecations, and improvements to the Exotel platform.

:::tip Stay Updated
Bookmark this page and check back regularly to stay informed about changes that may affect your integration.
:::

---

## December 2026

### Dec 15, 2026 — Exotel CLI 0.3.0 {#exotel-cli-0-3-0-dec-2026}

**Product:** Exotel CLI · **Availability:** all accounts

- Security update. Upgrade with `npm install -g exotel-cli@latest` or `brew upgrade exotel`; versions before 0.3.0 are deprecated.
- `exotel events listen` needs a secret path or Basic auth before it accepts events.
- `exotel mcp proxy` connects only to Exotel hosts. `EXOTEL_ALLOW_CUSTOM_HOST` is removed; use `--allow-custom-host` for other commands.
- `exotel doctor` warns when an agent config still runs a version older than 0.3.0.

**Docs:** [Exotel CLI](/docs/cli/overview) · [Troubleshooting](/docs/cli/troubleshooting)

### Dec 8, 2026 — Exotel CLI 0.2.0 {#exotel-cli-0-2-0-dec-2026}

**Product:** Exotel CLI · **Availability:** all accounts

- Calls, voice bots, ExoPhones, campaigns and recordings from the terminal, with JSON output and `--dry-run` on billed actions.
- `exotel init` connects Claude Code, Cursor, Codex, VS Code, Windsurf and Claude Desktop to the Exotel MCP server and installs 16 Exotel agent skills. Agent configs hold no API token.
- Install with `npm install -g exotel-cli`, `brew install exotel/tap/exotel`, or a [single-file binary](https://github.com/exotel/ExotelMCP/releases/latest) for macOS, Linux or Windows. Always install the latest version.

**Docs:** [Exotel CLI](/docs/cli/overview) · [Set up your AI agent](/docs/cli/ai-agents) · [Command reference](/docs/cli/commands)

### Dec 8, 2026 — Developer docs for AI assistants {#ai-ready-docs-dec-2026}

**Product:** Developer documentation

- Three quickstarts: [first call](/docs/getting-started/quickstart-first-call), [voice bot](/docs/getting-started/quickstart-voice-bot) and [get a number](/docs/getting-started/quickstart-get-a-number).
- [OpenAPI specs](/docs/getting-started/openapi-specs) for Voice, SMS, ExoPhones and Campaigns.
- [`llms.txt`](https://developer.exotel.com/llms.txt) and [`llms-full.txt`](https://developer.exotel.com/llms-full.txt) for AI assistants, and [`/.well-known/mcp.json`](https://developer.exotel.com/.well-known/mcp.json) to find the MCP server.

### Dec 7, 2026 — Exotel MCP server: call control with the Legs API and ExoML {#mcp-call-control-dec-2026}

**Product:** Exotel MCP server (`https://mcp.exotel.com/mcp`) · **Availability:** call control needs a Legs-enabled ExoPhone (contact Exotel support)

- 7 new tools: `exotel_legs_call_bot`, `exotel_legs_dial`, `exotel_legs_action`, `exotel_legs_get`, `exotel_legs_bridge_create`, `exotel_legs_inbound_guide` and `exotel_events_endpoint_guide`.
- AI agents can dial and answer calls, send ExoML actions (`StartStream`, `Say`, `Gather`, `Hangup`, …), bridge legs and put any WebSocket bot on a live call.

**Docs:** [MCP server](/docs/mcp-server/overview) · [Tools reference](/docs/mcp-server/tools-reference) · [Legs API](/docs/legs/overview) · **MCP launch post:** [Exotel MCP: make phone calls and send SMS through your AI](https://exotel.com/build/exotel-mcp-your-ai-can-now-make-phone-calls)

---

## May 2026

### May 24, 2026 — SIP Trunking: credential (digest) authentication {#sip-digest-auth-may-2026}

**Product:** Dynamic SIP Trunking

- SIP Digest Authentication as an alternative or addition to IP allowlisting (ACLs), so Voice AI platforms without fixed IPs can connect a trunk.
- New endpoints: `POST` and `GET` on `/trunks/{trunk_sid}/credentials`, and `PUT` on `/trunks/{trunk_sid}/credentials/{id}`.

**Docs:** [Dynamic SIP Trunking API](/docs/sip-trunking/dynamic-sip-trunking) · **Release post:** [Credential auth for SIP trunking is live](https://exotel.com/build/ip-allowlisting-was-slowing-us-down-credential-auth-for-sip-trunking-is-live)

### May 24, 2026 — AgentStream: Connect Voice AI API {#connect-voice-ai-may-2026}

**Product:** AgentStream

- One API call places an outbound call and streams its audio both ways to your bot's `wss://` URL, with no App Bazaar flow to set up.

**Docs:** [Connect Voice AI API](/docs/agentstream/connect-voice-ai) · [WebSocket protocol](/docs/agentstream/websocket-protocol) · **Release post:** [One API call. Your AI bot is on the phone.](https://exotel.com/build/one-api-call-your-ai-bot-is-on-the-phone)

---

## February 2026

### Feb 16, 2026 — Developer Documentation Upgrade

**New Features:**
- Interactive **API Console** ("Try It") on key API reference pages — test endpoints directly from the docs
- **Multi-language code tabs** with persistent language selection across pages
- **Error Code Dictionary** — centralized reference for all HTTP and application-level error codes
- **Webhooks & Callbacks Hub** — consolidated documentation for all webhook payloads
- **Changelog** page (this page)

**Improvements:**
- Copy button on all code blocks
- Consolidated navigation into 3 dropdown menus (APIs, Products, SDKs & Tools)
- Ask AI search powered by Anthropic for natural-language documentation queries

---

## January 2026

### Jan 2026 — Gen AI APIs

**New:**
- **ExoVoice Analyze API** — AI-powered voice call analysis and transcription
- **ExoMind Tasker API** — Automate workflows with AI-driven task execution

---

## December 2025

### Dec 2025 — WhatsApp Enhancements

**New:**
- **WhatsApp Payment Messages** (India) — Send and receive payments via WhatsApp
- **WhatsApp Flows** — Interactive multi-step forms within WhatsApp

**Improvements:**
- Bulk WhatsApp messaging with dynamic templates

---

## November 2025

### Nov 2025 — Voice v3 API

**New:**
- **Voice v3 API** — Next-generation voice API with enhanced call detail records
- **Voice Log Download** — Bulk download call logs with filtering
- **Active Stream Monitoring** — Real-time monitoring of active call streams

---

## October 2025

### Oct 2025 — Contact Center v6

**New:**
- **Contact Center v6 API** — Major update with improved agent management
- Token-based authentication for Contact Center APIs
- Agent presence monitoring API
- Bulk contact upload with CSV validation

---

## September 2025

### Sep 2025 — SMS Campaigns

**New:**
- **SMS Campaign API** — Create and manage bulk SMS campaigns
- Campaign analytics and detailed reporting

**Improvements:**
- Bulk SMS now supports up to 1,000 numbers per request

---

## August 2025

### Aug 2025 — Lead Assist (GreenVN)

**New:**
- **GreenVN API** — Virtual number allocation for lead management
- Automatic number recycling and reallocation

---

## July 2025

### Jul 2025 — WebRTC SDK

**New:**
- **IP-PSTN WebRTC SDK** — Browser-based voice calling
- Application and user management APIs
- Device management for WebRTC endpoints

---

## June 2025

### Jun 2025 — ExoVerify

**New:**
- **ExoVerify API** — OTP verification via missed call (zero-cost verification)

---

## Earlier Releases

### Voice v2 (CCM) API
- Agent-to-customer calling with user context
- Dual-channel recording support
- SIP URI and user ID based routing

### Voice v1 API
- Connect Two Numbers (click-to-call)
- Connect to Flow (IVR)
- Outgoing Call to Flow
- Number Metadata API
- StatusCallback webhooks

### SMS API
- Send SMS with DLT compliance
- Bulk SMS (static and dynamic)
- URL shortening for SMS links

### ExoPhones API
- Purchase, list, and manage virtual phone numbers
- Assign numbers to call flows

### Heartbeat API
- ExoPhone health monitoring
- Webhook-based alerts for connectivity issues

---

:::note About This Changelog
This changelog covers API and platform changes. For documentation improvements, check the [GitHub commit history](https://github.com/rahulkumar-exo/exotel-docs/commits/main). Dates for earlier releases are approximate.
:::
