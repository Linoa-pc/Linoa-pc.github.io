# Linoa — official website & documentation

Static website for **Linoa** (by Studio NØSa), built with **Nuxt 4**, **Nuxt Content**,
**@nuxtjs/i18n**, and **Pagefind**, and published with GitHub Pages at
**[linoa-pc.github.io](https://linoa-pc.github.io/)**.

## Stack

- **Nuxt 4** — Vue 3 app with static generation (`nuxt generate`)
- **Nuxt Content** — Markdown docs for English (`content/docs/`) and Japanese (`content/ja/docs/`)
- **@nuxtjs/i18n** — English/Japanese UI messages (`i18n/locales/`) and locale routes (`/`, `/ja/`)
- **Pagefind** — static full-text search index generated after `nuxt generate`
- Custom CSS design system in `app/assets/css/main.css` (self-hosted Inter & Bricolage Grotesque)

## Structure

```text
app/
  app.vue                     Root app
  error.vue                   404 / error page
  layouts/default.vue         Header, footer, search modal shell
  pages/index.vue             Landing page
  pages/docs/index.vue        /docs and /ja/docs
  pages/docs/[...slug].vue    Docs pages
  components/                 Landing sections, docs article, header/footer, search
  components/content/         MDC components available inside Markdown (Callout)
  plugins/reveal.ts           v-reveal scroll-in directive
  utils/docs.ts               Docs navigation and pager helpers
  assets/css/main.css         Design tokens, layout, animations, docs typography
content/
  docs/*.md                   English documentation
  ja/docs/*.md                Japanese documentation
i18n/locales/
  en.json                     English UI strings and landing copy
  ja.json                     Japanese UI strings and landing copy
public/                       Icons, fonts, robots.txt, sitemap.xml
content.config.ts             Nuxt Content collections (docs, docsJa)
nuxt.config.ts                Modules, i18n, content, prerender config
.github/workflows/deploy.yml  Build + deploy to GitHub Pages
```

## Development

Requires Node.js 24+.

```bash
npm install
npm run dev        # http://localhost:3000
```

Search uses the Pagefind index generated at build time. In dev the search dialog opens but reports
that the index is unavailable; use the generated preview to try search:

```bash
npm run generate   # nuxt generate + pagefind --site .output/public
npm run preview    # serve the generated site
```

## Build & deploy

`npm run generate` writes the static site to `.output/public` and runs Pagefind against it.
Pushing to `main` triggers `.github/workflows/deploy.yml`, which builds the site and deploys the
artifact to GitHub Pages.

The repository is the organization site repository (`Linoa-pc/Linoa-pc.github.io`), so the site is
served from the root of `https://linoa-pc.github.io/`. All asset paths are root-absolute.

## Adding documentation

1. Add an English Markdown file in `content/docs/<slug>.md` and its Japanese counterpart in
   `content/ja/docs/<slug>.md`.
2. Frontmatter supports `title`, `description`, `lead`.
3. Register the page in `app/utils/docs.ts` (`DOC_GROUPS`) and add its navigation labels under `docs`
   in both `i18n/locales/en.json` and `i18n/locales/ja.json`.
4. Internal links in English docs use `/docs/<slug>`; Japanese docs use `/ja/docs/<slug>`.

MDC components such as `<Callout title="…" tone="warn">…</Callout>` are available inside Markdown.
Pages marked with `data-pagefind-body` (the docs article wrapper) are indexed by Pagefind.

## Motion

The site has lightweight motion built with CSS and a small IntersectionObserver directive:

- staggered hero load and line reveals
- animated federation topology packets and node pulse
- scroll-in section reveals (`v-reveal`)
- interactive system walkthrough with auto-advance and manual step tabs
- protocol code tabs, hover spotlight cards, ticker, CTA orbit
- docs TOC active-heading tracking, page transitions
- full `prefers-reduced-motion` support (animations disabled, content shown immediately)

## License

AGPL-3.0-only. See [LICENSE](LICENSE).

© Studio NØSa
