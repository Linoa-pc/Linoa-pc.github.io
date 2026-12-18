---
title: "Federation"
description: "Linoa federation: signed server-to-server requests, remote membership, visibility stubs, server blocklists, and host migration."
lead: "Linoa uses host-based federation: the host server is the single writer for a community, and participant servers exchange signed events with it. The design keeps ordering simple, prevents hosts from fabricating remote users' messages, and includes a signed exit path for moving a community to another host."
---

## The model

A community's `authority` is `{"mode":"host","host":"server-a.example","replicas":[]}`. Only `mode: "host"` is valid in protocol v0.2; `"replicated"` is reserved for a future version. The host:

- validates candidate events submitted by participant servers;
- assigns `seq` and `event_id` atomically;
- adds the authority signature and appends the event to the canonical log;
- delivers events to participants and serves pull catch-up streams;
- decides membership, permissions, and visibility.

A participant server keeps a local replica for its own members, submits origin-signed candidates from local users, and reads from the replica when the host is temporarily unreachable.

## Signed server-to-server requests

Federation requests use the `linoa-s2s-v1` signature scheme. The caller sends its server name, key ID, timestamp, protocol version, and a signature over the request method, path, query, and body hash. The receiver:

1. rejects callers on its federation blocklist with `403 server_blocked`;
2. fetches and verifies the caller's signed descriptor, including key continuity across rotations;
3. checks the timestamp is within the allowed window and rejects replayed signatures;
4. verifies the key was valid at the event timestamp when verifying events.

Server descriptors include a permanent key history with active, retired, and revoked keys and rotation proofs. A lost or compromised key requires a new root key and explicit operator re-trust; peers never silently auto-trust a broken continuity chain.

## Joining a remote community

1. A user on server B resolves a community handle through their home server, which discovers the host through WebFinger and the host descriptor.
2. B sends a signed join request with the user's profile and optional invite code or message.
3. The host applies the community's join policy: open joins immediately, approval queues a request, invite requires a valid code.
4. On acceptance, B stores the community descriptor, pulls the event stream, and fetches the member list.
5. Local users can now view and act in the community; every write is submitted to the host as a candidate event.

## Visibility and stubs

Community sequences are contiguous for every participant, but not every server is allowed to see every channel. Restricted channels and unsubscribed channels are represented by **redacted stubs**:

```json
{ "community_id": "com_01...", "seq": 128, "type": "redacted" }
```

A stub keeps sequence continuity without revealing content or even the event type. Stubs are not canonical events and are never stored as events. Channel history is loaded lazily through the channel history endpoint for audience servers only.

## Delivery and catch-up

The host pushes events and stubs to participants via signed `/federation/v1/inbox` deliveries. The inbox is at-least-once; receivers deduplicate by event ID and sequence position. Pulling `/federation/v1/communities/{id}/events?since=` always converges, so missed pushes are repaired on the next sync cycle.

Host-originated moderation and authority events are signed by the host. Content events (`message.*`, `reaction.*`, and author-issued deletes) must have an origin server equal to the actor's home server and a valid origin signature. That is the core anti-fabrication property: a host cannot invent a message attributed to a remote user without that user's home server key.

## Remote profiles and media

Profiles are fetched from the user's home server via `GET /federation/v1/users/{localpart}`. Avatars are fetched separately over signed federation and proxied by the client's home server, so browsers never contact arbitrary foreign origins. Profile changes are also propagated as `member.profile_updated` events to every community the user belongs to.

## Server blocklists

Server administrators can block a remote server. Incoming signed federation requests from a blocked server are rejected before processing, and the admin page exposes list, add, and unblock operations. The reference implementation enforces blocking on the receiving side; outbound peer-side filtering remains an area for hardening.

<a id="host-migration"></a>

## Host migration

Host-based authority should not become lock-in. The protocol defines an operator-driven migration from an old host to a new host:

1. The old host freezes the community so no new events are accepted.
2. The prospective new host signs a `linoa.authority_accept.v1` acceptance statement.
3. The old host exports the community state as a signed `linoa-community-export/1` bundle.
4. The new host imports the bundle and commits a `community.authority_changed` event carrying the new authority and the acceptance proof.
5. The old host starts returning `301 moved` responses pointing at the new host; participant servers follow the move and switch their replicas to the new authority.

Invites, members, roles, events, and the community's sequence history are preserved. Migration mitigates lifecycle lock-in; it is not equivocation detection, which remains a future concern.

## Federation API summary

| Method & path | Purpose |
| --- | --- |
| `GET /federation/v1/communities/{id}` | Community descriptor |
| `POST /federation/v1/communities/{id}/join` | Request membership for a local user |
| `POST /federation/v1/communities/{id}/events` | Submit a candidate event |
| `GET /federation/v1/communities/{id}/events?since=` | Pull events and stubs |
| `POST /federation/v1/inbox` | Push deliveries |
| `GET /federation/v1/users/{localpart}` | Public actor profile |
| `GET /federation/v1/users/{localpart}/avatar` | Actor avatar bytes |
| `POST /federation/v1/communities/{id}/migration/accept` | Sign authority acceptance |
| `POST /federation/v1/communities/{id}/migration/import` | Import state at the new host |
