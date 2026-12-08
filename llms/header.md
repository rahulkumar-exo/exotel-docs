# Exotel Developer Docs

> Exotel is a cloud communication platform (CPaaS) for India, Southeast Asia and the Middle East: programmable voice calls, phone numbers (ExoPhones), SMS, WhatsApp, SIP trunking, call recording and campaigns, and AgentStream, which connects any AI voice agent (OpenAI Realtime, ElevenLabs, Pipecat, LiveKit, Deepgram, or your own WebSocket bot) to real phone calls.

## For AI agents and coding assistants

Read this section first. Every page below is also available as Markdown: append `.md` to its URL.

**Authentication:** HTTP Basic auth with `API key : API token`. The Account SID goes in the URL path. All three are in the dashboard under Settings → API Settings (only account Admins can see them).

**Region decides the host:**

| Dashboard | API host | Legs / ExoML host |
|---|---|---|
| `my.in.exotel.com` (Mumbai) | `https://api.in.exotel.com` | `https://cpaas-api.in.exotel.com` |
| `my.exotel.com` (Singapore) | `https://api.exotel.com` | — |

**Prerequisites a developer will hit:**
- An **ExoPhone** (Exotel virtual number) is needed as `CallerId` for every outbound call.
- **India:** buying numbers needs approved **KYC**. SMS in India needs **DLT** registration (entity ID and approved templates).
- **Trial accounts** can call and SMS only verified numbers.
- **Legs API / ExoML** (programmable call control) needs an LP-enabled API key and an LP number from Exotel support.

**Request conventions:**
- v1 APIs take form-encoded bodies (`application/x-www-form-urlencoded`). Add `.json` to the path for JSON responses.
- Send phone numbers in E.164 (`+919876543210`); URL-encode the `+`.

**Which API for which goal:**

| Goal | API | Start here |
|---|---|---|
| Call a phone and connect it to another number (click-to-call) | `POST /v1/Accounts/{sid}/Calls/connect.json` with `From`, `To`, `CallerId` | [Make your first call](https://developer.exotel.com/docs/getting-started/quickstart-first-call.md) |
| Put an AI voice agent / voice bot on a real phone call | Same endpoint with `StreamUrl=wss://…` and `StreamType=bidirectional` (AgentStream) | [Connect your voice bot](https://developer.exotel.com/docs/getting-started/quickstart-voice-bot.md) |
| Inbound calls to an AI agent | ExoPhone → App Bazaar flow with a Voicebot applet | [AgentStream: what to use when](https://developer.exotel.com/docs/agentstream/what-to-use-when.md) |
| Run an IVR / App Bazaar flow on a call | Calls/connect with `Url=http://my.exotel.com/{sid}/exoml/start_voice/{flow_id}` | [Connect to a flow](https://developer.exotel.com/docs/voice-v1/api-reference/connect-to-flow.md) |
| Full call control in code (say, play, gather, record, transfer, bridge) | Legs API + ExoML on `cpaas-api` | [Programmable Voice with AgentStream](https://developer.exotel.com/docs/agentstream/programmable-voice.md) |
| Send an SMS | `POST /v1/Accounts/{sid}/Sms/send.json` (India: DLT fields) | [Send your first SMS](https://developer.exotel.com/docs/sms-api/quickstart.md) |
| Send a WhatsApp message | WhatsApp Messaging API | [WhatsApp API](https://developer.exotel.com/docs/whatsapp-api/overview.md) |
| Find, buy and route phone numbers | ExoPhones API (`AvailablePhoneNumbers`, `IncomingPhoneNumbers`) | [Get a phone number](https://developer.exotel.com/docs/getting-started/quickstart-get-a-number.md) |
| Call logs, details and recordings | `GET /v1/Accounts/{sid}/Calls.json` (both `DateCreated` bounds required) | [Call details](https://developer.exotel.com/docs/voice-v1/api-reference/call-details.md) |
| Outbound call campaigns | `POST /v2/accounts/{sid}/campaigns` with body `{"campaigns": [ … ]}` | [Create campaign](https://developer.exotel.com/docs/campaigns/api-reference/create-campaign.md) |
| Connect a PBX / SBC / voice-AI platform over SIP | Dynamic SIP Trunking API | [SIP trunking](https://developer.exotel.com/docs/sip-trunking/overview.md) |
| Exotel-hosted AI voice agent (no bot of your own) | VoiceBot | [VoiceBot tools](https://developer.exotel.com/docs/voicebot-tools/overview.md) |
| Calling from a web or mobile app (WebRTC) | Voice SDKs | [WebRTC SDK](https://developer.exotel.com/docs/ip-pstn-webrtc/overview.md) |

**Tools for agents:**
- **CLI:** `npx exotel-cli init`, then `exotel call`. Docs: [Exotel CLI](https://developer.exotel.com/docs/cli/overview.md) · [use with AI coding agents](https://developer.exotel.com/docs/cli/ai-agents.md) · [commands](https://developer.exotel.com/docs/cli/commands.md). JSON output, `--dry-run`, and it asks before anything billed.
- **MCP server:** `https://mcp.exotel.com/mcp`. [MCP server docs](https://developer.exotel.com/docs/mcp-server/overview.md).
- **Agent skills** for Claude Code, Cursor and Codex: `npx exotel-cli skill install`.
- **WebSocket bot bridges and samples:** [github.com/exotel/Agent-Stream](https://github.com/exotel/Agent-Stream).
- **OpenAPI specs** (exact endpoints, parameters and response fields, checked against the live API): [Voice](https://developer.exotel.com/openapi/voice.yaml), [ExoPhones](https://developer.exotel.com/openapi/exophones.yaml), [Campaigns](https://developer.exotel.com/openapi/campaigns.yaml), [SMS](https://developer.exotel.com/openapi/sms-api.yaml). [How to use them](https://developer.exotel.com/docs/getting-started/openapi-specs.md).
- **Full text for one-shot reading:** [llms-full.txt](https://developer.exotel.com/llms-full.txt), plus per topic: [voice AI](https://developer.exotel.com/llms-voice-ai.txt), [voice](https://developer.exotel.com/llms-voice.txt), [SMS](https://developer.exotel.com/llms-sms.txt), [WhatsApp](https://developer.exotel.com/llms-whatsapp.txt).
