# Changelog

All notable changes to Pressless are listed here. Versions follow [Semantic Versioning](https://semver.org), and this file follows [Keep a Changelog](https://keepachangelog.com).

**Using Pressless from the template?** Your site is a copy, so it does not update on its own. Each release with changes you need lists them under **How to upgrade**.

## [Unreleased]

### Fixed
- The Indonesian sample post explains how to write a new post the same way as the other languages. Its old answer named a different admin address and only Chromium browsers.
- The README gives the exact Node.js version you need for local work: 22.23.4 or newer.

## [0.5.0] - 2026-12-25

### Added
- The editor finds your GitHub repo by itself: each build points `/admin` to the repo it was built from and leaves out the demo's sign-in helper. You no longer edit `public/admin/config.yml` to set up a new site. Values you set yourself stay as they are.
- **Site Address** in Site Settings: set your site's address from the editor instead of a `SITE_URL` variable at your host. If both are set, `SITE_URL` wins.
- Cloudflare Pages: the build finds your `pages.dev` address by itself.
- The Cloudflare guides explain how to tell a deploy worked, and what to do when your repository is not in the list.

### Changed
- The editor is easier to find your way in: Site Settings is a list of five parts, each with a line that says what is inside, instead of one long page. The menu has icons, and the accent color is Pressless Blue.
- Posts in the editor have two tabs: **Write** holds everything readers see in the post, **Publish** holds the status, dates, category, tags and search description. Field names are plainer, such as **Quick Answer** and **Menu Links**. Your content and settings are not changed; the first save can change the order of lines in the saved file.
- Signing in is shorter: the guides link to a GitHub page where the token's name, 90-day expiration and permission are already filled in. You only pick your repository.
- A new site shows only **Sign In Using Access Token** until you set up your own sign-in helper. Before, it also showed a **Sign In with GitHub** button that could not work yet.
- The README lists the free plan limits of Cloudflare Pages, Netlify and GitHub Pages.
- The README no longer presents FAQ schema and `llms.txt` as SEO features: Google stopped showing FAQ rich results in May 2026 and does not use `llms.txt`. Both still work as before.

### Fixed
- A site whose address is not known no longer names the Pressless demo as its official address in canonical, `hreflang`, Open Graph and schema tags. The build log says how to set the address.

### How to upgrade
1. If your editor saves to your own repo and `SITE_URL` is set, everything keeps working without changes. On Cloudflare Pages with your own domain and no `SITE_URL`, fill in **Site Address** after step 3, because the build now uses your `pages.dev` address.
2. Copy `src/utils/`, `src/themes/default/components/Head.astro`, `src/themes/default/components/PostDetail.astro` and `astro.config.mjs`. If you changed any of these, merge your changes instead.
3. Add the **Site Address (URL)** field to `public/admin/config.yml` and `"siteUrl": ""` to `src/data/settings.json`. Add both or neither: `npm test` checks that they match.
4. Optional, for the new editor menu: copy `public/admin/config.yml` and `src/content-schemas.test.ts`, then put back what you changed in `config.yml`, such as `repo`, `base_url` and your own fields. The new file already has the field from step 3.

## [0.4.0] - 2026-12-24

### Added
- **Show Admin Link** in Site Settings: hide the Admin button from visitors. It stays on by default; the editor is always at `/admin`.
- A "Skip to content" link for keyboard users, and the menu marks the current page and language.

### Changed
- The theme now lives in one folder, `src/themes/default/`. To make your own theme, copy the folder and point `@theme/*` in `tsconfig.json` at the copy.
- Theme colors, corner radius and font are variables at the top of `src/themes/default/styles/theme.css`. The page head, header and footer are separate files in `src/themes/default/components/`.
- The Hello World sample post has a featured image.
- Tables, code and quotes in posts and pages have their own styles, and links inside the text are underlined so they do not rely on color alone.
- The Quick Answer box has a thin border on all sides instead of a blue bar on the left.

### Fixed
- Post pages and post lists show the category name in the reader's language instead of its file name (`技术` instead of `technology`). If the category does not exist in that language, it is no longer a link, because the page it pointed to did not exist.
- Category pages have `hreflang` tags, and the language switcher goes to the same category instead of the home page.
- A wide table scrolls by itself on a phone instead of making the whole page scroll sideways.
- Contact form fields have visible labels and a border that is easier to see.
- Language and footer links are large enough to tap, long titles are no longer spaced too far apart, and post pages have a space before the date.

### How to upgrade
1. Copy the new `src/themes/`, `src/pages/`, `src/utils/` and `tsconfig.json`. If you changed files in `src/pages/`, `src/utils/` or `tsconfig.json`, merge your changes instead of overwriting them.
2. If you changed the look, move your edits before the next step. Files in `src/layouts/` and `src/components/` are no longer used, so edits left there have no effect:
   - styles from `src/layouts/BaseLayout.astro` go to `src/themes/default/styles/theme.css`
   - its head, header and footer go to `Head.astro`, `Header.astro` and `Footer.astro` in `src/themes/default/components/`
   - other files keep their name under `src/themes/default/components/`
   - the markup of `src/pages/404.astro` and `src/pages/[...lang]/search.astro` goes to `NotFoundPage.astro` and `SearchPage.astro` in `src/themes/default/components/pages/`
3. Delete `src/layouts/` and `src/components/`.
4. To get the new switch, add the **Show Admin Link** field to `public/admin/config.yml` and `"showAdminLink": true` to `src/data/settings.json`. Add both or neither: `npm test` checks that they match.

## [0.3.0] - 2026-12-24

### Added
- Mandarin (`/zh/`): the site interface, the editor and sample content (a post, an About page and two categories).
- **Enabled Languages** in Site Settings: turn each language on or off from the editor. Content in a disabled language stays in the repo but is not built, so it never shows up on the site, in the sitemap, in RSS or in `llms.txt`. The default language always stays on. `i18n.locales` in `public/admin/config.yml` lists the languages the editor offers.
- **Deploy with Vercel** and **Deploy to Cloudflare** buttons in the README, next to Deploy to Netlify. Cloudflare users must set `SITE_URL` after deploying.

### Changed
- Routes for every language now share one set of files under `src/pages/[...lang]/`, and interface text lives in `src/utils/labels.ts`. Page addresses stay the same.
- `yaml` is now a runtime dependency because the build reads `public/admin/config.yml`.

### Fixed
- Search now finds posts in every language. `/search` only searched the default language; each active language now has its own search page (`/id/search`, `/zh/search`) and the menu links to it.
- `npm test` no longer fails on a site that turns a language off.

### How to upgrade
1. Copy the new `src/` (keep your own `src/content/` and `src/data/settings.json`), `astro.config.mjs`, `package.json` and `package-lock.json`, then run `npm install`. If you changed any of these files, merge your changes instead of overwriting them.
2. Delete the old route files. If they stay, the build still passes but keeps using them and only prints "conflicts with higher priority route" warnings:
   - the whole `src/pages/id/` folder
   - `src/pages/index.astro`, `src/pages/[id].astro` and `src/pages/search.astro`
   - `src/pages/page/`, `src/pages/posts/`, `src/pages/category/` and `src/pages/tags/`
3. In `public/admin/config.yml`, add the **Enabled Languages** field and the `中文` option of the menu item **Language** field from this version. Keep your own `backend` settings. To write in Mandarin, also set `i18n.locales` to `[en, id, zh]`.
4. In `src/data/settings.json`, add `"enabledLanguages"` with the languages you want on the site, for example `["en", "id"]`.

## [0.2.2] - 2026-12-23

### Changed
- README and both setup guides now use a fine-grained token (only your blog repository, **Contents: Read and write**) instead of a classic `repo` token. Saving with a fine-grained token works; it failed before when the token had no repository selected or no Contents permission.

### Fixed
- Removed the known issue about saving with Sign In with GitHub. Saving works once the GitHub App is installed on the repository; it failed when the App was created but not installed. The guides now say to check [github.com/settings/installations](https://github.com/settings/installations) after installing, and the troubleshooting row explains the fix.

### How to upgrade
- No code changes. If saving fails, check that your GitHub App is listed at [github.com/settings/installations](https://github.com/settings/installations) with access to your blog repository, or sign in with a fine-grained token that has **Contents: Read and write** on it.

## [0.2.1] - 2026-12-23

### Security
- `vercel.json` sends the same security headers as `public/_headers` (`nosniff`, `Referrer-Policy`, and `noindex` plus no framing for `/admin`), so they now apply on Vercel too. A test keeps the two files in sync.

### Changed
- README and both setup guides explain that the site address is written at build time: after renaming the site or adding a custom domain, redeploy (or update `SITE_URL`).

## [0.2.0] - 2026-12-23

### Added
- Onboarding for new sites: `wrangler.jsonc` for Cloudflare Workers static assets, `.nvmrc`, a Deploy to Netlify button, the `npm create astro@latest -- --template anamdesk/pressless` command, and an illustrated Sign In with GitHub guide in the README.
- `astro.config.mjs` now takes the site address from `SITE_URL` or the Netlify and Vercel build environment. The demo address stays as the fallback.
- Unit tests for the post publish rules (drafts, future dates, order, language), the site address resolver, and a sync test that fails when content schemas, CMS fields and `settings.json` drift apart.

### Changed
- English and Indonesian routes now share page templates and a label dictionary (`src/components/pages/`, `src/utils/labels.ts`, `src/utils/route-paths.ts`). URLs are unchanged. The English home page title is now "Latest Posts | Pressless", matching the Indonesian home page.
- Setup guides (English and Indonesian) now explain Cloudflare Pages versus Workers and how to set the site address; the README quick start matches.
- Removed the unused `language` key from `src/data/settings.json`. The site never read it and the CMS had no field for it.
- README, setup guides and contributor docs now match what the code does today: quick start removes the demo `base_url`; the drafts feature is called "Drafts and future-dated posts"; the sample posts are explained as separate examples, not translations; the Languages row lists the `src/pages/id/` routes; and translated content is paired by using the same slug in both language folders.
- Both setup guides say `ALLOWED_DOMAINS` takes a host without `https://`.
- AGENTS.md names the JSON-LD as the other use of `set:html`. BRAND.md says the dark-background blue is for graphics because the site has no dark mode yet. SECURITY.md says the `_headers` rules apply on Cloudflare Pages, Cloudflare Workers and Netlify only. RELEASING.md separates content fields from settings fields.
- Corrected the earlier note that implied saving through Sign In with GitHub works end to end: signing in works, but saving can still fail with "Resource not accessible by integration". Use a classic access token until this is fixed.

### Fixed
- On Netlify, the canonical address now comes from `URL` (the production address), not `DEPLOY_PRIME_URL` (a branch address). Vercel's per-deployment `VERCEL_URL` is no longer used.
- Cloudflare Pages no longer uses its per-deployment `CF_PAGES_URL` as the canonical site address; set `SITE_URL` to your production address.
- `hreflang` tags are now emitted only for real translation pairs (same slug in both language folders), for the home page, static pages and posts. Before, pages claimed translations that might not exist and posts had none.
- Tag pages now exist for each language (`/tags/<tag>` and `/id/tags/<tag>`), list only posts in that language, use that language's date format, and encode tags in URLs. A tag used in both languages gets `hreflang` tags and a language-switcher link to the other tag page. Indonesian tag links moved from `/tags/<tag>` to `/id/tags/<tag>`; update any links you made by hand.

### How to upgrade
- Set `SITE_URL` to your production address in your hosting settings (required on Cloudflare; Netlify and Vercel are detected automatically).
- Indonesian tag pages moved from `/tags/<tag>` to `/id/tags/<tag>`. Update links you made by hand, or add redirects.

## [0.1.2] - 2026-12-22

### Added
- Step-by-step setup guide for Cloudflare Pages and GitHub, in English and Indonesian (`docs/setup-cloudflare.md`, `docs/setup-cloudflare.id.md`), linked from the README.

### Changed
- README: known issue with saving through Sign In with GitHub, and how to write with a classic access token in the meantime.

## [0.1.1] - 2026-12-22

### Added
- **Sign In with GitHub** on the live admin works through a `sveltia-cms-auth` worker, set with `base_url` in `public/admin/config.yml`.

### Fixed
- The admin at `/admin` shows the Pressless name, logo and favicon instead of the Sveltia CMS defaults.
- Theme styles now reach post cards, the Quick Answer box and pagination. Links in post cards no longer show as default blue underlined links.

### Security
- `.gitignore` now covers every `.env.*` file, so local secret files such as `.env.local` cannot be committed by accident.

### How to upgrade
- Deploy your own [sveltia-cms-auth](https://github.com/sveltia/sveltia-cms-auth) worker and set `base_url` in `public/admin/config.yml` to its URL. Without your own worker, keep using **Sign In Using Access Token**.

## [0.1.0] - 2026-12-22

First public release.

### Added
- Bilingual blog (English and Indonesian) built with Astro, with `hreflang` tags and a language switcher.
- Sveltia CMS editor at `/admin` for posts, pages, categories and Site Settings.
- Drafts and future-dated posts that stay hidden until their date has passed (the site must be rebuilt after that date).
- SEO, AEO and GEO: Article and FAQ schema, a Quick Answer field, Open Graph tags, sitemap, RSS, `robots.txt`, `llms.txt`.
- Full-text search with Pagefind.
- Giscus comments, a Web3Forms contact form, and GA4, Google Tag Manager, AdSense and `ads.txt` settings.
- Custom menu items per language.
- Pagination for both languages.
- Pressless logo, favicon and dark logo.
- README, BRAND, ROADMAP, CONTRIBUTING, RELEASING and AGENTS guides; issue and pull request templates; CI that runs tests, type check and build.
- Unit tests for the language helpers (`npm test`).

### Security
- Sveltia CMS is pinned to 5.17.0 with a Subresource Integrity hash.
- JSON-LD output escapes `<`, so text such as `</script>` in a title cannot inject a script.
- Site-wide `nosniff` and `Referrer-Policy` headers; `/admin` is `noindex` and cannot be framed (Cloudflare Pages and Netlify).

[Unreleased]: https://github.com/anamdesk/pressless/compare/v0.5.0...HEAD
[0.5.0]: https://github.com/anamdesk/pressless/compare/v0.4.0...v0.5.0
[0.4.0]: https://github.com/anamdesk/pressless/compare/v0.3.0...v0.4.0
[0.3.0]: https://github.com/anamdesk/pressless/compare/v0.2.2...v0.3.0
[0.2.2]: https://github.com/anamdesk/pressless/compare/v0.2.1...v0.2.2
[0.2.1]: https://github.com/anamdesk/pressless/compare/v0.2.0...v0.2.1
[0.2.0]: https://github.com/anamdesk/pressless/compare/v0.1.2...v0.2.0
[0.1.2]: https://github.com/anamdesk/pressless/compare/v0.1.1...v0.1.2
[0.1.1]: https://github.com/anamdesk/pressless/compare/v0.1.0...v0.1.1
[0.1.0]: https://github.com/anamdesk/pressless/releases/tag/v0.1.0
