---
title: "Self-hosting Linoa"
description: "How to run Linoa Server and the web client: build, configure, expose a public hostname, TURN, backup, and key management."
lead: "Linoa Server is a Go binary backed by SQLite. It can serve the built web client on the same origin, expose federation endpoints, and run behind a reverse proxy or tunnel on a public hostname."
---

## Requirements

- Go 1.27+ to build the server
- Node.js 24+ and npm to build the web client
- A public hostname with HTTPS (direct TLS termination, a reverse proxy, or a Cloudflare Tunnel) for federation
- Optional: coturn or another TURN service for voice/video across restrictive NATs

## Build

```bash
# Server
cd server
go build -o bin/linoa-server ./cmd/linoa-server

# Web client
cd ../client
npm install
npm run build
# output: client/dist
```

## Run

A minimal public deployment serving the web client on the same origin:

```bash
./bin/linoa-server \
  -listen 127.0.0.1:8080 \
  -server chat.example.org \
  -data-dir /var/lib/linoa \
  -client-dir ../client/dist \
  -registration invite \
  -cors-origin https://chat.example.org
```

The server listens on loopback and uses `-server` as its permanent public identity. Descriptor endpoints advertise `https://` and `wss://` URLs for public server names.

| Flag | Purpose |
| --- | --- |
| `-listen` | Local address to bind, e.g. `127.0.0.1:8080`. |
| `-server` | Permanent public server name (`host` or `host:port`). |
| `-data-dir` | Directory for SQLite, server keys/identity, VAPID keys, and media blobs. |
| `-client-dir` | Built web client directory to serve as a single-page app. |
| `-display-name` | Human-readable server name shown in the UI and descriptor. |
| `-registration` | `open`, `invite`, or `closed`. |
| `-cors-origin` | Comma-separated allowed browser origins for development or separate client hosting. |
| `-turn-urls`, `-turn-secret`, `-turn-ttl` | STUN/TURN configuration; also available as `LINOA_TURN_*` environment variables. |

<Callout title="Server identity is immutable" tone="warn">
On first boot the server writes `<data-dir>/server-identity.json` with its name. Restarting the same data directory with a different `-server` value is refused, because handles, signatures, and federation identity depend on it. To run under a new name, use a new data directory and plan the migration.
</Callout>

## First-run setup

The first registered account becomes the server administrator. On a fresh server, the client opens a setup wizard where the administrator sets the server display name, description, registration policy, and public directory preference. Subsequent users register according to the configured policy or with a server invite code.

## HTTPS and federation

Federation peers discover your server through WebFinger and `https://<server>/.well-known/linoa`. Your reverse proxy must forward:

- `/api/` — client REST API
- `/gateway/` — WebSocket gateway (upgrade headers required)
- `/federation/` — signed server-to-server API
- `/.well-known/` — descriptor and WebFinger
- `/` — web client assets and SPA routes

For a local test behind Cloudflare Tunnel, run the server on loopback with `-server linoa-test.example.org` and point the tunnel ingress for that hostname to `http://127.0.0.1:8080`. Avoid exposing the server name over plain HTTP for public deployments.

## Reverse proxy example

```nginx
server {
  listen 443 ssl;
  server_name chat.example.org;

  location / {
    proxy_pass http://127.0.0.1:8080;
    proxy_set_header Host $host;
    proxy_set_header X-Forwarded-Proto https;
    proxy_http_version 1.1;
    proxy_set_header Upgrade $http_upgrade;
    proxy_set_header Connection "upgrade";
  }
}
```

## Voice and TURN

Configure a TURN shared secret so authenticated clients receive short-lived credentials from `GET /api/v1/voice/ice-servers`:

```bash
linoa-server \
  -listen 127.0.0.1:8080 -server chat.example.org -data-dir /var/lib/linoa \
  -turn-urls "stun:stun.example.org:3478,turn:turn.example.org:3478?transport=udp" \
  -turn-secret "$COTURN_STATIC_AUTH_SECRET" \
  -turn-ttl 3600
```

The username format is `<unix-expiry>:<user_id>` and the credential is HMAC-SHA1(secret, username), Base64-encoded, matching coturn's REST credential convention. If TURN is not configured, clients fall back to build-time `VITE_ICE_SERVERS` / `VITE_STUN_URL` / `VITE_TURN_*` settings.

## Server keys

Signing keys and their permanent history live in `<data-dir>/server-keys.json`. Each key entry records status, validity window, and rotation proof where applicable.

```bash
# Planned rotation: old key retired with a signed transition proof
linoa-server -data-dir /var/lib/linoa -rotate-key

# Lost or compromised key: revoke active key and create a new root
linoa-server -data-dir /var/lib/linoa -revoke-key
```

Rotation keeps a 25-hour overlap so peers can verify events signed near the transition. After revocation the new root has no automatic continuity proof; peer operators must verify and re-trust its fingerprint out of band. Never delete historical keys from the descriptor.

## Operations and backup

- **Admin UI** — the standalone `/admin` page provides users, communities, server invites, federation blocklist, server settings, metrics, audit logs, and backups.
- **Metrics** — server metrics cover uptime, users, communities, members, messages, E2EE envelopes, sessions, devices, and invites.
- **Audit log** — filterable record of administrative and security-sensitive actions.
- **Backup** — the admin backup download produces a ZIP with a consistent SQLite snapshot (via `VACUUM INTO`), server identity and key files, VAPID keys, and media blobs. Store it securely; it contains private keys.
- **Restore** — stop the server, restore the data directory from a backup, and consider rotating the origin epoch if the database snapshot may have rewound the origin sequence counter.
- **E2EE backups** — users can store a passphrase-encrypted E2EE backup on the server; the server cannot decrypt it.

## Web Push

VAPID keys are generated automatically at `<data-dir>/vapid.json`. Clients subscribe through `/api/v1/push/subscriptions` and the gateway sends content-free wake notifications subject to each user's server-synced notification preferences. Push endpoint validation blocks private, loopback, and link-local destinations; use `LINOA_PUSH_ALLOW_PRIVATE=1` only for local testing with a trusted push gateway.

## Running as a service

Use a process supervisor such as systemd or a container orchestrator. Keep the data directory on persistent storage, run the process under a dedicated unprivileged user, terminate TLS in front of the loopback listener, and monitor `/healthz`. Only one server process should write to a given data directory.

## Next steps

- Create a community and invite test users.
- Set up a second server to try remote membership and federation.
- Try host migration between two servers in a test environment.
- Configure TURN if users call from restrictive networks.
