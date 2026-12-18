---
title: "Voice & video"
description: "Linoa Voice: host-authoritative signaling, WebRTC mesh calls, TURN credentials, screen sharing, and 1:1 E2EE DM calls."
lead: "Linoa Voice uses host-authoritative signaling over the Linoa gateway and federation, while WebRTC carries audio, video, and screen-share media. The reference client implements a mesh for small calls and 1:1 calls inside encrypted DMs."
---

## Signaling model

Voice rooms are in-memory rooms owned by the host server of a community, keyed by channel ID. Signaling is delivered through the existing gateway connection to each user's home server:

| Gateway operation | Purpose |
| --- | --- |
| `voice.join` | Join a channel's voice room, optionally with video. |
| `voice.joined` | Current room participants returned to the joining client. |
| `voice.peer_joined` / `voice.peer_left` | Presence notifications for room membership. |
| `voice.signal` | Relay WebRTC offers, answers, and ICE candidates to a peer. |
| `voice.leave` / `voice.left` | Leave the room and notify peers. |

For remote members, the home server relays join, leave, signal, and event operations to the community host over signed federation endpoints under `/federation/v1/voice/`. The host does not terminate media; it only routes signaling.

## Media transport

- **WebRTC mesh** — every participant connects to every other participant. This is appropriate for small calls; bandwidth and CPU grow with participant count.
- **TURN relay** — for restrictive NATs, the server can issue time-limited TURN credentials. A coturn deployment uses a shared static-auth-secret; the server computes HMAC-SHA1 credentials for an expiry-prefixed username.
- **ICE configuration** — clients fetch STUN/TURN settings from `GET /api/v1/voice/ice-servers` when joining, with a static build-time fallback.
- **Media security** — WebRTC uses DTLS-SRTP in transit. End-to-end media encryption (insertable streams), SFU fan-out, and recording are not implemented.

## Client features

- Voice channels and video calls with participant tiles.
- Mute, deafen, camera toggle, and leave controls.
- Screen sharing via `getDisplayMedia`, replacing or adding a video track and renegotiating.
- Speaking detection using local Web Audio level analysis, shown as a ring/glow on the active tile.
- Push-to-talk (button or held Space key), per-participant volume sliders, and a noise-suppression toggle.
- Microphone, camera, and speaker device selection persisted locally.

## 1:1 encrypted DM calls

Direct-message calls are handled differently from community voice channels. In a 1:1 E2EE conversation, WebRTC offer/answer/ICE signals are sent as `{type:"call"}` MLS application messages, so the signaling itself is encrypted end to end and no server-side voice room is required. The client polls the encrypted conversation while a call is active and shows an incoming/active call overlay with accept, decline, mute, camera, and hang-up controls.

<Callout title="Scope">
DM calls are available in 1:1 conversations. Group DM calls use the same MLS signaling channel only as a future extension; community voice channels use the host room model.
</Callout>

## Deployment notes

Configure TURN with server flags or environment variables:

```bash
linoa-server \
  -turn-urls "stun:stun.example.org:3478,turn:turn.example.org:3478?transport=udp" \
  -turn-secret "$COTURN_STATIC_AUTH_SECRET" \
  -turn-ttl 3600
```

Without TURN, calls still work on many home and office networks via STUN and direct connectivity, but symmetric NATs and restrictive firewalls may block media. See [Self-hosting](/docs/self-hosting) for the full server configuration.

## Planned work

- SFU support for larger calls and lower client upload cost.
- Media end-to-end encryption for private calls.
- Group DM call signaling and richer room controls.
- Server-side call recording (not planned for the privacy-first default profile).
