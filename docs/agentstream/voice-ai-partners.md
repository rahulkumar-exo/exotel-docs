---
id: voice-ai-partners
title: Voice AI partner guides
description: "Connect Sarvam, ElevenLabs, OpenAI Realtime, Gemini Live, Pipecat, LiveKit, Retell, Bolna and other voice AI platforms to Exotel phone calls, over AgentStream (WebSocket) or SIP trunking."
sidebar_label: Voice AI partner guides
slug: /agentstream/voice-ai-partners
sidebar_position: 12
---

# Voice AI partner guides

Every guide below puts a voice AI platform on real Exotel phone calls. Pick the path your platform supports:

- **WebSocket (AgentStream):** Exotel streams call audio to the bot's `wss://` URL. Start with [Connect Voice AI](./connect-voice-ai) and the [WebSocket protocol](./websocket-protocol).
- **SIP trunking:** the platform connects to Exotel as a SIP trunk. Start with [SIP trunking](/docs/sip-trunking/overview).

## Guides

| Partner | Path | Guide |
|---------|------|-------|
| Sarvam AI | WebSocket | [Connect Exotel to Sarvam voice agents](https://docs.exotel.com/exotel-agentstream/connect-exotel-to-sarvam-voice-agents) · [Sarvam's guide](https://docs.sarvam.ai/api/integration/build-voice-agent-with-exotel) · [sample code](https://github.com/exotel/Agent-Stream/tree/main/integrations/sarvam) |
| ElevenLabs (ElevenAgents) | WebSocket | [ElevenAgents AgentStream integration](https://docs.exotel.com/exotel-agentstream/elevenlabss-elevenagents-agentstream-integration) · [sample code](https://github.com/exotel/Agent-Stream/tree/main/integrations/elevenlabs) |
| ElevenLabs (ElevenAgents) | SIP | [Connect Exotel SIP trunk to ElevenAgents](https://docs.exotel.com/exotel-agentstream/connect-exotel-sip-trunk-to-elevenagents-by-elevenlabs) |
| OpenAI Realtime | WebSocket | [Sample code](https://github.com/exotel/Agent-Stream/tree/main/integrations/openai-realtime) |
| Gemini Live | WebSocket | [Sample code](https://github.com/exotel/Agent-Stream/tree/main/integrations/gemini-live) |
| Pipecat | WebSocket | [Sample code](https://github.com/exotel/Agent-Stream/tree/main/integrations/pipecat) |
| Pipecat (via Daily) | SIP | [Connect Exotel SIP trunking to Pipecat](https://docs.exotel.com/exotel-agentstream/connect-exotel-sip-trunking-to-pipecat-via-daily) |
| Dograh | WebSocket | [Sample code](https://github.com/exotel/Agent-Stream/tree/main/integrations/dograh) |
| OmniDimension | WebSocket | [OmniDimension AgentStream integration](https://docs.exotel.com/exotel-agentstream/omnidimension-voicebot-agentstream-integration) |
| Bolna AI | WebSocket | [Bolna and Exotel integration guide](https://docs.exotel.com/exotel-agentstream/bolna-voice-ai-and-exotel-integration-guide) |
| Bolna AI | SIP | [Connect Exotel SIP trunking to Bolna](https://docs.exotel.com/exotel-agentstream/connect-exotel-sip-trunking-to-bolna-voice-ai) |
| LiveKit | SIP | [Connect Exotel SIP trunk to LiveKit](https://docs.exotel.com/exotel-agentstream/connect-exotel-sip-trunk-to-livekit) |
| Retell AI | SIP | [Connect Exotel SIP trunking to Retell AI](https://docs.exotel.com/exotel-agentstream/connect-exotel-sip-trunking-to-retell-ai) |
| Smallest AI (Atoms) | SIP | [Connect Exotel SIP trunking to Smallest AI](https://docs.exotel.com/exotel-agentstream/connect-exotel-sip-trunking-to-smallest-ai-atoms) |
| NLPearl AI | SIP | [Connect Exotel SIP trunking to NLPearl](https://docs.exotel.com/exotel-agentstream/connect-exotel-sip-trunking-to-nlpearlai) |
| Rapida AI | SIP | [Connect Exotel SIP trunking to Rapida](https://docs.exotel.com/exotel-agentstream/connect-exotel-sip-trunking-to-rapida-ai) |
| VoCallLabs (Superflow) | SIP | [Connect Exotel SIP trunking to VoCallLabs](https://docs.exotel.com/exotel-agentstream/connect-exotel-sip-trunking-with-vocallabs-superflow-b2b-apialpha) |

Sample code for every WebSocket partner lives in the [exotel/Agent-Stream](https://github.com/exotel/Agent-Stream) repository.

## Related

- [What to use when](./what-to-use-when)
- [WSS errors and monitoring](./wss-errors-monitoring)
- [Exotel MCP server](/docs/mcp-server/overview): let a coding agent set up any of these for you
