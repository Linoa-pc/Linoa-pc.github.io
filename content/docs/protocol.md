---
title: "Linoa Protocol v0.2"
description: "Linoa Protocol v0.2 overview: identifiers, events, signatures, redaction, federation, E2EE, sync, gateway, and extensions."
lead: "Linoa Protocol is the wire specification shared by clients, servers, federation, and voice signaling. It is implementation-independent: the Go server and TypeScript client exist to exercise it, not to define it. Version 0.2 is the current draft."
---

<Callout title="Specification map">
v0.2 is organized into documents for overview, identifiers and discovery, events, server authentication, federation API, client API, gateway, sync and offline behavior, E2EE, versioning/extensions, security considerations, and voice signaling. Machine-readable schemas and examples accompany the prose specification.
</Callout>

## Identifiers and discovery

- **Handles** — users are `localpart@server`; communities use `!localpart@server` in display form.
- **Object IDs** — ULID-based IDs with type prefixes: `usr_`, `com_`, `chn_`, `rol_`, `evt_`, `att_`, `dev_`, `ses_`, and E2EE prefixes such as `ikey_`, `dkey_`, `clm_`, and `env_`.
- **WebFinger** — resolves handles to actor/profile endpoints.
- **Server descriptor** — `/.well-known/linoa` publishes server identity, endpoints, protocol versions, feature flags, limits, and permanent key history.
- **Server names** — host or host:port with normalized lowercase form. A server name is a permanent identity; the reference server refuses to start if the configured name differs from its pinned identity file.

## Event model

Community state is an append-only log of signed events. Each event has a contiguous `seq` within its community and a stable `event_id`. Message IDs are the event IDs of `message.created` events. Read state and typing indicators are not events.

```json
{
  "event_id": "evt_01...",
  "community_id": "com_01...",
  "seq": 42,
  "type": "message.created",
  "actor": "bob@server-b.example",
  "origin_server": "server-b.example",
  "origin_epoch": "ep_01...",
  "origin_seq": 57,
  "channel_id": "chn_01...",
  "created_at": "2026-12-17T12:00:00.000Z",
  "payload": { "content": "Hello" },
  "payload_sha256": "<64 lowercase hex>",
  "origin_signature": { "signer": "server-b.example", "key_id": "key_01...", "alg": "ed25519", "value": "..." },
  "actor_signature": null,
  "signatures": [{ "role": "authority", "signer": "server-a.example", "key_id": "key_01...", "alg": "ed25519", "value": "..." }]
}
```

- `payload_sha256` is SHA-256 over the JCS canonical form of `payload`.
- The **origin signature** is made by the actor's home server over the origin core, which includes the origin epoch/sequence, channel, timestamp, and payload hash.
- The **authority signature** is added by the community host after sequencing and binds the full event frame, including both origin and optional actor signatures.
- **Origin epochs** — `(origin_server, origin_epoch, origin_seq)` deduplicates submissions. On a sequence conflict the origin rotates its epoch and retries.

## Verifiable redaction

Deleting a message appends a `message.deleted` event and replaces the payload of the target `message.created` event — and every `message.edited` event targeting it — with exactly `{"redacted": true}`. Hashes and signatures stay unchanged, so history remains verifiable while the content and attachment blobs are gone. Optional actor signatures and host-policy erasure use the same mechanism.

## Event types

| Group | Examples |
| --- | --- |
| Community lifecycle | `community.created`, `updated`, `deleted`, `authority_changed` |
| Channels & roles | `channel.created/updated/deleted`, `role.created/updated/deleted` |
| Membership | `member.joined/left/kicked/banned/unbanned`, `roles_updated`, `timed_out`, `profile_updated` |
| Messaging | `message.created/edited/deleted`, `reaction.added/removed` |
| Extensions | `x-linoa-pins.pinned/unpinned` and other vendor-prefixed events |

## Federation API

Federation is a signed HTTPS API under `/federation/v1`. The host-based model and migration flow are described in the [Federation](/docs/federation) guide. Key endpoints cover community descriptors, join/leave, candidate event submission, event pull and inbox delivery, media/attachments, profiles and avatars, invites, E2EE envelope delivery, voice signaling, and host migration.

Requests carry server identity, key ID, timestamp, signature, and protocol version headers. Replay protection, descriptor key-continuity checks, and validity windows apply to every caller.

## Client API and gateway

Clients connect only to their home server. The REST API under `/api/v1` handles authentication, accounts, devices, communities, channels, messages, reactions, attachments, read state, search, E2EE key packages and mailboxes, notification preferences, voice ICE servers, and admin operations.

Third-party apps can connect through OAuth 2.0 Authorization Code + PKCE with scoped `profile`, `read`, `write`, `gateway`, and `e2ee` tokens. Users approve access on a consent screen and can review or revoke connected apps; see [External apps & OAuth](/docs/apps).

The WebSocket gateway under `/gateway/v1` provides the real-time stream: the community event stream (events and visibility stubs), per-channel subscriptions, typing indicators, read-state updates, and voice room operations. Clients lazily load channel history through REST and use gateway cursors for live delivery.

## Sync and offline behavior

- Event sequences are contiguous and ordered; receivers advance a per-community cursor and repair gaps by pulling `?since=`.
- Write requests use idempotency keys so retries after timeouts do not create duplicates.
- Clients can queue outgoing messages locally and flush them with the same idempotency key when connectivity returns.
- Visibility stubs occupy sequence positions without storing canonical events.

## End-to-end encryption

Private 1:1 and group DMs use MLS (RFC 9420) with the cipher suite `MLS_128_DHKEMX25519_AES128GCM_SHA256_Ed25519`. Device credentials bind a handle and device ID, while optional user identity keys certify devices. Each conversation has a sequencer that assigns contiguous envelope sequence numbers; envelopes are opaque to servers and delivered to per-device mailboxes with acknowledgements. See [Security & privacy](/docs/security) for the trust model.

## Voice signaling

Voice rooms are host-authoritative and in-memory per channel. Gateway operations handle join, joined, peer join/leave, signals, and leave; remote participants are relayed through signed federation routes. Media itself is WebRTC peer-to-peer mesh with optional TURN relay. See [Voice & video](/docs/voice).

## Versioning and extensions

- Descriptors advertise protocol versions and feature flags such as `federation.host`, `federation.participant`, `e2ee.mls`, `voice.webrtc`, `oauth.pkce`, and `discovery.directory`.
- Unknown fields and event types are tolerated by design; vendor extensions use `x-<vendor>-` names.
- Reserved hooks include `authority.mode: "replicated"`, `causality`, `actor_signature` enforcement, and event-level replica attestations.
- Breaking changes require a protocol version bump; additive features are negotiated through descriptors and feature flags.

## Conformance

The reference implementation treats the specification as normative: Go tests exercise signed descriptors, key rotation and revocation, three-server federation, host migration, MLS relay behavior, voice signaling, and permission enforcement. Third-party implementations are encouraged to validate against the JSON schemas and examples published with the specification.
