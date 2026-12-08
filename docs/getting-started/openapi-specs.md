---
id: openapi-specs
title: "Exotel API Specs (OpenAPI)"
description: "Download OpenAPI 3 specifications for the Exotel Voice, ExoPhones, Campaigns and SMS APIs: import them into Postman, generate a client in any language, or give them to your AI coding agent for correct requests."
sidebar_label: API specs (OpenAPI)
sidebar_position: 4
---

# API specs (OpenAPI)

Machine-readable OpenAPI 3 specifications of the most-used Exotel APIs. Use them to generate a typed client in any language, import the API into Postman or Insomnia, or give them to an AI coding agent (Claude Code, Cursor, Codex) so the code it writes uses the exact endpoints, parameters and response fields.

| API | Spec | Covers |
|---|---|---|
| **Voice** | [`/openapi/voice.yaml`](/openapi/voice.yaml) | Place a call: connect two numbers, run an App Bazaar flow, or stream the call to your voice bot (Connect Voice AI). Plus call records, one call with leg details, balance and number lookup |
| **ExoPhones** | [`/openapi/exophones.yaml`](/openapi/exophones.yaml) | Search numbers to buy, buy, list, route to a flow, release |
| **Campaigns** | [`/openapi/campaigns.yaml`](/openapi/campaigns.yaml) | Create, list, pause/resume/complete/archive, delete, campaign call details |
| **SMS** | [`/openapi/sms-api.yaml`](/openapi/sms-api.yaml) | Send single and bulk SMS (with India DLT fields), SMS details |

Full URLs: `https://developer.exotel.com/openapi/voice.yaml` and so on.

## Use them

**With an AI coding agent:**

> *"Using https://developer.exotel.com/openapi/voice.yaml, write a Python function that calls a customer and connects them to my voice bot at wss://…"*

**Postman / Insomnia:** *Import* → *Link* → paste the spec URL.

**Generate a client** (any language [OpenAPI Generator](https://openapi-generator.tech) supports):

```bash
npx @openapitools/openapi-generator-cli generate \
  -i https://developer.exotel.com/openapi/voice.yaml -g python -o exotel-voice-client
```

**Authentication** in every spec is HTTP Basic with your API key and API token ([API credentials](/docs/getting-started/api-credentials)). Choose the server that matches your dashboard: `api.in.exotel.com` for `my.in.exotel.com` (Mumbai), `api.exotel.com` for `my.exotel.com` (Singapore).

## How accurate are they?

The Voice, ExoPhones and Campaigns specs are written from these docs and **checked against the live API**: each read endpoint's real response is compared field by field with the spec. They also encode behaviour the reference pages call out, for example:

- campaigns are created inside a `campaigns` array;
- the call list needs both `DateCreated` bounds;
- ExoPhone pages start at 1;
- campaign lists sort only by `name` or `send_at`.

If something in a spec disagrees with what the API returns, tell us at support@exotel.com.

Not covered yet: WhatsApp, Legs API / ExoML, SIP trunking and VoiceBot. For those, use the [API reference](/docs/voice) pages or the [Exotel CLI](/docs/cli/overview) (`exotel api …` calls any endpoint).
