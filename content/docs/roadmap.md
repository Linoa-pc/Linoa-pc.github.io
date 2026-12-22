---
title: "Roadmap"
description: "Linoa roadmap and implementation status: protocol v0.2, federation, MLS E2EE, voice, and future work."
lead: "Linoa is built in phases: first a single-server MVP, then host-based federation, encrypted DMs, voice, and finally distributed authority and ecosystem work. This page summarizes design targets and current progress."
---

## Phase 0 — Protocol specification

**Status:** v0.2 draft complete; community review and a final v0.2 text remain open.

- Initial protocol draft covering identity, events, client API, gateway, federation, sync, E2EE, extensions, and security considerations.
- v0.2 revision: verifiable redaction, origin signatures, origin epochs, visibility stubs, key history, MLS sequencer ordering, KeyPackage claims, DM consent, role hierarchy, lifecycle, host migration, push, discovery, and voice signaling.
- JSON schemas and examples published with the specification.

## Phase 1 — Single-server MVP

**Status:** Linoa 0.3.0 reference implementation covers the core MVP and beyond.

- **Server (Go, SQLite):** accounts, sessions, devices, password recovery, TOTP MFA, recovery codes, account deletion, optional proof-of-work registration protection, and optional SMTP email verification.
- Communities, channels, categories, roles with position hierarchy, channel permission overrides, timeouts, kick/ban, invites and approval joins.
- Server-managed bot accounts with long-lived Bearer tokens, BOT badges in messages/member lists/profiles, login rejection, revocation on delete, and slash command registration with client `/` autocomplete.
- Messages, reactions, edits, verified deletion/redaction, attachments, avatars, icons, read state, idempotency keys, search, pins, threads, moderation reports (host-side queue with resolve/dismiss/reopen and federated forwarding), incoming/outgoing webhooks (secret channel URLs, HMAC-signed event deliveries, host-side execution, federated management), push wake notifications (Web Push, UnifiedPush, and an HMAC-signed mobile relay bridge for APNs/FCM tokens), and event-sourced custom emoji & stickers (inline `:name:` rendering, sticker picker, settings management, and federated image proxying).
- Channel slow mode (`slowmode_seconds`, `429 rate_limited` enforcement, owner/`manage_messages` bypass), scheduled messages (persistent queue, background worker, schedule/list/cancel UI), and message edit history (original and each edit in a modal).
- Call stage layout with ~70/30 call/chat split, full-screen call stage, click-to-fullscreen screen-share/video tiles, and clickable `http(s)` links in channel and DM messages.
- OAuth 2.0 Authorization Code + PKCE for third-party apps and integrations: public/confidential clients, scoped access and rotating refresh tokens with reuse detection, a consent screen, an Apps & integrations screen, and gateway/E2EE scope enforcement.
- Signed event log with Ed25519 server keys, key history, rotation, and revocation recovery CLI.
- WebSocket gateway with community streams, channel subscriptions, typing, and read-state updates.
- Standalone admin page with users, communities, invites, bot accounts, federation blocklist, settings, metrics, audit log, and server backup download.
- **Client (React/TypeScript):** messaging, message forwarding, replies, threads (with per-thread mute), mentions (including roles), search, unread state, notifications (per-community/channel/thread levels and quiet hours), themes, offline cache, multi-account switching, and PWA support.

## Phase 2 — Host-based federation

**Status:** implemented and covered by multi-server integration tests.

- Signed server-to-server requests with replay protection and descriptor key-continuity checks.
- Remote membership joins, leaves, approval flow, and remote administration forwarding.
- Origin-signed event submission, inbox delivery, pull catch-up, retries, and visibility stubs.
- Federated attachments, media proxying, remote profiles/avatars, and profile update events.
- Federation server blocklist and remote invite resolution.
- Host-signed community checkpoints with participant checkpoint gossip, durable equivocation proofs, and an admin System-page verifier.
- Operator-driven host migration: freeze, signed acceptance, export/import, `community.authority_changed` commit, old-host `301 moved`, and participant switch.
- Pinned messages, threads, search, and voice signaling across servers.

## Phase 3 — E2EE private conversations

**Status:** MLS DMs implemented with the reference client; hardening and interop work continues.

- MLS (RFC 9420) with the `MLS_128_DHKEMX25519_AES128GCM_SHA256_Ed25519` cipher suite.
- Identity keys, device keys, certificates, device verification, and trust snapshots.
- KeyPackage publish/claim with idempotency, rate limits, and last-resort fallback.
- Per-conversation sequencer, opaque envelopes, per-device mailboxes and acknowledgements.
- 1:1 and group DMs, membership/device changes via commits, DM policy and message requests, peer blocking.
- Client-side encrypted DM attachments and passphrase-encrypted E2EE backup/restore.
- 1:1 and group DM voice/video mesh calls signaled inside MLS application messages (deterministic peer-to-peer mesh negotiation).

## Phase 4 — Voice & video

**Status:** WebRTC mesh with host-authoritative signaling works; SFU and media E2EE remain future work.

- Host-authoritative voice rooms and gateway signaling with signed federation relay.
- WebRTC mesh audio/video, mute/deafen, screen sharing, speaking detection.
- Push-to-talk, per-participant volume, a 3-mode client-side noise filter (Off / Standard Web Audio DSP / Strong RNNoise WASM with fallback), and device selection.
- Server-issued time-limited TURN credentials.
- Future: SFU for larger calls, media E2EE, and recording considerations.

## Phase 5 — Distributed communities & ecosystem

**Status:** reserved in protocol v0.2; not yet implemented.

- Replicated community authority (`authority.mode = "replicated"`), multi-replica delivery, failover, and authority changes.
- Broader host equivocation accountability: host-signed checkpoints and participant gossip with stored proofs are implemented; a global transparency log and non-repudiation gossip remain future work.
- Sequencer handoff for E2EE conversations.
- Account migration between home servers anchored by identity keys.
- Command execution engines and richer ecosystem integrations (reference server bot accounts with slash-command registration/autocomplete, webhooks, custom emoji, threads, and search are implemented).
- Native app polish, third-party server implementations, and a published conformance suite.

## How to read this roadmap

Phases describe design scope rather than strict release dates. Some later-phase capabilities are already present because the data model and protocol made them possible early, while other earlier items continue to receive hardening. Progress is tracked in the open source repositories; see [Contributing](/docs/contributing) to get involved.
