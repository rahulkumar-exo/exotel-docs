---
id: first-call
title: "Your First Call with the Exotel CLI"
description: "Place a test call with one command: exotel call asks what should answer (an Exotel VoiceBot, an App Bazaar flow or your own wss:// voice bot), who to call and from which number, then follows the call live."
sidebar_label: Your first call
sidebar_position: 2
---

# Your first call

After [`exotel init`](/docs/cli/overview#log-in), one command places a test call:

```bash
exotel call
```

It asks step by step: pick from lists, or type part of a name to filter.

```text
What should answer the call?
   1. An Exotel VoiceBot  AI agent hosted by Exotel
   2. An App Bazaar flow  IVR or Voicebot applet; you need the flow id
   3. Your own bot  a wss:// WebSocket URL (OpenAI, ElevenLabs, Pipecat…)
Choose 1-3 [1]: 1

Which VoiceBot should talk on the call?
   1. Asha  active · created 2026-11-03
   2. GreeterBot  active · created 2026-11-03
Choose 1-2 [1]:
Which phone should we call? (e.g. +919876543210): +919876543210
Save +919876543210 as your phone number for next time? (Y/n) [y]: y

BILLED (charges your Exotel account): Call +919876543210 from 08047XXXXXX with VoiceBot Asha
Proceed? (y/N): y
Placing a VoiceBot test call to +919876543210 from 08047XXXXXX…
✔ Exotel accepted the call (CallSid 53f21bad…). Your phone should ring in a few seconds; answer it.
  [0:00] in progress (ringing or connected)
  [0:18] still in progress (ringing or connected)…
✔ Call completed.
  CallSid: 53f21badafeef358d8e1ccac5df61ab3
Next:
  exotel voicebot transcript --call-sid 53f21bad…    what was said
  exotel calls get --call-sid 53f21bad… --details    full call record
```

Your number, caller ID and (optionally) default bot are remembered. Change them any time with `exotel config`.

## The three options

| Option | What happens | Without the questions |
|---|---|---|
| **Exotel VoiceBot** | An Exotel-hosted AI agent talks to you | `exotel call +91… --bot-id Asha` |
| **App Bazaar flow** | Your flow (IVR, Voicebot applet, Connect…) runs on the call | `exotel call +91… --app-id <flow_id>` |
| **Your own bot** | Exotel streams the call audio both ways to your `wss://` URL (AgentStream) | `exotel call +91… --stream-url "wss://your-bot/…?sample-rate=8000"` |

The caller ID (`--caller-id`) must be one of your ExoPhones; `exotel numbers list` shows them. Trial accounts can only call verified numbers.

## In scripts and CI

Every question has an option, and without a terminal the CLI never asks. It uses your saved defaults or tells you which option is missing.

```bash
exotel call +919876543210 --bot-id Asha --caller-id 08047XXXXXX --dry-run   # show the request, send nothing
exotel call +919876543210 --bot-id Asha --caller-id 08047XXXXXX --yes --json
```

The exit code is `0` when the call completed and `1` when it didn't (busy, no answer, failed).

## If the call didn't connect

The CLI ends with what happened in plain words, for example *"Nobody answered: the phone rang until Exotel stopped trying"*. More detail:

```bash
exotel explain no-answer                       # what a status means
exotel calls get --call-sid <CallSid> --details
exotel voicebot debug --call-sid <CallSid>     # for VoiceBot calls
```

Next: [connect your own voice bot](/docs/getting-started/quickstart-voice-bot) · [use the CLI from your AI coding agent](/docs/cli/ai-agents)
