---
title: "Security & privacy"
description: "Linoa security and privacy model: MLS end-to-end encryption, device verification, DM consent, server hardening, and future work."
lead: "Linoa keeps two security models separate. Community channels are server-trusted and protected by signed logs, permissions, and accountability. Private conversations are end-to-end encrypted with MLS, and servers only relay ciphertext."
---

## Trust boundaries

| Adversary | What they can do | What still holds |
| --- | --- | --- |
| **Malicious community host** | Control a community's canonical log, membership, and authority signature. | Origin signatures prevent attributing fabricated content to remote users; participant servers detect tampering; host migration provides an exit; E2EE DMs are unaffected. |
| **Compromised home server** | Control sessions, key package distribution, and message relay. | Identity keys with device certificates expose injected devices; users can verify and revoke devices; E2EE conversation content stays private unless a device key is compromised. |
| **Passive network observer** | Observe traffic metadata. | HTTPS/WSS protects transport; federation requests are signed and replay-protected; E2EE payloads are opaque end to end. |
| **Lost device** | Read messages that device decrypted. | Revoking the device removes its MLS leaves on future key rotations; encrypted backup allows recovery of history with the passphrase. |

## Community channel integrity

Each canonical event binds its payload with `payload_sha256`, an origin signature from the actor's home server, and an authority signature from the host. The host verifies origin signatures, actor/origin class rules, and permissions before assigning a sequence number. Redaction replaces payload bytes with a marker while leaving signatures intact, so deletion is verifiable rather than a silent rewrite.

Permissions are enforced by the host with role positions, channel overrides, timeouts, and anti-escalation checks: a moderator cannot assign roles at or above their rank or grant permissions they do not hold. Remote moderation actions are forwarded to the host, validated there, and recorded as events.

**Actor signatures.** Clients with a published identity key sign content event intents (`message.created`, `message.edited`, `message.deleted`, `reaction.added`, `reaction.removed`) with Ed25519. The signed core commits to `type`, `actor`, `channel_id`, and `payload_sha256` — fields the client knows before submitting — while server-assigned ordering fields stay out of it. Home servers and hosts verify the signature, participants and hosts preserve it in the canonical event, and the client shows a signed-message indicator.

## End-to-end encrypted DMs

### MLS

Linoa uses **MLS (RFC 9420)** with the cipher suite `MLS_128_DHKEMX25519_AES128GCM_SHA256_Ed25519`. Each device has an MLS credential of the form `handle#device_id`. Group state is advanced by commits; the server never receives group secrets.

### Identity and device keys

- Each device generates its own signing and key-package material and publishes a device certificate.
- A user may register a long-term **identity key** (`ikey_`) that cross-signs device certificates.
- Clients can display identity-key and device fingerprints, verify device certificates locally, and remember trust snapshots. A key change surfaces a warning rather than silently re-trusting.

### Sequencer and mailboxes

Each conversation has a **sequencer** — the creator's home server — that assigns contiguous `envelope_seq` numbers to encrypted envelopes. Key packages are claimed explicitly and idempotently, with rate limits and a last-resort fallback. Delivery fans out to recipient home servers and per-device mailboxes; devices acknowledge envelopes so the server can manage retention without reading content.

### Membership and device changes

Adding or removing a member, or removing a device, produces a new MLS commit. Revoking a device also removes its leaf from the user's conversations so future updates are not encrypted to it. Removing a device cannot retract messages it already decrypted.

### DM consent

Inbound DMs honor a per-user `dm_policy`: `open`, `requests` (quarantine unknown senders), or `closed`. Quarantined envelopes are held in a request queue that the recipient can accept or reject; blocking a peer rejects future envelopes with `403 dm_blocked`. Consent is enforced on envelope metadata without decrypting content.

## Encrypted attachments and backup

DM attachments are encrypted on the client with AES-GCM. The ciphertext is uploaded as an opaque blob to the server; the key, IV, and content hash travel only inside the MLS application message. The server stores bytes it cannot read and serves them back to conversation participants.

E2EE state can be backed up as a passphrase-encrypted blob stored on the server:

- Key derivation: PBKDF2-SHA256 with 600,000 iterations.
- Encryption: AES-GCM-256 with associated data `linoa-e2ee-backup/1:<handle>`.
- The server stores only opaque bytes; anyone with the passphrase can restore the E2EE store, including identity keys, MLS group state, and DM history.

<Callout title="No key escrow" tone="warn">
Password recovery restores account access, not E2EE history. Without a device or a backup passphrase, lost E2EE history cannot be recovered by the server.
</Callout>

## Server and federation hardening

- **Permanent server identity** — server name is pinned on first boot and cannot be changed via API.
- **Key history** — active, retired, and revoked keys stay in the descriptor; rotation uses a signed transition proof with an overlap window; revocation creates a new root that peers must re-trust manually.
- **Replay protection** — signed federation requests and events are checked for timestamp window and replay.
- **Blocklists** — blocked servers are rejected at the federation boundary.
- **Media safety** — media responses use `nosniff`, attachment disposition, and sandbox CSP; avatars and icons are fetched only through Linoa endpoints, never arbitrary external URLs.
- **Push privacy** — wake payloads are content-free; the client discovers changes by syncing after a wake. Push endpoint validation blocks private, loopback, and link-local destinations.
- **Admin controls** — server admin endpoints require the admin role; sensitive actions are recorded in the audit log, and server backups include a consistent database snapshot, identity/keys, VAPID keys, and media.

## Authentication

Client sessions use short-lived access tokens and rotating refresh tokens bound to devices. Optional TOTP MFA protects login with a challenge flow and recovery codes. Passwords are hashed with a memory-hard KDF; changing a password revokes other sessions. Device revocation removes sessions and E2EE device keys.

## Known limitations and future work

- **Host equivocation** — a malicious host can show different logs to different participants. Shared checkpoints or transparency gossip are future work.
- **Key transparency** — identity-key and device-certificate distribution still relies on home servers; fingerprint verification is the current mitigation.
- **Account migration** — identity keys are reserved as the anchor for moving between home servers, but the migration protocol is not defined yet.
- **Metadata privacy** — sealed sender and traffic-analysis resistance are research items.
- **Restricted channel E2EE** — community channels are server-trusted in v0.2; E2EE for restricted channels is a reserved extension.
- **Media E2EE & SFU** — voice media is transport-encrypted WebRTC; end-to-end media encryption and SFU scale-out are not implemented.
