---
title: "External apps & OAuth"
description: "Connect external clients and services to Linoa with OAuth 2.0 Authorization Code + PKCE, scoped tokens, consent, and app management."
lead: "Linoa supports OAuth 2.0 Authorization Code + PKCE so third-party clients, bots, dashboards, and integrations can act on a user's behalf with explicit, revocable scopes instead of a password."
---

## What OAuth enables

Any Linoa server that advertises the `oauth.pkce` feature flag in its descriptor supports external applications. A connected app receives a scoped access token and a rotating refresh token tied to an app-specific device. Users approve access on a Linoa consent screen and can revoke it at any time from **Apps & integrations → Connected apps**.

OAuth tokens are deliberately narrower than a normal login session. They cannot access `/api/v1/auth/*`, `/api/v1/server/*`, `/api/v1/bots/*`, or `/api/v1/oauth/*`, and cannot delete the account or revoke devices.

## Register an app

Sign in to the Linoa web client, open the sidebar menu, and choose **Apps** to open **Apps & integrations → Developer apps**. Alternatively, call the REST API with a normal session token:

```http
POST /api/v1/oauth/apps
Authorization: Bearer <session access token>
Content-Type: application/json

{
  "name": "My Linoa Client",
  "description": "A custom desktop client",
  "redirect_uris": ["http://127.0.0.1:3000/callback"],
  "scopes": ["profile", "read", "write", "gateway", "e2ee"],
  "client_type": "public"
}
```

The response contains the `client_id` and, for `confidential` clients, a one-time `client_secret` prefixed with `csec_`. Public clients use PKCE only and are suitable for desktop and mobile apps. Confidential clients must authenticate with their secret at the token endpoint and are suitable for server-side services.

Redirect URI rules:

- Exact match against the registered list, up to 5 URIs per app.
- `https://` URLs, loopback `http://` (`localhost`, `127.0.0.1`, `::1`), or custom `linoa://` callbacks.
- No fragments and no embedded user info.
- PKCE with `S256` is required for every app.

## Scopes

| Scope | Grants |
|---|---|
| `profile` | Read user profiles, including the signed-in user's profile. |
| `read` | Read communities, channels, messages, members, search, bookmarks, and notification preferences. |
| `write` | Send and manage messages, reactions, read state, bookmarks, profile changes, and permitted community operations. |
| `gateway` | Connect to the real-time WebSocket gateway as the app device. |
| `e2ee` | Use E2EE endpoints: device keys, KeyPackages, envelopes, attachments, and backups. |

If an app omits `scopes` when it is created, it is allowed all supported scopes. During authorization the requested scopes must be a subset of the app's registered scopes.

## Authorization flow

1. **Generate PKCE values.** Create a random `code_verifier` of 43–128 characters from `[A-Za-z0-9._~-]`, then compute `code_challenge = base64url(SHA-256(code_verifier))`.

2. **Open the authorization page** in the user's browser:

```
https://<server>/oauth/authorize?
  response_type=code&
  client_id=<client_id>&
  redirect_uri=<registered redirect URI>&
  scope=profile+read&
  state=<random state>&
  code_challenge=<challenge>&
  code_challenge_method=S256
```

If the user is not signed in, the Linoa client signs them in first, then displays the consent screen with the app name, developer, destination host, and each requested scope. The user chooses **Authorize** or **Deny**. Denial redirects back with `error=access_denied`; approval redirects back with a single-use `code` and the original `state`. Authorization codes expire after 5 minutes.

3. **Exchange the code** at the public token endpoint (form-encoded or JSON):

```bash
curl -X POST https://<server>/api/v1/oauth/token \
  -H 'Content-Type: application/x-www-form-urlencoded' \
  -d grant_type=authorization_code \
  -d code=<code> \
  -d redirect_uri=<registered redirect URI> \
  -d client_id=<client_id> \
  -d code_verifier=<verifier>
```

Confidential clients also send `client_secret` (or use HTTP Basic with `client_id` as the username and the secret as the password). The response:

```json
{
  "access_token": "...",
  "token_type": "Bearer",
  "expires_in": 3600,
  "refresh_token": "...",
  "scope": "profile read",
  "app_id": "app_..."
}
```

Access tokens last 1 hour. Refresh tokens last 30 days. Each authorization creates a device named `App: <app name>` so the connection also appears in the user's device list.

## Calling the API

Use the access token like any Linoa client token:

```bash
curl https://<server>/api/v1/users/@me \
  -H "Authorization: Bearer <access_token>"
```

The server enforces the granted scopes on every request:

- `GET /users/*` requires `profile` or `read`; other `GET` requests require `read`.
- Mutating requests require `write`.
- `/e2ee/*`, identity-key upload, and device key/key-package/certificate endpoints require `e2ee`.
- The gateway requires `gateway`.
- Account-security, admin, bot-management, and OAuth-management routes are never available to OAuth tokens.

Insufficient scope returns `403 insufficient_scope`.

For the E2EE relays, the app device must publish its own identity key and KeyPackages and fetch envelopes for its own `device_id`, just like a first-party client device.

## Refresh and revoke

Refresh tokens rotate on every use:

```bash
curl -X POST https://<server>/api/v1/oauth/token \
  -H 'Content-Type: application/x-www-form-urlencoded' \
  -d grant_type=refresh_token \
  -d refresh_token=<current refresh token> \
  -d client_id=<client_id>
```

Replaying an old refresh token fails with `invalid_grant` and revokes the whole token family and app device. Store the new refresh token every time.

A client can revoke its own token (access or refresh) at the public revocation endpoint:

```bash
curl -X POST https://<server>/api/v1/oauth/revoke \
  -H 'Content-Type: application/x-www-form-urlencoded' \
  -d token=<access or refresh token> \
  -d client_id=<client_id>
```

Users can disconnect an app at any time from **Apps & integrations → Connected apps**, and app owners can delete an app under **Developer apps**. Deleting an app or revoking a connection revokes its tokens, its app device, and its KeyPackages immediately.

## API summary

| Endpoint | Auth | Purpose |
|---|---|---|
| `GET /api/v1/oauth/apps` | session | List apps owned by the user |
| `POST /api/v1/oauth/apps` | session | Register an app |
| `DELETE /api/v1/oauth/apps/{app_id}` | session | Delete an app and revoke all of its tokens |
| `GET /api/v1/oauth/connected` | session | List apps connected to the user's account |
| `DELETE /api/v1/oauth/connected/{token_id}` | session | Revoke one connected app |
| `GET /api/v1/oauth/authorize` | session | Validate and preview an authorization request |
| `POST /api/v1/oauth/authorize` | session | Approve or deny an authorization request |
| `POST /api/v1/oauth/token` | public | Exchange an authorization code or refresh a token |
| `POST /api/v1/oauth/revoke` | public | Revoke an access or refresh token |

The full normative definition, including request and error shapes, is in the [Client API specification](https://github.com/Linoa-pc/Linoa/blob/main/docs/spec/05-client-api.md) §11.
