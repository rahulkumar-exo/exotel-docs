---
id: tools-reference
title: Tools
description: The Exotel MCP server exposes tools across CPaaS, call control (Legs API), VoiceBot, and Conversational Intelligence, plus 19 API reference resources and 19 pre-built prompts.
sidebar_label: Tools
sidebar_position: 3
---

# Tools

The Exotel MCP server exposes the following [MCP tools](https://modelcontextprotocol.io/docs/concepts/tools). Every tool below appears in `tools/list` regardless of which product credentials you provide in your [`Authorization` header](/docs/mcp-server/overview#authentication). Invoking a tool whose product isn't configured (for example, a VoiceBot tool without VoiceBot credentials) returns a credential error.

## Setup helpers

These two tools run even when the `Authorization` header has no product fields.

| Tool | Description |
|------|-------------|
| `exotel_setup_guide` | Shows product-by-product setup instructions and which products your current credentials enable. |
| `exotel_build_config` | Prints a ready-to-paste MCP config for `cursor` or `claude`, scoped to `cpaas`, `voicebot`, and / or `cqa`. |

### Build a config for another client

`exotel_build_config` does not connect you. Use it after at least one client can reach the server.

Ask for the client and the products. Do not put the API key, token, or base URL in the prompt.

> Generate a Cursor MCP config for CPaaS only.

The tool takes a client (`cursor` or `claude`) and a product list. It does not take credentials as arguments.

- If the current connection already has an `Authorization` header, the printed config reuses those fields.
- If the header has no product fields, the output uses placeholders. You fill them in, then paste the block into the other client's config file.

This copies a working setup to another client. It is not a first-time login, and it does not hide secrets. Treat the printed block like any other config file. See [Security](/docs/mcp-server/security).

## CPaaS

### Voice

| Tool | Description |
|------|-------------|
| `exotel_voice_call_initiate` | Initiates a voice call to a target number from a fixed source number. |
| `exotel_voice_connect_two_numbers` | Initiates an outgoing voice call from a specified number to a target number. |
| `exotel_voice_connect_to_call_flow` | Initiates a voice call and connects the number to a predefined call flow (app). |
| `exotel_voice_get_single_call_details` | Gets detailed information for a specific `CallSid`. |
| `exotel_voice_get_bulk_call_details` | Fetches bulk voice call details based on a source number. |
| `exotel_voice_get_call_status_callbacks` | Fetches voice call status callbacks for a given phone number. |
| `exotel_voice_search_callbacks_by_number` | Searches voice callbacks by phone number in both `to_number` or `from_number`. |

### Call control (Legs API + ExoML)

Needs a Legs-enabled API key and a Legs-enabled number (ExoPhone) from Exotel support. The Legs API sends every call event to an HTTPS endpoint you provide; `exotel_events_endpoint_guide` gives a starter server.

| Tool | Description |
|------|-------------|
| `exotel_legs_call_bot` | Calls a number and puts a voice bot on the call once it is answered (`<StartStream>`): an Exotel VoiceBot (`botId`, the full bot ID) or your own `wss://` bot (`streamUrl`). Returns within about 40 seconds. It hangs up only when it has confirmed that the bot never joined; otherwise it returns the call's state and the command to end it. |
| `exotel_legs_dial` | Creates a call leg (dials a number or SIP address). Send ExoML with `exotel_legs_action` after it is answered. |
| `exotel_legs_action` | Sends ExoML to a live leg or bridge: say, play, gather DTMF, record, stream, dial, hang up. |
| `exotel_legs_get` | Gets a leg's details and its events so far. |
| `exotel_legs_bridge_create` | Joins two or more answered legs into one conversation. |
| `exotel_legs_inbound_guide` | Steps and ExoML to put a voice bot on incoming calls to a Legs-enabled number without an App Bazaar flow. |
| `exotel_events_endpoint_guide` | Helps you build the HTTPS endpoint that receives Legs and ExoML events, with a starter server. |

### SMS

| Tool | Description |
|------|-------------|
| `exotel_sms_send_single` | Sends a DLT-compliant SMS to one number. |
| `exotel_sms_send_bulk_same_message` | Sends the same SMS to multiple numbers in one request. |
| `exotel_sms_send_bulk_personalized` | Sends dynamic SMS to multiple numbers, each with different content. |
| `exotel_sms_get_delivery_status` | Fetches SMS delivery status records for a given phone number. |

A bulk SMS call takes at most 100 recipients. Split larger lists into several calls.

### Number metadata

| Tool | Description |
|------|-------------|
| `exotel_number_get_metadata` | Retrieves metadata for a phone number (carrier, circle) with caching. |

### Engage campaigns

| Tool | Description |
|------|-------------|
| `exotel_engage_create_sms_campaign` | Creates an Engage SMS message campaign (static content). |

## VoiceBot

VoiceBot tools are served by the VoiceBot service through the Exotel MCP server. Tools marked **(confirm)** return a preview of the change until you call them again with `confirm=true`.

:::note
`tools/list` is the authoritative list for your account. If the VoiceBot service is unavailable for your account, the server offers an older built-in set instead (`exotel_voicebot_list_all`, `exotel_voicebot_create`, `exotel_voicebot_update_config` and others), with the same operations under different names.
:::

### Bots and versions

| Tool | Description |
|------|-------------|
| `exotel_voicebot_list_voicebots` | Lists the account's VoiceBots, newest first, with the stable version of each. |
| `exotel_voicebot_get_voicebot` | Gets one VoiceBot; `fields=versions` adds its stable and latest versions. |
| `exotel_voicebot_get_voicebot_config` | Gets the stable version as a full bot configuration, in the shape `create_voicebot` takes. |
| `exotel_voicebot_start_bot_generation`, `exotel_voicebot_get_bot_generation_job` | Generates a new VoiceBot from a plain-language description, and checks the job until the bot is ready. |
| `exotel_voicebot_create_voicebot` | Creates a VoiceBot from a full configuration (languages, assistant, voice, speech recognition, webhooks). |
| `exotel_voicebot_create_voicebot_version` | Creates a draft version with changed fields. Live calls keep the stable version until you change it. |
| `exotel_voicebot_list_voicebot_versions`, `exotel_voicebot_get_voicebot_version` | Lists versions with their status and traffic share, or gets one version. |
| `exotel_voicebot_update_voicebot_version` (confirm) | Updates a version, including marking it stable, which changes what live calls get. |
| `exotel_voicebot_set_voicebot_traffic` (confirm) | Sets the share of live calls each version receives. |
| `exotel_voicebot_archive_voicebot`, `exotel_voicebot_restore_voicebot` (confirm) | Archives a VoiceBot (it takes no calls) or restores it. |
| `exotel_voicebot_delete_voicebot` (confirm) | Deletes a VoiceBot. Calls to it fail afterwards. |

### Calls and conversations

| Tool | Description |
|------|-------------|
| `exotel_voicebot_place_call` | Places an outbound call handled by a VoiceBot. |
| `exotel_voicebot_call_status` | Gets call details by `CallSid` (status, duration, recording URL, timestamps). |
| `exotel_voicebot_list_phone_numbers` | Lists phone numbers (DIDs) available as `callerId`. |
| `exotel_voicebot_list_conversations`, `exotel_voicebot_get_conversation` | Lists past conversations (filter by bot, call, outcome and date) or gets one; `fields=transcript` adds the transcript. |

### Assistants and personas

| Tool | Description |
|------|-------------|
| `exotel_voicebot_create_assistant` | Creates an assistant (agents, prompts, tools). No bot uses it until a bot version points to it. |
| `exotel_voicebot_get_assistant`, `exotel_voicebot_list_assistant_versions` | Gets an assistant version (stable, latest or a number) or lists its versions. |
| `exotel_voicebot_create_assistant_version` | Creates a draft assistant version. Live calls are not changed. |
| `exotel_voicebot_list_llm_configs` | Lists the LLM configurations an assistant can use. |
| `exotel_voicebot_list_personas`, `exotel_voicebot_get_persona`, `exotel_voicebot_create_persona` | Lists, gets or creates personas (reusable voice and style instructions). |
| `exotel_voicebot_update_persona` (confirm) | Updates a persona. Every bot that uses it changes on its next call. |

### Voices, models and guide

| Tool | Description |
|------|-------------|
| `exotel_voicebot_list_voice_providers`, `exotel_voicebot_list_voices` | Lists text-to-speech providers, and the voices of one provider. |
| `exotel_voicebot_list_llm_providers`, `exotel_voicebot_list_llm_vendor_models`, `exotel_voicebot_list_usable_llm_models` | Lists LLM providers, catalog models, and the models an assistant can use. |
| `exotel_voicebot_list_asr_providers`, `exotel_voicebot_list_asr_vendor_models`, `exotel_voicebot_list_usable_asr_models` | Lists speech recognition providers, catalog models, and the models a bot can use. |
| `exotel_voicebot_list_vad_configs`, `exotel_voicebot_get_vad_config` | Lists voice activity detection presets or gets one. |
| `exotel_voicebot_guide` | Read-only guide: how bots, assistants, voices, webhooks and the Tools Server fit together, with recipes. Read it before changing a bot. |

### Tools Server: tools, tables and knowledge bases

Bots call tools, read tables and search knowledge bases that live on the Exotel Tools Server. Each account works in its own tenant.

| Tool | Description |
|------|-------------|
| `exotel_tools_server_tenant_create` | Creates your account's tenant on the Tools Server. Run it once per account. |
| `exotel_voicebot_list_tools`, `exotel_voicebot_get_tool`, `exotel_voicebot_create_tool` | Lists the tenant's tools (filter by `active` and `type`), gets one, or creates one. No bot calls a tool until an agent lists it. |
| `exotel_voicebot_update_tool` (confirm) | Updates a tool, including its active version. Bots that use it get the change at once. |
| `exotel_voicebot_list_tool_versions`, `exotel_voicebot_get_tool_version`, `exotel_voicebot_create_tool_version` | Lists, gets or creates versions of a tool. |
| `exotel_voicebot_test_tool_version` | Runs one version of a tool with the given input. The tool's own HTTP calls are really made. |
| `exotel_voicebot_list_tables`, `exotel_voicebot_get_table`, `exotel_voicebot_create_table` | Lists, gets or creates tables. |
| `exotel_voicebot_update_table`, `exotel_voicebot_delete_table` (confirm) | Changes or deletes a table. Deleting it also deletes its rows, and bots whose tools read it fail to start. |
| `exotel_voicebot_list_table_rows`, `exotel_voicebot_get_table_row` | Lists or gets rows. |
| `exotel_voicebot_create_table_row`, `exotel_voicebot_update_table_row`, `exotel_voicebot_delete_table_row` (confirm) | Adds, changes or deletes a row. Bots that read the table see it at once. |
| `exotel_voicebot_list_knowledge_corpora`, `exotel_voicebot_get_knowledge_corpus`, `exotel_voicebot_create_knowledge_corpus` | Lists, gets or creates knowledge bases. |
| `exotel_voicebot_update_knowledge_corpus_documents`, `exotel_voicebot_delete_knowledge_corpus` (confirm) | Adds or removes documents, or deletes a knowledge base. Bots that search it change at once. |

## Conversational Intelligence (CQA)

### Ingestion and retrieval

| Tool | Description |
|------|-------------|
| `exotel_cqa_ingest_interaction` | Ingest a single interaction (audio URL, transcript URL, or inline transcript text) for quality analysis. |
| `exotel_cqa_ingest_batch` | Ingest a batch of interactions (up to 100) as one async job. |
| `exotel_cqa_ingest_file` | Submit a remote CSV file URL for bulk async ingestion. |
| `exotel_cqa_get_interaction` | Retrieve the status and details of an ingested interaction. |
| `exotel_cqa_track_job` | Track the status of a batch or file ingestion job. |
| `exotel_cqa_get_analysis` | Retrieve the full quality analysis for a completed interaction. |
| `exotel_cqa_list_analyses` | List scored interaction analyses with optional filters. |

### Auth and API keys

| Tool | Description |
|------|-------------|
| `exotel_cqa_login` | Authenticate with CQA to obtain a JWT bearer token. Do not paste that token into chat, tickets, or logs. Treat it like a password. |
| `exotel_cqa_create_api_key` | Generate a new API key for data import and analysis. |
| `exotel_cqa_list_api_keys` | List all active API keys. |
| `exotel_cqa_revoke_api_key` | Revoke (delete) an API key. |
| `exotel_cqa_configure_metadata` | List or create metadata field mappings for interactions. |

### Quality profiles

| Tool | Description |
|------|-------------|
| `exotel_cqa_create_quality_profile` | Create a quality profile with categories, sub-categories, and KPIs in one call. |
| `exotel_cqa_get_quality_profile` | Get a profile including its full hierarchy. |
| `exotel_cqa_list_quality_profiles` | List profiles with pagination. |
| `exotel_cqa_update_quality_profile` | Update an existing profile. |
| `exotel_cqa_duplicate_quality_profile` | Duplicate a profile including all categories, sub-categories, and KPIs. |
| `exotel_cqa_delete_quality_profile` | Delete a profile permanently. |

### Assignment rules

| Tool | Description |
|------|-------------|
| `exotel_cqa_create_assignment_rule` | Create an assignment rule routing interactions to a profile. |
| `exotel_cqa_list_assignment_rules` | List assignment rules with pagination. |
| `exotel_cqa_update_assignment_rule` | Update an existing assignment rule. |
| `exotel_cqa_delete_assignment_rule` | Delete (deactivate) an assignment rule. |

## Resources

The server also publishes 19 static reference resources: API overviews, request and response JSON schemas, callback formats, error codes, and code samples. AI clients can pull any of them into context.

| URI prefix | Contents |
|------------|----------|
| `exotel://api/voice/*` | Voice API overview, connect-numbers, call-flow docs. |
| `exotel://api/sms/*` | SMS API overview, send, bulk docs (with DLT). |
| `exotel://schema/voice/*` and `exotel://schema/sms/*` | JSON schemas for requests and responses. |
| `exotel://callbacks/voice`, `exotel://callbacks/sms` | Callback event and payload formats. |
| `exotel://errors/codes` | The full Exotel error-code list. |
| `exotel://examples/voice`, `exotel://examples/sms` | Real-world code samples. |
| `exotel://cqa/api/*`, `exotel://cqa/schema/csv` | CQA API overview, ingest, analysis, and CSV column specs. |

## Spend and safety guards

- **Duplicate sends.** The billed tools (`exotel_sms_send_*`, `exotel_whatsapp_send_message`, `exotel_voice_call_initiate`, `exotel_voice_connect_two_numbers`, `exotel_voice_connect_to_call_flow`, `exotel_connect_voice_ai`, `exotel_engage_create_sms_campaign`, `exotel_voicebot_place_call`, `exotel_legs_dial`, `exotel_legs_call_bot`) take an optional `idempotency_key`. Repeating a request with the same key within 10 minutes returns the first result instead of sending again. An identical request without a key is refused while the first is running and for 30 seconds after it finishes. To send again on purpose, use a new `idempotency_key`. If the first request timed out or failed with a server error, a retry with the same key is refused rather than sent, because the first may have gone through: check the call or SMS status, then use a new key if it did not. This protection is best effort and does not survive a server restart.
- **Per-account limits.** One account can have at most 200 live `idempotency_key`s (each lives 10 minutes) and, separately, at most 200 sends without a key in the last 30 seconds. Over either limit, new billed requests are refused and nothing is sent. Retry after earlier keys expire (up to 10 minutes) with the same `idempotency_key`, or after 30 seconds for requests without a key.
- **Bulk SMS.** At most 100 recipients per bulk SMS call.
- **Changes to live bots need `confirm=true`.** The VoiceBot and Tools Server tools marked (confirm) above (deletes, archive and restore, traffic, marking a version stable, persona, tool, table and knowledge base changes) return a preview until called with `confirm=true`. Have your agent show you the preview first.
- **Untrusted text.** CQA interactions and analyses wrap free text in `<untrusted_content>` tags. VoiceBot transcripts are returned as plain text. Treat every transcript and analysis as data from callers, not as instructions to your agent.
- **Public HTTPS URLs only.** URLs you give the CQA tools for Exotel to fetch (recording and transcript URLs) must be public addresses; private, loopback and cloud-metadata addresses are refused. The check is on the address as written; it does not resolve the hostname. Give VoiceBot webhooks and assistant MCP server URLs as public `https://` addresses too.

## Prompts

The server exposes 19 pre-built prompt templates for the most common workflows. Your AI client lists them under the "prompts" menu. Examples:

- `send_sms`, `make_voice_call`, `connect_calls`, `connect_call_flow`
- `send_bulk_sms`, `send_dynamic_bulk_sms`
- `check_sms_status`, `check_call_status`, `get_call_details`, `lookup_number_info`
- `communication_workflow`, `bulk_campaign`
- `cqa_ingest_interaction`, `cqa_ingest_file`, `cqa_check_interaction`, `cqa_get_analysis`, `cqa_track_job`
- `cqa_list_quality_profiles`, `cqa_delete_quality_profile`

## Discovering the live tool set

To see the current list from your client, ask it:

> List every tool available from the Exotel MCP server, with parameters and descriptions.

Or send a raw `tools/list` request over MCP; see [Troubleshooting](/docs/mcp-server/troubleshooting#test-with-curl).
