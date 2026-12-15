---
id: commands
title: Exotel CLI Command Reference
description: "Every exotel command and option: calls, voice AI, VoiceBots, numbers, call records, campaigns, Legs API and ExoML, SIP trunks, MCP and help commands."
sidebar_label: Command reference
sidebar_position: 4
---

# Command reference

Generated from `exotel-cli` 0.3.0 (`exotel help <command>`). Run `exotel help <command>` for the version you have installed.

Markers: `$` billed, `~` changes live call routing, `!` cannot be undone. Every command that changes your account, and every marked one, asks for confirmation (or needs `--yes`); read-only commands never ask. Every command accepts `--json`, and the ones that call Exotel accept `--dry-run`.

## Get started

### exotel init

Log in, connect your coding agents, install skills.

```text
exotel init                 log in, connect your coding agents (MCP), install Exotel skills
```

### exotel config

Saved defaults.

```text
exotel config                     show your saved defaults
exotel config set <key> <value>   e.g. exotel config set my-number +919876543210
exotel config unset <key>
Keys: 
  my-number  your phone, used as --to when you call yourself
  caller-id  ExoPhone shown to the person you call (--caller-id)
  bot        default VoiceBot id (--bot-id)
```

### exotel completion

Tab-completion.

```text
Tab-completion for commands, subcommands and options:
  zsh:   exotel completion zsh > "${fpath[1]}/_exotel"   then open a new terminal
         (or add to ~/.zshrc:  eval "$(exotel completion zsh)")
  bash:  exotel completion bash > ~/.exotel-completion.bash && echo 'source ~/.exotel-completion.bash' >> ~/.bashrc
  fish:  exotel completion fish > ~/.config/fish/completions/exotel.fish
Homebrew installs it for you.
```

## Calls and voice AI

### exotel call

Guided test call.

```text
exotel call [phone number]          guided: asks what should answer and places the call
  --bot-id <name or id>              an Exotel VoiceBot
  --app-id <flow id>                 an App Bazaar flow (IVR, Voicebot applet…)
  --stream-url wss://…               your own bot (Connect Voice AI)
  --caller-id <ExoPhone>  --record  --no-wait  --yes
```

### exotel voice-ai

Your own bot over WebSocket (AgentStream).

```text
Put a voice bot on a phone call. Three ways, all over WSS:

  1. Connect Voice AI (standard, outbound, no flow):
     exotel voice-ai connect --to <E.164> --stream-url wss://your-bot/path?sample-rate=8000
  2. App Bazaar flow with a Voicebot applet (inbound + outbound; needed for ElevenLabs and Bolna):
     exotel voice-ai setup --stream-url wss://… | --platform elevenlabs|bolna     prints the WSS URL and the exact steps
     exotel voice-ai connect --to <E.164> --app-id <app_id of the flow YOU created>
  3. Legs API + ExoML <StartStream> (no flow; needs an LP-enabled API key/token + LP number from Exotel support):
     exotel voice-ai connect --via legs --exophone <LP number> --to <E.164> --stream-url wss://… --events https://…
       --events https://<your public endpoint>   (required by the Legs API; it only has to answer 2xx;
       starter: exotel events scaffold, without BOT_WSS it only acknowledges). The CLI follows the leg and sends
       <StartStream> on leg_answered; --no-follow if your endpoint sends it itself (the scaffold with BOT_WSS set). Exotel VoiceBot: --bot-id <id> instead of --stream-url.
      --listen <port> to let the CLI answer at your endpoint (StartStream within ~0.5 s of the answer);
      --ws-proxy <bot port> serves the bot's WebSocket through the same port, so one tunnel covers both.
      The local receiver is never open: EXOTEL_EVENTS_USER/PASS (Basic), or else a secret token the CLI adds to the
      --events URL as https://<public>/<token>/…; --no-auth turns it off. With --ws-proxy, --stream-url must use the
      --events host, and it carries the token in every mode except --no-auth (StartStream sends no Basic auth).)
     Inbound, no flow: exotel voice-ai inbound --number <LP DID> --stream-url wss://… --events https://<public>/events --listen <port> [--ws-proxy <bot port>]

Your bot directly (standard):
  exotel voice-ai connect --to <E.164> --stream-url wss://your-bot/path?sample-rate=8000

Through a flow (App Bazaar flow with a Voicebot applet holding your wss URL, plus any other applets):
  exotel voice-ai connect --to <E.164> --app-id <app_id>

Options (both):  --caller-id <ExoPhone>  --record  --time-limit <sec ≤14400>  --custom-field <text>
                 --status-callback <https url>  --status-events answered,terminal,ringing  --wait
Direct only:     --recording-channels single|dual  --stream-name <label>
Flow only:       --timeout <ring seconds>  --call-type trans  --flow-url <full flow URL instead of --app-id>

Inbound calls: assign the ExoPhone to the flow (exotel numbers update --exophone-sid … --voice-url <flow url>).
```

### exotel voicebot

Exotel-hosted VoiceBots.

```text
Exotel-hosted VoiceBot, end to end:
  exotel voicebot create --prompt "<what the bot does, its greeting, language, rules>" [--wait]
  exotel voicebot list
  exotel voicebot attach --number <ExoPhone E.164> --app-id <app_id>     inbound: route the number to the bot's flow
  exotel voicebot call --bot-id <id> --to <E.164> [--caller-id <your ExoPhone>] [--wait]   $
  exotel voicebot transcript --call-sid <CallSid>   (or --session <uuid>)
  exotel voicebot debug --call-sid <CallSid>         why a call failed or went wrong
```

### exotel integrate

ElevenLabs and Bolna.

```text
Connect Exotel to a voice-AI platform and test it.

  exotel integrate elevenlabs login | status | setup | call | result
  exotel integrate bolna      login | status | setup | call | result

  login                         save the platform API key (prompt, or ELEVENLABS_API_KEY / BOLNA_API_KEY)
  status                        agents, and which Exotel numbers are already linked
  setup [--agent <id> --number <ExoPhone> --app-id <app_id>]
                                the steps to link Exotel (ElevenLabs: does the API part for you)
  call --agent <id> --to <E.164> [--number <linked number>] [--wait]      $  outbound call
  result --id <conversation_id | execution_id>                            transcript and outcome
```

## Numbers, records, campaigns

### exotel numbers

Phone numbers (ExoPhones).

```text
exotel numbers list [--page 2] [--page-size 100] | --all
exotel numbers get (--exophone-sid <sid> | --number <phone number>)
exotel numbers available [--country IN] [--type landline|mobile|tollfree] [--region KA] [--contains 80] [--sms]
exotel numbers buy --number <number from 'available'> [--app-id <flow> | --voice-url <flow url>] [--sms-url …] [--name …]   $
exotel numbers update (--exophone-sid <sid> | --number <phone>) (--app-id <flow> | --voice-url <flow url>) [--sms-url …] [--name …]          ~
exotel numbers release (--exophone-sid <sid> | --number <phone>)                                                                           !
KYC: Indian numbers need your account's KYC to be approved; Exotel support can help if a purchase is refused.
```

### exotel calls

Call logs and recordings.

```text
Call records and recordings (Voice v1 Calls API):
  exotel calls list [--since "2026-11-01 00:00:00"] [--until "…"] [--status completed|failed|busy|no-answer]
                    [--direction inbound|outbound-dial|outbound-api] [--from <E.164>] [--to <E.164>] [--exophone <num>]
                    [--page-size 50] [--after <cursor>]        up to 6 months back, max 1-month range per request
  exotel calls get --call-sid <sid> [--details]               --details adds per-leg information
  exotel calls recording --call-sid <sid> [--out file.mp3]    download the recording (URLs are time-limited)
```

### exotel campaigns

Outbound call campaigns.

```text
Outbound call campaigns:
  exotel campaigns list [--status InProgress,Paused] [--name …] [--limit 20]
  exotel campaigns get --campaign-sid <id>
  exotel campaigns calls --campaign-sid <id> [--status completed|failed|busy|no-answer] [--limit 50]
  exotel campaigns lists                                         contact lists (for --lists)
  exotel campaigns create --caller-id <ExoPhone> (--numbers <a,b,…> | --lists <L1,…>) (--app-id <flow> | --text "greeting")
        [--name …] [--retries 0-3 --retry-on busy,no-answer,failed --retry-interval 15 --retry-mechanism Linear|Exponential]
        [--send-at 2026-11-04T09:00:00+05:30 --end-at …] [--throttle <calls/min>] [--custom-field …]
        [--call-status-callback https://… --call-schedule-callback https://… --status-callback https://…]      $
  exotel campaigns pause|resume --campaign-sid <id>                                                         ~
  exotel campaigns complete --campaign-sid <id>     (remaining calls marked failed)                          !
  exotel campaigns archive|delete --campaign-sid <id>                                                       !
Limits: 5,000 numbers per campaign, up to 3 retries, 60 calls/min default capacity, 30-day default duration.
```

## Call control (Legs API + ExoML)

### exotel leg

Legs, bridges and ExoML actions.

```text
Legs API + ExoML (LP). From Exotel support you need: an LP-enabled API key + token (not every key on the
account has Legs access) and an LP number (DID) to use as --exophone. Host: cpaas-api.in.exotel.com
Legs (one call connection each).
exotel leg create --to <number|sip:user@host> --exophone <ExoPhone> --events <https://…>
                  [--network pstn|voip] [--param <correlation id>] [--timeout 30] [--setup-timeout 30] [--ring-timeout 30]
                  [--time-limit 14400] [--amd] [--async-amd] [--reference-leg <sid>] [--priority normal|high] [--dc <code> --nso <code>]
exotel leg get --leg-sid <leg_sid> [--include bridge,recording,hold,gather,play,tx_audio,rx_audio]
exotel leg events --leg-sid <leg_sid> [--name leg_answered]          event history (no endpoint needed)
One-line ExoML actions on a live leg (all POST /legs/<leg_sid>/actions):
  exotel leg say --leg-sid <sid> --text "…" [--voice Aditi --language en --loop 1]   |  stop-say
  exotel leg play --leg-sid <sid> --url https://…/a.wav|sound:<file> [--loop 1]      |  stop-play
  exotel leg gather --leg-sid <sid> --digits 4 --timeout 10 --finish-on "#" [--prompt "Enter your PIN"]
  exotel leg record --leg-sid <sid> [--format mp3 --channel stereo --storage s3|https …]  |  stop-record
  exotel leg voicemail --leg-sid <sid> --prompt "Leave a message" --silence 5 --timeout 30 --finish-on "#"
  exotel leg stream --leg-sid <sid> --url wss://bot/path [--direction unidirectional]  |  stop-stream [--stream <sid>]
  exotel leg answer | hangup | hold [--moh-url …] | unhold | mute|unmute [--direction in|out|both] --leg-sid <sid>
  exotel leg dial --leg-sid <sid> --to <num> --exophone <num>   |  send-digits --leg-sid <sid> --digits 1234#
  exotel leg monitor --leg-sid <sid> (--monitor-leg <sid> | --to <supervisor>) [--rx muted|enabled]  |  stop-monitor
  exotel leg refer --leg-sid <sid> --events <new endpoint>
Inbound calls without a flow: exotel leg inbound --number <LP DID> --events https://…   (prints the setup steps)
exotel leg action --leg-sid <leg_sid> (--file flow.xml | --xml '<Flow>…</Flow>') [--param <tag>]

Bridges (join legs into one conversation)
exotel bridge create --legs <leg1,leg2> --events <https://…> [--absorb-dtmf] [--max 10] [--record]
exotel bridge get --bridge-sid <bridge_sid>
exotel bridge update --bridge-sid <bridge_sid> [--record | --no-record] [--max 15]
exotel bridge stop --bridge-sid <bridge_sid>                                   (ends the bridge, disconnects legs)
exotel bridge join --bridge-sid <bridge_sid> --leg-sid <leg_sid> [--absorb-dtmf]   (sends <JoinBridge> to the leg)
exotel bridge leave --leg-sid <leg_sid>                                        (sends <LeaveBridge>)
exotel bridge action --bridge-sid <bridge_sid> (--file flow.xml | --xml …)     (plays/records for everyone on the bridge)

Events
exotel events listen [--port 8080] [--log events.jsonl] [--ws-proxy <bot port>] [--no-auth]   local receiver (+ bot WebSocket on the same port);
  needs EXOTEL_EVENTS_USER/PASS (Basic) or a secret path https://<tunnel>/<token>/ (token generated once, or EXOTEL_EVENTS_TOKEN)
exotel events scaffold --lang node|python [--dir .]          starter endpoint code
```

### exotel events

Receive call events locally.

```text
Legs API + ExoML (LP). From Exotel support you need: an LP-enabled API key + token (not every key on the
account has Legs access) and an LP number (DID) to use as --exophone. Host: cpaas-api.in.exotel.com
Legs (one call connection each).
exotel leg create --to <number|sip:user@host> --exophone <ExoPhone> --events <https://…>
                  [--network pstn|voip] [--param <correlation id>] [--timeout 30] [--setup-timeout 30] [--ring-timeout 30]
                  [--time-limit 14400] [--amd] [--async-amd] [--reference-leg <sid>] [--priority normal|high] [--dc <code> --nso <code>]
exotel leg get --leg-sid <leg_sid> [--include bridge,recording,hold,gather,play,tx_audio,rx_audio]
exotel leg events --leg-sid <leg_sid> [--name leg_answered]          event history (no endpoint needed)
One-line ExoML actions on a live leg (all POST /legs/<leg_sid>/actions):
  exotel leg say --leg-sid <sid> --text "…" [--voice Aditi --language en --loop 1]   |  stop-say
  exotel leg play --leg-sid <sid> --url https://…/a.wav|sound:<file> [--loop 1]      |  stop-play
  exotel leg gather --leg-sid <sid> --digits 4 --timeout 10 --finish-on "#" [--prompt "Enter your PIN"]
  exotel leg record --leg-sid <sid> [--format mp3 --channel stereo --storage s3|https …]  |  stop-record
  exotel leg voicemail --leg-sid <sid> --prompt "Leave a message" --silence 5 --timeout 30 --finish-on "#"
  exotel leg stream --leg-sid <sid> --url wss://bot/path [--direction unidirectional]  |  stop-stream [--stream <sid>]
  exotel leg answer | hangup | hold [--moh-url …] | unhold | mute|unmute [--direction in|out|both] --leg-sid <sid>
  exotel leg dial --leg-sid <sid> --to <num> --exophone <num>   |  send-digits --leg-sid <sid> --digits 1234#
  exotel leg monitor --leg-sid <sid> (--monitor-leg <sid> | --to <supervisor>) [--rx muted|enabled]  |  stop-monitor
  exotel leg refer --leg-sid <sid> --events <new endpoint>
Inbound calls without a flow: exotel leg inbound --number <LP DID> --events https://…   (prints the setup steps)
exotel leg action --leg-sid <leg_sid> (--file flow.xml | --xml '<Flow>…</Flow>') [--param <tag>]

Bridges (join legs into one conversation)
exotel bridge create --legs <leg1,leg2> --events <https://…> [--absorb-dtmf] [--max 10] [--record]
exotel bridge get --bridge-sid <bridge_sid>
exotel bridge update --bridge-sid <bridge_sid> [--record | --no-record] [--max 15]
exotel bridge stop --bridge-sid <bridge_sid>                                   (ends the bridge, disconnects legs)
exotel bridge join --bridge-sid <bridge_sid> --leg-sid <leg_sid> [--absorb-dtmf]   (sends <JoinBridge> to the leg)
exotel bridge leave --leg-sid <leg_sid>                                        (sends <LeaveBridge>)
exotel bridge action --bridge-sid <bridge_sid> (--file flow.xml | --xml …)     (plays/records for everyone on the bridge)

Events
exotel events listen [--port 8080] [--log events.jsonl] [--ws-proxy <bot port>] [--no-auth]   local receiver (+ bot WebSocket on the same port);
  needs EXOTEL_EVENTS_USER/PASS (Basic) or a secret path https://<tunnel>/<token>/ (token generated once, or EXOTEL_EVENTS_TOKEN)
exotel events scaffold --lang node|python [--dir .]          starter endpoint code
```

### exotel exoml

Validate ExoML.

```text
exotel exoml validate <flow.xml>         check ExoML before sending it
```

## Flows, SIP and anything else

### exotel applet

Test or scaffold flow webhooks.

```text
exotel applet test connect|gather|dial|passthru|stream <https URL>   call it like Exotel does, check the reply
exotel applet scaffold connect|gather|passthru|dial|stream [--lang node|python]   starter Dynamic URL handler
```

### exotel trunk

SIP trunking.

```text
exotel trunk setup --name <name> [--number <E.164>] [--ip <IPv4>] [--uri <host:port>] [--transport tls|tcp] [--mode pstn|flow] [--caller-id <E.164>]
exotel trunk create --name <name ≤16 chars, letters/digits/_>
exotel trunk map-number --trunk-sid <sid> --number <E.164> [--mode pstn|flow]
exotel trunk set-number-mode --trunk-sid <sid> --id <phone_number_id> --number <E.164> --mode pstn|flow
exotel trunk whitelist-ip --trunk-sid <sid> --ip <IPv4> [--mask 32]
exotel trunk destination --trunk-sid <sid> --uri <ip_or_fqdn:port> [--transport tls|tcp]
exotel trunk credentials add --trunk-sid <sid> --user <name> [--label <friendly name>]   (password: prompt, EXOTEL_SIP_PASSWORD or --password-stdin)
exotel trunk credentials list --trunk-sid <sid>
exotel trunk credentials delete --trunk-sid <sid> --id <credential_id>
exotel trunk caller-id --trunk-sid <sid> --number <E.164>
exotel trunk delete --trunk-sid <sid>
```

### exotel mcp

Exotel MCP server and tools.

```text
exotel mcp tools [--filter text] | mcp tool <name> | mcp call <tool> key=value…   (VoiceBot, SMS, WhatsApp, CQA, AI Assist…)
exotel mcp install | config | clients   connect agents; they run "exotel mcp proxy", so their configs hold no token
```

### exotel skill

Agent skills.

```text
exotel skill list | install
```

### exotel api

Any Exotel REST endpoint.

```text
exotel api <GET|POST|PUT|DELETE> </path/with/{sid}> [--host api|cpaas] [--query …] [--data '{json}'] [--form …]
```

## Help

### exotel ask

Which API to use.

```text
exotel ask "connect my OpenAI bot to a phone call"     recommends the API, the command and the gotchas
```

### exotel explain

What a status or error code means.

```text
exotel explain <code|word> | explain --list            what a status / error code means (e.g. 408, 1012, no-answer, 23005)
```

### exotel docs

Search the Exotel docs.

```text
exotel docs search <words> | docs show <url>           search/read developer.exotel.com + docs.exotel.com
```

## All commands

```text
exotel 0.3.0 — Exotel from the terminal, built for coding agents

NOT SURE WHICH API?
  exotel ask "connect my OpenAI bot to a phone call"     recommends the API, the command and the gotchas
  exotel docs search <words> | docs show <url>           search/read developer.exotel.com + docs.exotel.com
  exotel explain <code|word> | explain --list            what a status / error code means (e.g. 408, 1012, no-answer, 23005)

GET STARTED
  exotel call [number]        place a call; asks what to connect (VoiceBot, flow or your wss bot)
  exotel config               saved defaults: your number, caller ID, default bot
  exotel completion zsh|bash|fish   tab-completion for your shell
  exotel init                 log in, connect your coding agents (MCP), install Exotel skills
  exotel login | whoami | doctor
  exotel logout               delete saved credentials and remove Exotel from your agents' configs
  exotel balance              account balance

CALLS, RECORDINGS, CAMPAIGNS  → exotel calls --help, exotel campaigns --help
  exotel calls list [--since 2026-11-01 --status completed …] | get --call-sid <sid> [--details] | recording --call-sid <sid>
  exotel campaigns list | get | calls | lists | create … $ | pause | resume ~ | complete | archive | delete !

PHONE NUMBERS (ExoPhones)
  exotel numbers list | get --exophone-sid <sid>
  exotel numbers available [--type landline|mobile|tollfree --region KA]   search numbers you can buy
  exotel numbers buy --number <number> [--app-id <flow>]               $  one-time + monthly charges
  exotel numbers update --exophone-sid <sid> --app-id <flow>           ~  changes live routing
  exotel numbers release --exophone-sid <sid>                          !  permanent

SIP TRUNKING (Dynamic SIP trunks)
  exotel trunk setup --name <n> --number <E.164> --ip <IPv4> --uri <host:port>   create + configure in one go
  exotel trunk create | map-number | set-number-mode | whitelist-ip | destination | caller-id | delete
  exotel trunk credentials add | list | delete
  → exotel trunk --help for every flag

AI VOICE  → exotel voice-ai --help
  exotel voice-ai connect --to <E.164> --stream-url wss://…   $   call a number, connect it to YOUR bot (Connect Voice AI)
  exotel voice-ai connect --to <E.164> --app-id <app_id>        $   …or to an App Bazaar flow with a Voicebot applet
  exotel voicebot create | call | transcript | attach | debug            Exotel-hosted VoiceBots → exotel voicebot --help

VOICE-AI PLATFORMS (already connected to Exotel)  → exotel integrate --help
  exotel integrate elevenlabs|bolna status | setup | call --agent <id> --to <E.164> [--wait] | result --id <id>

CALL CONTROL (Legs API + ExoML; needs enablement by Exotel support)  → exotel leg --help
  exotel leg create --to <num|sip:> --exophone <num> --events <https://…>  $
  exotel leg get | events | action --leg-sid <sid> --file flow.xml
  exotel bridge create --legs <a,b> --events <url> | get | update | stop | join | leave | action
  exotel events listen [--port 8080]      receive live call events locally (acks within Exotel's 1 s)
  exotel events scaffold --lang node|python   starter HTTPS event endpoint
  exotel exoml validate <flow.xml>         check ExoML before sending it

FLOW WEBHOOKS (your Dynamic URLs)
  exotel applet test connect|gather|dial|passthru|stream <https URL>   call it like Exotel does, check the reply
  exotel applet scaffold connect|gather|passthru|dial|stream [--lang node|python]   starter Dynamic URL handler

EVERYTHING ELSE
  exotel api <GET|POST|PUT|DELETE> </path/with/{sid}> [--host api|cpaas] [--query …] [--data '{json}'] [--form …]
  exotel mcp tools [--filter text] | mcp tool <name> | mcp call <tool> key=value…   (VoiceBot, SMS, WhatsApp, CQA, AI Assist…)
  exotel mcp install | config | clients   connect agents; they run "exotel mcp proxy", so their configs hold no token
                                        --toolsets voicebot,calls gives the agent only those tools (faster)
  exotel skill list | install

  $ = billed or rings a real phone   ~ = changes live routing   ! = cannot be undone
  Every command that changes your account (and every marked one) asks first: --yes (or a "y" at the
  prompt). Without it the CLI stops with exit code 3. Read-only commands never ask.

FLAGS   --json  --dry-run  --yes/-y  --force  --allow-custom-host (send credentials to a non-Exotel host; not for "mcp proxy")
EXIT    0 ok · 1 error · 2 usage · 3 confirmation needed · 4 not logged in
ENV     EXOTEL_ACCOUNT_SID EXOTEL_API_KEY EXOTEL_API_TOKEN EXOTEL_API_BASE_URL EXOTEL_CALLER_ID
        EXOTEL_AUTH_JSON EXOTEL_MCP_URL (Exotel hosts only for "mcp proxy") EXOTEL_CONFIG_DIR
        (credentials go only to https://*.exotel.com / *.exotel.in unless --allow-custom-host is passed)
```
