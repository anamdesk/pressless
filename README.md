<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="public/logo-dark.svg">
  <img src="public/logo.svg" width="96" alt="Pressless logo">
</picture>

# Pressless

### Publish everything. Maintain nothing.

A fast, multilingual blog you edit in the browser. Your posts live as Markdown in your own Git repo,<br>and your site ships as static pages, hosted for free.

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

[![Deploy to Netlify](https://www.netlify.com/img/deploy/button.svg)](https://app.netlify.com/start/deploy?repository=https://github.com/anamdesk/pressless)
[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/anamdesk/pressless)
[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/anamdesk/pressless)

After **Deploy to Cloudflare**, sign in to the editor and fill in **Site Settings → General → Site Address** ([step 4](#quick-start-no-coding-needed)); Cloudflare Workers does not tell the build its address.

<br>

<img src=".github/assets/screenshot.png" width="860" alt="A Pressless post page with a language switcher, a Quick Answer box and a featured image">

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
| Social sharing tags and Article schema | Usually a plugin | Built in |
| Many languages | Plugins or paid add-ons (WPML) | Built in (English, Indonesian and Mandarin; turn any on or off in one list) |
| Editor | WordPress admin | Sveltia CMS at `/admin` |

## Features

| | |
|---|---|
| ✍️ **Browser editor** | Write posts, pages and categories, and change site settings at `/admin`. No code needed. |
| 🌏 **Multilingual** | English, Indonesian and Mandarin, with a language switcher. Turn a language on or off in **Site Settings → Languages & Menu → Enabled Languages**; content in a disabled language stays in the repo but is not built. Translated pages, posts and shared tags get `hreflang` tags. |
| 🔎 **SEO basics** | Page titles and descriptions, canonical addresses, Open Graph tags, Article schema, sitemap, RSS and `robots.txt`. |
| 💡 **Quick Answer and FAQ** | An optional summary box and a list of questions on each post, for your readers. |
| ⚡ **Search** | Full-text search with [Pagefind](https://pagefind.app), built at deploy time. No external service. |
| 💬 **Comments** | [Giscus](https://giscus.app), powered by GitHub Discussions. |
| 📮 **Contact form** | [Web3Forms](https://web3forms.com), with no backend. |
| 📈 **Analytics and ads** | GA4, Google Tag Manager, AdSense and `ads.txt`, all set from the editor. |
| 🗓️ **Drafts and future-dated posts** | A post goes live only when it is published and its date has passed ([automatic rebuilds](.github/ROADMAP.md) are planned). |
| 🤖 **AI in the editor** | Translate posts, draft text and write alt text with your own AI key ([details](#ai-features-in-the-editor)). |

## Quick start (no coding needed)

First time? Follow the step-by-step guide for Cloudflare and GitHub: [English](docs/setup-cloudflare.md) · [Bahasa Indonesia](docs/setup-cloudflare.id.md). It covers the traps below in detail.

1. **Make your copy.** Click **Use this template** on GitHub (or fork this repo). You can also run `npm create astro@latest -- --template anamdesk/pressless` locally, or use the **Deploy to Netlify**, **Deploy with Vercel** or **Deploy to Cloudflare** button above.
2. **The editor finds your repo by itself.** Each build points the editor to the GitHub repo it was built from, so there is nothing to edit. To check, open `https://YOUR-SITE/admin/config.yml` after step 3 and look at the `repo:` line. If it still says `anamdesk/pressless`, set `repo: YOUR-USERNAME/YOUR-REPO` in `public/admin/config.yml` and commit.
3. **Deploy to Cloudflare.** In the Cloudflare dashboard, open **Workers & Pages → Create**, click the small link **Looking to deploy Pages? Get started** at the bottom, choose **Import an existing Git repository**, pick your repo, and use:
   - Framework preset: **Astro**
   - Build command: `npm run build`
   - Build output directory: `dist`

   Cloudflare Workers works too: import the repo as a Worker with build command `npm run build` and the default deploy command `npx wrangler deploy`. Pressless includes `wrangler.jsonc` for the static files in `dist/`.
4. **Set your site address, if needed.** Cloudflare Pages, Netlify and Vercel pass it to the build, so there is nothing to do. On Cloudflare Workers, another host, or with your own domain, sign in to the editor (step 5), fill in **Site Settings → General → Site Address**, and save. Do this before you share the site: the sitemap, RSS and search engines use this address. You can also set the `SITE_URL` build variable at your host, which wins over Site Address. The address is written at build time, so redeploy after you rename the site.
5. **Start writing.** Open `https://YOUR-SITE/admin`, choose **Sign In Using Access Token**, and paste a token from [this pre-filled GitHub page](https://github.com/settings/personal-access-tokens/new?name=Pressless+editor&expires_in=90&contents=write): choose **Only select repositories**, pick your repository, and click **Generate token** ([details](docs/setup-cloudflare.md#5-sign-in-to-the-editor-and-write)). Then create your first post. Your site updates a minute or two after you save.

> **Other hosts:** Netlify, Vercel and GitHub Pages work too. Use the same build command (`npm run build`) and output folder (`dist`). GitHub Pages needs a custom domain (or a `USERNAME.github.io` repo), because Pressless links assume the site lives at the root of its domain. The security headers (including admin `noindex`) come from `public/_headers` on Cloudflare Pages, Cloudflare Workers and Netlify, and from `vercel.json` on Vercel. GitHub Pages does not send them.

> **Free plan limits (checked December 2026):** every save in the editor publishes the site again, and free plans limit how often you can do that.
> - **Cloudflare Pages:** [500 builds a month](https://developers.cloudflare.com/pages/platform/limits/).
> - **Netlify:** the credit-based free plan has 300 credits a month and [each production deploy uses 15](https://docs.netlify.com/manage/accounts-and-billing/billing/billing-for-credit-based-plans/how-credits-work/), so 20 saves at most. Visitor traffic uses credits too, and your sites are paused when they run out.
> - **GitHub Pages:** [not allowed for online businesses or shops](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits).

## Sign In with GitHub (optional)

[![Four steps: deploy the sign-in helper, create a GitHub App, fill in the helper settings, then add base_url to config.yml](.github/assets/github-sign-in.svg)](.github/assets/github-sign-in.svg)

Signing in with GitHub avoids pasting a token. It needs a small free helper worker and a GitHub App. Do the four steps in order, because each step needs a value from the one before. The same steps with extra details are in [the Cloudflare setup guide, step 6](docs/setup-cloudflare.md#6-optional-sign-in-with-github).

1. **Deploy the sign-in helper.** Open [the sveltia-cms-auth deploy link](https://deploy.workers.cloudflare.com/?url=https://github.com/sveltia/sveltia-cms-auth), keep the project name `sveltia-cms-auth`, and click **Deploy**. Copy its address, for example `https://sveltia-cms-auth.YOUR-SUBDOMAIN.workers.dev`.
2. **Create a GitHub App.** Open [this pre-filled form](https://github.com/settings/apps/new?name=Sveltia+CMS+Auth&url=https://github.com/sveltia/sveltia-cms-auth&webhook_active=false&contents=write&pull_requests=write). Give it any unique name. Set **Redirect URI** to your helper address followed by `/callback` (without `/callback`, sign-in fails), and keep **Contents** and **Pull requests** at *Read and write*. Click **Create GitHub App**, copy the **Client ID**, click **Generate a new client secret**, copy the secret, then open **Install App → Install** and install it on your blog repository. Check that the App now shows at [github.com/settings/installations](https://github.com/settings/installations): if it is only created and not installed, signing in works but saving fails with "Resource not accessible by integration".
3. **Fill in the helper settings.** In Cloudflare, open **Workers & Pages → sveltia-cms-auth → Settings → Variables and Secrets** and add `GITHUB_CLIENT_ID` (Text), `GITHUB_CLIENT_SECRET` (Secret), and `ALLOWED_DOMAINS` (Text: your site's host without `https://`, for example `my-blog.pages.dev`). Click **Deploy**.
4. **Tell the editor about the helper.** In `public/admin/config.yml`, replace the demo's `base_url:` line under `backend:` with your helper address (add the line if it is missing) and commit:

   ```yaml
   base_url: https://sveltia-cms-auth.YOUR-SUBDOMAIN.workers.dev
   ```

   After the rebuild, reload `/admin` with Cmd+Shift+R (Ctrl+Shift+R on Windows) and click **Sign In with GitHub**.

> **Saving fails with "Resource not accessible by integration"?** The GitHub App is not installed on your blog repository. Open **Install App** in the App settings, install it on the repository, then sign out and sign in again in the editor.

## Local development

You need [Node.js](https://nodejs.org) 22.23.4 or newer.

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
src/themes/default/  Theme
  layouts/           Page shell
  components/        Meta tags, header, footer, posts, and one component per page type
  styles/theme.css   Colors, font and global styles
wrangler.jsonc       Cloudflare Workers static assets config
```

The sample posts in English and Indonesian are separate examples, not translations of each other. Replace them with your own posts. To pair a translation, give the files in each language folder the same name; only those pairs get `hreflang` tags and a direct language-switcher link.

To change colors, corner radius or the font, edit the variables at the top of `src/themes/default/styles/theme.css`. To change the markup, edit the files in `src/themes/default/`. To build your own theme, copy that folder to `src/themes/<name>/` and point `@theme/*` in `tsconfig.json` at it. To change how content is loaded or routed, edit `src/utils/` and `src/pages/`.

## Configuration

| What | Where |
|---|---|
| Site address | **Site Settings → General → Site Address**, or the `SITE_URL` environment variable, which wins (Cloudflare Pages, Netlify and Vercel are read automatically) |
| GitHub repo and branch the editor saves to | Detected from your GitHub repo at build time, on the `main` branch. To set them yourself, edit `backend` in `public/admin/config.yml`. |
| Title, menu, analytics, ads, comments, contact form | **Site Settings** in the editor (saved to `src/data/settings.json`) |
| Admin button in the menu | **Site Settings → Languages & Menu → Show Admin Link**. When off, open the editor at `/admin`. |
| Languages | **Site Settings → Languages & Menu → Enabled Languages** switches each language on or off on the site (saved to `src/data/settings.json`). `i18n.locales` and `i18n.default_locale` in `public/admin/config.yml` list the languages the editor offers and the site builds; the default language is always on. Language names, date formats and date codes live in `src/utils/i18n.ts`. |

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
