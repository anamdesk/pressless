# Pressless: instructions for AI coding agents

Pressless is a multilingual (English/Indonesian/Mandarin) static blog built with Astro and Sveltia CMS. The active languages are listed in `i18n.locales` in `public/admin/config.yml`. Content is Markdown in Git; the CMS at `/admin` edits those files. There is no server or database.

This file is the single source of instructions for every agent (Codex, Cursor, Copilot, Windsurf, Zed and others read it directly; Claude Code reads it through `CLAUDE.md`). For Gemini CLI, set `"context": { "fileName": ["AGENTS.md"] }` in `.gemini/settings.json`.

## Skills

- Any task that touches code — writing, fixing, refactoring, reviewing, adding tests or dependencies — load and follow the `ponytail` skill first.
- Docs-only or notes work does not need it.

## Project map

| Path | Role |
|---|---|
| `src/utils/i18n.ts` | Core: languages, `parseEntryId` (entry id → `{ lang, slug }`), `localePrefix`, alternates (`collectAlternates`, `collectTagAlternates`, `hreflangLinks`) and `tagPath` |
| `src/utils/site-url.ts` | Core: picks the site address from `SITE_URL` or Netlify/Vercel environment variables (used by `astro.config.mjs`) |
| `src/utils/posts.ts` | Core: `getLivePosts(lang?)`, reads live posts from Astro content |
| `src/utils/post-rules.ts` | Core: `isLive` and `livePosts` publish rules and newest-first order |
| `src/content.config.ts` | Core: content collection setup (posts, pages, categories) |
| `src/content-schemas.ts` | Core: content schemas; `content-schemas.test.ts` checks them against the CMS and `settings.json` |
| `src/pages/[...lang]/` | Shared routes for every active language. The default language has no prefix; others use `/<lang>` (e.g. `/id/`, `/zh/`) |
| `src/layouts/`, `src/components/` | Theme: markup and styles only |
| `src/content/<collection>/<lang>/` | Content files, one folder per language |
| `src/data/settings.json` | Site Settings, edited from the CMS |
| `public/admin/config.yml` | CMS fields; must match the schemas |
| `wrangler.jsonc` | Cloudflare Workers static assets config (uploads `dist/`) |

## Commands

```sh
npm run dev      # dev server (agents: astro dev --background; manage with astro dev stop|status|logs)
npm test         # unit tests (node:test, no framework)
npm run check    # type check
npm run build    # build + search index
```

**Definition of done:** `npm test && npm run check && npm run build` all pass.

## Recipes

- **Add a field to posts, pages or categories:** update `src/content-schemas.ts` and `public/admin/config.yml` (same `name`, and set `i18n: true` or `i18n: duplicate`), then use it in the theme. The schema sync test fails if the two sides differ.
- **Add a site setting:** add it to `src/data/settings.json` (empty or default value), to the `settings` collection in `public/admin/config.yml`, and use it via `import settings from '.../data/settings.json'`. The schema sync test fails if the two sides differ.
- **Add an optional feature:** gate it behind a boolean setting, like `enableComments`.
- **Add reader-facing text:** add it to `src/utils/labels.ts` for every language in `SUPPORTED` (`en`, `id`, `zh`). Routes live once under `src/pages/[...lang]/` and pick labels by `lang`.
- **Translate a page or post:** give the files in each language folder the same slug (`en/foo.md` ↔ `id/foo.md` ↔ `zh/foo.md`). Only these pairs get `hreflang` tags and a direct language-switcher link.
- **Add or remove a language:** switching an existing language on or off is a Site Settings toggle (`enabledLanguages` in `src/data/settings.json`). The list of languages the editor offers is `i18n.locales` in `public/admin/config.yml`. A brand-new language code also needs `SUPPORTED` in `src/utils/i18n.ts`, labels in `src/utils/labels.ts`, and CMS options. Content in disabled languages stays in the repo but is not built.
- **Build a URL or filter by language:** use `parseEntryId`, `localePrefix` and `getLivePosts`. Do not re-implement them.
- **Change core logic in `src/utils/`:** add or update a case in the matching `*.test.ts`. Publish rules live in `post-rules.ts` so they run under `node:test`; `getLivePosts` is a thin wrapper over `astro:content` checked by the build.
- **Write text that carries the Pressless name** (pages, README, sample content, UI copy): follow [BRAND.md](.github/BRAND.md). Spell it `Pressless`, use the official tagline "Publish everything. Maintain nothing.", and use the brand colors from BRAND.md instead of inventing new ones.
- **Make a release:** follow the checklist in [RELEASING.md](.github/RELEASING.md) step by step.

## Git workflow

- Work on a short-lived branch from `main`: `feat/...`, `fix/...`, `docs/...` or `chore/...`. Do not commit straight to `main`; changes land through a pull request.
- Every change a site owner or reader would notice gets one line under **Unreleased** in [CHANGELOG.md](CHANGELOG.md), in the right group (Added, Changed, Fixed, Security). If sites must change something to upgrade, add a **How to upgrade** step.
- Never move, delete or re-create a pushed tag.

## Security rules

- Never render CMS content as raw HTML. Use normal `{expression}` output, which Astro escapes. `set:html` is only for the two Custom Scripts settings, which are raw HTML on purpose, and the JSON-LD in `src/layouts/BaseLayout.astro`, which escapes `<`.
- JSON inside a `<script>` tag must escape `<`: `JSON.stringify(data).replace(/</g, '\\u003c')`, as the JSON-LD in `src/layouts/BaseLayout.astro` does.
- Do not add a Content-Security-Policy header: it breaks Google Analytics, Tag Manager, AdSense and custom scripts that users turn on.
- Report or fix vulnerabilities following [SECURITY.md](SECURITY.md). Never describe an unfixed vulnerability in a public issue, commit message or PR.

## Do not

- Commit real keys or IDs in `src/data/settings.json`. The defaults stay empty.
- Change the Sveltia CMS version in `public/admin/index.html` without updating its `integrity` hash.
- Add a dependency for something a few lines can do.
- Put logic in `src/layouts/` or `src/components/` that belongs in `src/utils/`.
- Use the WordPress name (or any other product name) in a tagline or headline. Mention it only in factual comparisons.

## Astro documentation

Full documentation: https://docs.astro.build

- [Routing](https://docs.astro.build/en/guides/routing/)
- [Astro components](https://docs.astro.build/en/basics/astro-components/)
- [Content collections](https://docs.astro.build/en/guides/content-collections/)
- [Styling](https://docs.astro.build/en/guides/styling/)
- [Internationalization](https://docs.astro.build/en/guides/internationalization/)
