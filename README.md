# Linoa — official website & documentation

Static website for **Linoa** (by Studio NØSa), published with GitHub Pages at
**[linoa-pc.github.io](https://linoa-pc.github.io/)**.

## Structure

```text
index.html              English landing page
ja/index.html           Japanese landing page
ja/docs/                Documentation (Japanese)
docs/                   Documentation (English)
  index.html            Introduction
  architecture.html     Components, roles, event logs, identities
  federation.html       Host-based federation, stubs, host migration
  protocol.html         Linoa Protocol v0.2 overview
  security.html         Security model, MLS E2EE, hardening, limitations
  voice.html            Voice & video signaling and media
  self-hosting.html     Run the server and web client
  roadmap.html          Phases and implementation status
  contributing.html     Contribution guide and security disclosure
assets/css/site.css     Shared editorial design system
assets/js/site.js       Mobile nav, docs menu, header scroll state
assets/fonts/           Self-hosted Inter & Bricolage Grotesque (woff2)
assets/img/             Linoa icons
404.html                Branded not-found page
```

## Local preview

No build step is required. Serve the directory with any static file server:

```bash
python -m http.server 4173
# open http://127.0.0.1:4173/
```

Or with Node:

```bash
npx serve .
```

Do not open the files via `file://`; absolute asset paths (`/assets/...`) require an HTTP root.

## Editing

- Keep the visual language aligned with the client: near-black `#07080a` canvas, hairline borders,
  mint/teal `#8bf3e6` accents, Inter body text and Bricolage Grotesque display headings.
- Docs pages share the same header, sidebar, footer, and CSS. When adding a docs page, copy an existing
  page's shell and update the sidebar, breadcrumb, content, and pager on every page if navigation changes.
- English and Japanese docs live under `docs/` and `ja/docs/` with matching page names; the
  language button at the top of each docs page switches to the corresponding page in the other language.
- All links and assets use root-absolute paths so the site works at `https://linoa-pc.github.io/`.

## Deployment

This repository is the organization site repository (`Linoa-pc/Linoa-pc.github.io`).
GitHub Pages serves the `main` branch root directly. `.nojekyll` is present so files and folders
starting with `_` are served as-is.

Push to `main` and GitHub Pages updates automatically.

## License

AGPL-3.0-only. See [LICENSE](LICENSE).

© Studio NØSa
