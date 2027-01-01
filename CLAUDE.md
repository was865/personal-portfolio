# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

Package manager: **pnpm** (see `pnpm-lock.yaml`).

- `pnpm dev` — start Next.js dev server (Turbopack is the default in Next.js 16)
- `pnpm build` — production build (Turbopack)
- `pnpm start` — serve the production build
- `pnpm lint` — ESLint flat config via `eslint .` (`next lint` was removed in Next.js 16)

There is no test suite configured in this repo.

## Required env vars

`.env.local` (see [.env.example](.env.example)):
- `NOTION_TOKEN` — internal integration secret. The integration must be connected to the "Blog Posts" database.
- `NOTION_BLOG_DATA_SOURCE_ID` — data source ID of that database.
- `NOTION_WEBHOOK_VERIFICATION_TOKEN` — optional; enables `/api/revalidate` for Notion webhooks.
- `NOTION_API_BASE_URL` — optional; points the client at a mock server for local testing.
- `ANTHROPIC_API_KEY` — optional; enables AI answers in "Ask this site". Without it the dialog only quotes the site. Static pages read it at build time, so redeploy after changing it.
- `ASK_MODEL` — optional; defaults to `claude-opus-5-6`.

Blog routes throw at request time if the first two are missing (see [lib/notion/client.ts](lib/notion/client.ts)).

## Architecture

Next.js 16 App Router + React 19 + Tailwind v4 portfolio. Three concerns are worth understanding before editing:

### Locale-prefixed routing

All user-facing routes live under `app/[locale]/…`. Supported locales are defined once in [i18n/routing.ts](i18n/routing.ts) (`en`, `zh`, `ja`, default `en`) and referenced from:
- [proxy.ts](proxy.ts) — Next.js 16 renamed `middleware.ts` to `proxy.ts` (runtime is `nodejs`, not `edge`). Matcher is hard-coded to `['/', '/(zh|en|ja)/:path*']`; **update the matcher regex when adding a locale**, not just `routing.ts`.
- [i18n/request.ts](i18n/request.ts) — loads `messages/{locale}.json` per request.
- [app/[locale]/layout.tsx](app/[locale]/layout.tsx) — picks a locale-specific font (`fontNotoSansJP` / `fontNotoSansSC`) and wraps the tree in `NextIntlClientProvider`.

Translations live in [messages/en.json](messages/en.json), `ja.json`, `zh.json`. Keep all three in sync when adding a key — there is no fallback to English at the key level.

### Notion as CMS

The blog reads a Notion **database** ("Blog Posts") through the **official API** (`@notionhq/client`). Do not reintroduce `notion-client` / `react-notion-x` (unofficial API: 100-block chunk limit, UA-based 403s, response-shape changes).

- [lib/notion/posts.ts](lib/notion/posts.ts) — `getPublishedPosts()` queries rows with `Status = Published`, sorted by `Published` date. Property names live in `PROP`; Title has no tags (tags are the `Tags` multi-select, language is the `Language` select). `Translations` relations are made symmetric in code.
- [lib/notion/blocks.ts](lib/notion/blocks.ts) — `getPageBlocks()` fetches the full block tree (paginated, recursive, concurrency-limited to respect the 3 req/s limit), plus TOC / reading-time helpers.
- [components/notion/NotionBlocks.tsx](components/notion/NotionBlocks.tsx) — server-side renderer for the block types; styles are the `n-*` classes under `.post-body` in `app/globals.css`. Code is highlighted server-side with Prism ([lib/notion/highlight.ts](lib/notion/highlight.ts)). Add new block types there.
- Notion-hosted files have signed URLs that expire in 1 hour, so HTML points at [app/api/notion-asset/[kind]/[id]/route.ts](app/api/notion-asset/[kind]/[id]/route.ts), which re-signs and streams with CDN caching.
- Caching: the list is ISR (`revalidate = 60`), posts `revalidate = 300`; [app/api/revalidate/route.ts](app/api/revalidate/route.ts) handles signed Notion webhooks to purge immediately. Pages call `setRequestLocale` so next-intl doesn't read headers (which would make them dynamic).
- [app/[locale]/feed.xml/route.ts](app/[locale]/feed.xml/route.ts) is an RSS feed per language.
- Post URLs are `/{locale}/blog/{notionPageId}`; links between posts inside Notion are rewritten to these, links to non-public Notion pages are dropped.

### Ask this site

A dialog (`/`, ⌘K, the hero bar, the floating button) that answers visitors' questions from site content only.

- [lib/ask/documents.ts](lib/ask/documents.ts) builds the documents from `lib/data.ts`, the messages and the blog list. New site content must be added here or it can't be answered.
- [app/api/ask/route.ts](app/api/ask/route.ts) sends them to Claude as custom-content documents with citations, one sentence per block, so every citation is a whole sentence the page can highlight ([lib/ask/highlight.ts](lib/ask/highlight.ts)). The documents come before the first question and carry the cache breakpoint; keep anything that varies per request after them. It streams NDJSON (`ChatEvent` in [lib/ask/chat.ts](lib/ask/chat.ts)).
- [lib/ask/engine.ts](lib/ask/engine.ts) is the in-browser search that quotes sentences without a model. It is used when there is no API key, and when the API fails or the visitor is rate limited.
- The endpoint is public. The rate limit in [lib/ask/rate-limit.ts](lib/ask/rate-limit.ts) is per server instance only; the real ceiling is the spend limit in the Claude Console. Questions are not logged.

### Server vs client boundaries

- [lib/utils-server.ts](lib/utils-server.ts) is server-only (uses `fs`). It reads `public/images/photos/` at request time for `getRandomPhotos`. Do not import this from client components.
- Section-scroll state lives in [context/action-section-context.tsx](context/action-section-context.tsx); theme state in [context/theme-context.tsx](context/theme-context.tsx) (an inline script in the locale layout applies the `dark` class before first paint). Both providers wrap the tree in the locale layout.
- The home page ([app/[locale]/page.tsx](app/[locale]/page.tsx)) is a Server Component that hydrates `AboutArea` with a server-picked random photo set — images are selected per request, not per client.

### Japanese typography and the résumé

Japanese readers are the primary audience.

- Wrap Japanese headings in [components/Phrase.tsx](components/Phrase.tsx) so they break between phrases (`word-break: auto-phrase` doesn't exist in Safari). Don't use it for body text.
- Use the `label-mono` class for monospace labels, not the font's `className`: the font has no CJK glyphs, so the class adds the right Noto fallback and a readable size.
- [app/[locale]/resume/page.tsx](app/[locale]/resume/page.tsx) is a printable 職務経歴書, Japanese only, built from `lib/data.ts`. Its summary and certifications are written in the page itself; update them when the career data changes.
- The Japanese share image uses a font subset in [assets/og](assets/og); regenerate it when the text changes.

### Photos and sounds

- Photos in `public/images/photos/` are downloadable as they are. Run `node scripts/strip-photo-metadata.mjs` after adding any: camera and drone files carry GPS coordinates. Resize to about 2400px first.
- Play sound effects with [hooks/use-lazy-sound.ts](hooks/use-lazy-sound.ts), which downloads nothing until the first play. Volume is baked into the files because iOS ignores `audio.volume`.
- White text on the accent `#e9882a` fails contrast (2.6:1); use `text-gray-950`.

### Touch behaviour

- A vertical swipe must always scroll the page. `AboutArea` stops `touchstart`/`touchmove` in the capture phase on the grid wrapper, because `react-draggable` and TagCanvas both `preventDefault` them. Tiles can only be rearranged with a mouse; don't gate this on viewport width (iPads and landscape phones are touch too).
- Draggable content inside a tile must drag horizontally (`drag="x"`), so the browser keeps vertical panning.
- iPhone Duo puts the clock and battery in a column on the right, reported as `safe-area-inset-right` (about 84px on the outer screen). Page content is padded by `.safe-x` in the locale layout; fixed elements must use `--safe-left` / `--safe-right` themselves. Lay out by container width, not `window.innerWidth`.
- Don't switch layouts by User-Agent; use CSS breakpoints.

### Other conventions

- Path alias `@/*` maps to the repo root (see [tsconfig.json](tsconfig.json)).
- Tailwind v4 is configured via `@tailwindcss/postcss` in [postcss.config.js](postcss.config.js) and `app/globals.css` — there is **no `tailwind.config.ts`** despite what `components.json` implies.
- There is no service worker any more. `public/sw.js` is a kill switch that clears the caches and unregisters the old `next-pwa` worker (it precached ~59 MB per visitor); keep it until old visitors have come back. The manifest is still referenced from `metadata.manifest` in the locale layout.
- `react-icon-cloud`, `gsap`, `motion`, and `react-grid-layout` are all in use — prefer extending existing animation/layout patterns rather than adding another library.
