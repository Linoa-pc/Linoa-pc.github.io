---
title: "Architecture"
description: "Linoa architecture: clients, home servers, community hosts, participant replicas, event logs, and signed federation."
lead: "Linoa separates identity, community authority, and message delivery. Users keep a home server for their account; each community has a host server with the canonical log; participant servers keep replicas for their own members."
---

## Components

| Component | Responsibility |
| --- | --- |
| **Linoa Client** | Web, PWA, desktop/mobile shell. UI, local storage, E2EE key management, notifications, and WebRTC media. |
| **Linoa Server** | Reference Go server. Accounts, sessions, communities, permissions, storage, gateway, and admin tooling. |
| **Linoa Protocol** | Implementation-independent wire specification for identity, events, client API, gateway, E2EE, and voice signaling. |
| **Linoa Federation** | Signed server-to-server transport: community descriptors, join/leave, event submission, delivery, catch-up, media, and migration. |
| **Linoa Voice** | Host-authoritative room signaling over the gateway and federation, with WebRTC carrying media peer-to-peer or through TURN. |

## Server roles

### Home server

The only server a client connects to. It authenticates the user, stores their account and devices, receives outbound events for communities, holds the E2EE mailbox and key packages, and acts as the egress point for federation. A server can be the home server for many users and the host for any number of communities at the same time.

### Community host

The authority for one community. The host validates candidate events submitted by participants, assigns `seq` and `event_id`, adds the host's authority signature, appends the event to the canonical log, and fans it out to participant servers. For communities hosted locally, the home server and host are the same server.

### Participant server

A server with at least one local user who is a member of a remote-hosted community. It keeps a replica of the community, submits origin-signed candidate events on behalf of its local users, pulls missing sequences, retries deliveries, and can serve reads while the host is unavailable.

<Callout title="Rule of thumb">
Clients talk only to their home server. Home servers never move when a user joins a remote community; only community authority can move, through the signed host migration procedure.
</Callout>

## Canonical ordering

Each community has a contiguous sequence starting at 1. The first event is `community.created`. Sequence numbers are assigned by the host atomically with append; every participant observes the same event (or a redacted stub) at a given sequence.

Events also carry an origin identifier — `(origin_server, origin_epoch, origin_seq)` — which deduplicates submissions and survives retries. If an origin server restores an old backup and reuses an origin sequence for different content, the host answers `409 origin_seq_conflict` and the origin rotates its epoch before retrying.

## Event flow

A typical remote-authored message moves through the system like this:

1. The client sends a REST request to its home server (`POST /api/v1/channels/{id}/messages`).
2. The home server validates membership and permissions, signs the candidate with its origin key, and submits it to the community host.
3. The host verifies the origin signature and payload hash, applies permissions, and validates the event.
4. The host appends the event to the log, adds the authority signature, and enqueues deliveries to participant servers.
5. The home server receives the canonical event, verifies the authority signature, stores it in its replica, and broadcasts it over the gateway.

## Events and signatures

An event envelope contains its IDs, actor, origin metadata, payload, payload hash, signatures, and optional fields reserved for future authority models. Three signature relationships matter:

- **Payload integrity** — `payload_sha256` is the SHA-256 of the JSON Canonicalization Scheme (JCS) representation of the payload.
- **Origin signature** — signed by the actor's home server over the origin core. Hosts verify it before accepting content events, which prevents a host from fabricating messages attributed to remote users.
- **Authority signature** — added by the host after sequencing. It binds the complete event frame for that sequence position.

Signatures commit to the payload hash rather than the payload bytes, which is what makes verifiable redaction possible: a deleted message is replaced with `{"redacted": true}` while every signature remains valid.

## Identities and discovery

Handles use the form `localpart@server`. Users are `@localpart@server` in display form; communities use `!localpart@server`. Objects use ULID-based identifiers with type prefixes such as `usr_`, `com_`, `chn_`, and `evt_`.

Server discovery uses two well-known documents: WebFinger for handle lookups and `/.well-known/linoa` for the signed server descriptor, which publishes endpoints, features, limits, and the server's key history. Server names are permanent identities; the reference server pins the configured name on first boot in `server-identity.json`.

## Media

Avatars and community icons are `MediaRef` objects hosted by the owning server. Clients fetch bytes through media endpoints on their home server, which proxies remote bytes over signed federation. Responses carry `X-Content-Type-Options: nosniff`, an attachment disposition, and a restrictive CSP; external image URLs are not used.

## Real-time delivery

Clients keep a WebSocket connection to their home server's gateway. The gateway carries community streams, per-channel subscriptions, presence-free typing signals, read-state updates, and voice signaling. Channel history is loaded lazily via REST; the gateway primarily delivers live, ordered events and subscription state.

## Security boundaries

- **Community channels** are server-trusted. Host authority and permissions are the enforcement point; signatures and origin checks provide accountability and anti-fabrication.
- **Private DMs** are end-to-end encrypted with MLS. Servers see envelope metadata needed for routing and retention, but not message or attachment plaintext.
- **Federation** uses signed HTTP requests with replay protection, key validation windows, and explicit server blocklists.
- **Server admin** endpoints are restricted to the server administrator and record security-sensitive actions in the audit log.
