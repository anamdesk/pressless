<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="public/logo-dark.svg">
  <img src="public/logo.svg" width="96" alt="Pressless logo">
</picture>

# Pressless

### Publish everything. Maintain nothing.

A fast, bilingual blog you edit in the browser. Your posts live as Markdown in your own Git repo,<br>and your site ships as static pages, hosted for free.

[![CI](https://github.com/anamdesk/pressless/actions/workflows/ci.yml/badge.svg)](https://github.com/anamdesk/pressless/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-2271B1.svg)](LICENSE)
[![Built with Astro](https://img.shields.io/badge/built%20with-Astro-FF5D01?logo=astro&logoColor=white)](https://astro.build)
[![Sveltia CMS](https://img.shields.io/badge/editor-Sveltia%20CMS-FF3E00?logo=svelte&logoColor=white)](https://github.com/sveltia/sveltia-cms)
[![PRs welcome](https://img.shields.io/badge/PRs-welcome-2271B1.svg)](CONTRIBUTING.md)

**[Use this template](https://github.com/anamdesk/pressless/generate)** ·
[Quick start](#quick-start-no-coding-needed) ·
[Features](#features) ·
[Roadmap](.github/ROADMAP.md) ·
[Contributing](CONTRIBUTING.md)

<br>

<img src=".github/assets/screenshot.png" width="860" alt="A Pressless post page with a Quick Answer box and an FAQ section">

</div>

<br>

## Why Pressless

*Press* is everything you love about publishing: posts, drafts, categories, settings, and an editor anyone can use. *-less* is everything you no longer carry: no server, no database, no plugin updates, and no hosting bill.

| | WordPress | Pressless |
|---|---|---|
| Hosting | Server with PHP and MySQL | Static files on any free static host: Cloudflare Pages, Netlify, Vercel or GitHub Pages |
| Database | Required | None: content is Markdown in Git |
| Updates and security patches | Core, themes and plugins | No server software to patch |
| Backups | A plugin or your host | Every change is a Git commit |
| SEO schema, FAQ, `llms.txt` | Extra plugins | Built in |
| Two languages | A plugin (WPML is paid) | Built in (English and Indonesian) |
| Editor | WordPress admin | Sveltia CMS at `/admin` |

## Features

| | |
|---|---|
| ✍️ **Browser editor** | Write posts, pages and categories, and change site settings at `/admin`. No code needed. |
| 🌏 **Bilingual** | English and Indonesian, with a language switcher. Translated pages, posts and shared tags get `hreflang` tags. |
| 🔎 **SEO, AEO and GEO** | Article and FAQ schema, a Quick Answer field, Open Graph, sitemap, RSS, `robots.txt` and `llms.txt`. |
| ⚡ **Search** | Full-text search with [Pagefind](https://pagefind.app), built at deploy time. No external service. |
| 💬 **Comments** | [Giscus](https://giscus.app), powered by GitHub Discussions. |
| 📮 **Contact form** | [Web3Forms](https://web3forms.com), with no backend. |
| 📈 **Analytics and ads** | GA4, Google Tag Manager, AdSense and `ads.txt`, all set from the editor. |
| 🗓️ **Drafts and future-dated posts** | A post goes live only when it is published and its date has passed ([automatic rebuilds](.github/ROADMAP.md) are planned). |
| 🤖 **AI in the editor** | Translate posts, draft text and write alt text with your own AI key ([details](#ai-features-in-the-editor)). |

## Quick start (no coding needed)

First time? Follow the step-by-step guide for Cloudflare Pages and GitHub: [English](docs/setup-cloudflare.md) · [Bahasa Indonesia](docs/setup-cloudflare.id.md). It covers the traps below in detail.

1. **Make your copy.** Click **Use this template** on GitHub (or fork this repo) and create a new repository.
2. **Point the editor to your repo.** In your new repo, open `public/admin/config.yml`, click the pencil icon, and change `repo: anamdesk/pressless` to `repo: YOUR-USERNAME/YOUR-REPO`. Delete the `base_url:` line and the comment above it; that address belongs to the demo site, and you will add your own in the setup guide if you want Sign In with GitHub. Then commit the change.
3. **Deploy to Cloudflare Pages.** In the Cloudflare dashboard, go to **Workers & Pages → Create → Pages → Connect to Git**, pick your repo, and use:
   - Framework preset: **Astro**
   - Build command: `npm run build`
   - Build output directory: `dist`
4. **Set your site address.** Open `astro.config.mjs` and change `site:` to your address (for example `https://my-blog.pages.dev`). Commit the change, and Cloudflare will rebuild.
5. **Start writing.** Open `https://YOUR-SITE/admin`, choose **Sign In Using Access Token** with a classic token ([how to make one](docs/setup-cloudflare.md#5-sign-in-to-the-editor-and-write)), and create your first post. Your site updates a minute or two after you save.

> **Other hosts:** Netlify, Vercel and GitHub Pages work too. Use the same build command (`npm run build`) and output folder (`dist`). GitHub Pages needs a custom domain (or a `USERNAME.github.io` repo), because Pressless links assume the site lives at the root of its domain. The admin `noindex` headers in `public/_headers` apply on Cloudflare Pages and Netlify only.

> Signing in with GitHub on a live site needs your own sign-in helper: deploy [sveltia-cms-auth](https://github.com/sveltia/sveltia-cms-auth) (free, on Cloudflare Workers), then set `base_url` in `public/admin/config.yml` to its URL. The `base_url` in this template points to the demo site's helper and will not work for your site. Until then, use **Sign In Using Access Token** on the admin screen.

> **Known issue: saving with Sign In with GitHub.** Signing in works, but saving can fail with "Resource not accessible by integration". Fine-grained tokens fail the same way. Until this is solved, sign in with **Sign In Using Access Token** and a [classic token](https://github.com/settings/tokens/new) with the `repo` scope. Give it a short expiration and keep it in a password manager, because a classic token can reach all your repositories.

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
src/utils/           Core helpers: languages (i18n.ts), live posts (posts.ts, post-rules.ts)
src/pages/           Routes: pages, feeds, sitemap, robots.txt, llms.txt
src/layouts/         Theme: page shell, header, footer, meta tags
src/components/      Theme: post card, post detail
```

The sample posts in English and Indonesian are separate examples, not translations of each other. Replace them with your own posts. To pair a translation, give the English and Indonesian files the same name in their folders; only those pairs get `hreflang` tags and a direct language-switcher link.

To change the look, edit `src/layouts/` and `src/components/`. To change how content is loaded or routed, edit `src/utils/` and `src/pages/`.

## Configuration

| What | Where |
|---|---|
| Site address | `site` in `astro.config.mjs` |
| GitHub repo and branch the editor saves to | `backend` in `public/admin/config.yml` |
| Title, menu, analytics, ads, comments, contact form | **Site Settings** in the editor (saved to `src/data/settings.json`) |
| Languages | `i18n` in `astro.config.mjs`, `LOCALES` in `src/utils/i18n.ts`, `i18n` in `public/admin/config.yml` and the routes under `src/pages/id/` |

## AI features in the editor

Sveltia CMS can translate posts between languages, suggest edits in a chat panel, and write image descriptions. To turn this on, open **Settings** in the editor and add an API key from a supported provider (Anthropic, OpenAI, Google Gemini, Mistral or DeepSeek). Google Gemini has a free tier. Keys are stored only in your browser and are never committed to your repo. See the [Sveltia CMS AI docs](https://sveltiacms.app/docs/integrations/ai).

## Roadmap and contributing

- Planned work is in [ROADMAP.md](.github/ROADMAP.md), and what changed in each version is in [CHANGELOG.md](CHANGELOG.md).
- To contribute, see [CONTRIBUTING.md](CONTRIBUTING.md). Branching and releases are described in [RELEASING.md](.github/RELEASING.md).
- Working with an AI coding agent? Its instructions are in [AGENTS.md](AGENTS.md).
- Making something with the Pressless name or logo? See [BRAND.md](.github/BRAND.md).
- Found a security problem? Please report it privately, as described in [SECURITY.md](SECURITY.md).

## License

[MIT](LICENSE) © 2026 Mas Anam

Pressless is not affiliated with or endorsed by the WordPress Foundation or Automattic. WordPress is a trademark of the WordPress Foundation.

<div align="center">
<br>
If Pressless saves you from one more plugin update, consider giving it a ⭐
</div>
