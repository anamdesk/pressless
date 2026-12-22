<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="public/logo-dark.svg">
    <img src="public/logo.svg" width="88" alt="Pressless logo">
  </picture>
</p>

# Pressless

**WordPress experience without servers, databases, or bloat.**

A fast, bilingual blog you edit in the browser, with no WordPress, no database and no server to look after.

Pressless is built with [Astro](https://astro.build) and [Sveltia CMS](https://github.com/sveltia/sveltia-cms). Your posts are plain Markdown files stored in your own GitHub repository. Every time you save in the editor, your host rebuilds the site as static pages.

## Why Pressless

*Press* is the publishing experience people love in WordPress: posts, drafts, categories, settings, and an editor anyone can use. *-less* is everything you no longer carry: no server, no database, no plugin updates, and no hosting bill. Your content is plain Markdown in your own Git repository, and your site is static pages served for free from the edge.

## Features

- **Bilingual out of the box:** English and Indonesian, with `hreflang` tags and a language switcher.
- **Browser editor:** Sveltia CMS at `/admin`. Write posts, pages and categories, and change site settings, without touching code.
- **SEO, AEO and GEO:** Article and FAQ schema, a "Quick Answer" field, Open Graph tags, a sitemap, an RSS feed, `robots.txt` and `llms.txt`.
- **Search:** Full-text search with [Pagefind](https://pagefind.app), built at deploy time. No external service needed.
- **Comments:** [Giscus](https://giscus.app), powered by GitHub Discussions.
- **Contact form:** [Web3Forms](https://web3forms.com), with no backend.
- **Analytics and ads:** Google Analytics 4, Google Tag Manager, AdSense and `ads.txt`. All are set from the editor.
- **Scheduled and draft posts:** A post goes live only when it is published and its date has passed (see the [roadmap](ROADMAP.md) for automatic rebuilds).
- **AI in the editor:** Translate posts, draft text and write image alt text with your own AI key ([details below](#ai-features-in-the-editor)).

## Quick start (no coding needed)

1. **Make your copy.** Click **Use this template** on GitHub (or fork this repo) and create a new repository.
2. **Point the editor to your repo.** In your new repo, open `public/admin/config.yml`, click the pencil icon, and change `repo: anamdesk/pressless` to `repo: YOUR-USERNAME/YOUR-REPO`. Then commit the change.
3. **Deploy to Cloudflare Pages.** In the Cloudflare dashboard, go to **Workers & Pages → Create → Pages → Connect to Git**, pick your repo, and use:
   - Framework preset: **Astro**
   - Build command: `npm run build`
   - Build output directory: `dist`
4. **Set your site address.** Open `astro.config.mjs` and change `site:` to your address (for example `https://my-blog.pages.dev`). Commit the change, and Cloudflare will rebuild.
5. **Start writing.** Open `https://YOUR-SITE/admin`, sign in with GitHub, and create your first post. Your site updates about a minute after you save.

> Signing in with GitHub on a live site needs an OAuth helper. See the [Sveltia CMS authentication docs](https://github.com/sveltia/sveltia-cms-auth). Until then, use **Sign In Using Access Token** on the admin screen.

## Local development

You need [Node.js](https://nodejs.org) 22 or newer.

```sh
npm install
npm run dev        # http://localhost:4321
```

To edit content locally, open `http://localhost:4321/admin`, choose **Work with Local Repository**, and select this project folder. Changes are written straight to your files.

| Command | What it does |
|---|---|
| `npm run dev` | Starts the dev server with live reload. |
| `npm test` | Runs the unit tests for the core helpers. |
| `npm run check` | Type-checks the project. |
| `npm run build` | Builds the site to `dist/` and creates the search index. |
| `npm run preview` | Serves the built site locally. |

## Project structure

```text
public/admin/        Sveltia CMS: config.yml defines every editor field
src/content/         Your content (Markdown), one folder per language
  posts/  pages/  categories/
src/data/settings.json   Site settings edited from the CMS
src/utils/           Core helpers: languages (i18n.ts), live posts (posts.ts)
src/pages/           Routes: pages, feeds, sitemap, robots.txt, llms.txt
src/layouts/         Theme: page shell, header, footer, meta tags
src/components/      Theme: post card, post detail
```

To change the look, edit `src/layouts/` and `src/components/`. To change how content is loaded or routed, edit `src/utils/` and `src/pages/`.

## Configuration

| What | Where |
|---|---|
| Site address | `site` in `astro.config.mjs` |
| GitHub repo and branch the editor saves to | `backend` in `public/admin/config.yml` |
| Title, menu, analytics, ads, comments, contact form | **Site Settings** in the editor (saved to `src/data/settings.json`) |
| Languages | `i18n` in `astro.config.mjs`, `LOCALES` in `src/utils/i18n.ts` and `i18n` in `public/admin/config.yml` |

## AI features in the editor

Sveltia CMS can translate posts between languages, suggest edits in a chat panel, and write image descriptions. To turn this on, open **Settings** in the editor and add an API key from a supported provider (Anthropic, OpenAI, Google Gemini, Mistral or DeepSeek). Google Gemini has a free tier. Keys are stored only in your browser and are never committed to your repo. See the [Sveltia CMS AI docs](https://sveltiacms.app/docs/integrations/ai).

## Roadmap and contributing

- Planned work is in [ROADMAP.md](ROADMAP.md).
- To contribute, see [CONTRIBUTING.md](CONTRIBUTING.md).
- Working with an AI coding agent? Its instructions are in [AGENTS.md](AGENTS.md).

## License

[MIT](LICENSE) © 2026 Mas Anam
