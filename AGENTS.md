# PressLess: instructions for AI coding agents

PressLess is a bilingual (English/Indonesian) static blog built with Astro and Sveltia CMS. Content is Markdown in Git; the CMS at `/admin` edits those files. There is no server or database.

This file is the single source of instructions for every agent (Codex, Cursor, Copilot, Windsurf, Zed and others read it directly; Claude Code reads it through `CLAUDE.md`). For Gemini CLI, set `"context": { "fileName": ["AGENTS.md"] }` in `.gemini/settings.json`.

## Project map

| Path | Role |
|---|---|
| `src/utils/i18n.ts` | Core: languages, `parseEntryId` (entry id → `{ lang, slug }`), `localePrefix` |
| `src/utils/posts.ts` | Core: `getLivePosts(lang?)`, published posts whose date has passed, newest first |
| `src/content.config.ts` | Core: content schemas (posts, pages, categories) |
| `src/pages/` | Routes. English at the root, Indonesian under `src/pages/id/` |
| `src/layouts/`, `src/components/` | Theme: markup and styles only |
| `src/content/<collection>/<lang>/` | Content files, one folder per language |
| `src/data/settings.json` | Site Settings, edited from the CMS |
| `public/admin/config.yml` | CMS fields; must match the schemas |

## Commands

```sh
npm run dev      # dev server (agents: astro dev --background; manage with astro dev stop|status|logs)
npm test         # unit tests (node:test, no framework)
npm run check    # type check
npm run build    # build + search index
```

**Definition of done:** `npm test && npm run check && npm run build` all pass.

## Recipes

- **Add a field to posts, pages or categories:** update `src/content.config.ts` and `public/admin/config.yml` (same `name`, and set `i18n: true` or `i18n: duplicate`), then use it in the theme.
- **Add a site setting:** add it to `src/data/settings.json` (empty or default value), to the `settings` collection in `public/admin/config.yml`, and use it via `import settings from '.../data/settings.json'`.
- **Add an optional feature:** gate it behind a boolean setting, like `enableComments`.
- **Add reader-facing text:** provide English and Indonesian. The EN and ID route files are near-copies (`src/pages/X` and `src/pages/id/X`): change both.
- **Build a URL or filter by language:** use `parseEntryId`, `localePrefix` and `getLivePosts`. Do not re-implement them.
- **Change core logic in `src/utils/`:** add or update a case in the matching `*.test.ts`. `getLivePosts` needs `astro:content`, so it is checked by the build, not by unit tests.

## Do not

- Commit real keys or IDs in `src/data/settings.json`. The defaults stay empty.
- Change the Sveltia CMS version in `public/admin/index.html` without updating its `integrity` hash.
- Add a dependency for something a few lines can do.
- Put logic in `src/layouts/` or `src/components/` that belongs in `src/utils/`.

## Astro documentation

Full documentation: https://docs.astro.build

- [Routing](https://docs.astro.build/en/guides/routing/)
- [Astro components](https://docs.astro.build/en/basics/astro-components/)
- [Content collections](https://docs.astro.build/en/guides/content-collections/)
- [Styling](https://docs.astro.build/en/guides/styling/)
- [Internationalization](https://docs.astro.build/en/guides/internationalization/)
