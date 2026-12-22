---
title: "Introduction to Linoa"
description: "Linoa documentation: an open-source, federated, privacy-focused communication platform."
lead: "Linoa is an open-source, federated communication platform for communities and private conversations. It is familiar like Discord, but designed so anyone can run a server, communities can span servers, and no single company sits in the middle."
---

## What Linoa is

Linoa is built from five cooperating pieces: a **client**, a **server**, the **Linoa Protocol** they speak, the **federation** layer between servers, and **Linoa Voice** for real-time audio and video. The protocol is a standalone specification; the Go server and TypeScript client are reference implementations, not the definition of the network.

Every user belongs to a **home server**. Communities live on a **host server**, and users from other servers can join as remote members without changing their home server. Clients only talk to their own home server, which signs federation traffic, relays encrypted messages, and proxies remote media.

<Callout title="Status">
Linoa Protocol v0.2 is a draft. The reference server and client are under active development, and the protocol reserves extension points for distributed community authority, account migration, and more.
</Callout>

## Design principles

- **Decentralization** — no dependency on a specific company or central server.
- **Privacy** — private communication comes first; DMs are end-to-end encrypted.
- **Self-hosting** — anyone can operate their own server with a single binary and SQLite.
- **Interoperability** — different servers communicate through one open protocol.
- **Open source** — the protocol and reference implementations are published under AGPL-3.0.

## Two security models

Linoa treats community channels and private conversations as two distinct security models instead of pretending one mechanism covers both.

| Surface | Trust model | What protects it |
| --- | --- | --- |
| **Community channels** | Server-trusted | Host authority, signed event logs, origin signatures, permissions, moderation, and verified redaction. |
| **DMs & group DMs** | End-to-end encrypted | MLS (RFC 9420), per-device keys, encrypted attachments, and consent-based delivery. Servers relay ciphertext. |

End-to-end encryption for restricted community channels is reserved as a future extension; the opaque payload envelope was designed with it in mind.

## How a community works

Alice creates the community `!gaming@server-a.example` on her server. Bob, whose account lives on `server-b.example`, joins through signed federation. Bob's home server keeps a replica of the community and submits his messages to the host. Each accepted event receives a contiguous sequence number and is signed by the host authority; events originated by Bob also carry an origin signature from `server-b`.

Because the host owns the canonical log, community state has one clear writer. If the community ever needs to move, the protocol includes a signed [host migration](/docs/federation#host-migration) flow. A future protocol version reserves replicated authority for multi-server communities.

## Where to go next

- **[Architecture](/docs/architecture)** — Components, roles, signed event logs, and how the client talks to its home server.
- **[Federation](/docs/federation)** — Host-based federation, remote membership, visibility stubs, and host migration.
- **[Protocol v0.2](/docs/protocol)** — Identifiers, events, signatures, redaction, APIs, gateway, and extensions.
- **[Security & privacy](/docs/security)** — MLS, device keys, DM consent, server hardening, and the threat model.
- **[External apps & OAuth](/docs/apps)** — Register scoped OAuth 2.0 apps and build third-party clients and integrations.
- **[Self-hosting](/docs/self-hosting)** — Run the Go server, serve the web client, configure TURN, and back up your deployment.
- **[Roadmap](/docs/roadmap)** — What works today, what comes next, and what remains reserved.

## License

Linoa is developed by **Studio NØSa** and released under the **GNU Affero General Public License v3.0 (AGPL-3.0)**. The protocol specification and reference implementations are open to review, implementation, and contribution.
