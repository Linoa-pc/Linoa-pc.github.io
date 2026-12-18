---
title: "Contributing"
description: "How to contribute to Linoa: protocol proposals, server and client development, documentation, and security reporting."
lead: "Linoa is an early-stage open-source project. Contributions are welcome across the protocol specification, server, client, voice, documentation, and testing — as long as they respect the project's privacy and decentralization principles."
---

## Guiding principles for changes

- **Protocol first.** If a feature changes wire behavior, update or propose the specification before or alongside the implementation.
- **Backward compatibility.** Additive changes should tolerate unknown fields and use feature flags; breaking changes require a protocol version bump.
- **Privacy by default.** Avoid adding metadata collection, external asset loading, or server-visible plaintext where it is not required.
- **Self-hosting stays simple.** Prefer SQLite and single-binary defaults; optional infrastructure should not become mandatory.
- **Explicit security boundaries.** Keep server-trusted community behavior and end-to-end encrypted DMs clearly separated.

## Ways to contribute

- **Protocol review** — identify ambiguities, missing failure modes, or interoperability gaps in v0.2.
- **Server development (Go)** — core domain logic, federation, MLS relay, voice signaling, moderation, and admin operations.
- **Client development (TypeScript/React)** — UI/UX, accessibility, localization, offline behavior, E2EE flows, and WebRTC.
- **Testing** — unit tests, multi-server federation scenarios, E2EE interop, offline/reconnect flows, and browser/device testing.
- **Documentation and translations** — specification clarity, self-hosting guides, and client localization.

## Development workflow

### Server

```bash
cd server
go test ./...
go build -o bin/linoa-server ./cmd/linoa-server
```

The server uses SQLite through a pure-Go driver and runs migrations automatically. New schema changes should be added as a new numbered migration rather than modifying an existing one.

### Client

```bash
cd client
npm install
npm run dev      # development server
npm run build    # strict TypeScript check + production build
```

The client is React + Vite + strict TypeScript. UI strings use the custom i18n dictionary with English source keys and Japanese translations.

## Local federation testing

Most federation bugs only show up with multiple servers. Run at least two local servers on loopback addresses (the protocol allows `http`/`ws` for loopback development server names), create users on each, and exercise remote join, message submission, host migration, and blocked-server behavior. Integration tests in the server module cover similar flows and are a good template for new scenarios.

## Protocol change proposals

A protocol proposal should state:

1. the problem and threat model it addresses;
2. the exact wire changes: endpoints, payloads, event types, validation rules, and error codes;
3. compatibility and migration behavior, including how older peers ignore or reject it;
4. security implications and abuse cases;
5. test vectors or example payloads where applicable.

Vendor-specific experiments should use `x-<vendor>-` event or field names so they can be prototyped without claiming core protocol semantics.

## Security disclosures

<Callout title="Please do not open public issues for vulnerabilities" tone="warn">
Report security problems privately to the maintainers through GitHub's private vulnerability reporting or a direct maintainer contact. Include affected component, version/commit, reproduction steps, and impact. Allow time for a fix before public disclosure.
</Callout>

Especially valuable reports include signature bypasses, federation origin/authority confusion, authorization mistakes, MLS state or device-removal errors, SSRF in media/push endpoints, and cross-origin or WebView escape issues.

## Licensing and attribution

Linoa is licensed under **AGPL-3.0**. By contributing, you agree that your contributions are provided under the same license. Keep third-party dependencies license-compatible and retain required notices. The project is maintained by Studio NØSa with community contributors.
