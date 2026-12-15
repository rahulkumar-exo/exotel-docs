---
id: websocket-protocol
title: AgentStream WebSocket protocol
description: Field-by-field reference for AgentStream WebSocket events (connected, start, media, dtmf, mark, stop, clear), audio format, sample rates, barge-in and close behaviour.
sidebar_label: WebSocket protocol
slug: /agentstream/websocket-protocol
sidebar_position: 7
---

# WebSocket protocol

When a call reaches a Stream or Voicebot applet (or a Connect Voice AI call is answered), Exotel opens a WebSocket to your endpoint and sends the caller's audio as JSON `media` events, one 20 ms frame per event. In bidirectional (Voicebot) sessions your server sends audio back on the same socket and Exotel plays it to the caller.

All messages in both directions are JSON text frames. Every value Exotel sends is a JSON **string**, including numbers such as `sequence_number`, `chunk`, `timestamp`, `sample_rate` and `duration`.

## Session lifecycle

| Step | Direction | What happens |
|------|-----------|--------------|
| 1 | Exotel → you | WebSocket handshake to your `wss://` URL |
| 2 | Exotel → you | `connected`, then `start` (call metadata and media format) |
| 3 | Exotel → you | `media` every 20 ms for the rest of the call; `dtmf` when the caller presses a key |
| 4 | You → Exotel | Bidirectional only: `media`, `mark`, `clear` at any time |
| 5 | Exotel → you | Bidirectional only: each `mark` echoed back when the audio before it has played |
| 6 | Exotel → you | `stop`, then Exotel closes the socket |

## Event support by applet

| Event | Stream (unidirectional) | Voicebot (bidirectional) |
|-------|-------------------------|--------------------------|
| `connected` | ✓ | ✓ |
| `start` | ✓ | ✓ |
| `media` (receive) | ✓ | ✓ |
| `dtmf` (receive) | ✓ | ✓ |
| `mark` (receive) | ✗ | ✓ |
| `stop` (receive) | ✓ | ✓ |
| `media` (send) | ✗ | ✓ |
| `mark` (send) | ✗ | ✓ |
| `clear` (send) | ✗ | ✓ |
| `stop` (send) | ✓ | ✓ |

In a unidirectional stream Exotel reads the socket only to end the session: a `stop`, a closed socket, or any message that is not valid JSON ends the stream. `media`, `mark` and `clear` are ignored. Exotel answers WebSocket pings on both stream types, so you can keep your library's keepalive on.

## Common fields

Top-level fields on events Exotel sends.

| Field | Type | Present | Description | Example |
|-------|------|---------|-------------|---------|
| `event` | string | Always | Event name | `"media"` |
| `sequence_number` | string | All events except `connected` and echoed `mark` | Message counter for the stream. `start` is `"1"`; each later event increases it by one. Gaps are possible and `stop` can repeat the previous value, so use it for ordering only. | `"42"` |
| `stream_sid` | string | All events except `connected` | Stream identifier, same value as `start.stream_sid` | `"MZxxxxxxxxxxxxxxxxxxxxxxxx"` |

## Events — Exotel → your server

### `connected`

First message after the handshake. No other fields.

```json
{ "event": "connected" }
```

### `start`

Sent once, right after `connected` and before any audio.

| Field | Type | Present | Description | Example |
|-------|------|---------|-------------|---------|
| `sequence_number` | string | Always | Always `"1"` | `"1"` |
| `stream_sid` | string | Always | Stream identifier | `"MZxxxxxxxxxxxxxxxxxxxxxxxx"` |
| `start.stream_sid` | string | Always | Same as top-level `stream_sid` | `"MZxxxxxxxxxxxxxxxxxxxxxxxx"` |
| `start.call_sid` | string | Always | Call identifier, matches the Call SID in call details and callbacks | `"CAxxxxxxxxxxxxxxxxxxxxxxxx"` |
| `start.leg_sid` | string | Only for calls that have a leg ID (for example, calls placed with the Legs API) | Leg identifier | `"<leg_sid>"` |
| `start.account_sid` | string | Always | Your Exotel account SID | `"<account_sid>"` |
| `start.from` | string | Usually; may be omitted for some accounts | Calling number | `"+919876543210"` |
| `start.to` | string | Usually; may be omitted for some accounts | Called number | `"+918047491899"` |
| `start.custom_parameters` | object (string → string) | Always (`{}` when none) | Custom parameters passed with the stream URL. Treat a missing key as `{}`. `sample-rate` is consumed by Exotel and not included. A parameter given without `=value` appears with an empty string value. | `{"order_id": "A123"}` |
| `start.media_format.encoding` | string | Always | Transport encoding of `media.payload`. The audio inside is always 16-bit PCM (see [Audio format](#audio-format)). | `"base64"` |
| `start.media_format.sample_rate` | string | Always | Sample rate of the stream in Hz: `"8000"`, `"16000"` or `"24000"` | `"8000"` |
| `start.media_format.bit_rate` | string | Always | Informational label. Fixed; it does not change with `sample_rate`. | `"128kbps"` |

```json
{
  "event": "start",
  "sequence_number": "1",
  "stream_sid": "MZxxxxxxxxxxxxxxxxxxxxxxxx",
  "start": {
    "stream_sid": "MZxxxxxxxxxxxxxxxxxxxxxxxx",
    "call_sid": "CAxxxxxxxxxxxxxxxxxxxxxxxx",
    "account_sid": "<account_sid>",
    "from": "+919876543210",
    "to": "+918047491899",
    "custom_parameters": { "order_id": "A123" },
    "media_format": {
      "encoding": "base64",
      "sample_rate": "8000",
      "bit_rate": "128kbps"
    }
  }
}
```

Read the rate from `media_format.sample_rate` instead of assuming 8000. Treat `encoding` and `bit_rate` as informational.

### `media`

One event per 20 ms of caller audio, for the whole call.

| Field | Type | Present | Description | Example |
|-------|------|---------|-------------|---------|
| `sequence_number` | string | Always | See [Common fields](#common-fields) | `"3"` |
| `stream_sid` | string | Always | Stream identifier | `"MZxxxxxxxxxxxxxxxxxxxxxxxx"` |
| `media.chunk` | string | Always | Media event counter. The first `media` event is `"1"`, then +1 per event. | `"2"` |
| `media.timestamp` | string | Always | Position of this frame in the stream, in milliseconds. Normally advances by 20 per event; jumps forward when network packets were lost. | `"40"` |
| `media.payload` | string | Always | Base64 of one 20 ms frame of 16-bit PCM: 320 bytes at 8 kHz, 640 at 16 kHz, 960 at 24 kHz | `"AAAA…"` |

```json
{
  "event": "media",
  "sequence_number": "3",
  "stream_sid": "MZxxxxxxxxxxxxxxxxxxxxxxxx",
  "media": {
    "chunk": "2",
    "timestamp": "40",
    "payload": "<base64-encoded PCM>"
  }
}
```

### `dtmf`

Sent when the caller presses a key, on both stream types. If DTMF encryption is enabled on your account, `digit` is encrypted (see the table), and no `dtmf` event is sent while no public key is configured for the account.

| Field | Type | Present | Description | Example |
|-------|------|---------|-------------|---------|
| `sequence_number` | string | Always | See [Common fields](#common-fields) | `"7"` |
| `stream_sid` | string | Always | Stream identifier | `"MZxxxxxxxxxxxxxxxxxxxxxxxx"` |
| `dtmf.digit` | string | Always | Key pressed, such as `5`, `*` or `#`. With DTMF encryption on, the key encrypted with your account's RSA public key (RSA-OAEP, SHA-256), base64-encoded; decrypt it with your private key. | `"5"` |
| `dtmf.duration` | string | Always | How long the key was held, in milliseconds | `"120"` |

```json
{
  "event": "dtmf",
  "sequence_number": "7",
  "stream_sid": "MZxxxxxxxxxxxxxxxxxxxxxxxx",
  "dtmf": { "digit": "5", "duration": "120" }
}
```

### `mark`

Bidirectional only. Exotel returns each `mark` you send once all audio you sent **before** it has played to the caller. A `mark` is not returned if it was still queued when you sent `clear` (it is discarded with the audio), or if it was dropped because the playback buffer was full. The returned message is your own `mark` message echoed back: same `stream_sid`, same `mark` object with every key you put in it. Exotel does not add a `sequence_number`; it is present only if you included one.

| Field | Type | Present | Description | Example |
|-------|------|---------|-------------|---------|
| `stream_sid` | string | If you sent it | Echoed from your `mark` | `"MZxxxxxxxxxxxxxxxxxxxxxxxx"` |
| `mark` | object | Always | Echoed unchanged from your `mark` | `{"name": "turn-3-end"}` |
| `mark.name` | string | If you sent it | Your label | `"turn-3-end"` |

```json
{
  "event": "mark",
  "stream_sid": "MZxxxxxxxxxxxxxxxxxxxxxxxx",
  "mark": { "name": "turn-3-end" }
}
```

### `stop`

Last event of the stream. Exotel closes the WebSocket right after sending it.

| Field | Type | Present | Description | Example |
|-------|------|---------|-------------|---------|
| `sequence_number` | string | Always | See [Common fields](#common-fields) | `"20"` |
| `stream_sid` | string | Always | Stream identifier | `"MZxxxxxxxxxxxxxxxxxxxxxxxx"` |
| `stop.call_sid` | string | Always | Call identifier | `"CAxxxxxxxxxxxxxxxxxxxxxxxx"` |
| `stop.leg_sid` | string | Same condition as `start.leg_sid` | Leg identifier | `"<leg_sid>"` |
| `stop.account_sid` | string | Always | Your account SID | `"<account_sid>"` |
| `stop.reason` | string | Always | Free-text reason. When the call or stream ends normally the value is `"canceled or call ended"`; other values are possible when the platform stops the stream. Log it; do not branch on exact text. | `"canceled or call ended"` |

```json
{
  "event": "stop",
  "sequence_number": "20",
  "stream_sid": "MZxxxxxxxxxxxxxxxxxxxxxxxx",
  "stop": {
    "call_sid": "CAxxxxxxxxxxxxxxxxxxxxxxxx",
    "account_sid": "<account_sid>",
    "reason": "canceled or call ended"
  }
}
```

## Events — your server → Exotel (Voicebot only)

Rules for everything you send:

- Send JSON text frames. Every field must be a JSON string (or, inside `mark`, any JSON). A field of the wrong type, such as a numeric `sequence_number`, makes the whole message invalid; see [Close and error behaviour](#close-and-error-behaviour).
- `stream_sid` is not validated, but include the value from `start` so your messages are self-describing.
- Unknown `event` values are ignored.

### `media` — send audio to the caller

| Field | Type | Required | Description | Example |
|-------|------|----------|-------------|---------|
| `event` | string | Yes | `"media"` | `"media"` |
| `stream_sid` | string | Recommended | From `start` | `"MZxxxxxxxxxxxxxxxxxxxxxxxx"` |
| `media.payload` | string | Yes | Base64 of 16-bit PCM, mono, little-endian, at the stream's `sample_rate`. No WAV header. | `"AAAA…"` |

```json
{
  "event": "media",
  "stream_sid": "MZxxxxxxxxxxxxxxxxxxxxxxxx",
  "media": { "payload": "<base64-encoded PCM>" }
}
```

A `media` event with an empty or missing `payload`, or a payload that is not valid base64, is dropped. Framing rules are in [Audio format](#audio-format).

### `mark` — tag a playback position

| Field | Type | Required | Description | Example |
|-------|------|----------|-------------|---------|
| `event` | string | Yes | `"mark"` | `"mark"` |
| `stream_sid` | string | Recommended | From `start`; echoed back | `"MZxxxxxxxxxxxxxxxxxxxxxxxx"` |
| `mark` | object | Yes | Any JSON object; echoed back unchanged | `{"name": "turn-3-end"}` |
| `mark.name` | string | Recommended | Your label | `"turn-3-end"` |

```json
{
  "event": "mark",
  "stream_sid": "MZxxxxxxxxxxxxxxxxxxxxxxxx",
  "mark": { "name": "turn-3-end" }
}
```

Marks are queued in order with your audio. Exotel sends the same message back when every `media` event sent before the mark has played. A `clear` discards the marks still queued with the audio; those are never returned.

### `clear` — stop playback (barge-in)

| Field | Type | Required | Description | Example |
|-------|------|----------|-------------|---------|
| `event` | string | Yes | `"clear"` | `"clear"` |
| `stream_sid` | string | Recommended | From `start` | `"MZxxxxxxxxxxxxxxxxxxxxxxxx"` |

```json
{ "event": "clear", "stream_sid": "MZxxxxxxxxxxxxxxxxxxxxxxxx" }
```

### `stop` — end the session

Ends the session, on both stream types. Exotel stops playback, ends the stream, sends its own `stop`, and closes the socket.

```json
{ "event": "stop", "stream_sid": "MZxxxxxxxxxxxxxxxxxxxxxxxx" }
```

## Audio format

| Property | Value |
|----------|-------|
| Codec | Raw PCM (linear16), uncompressed, no WAV header |
| Bit depth | 16-bit signed, little-endian |
| Channels | Mono |
| Default sample rate | 8000 Hz |
| Supported rates | 8000 · 16000 · 24000 Hz |
| How the rate is chosen | Add `sample-rate` to the stream URL query, for example `wss://bot.example.com/ws?sample-rate=16000`. A missing or unsupported value means 8000. The rate in effect is in `start.media_format.sample_rate`. |
| Same rate both ways | Yes. Send audio back at the rate you receive. |
| Telephony audio | The phone call itself is 8 kHz. At 16 or 24 kHz Exotel upsamples caller audio before sending it, and downsamples your audio to 8 kHz before playing it. Higher rates add no audio quality on the call; choose one only if your speech models expect it. |
| Transport | Base64 string in `media.payload` |
| Received frame | One 20 ms frame per `media` event: 320 bytes at 8 kHz, 640 at 16 kHz, 960 at 24 kHz (before base64) |
| Sent audio size | **Recommended: about 100 ms per `media` event** (1,600 / 3,200 / 4,800 bytes at 8 / 16 / 24 kHz, before base64). Exotel splits what you send into 20 ms frames and plays them in real time. Keep each chunk a multiple of 320 / 640 / 960 bytes; a trailing partial frame is played as a short frame. |
| Sending ahead of playback | Allowed. Exotel buffers your audio and plays it at real-time pace. If you send far ahead and the buffer fills, further `media` events are dropped. Send steady chunks and use `mark` to track playback. |

### Unidirectional vs bidirectional

| | Stream applet (unidirectional) | Voicebot applet (bidirectional) |
|---|---|---|
| Caller audio to you | ✓ | ✓ |
| Your audio to caller | ✗ (messages ignored) | ✓ via `media` |
| Playback control | `stop` only | `mark`, `clear`, `stop` |
| If your socket closes | Streaming stops | The session ends (see below) |

## Barge-in

To interrupt the bot when the caller starts speaking:

1. Your speech detection fires on incoming `media`.
2. Send `clear`.
3. Exotel stops the audio that is playing at the next 20 ms frame (plus any buffering on the call path) and discards every `media` and `mark` you sent before the `clear`.
4. Marks that were still queued are not echoed. Treat every mark you have not received back as not heard.
5. Audio you send after the `clear` plays normally.

| You send | Exotel does |
|----------|-------------|
| `media` A, `mark` "a", `media` B, `mark` "b" | Starts playing A |
| `clear` (while A is playing) | Stops A at the next 20 ms frame, discards B and both marks |
| `media` C, `mark` "c" | Plays C, then echoes `mark` "c" |

Put a `mark` after each sentence or TTS chunk. After a `clear`, the marks you never got back show which parts of the reply the caller did not hear in full.

## Close and error behaviour

| Situation | What Exotel does |
|-----------|------------------|
| Your endpoint does not complete the WebSocket handshake within 5 seconds, refuses it, or answers with an HTTP error | One attempt, no retry. The stream is marked failed and no events are sent. |
| URL scheme is not `wss://` (or `ws://`) | No connection is attempted; the stream fails. Use `wss://` in production: `ws://` is unencrypted and meant for local testing only. |
| URL contains credentials (`wss://user:pass@host/path`) | Exotel removes them from the URL and sends `Authorization: Basic base64(user:pass)` on the handshake. Both user and password are required: a username or token alone (`wss://token@host/path`) is removed and no header is sent. Put credentials only in a `wss://` URL; over `ws://` they travel unencrypted. |
| Caller hangs up | Exotel sends `stop` with reason `"canceled or call ended"` and closes the socket. |
| You send `stop` | The session ends; Exotel sends `stop` and closes the socket. |
| You close the socket (bidirectional) | Same as sending `stop`: the session ends. |
| You send a message that is not valid JSON, or has a field of the wrong type | Treated as a close: the session ends. Validate messages before sending. |
| `media` with empty or invalid base64 `payload` | That event is dropped; the session continues. |
| Unknown `event` value | Ignored; the session continues. |
| You close the socket (unidirectional) | Streaming stops. |

For WebSocket close codes, the 1006 checklist, and the Active Streams API, see [WSS errors & monitoring](./wss-errors-monitoring).

## Echo server

```python
import asyncio, json, websockets

async def handle(ws):
    stream_sid = None
    async for msg in ws:
        ev = json.loads(msg)
        match ev["event"]:
            case "start":
                stream_sid = ev["start"]["stream_sid"]
            case "media":
                await ws.send(json.dumps({
                    "event": "media",
                    "stream_sid": stream_sid,
                    "media": {"payload": ev["media"]["payload"]}
                }))
            case "stop":
                break

async def main():
    async with websockets.serve(handle, "0.0.0.0", 5001):
        await asyncio.Future()

asyncio.run(main())
```

## Related

- [Stream & Voicebot applet](./stream-voicebot-applet)
- [WSS errors & monitoring](./wss-errors-monitoring)
- [Getting started](./getting-started)
