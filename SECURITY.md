# Security policy

## Supported versions

Security fixes go into the latest release. While Pressless is below 1.0, only the newest `0.x` version is supported.

| Version | Supported |
|---|---|
| Latest `0.x` | Yes |
| Older versions | No, please upgrade (see [CHANGELOG.md](CHANGELOG.md)) |

## Reporting a vulnerability

**Please do not open a public issue for security problems.**

Report it privately through GitHub: open the **Security** tab of [anamdesk/pressless](https://github.com/anamdesk/pressless/security), then click **Report a vulnerability**.

Include what you found, the steps to reproduce it, and which version or commit you tested. You will get a reply within 7 days. Once a fix is released, you will be credited in the changelog unless you prefer not to be.

## Scope

Pressless builds static pages, so most risk sits in what ends up in those pages and in the admin.

**In scope**
- Script injection in the generated site (for example through post titles, FAQ text, settings or JSON-LD).
- The admin at `/admin`: the pinned Sveltia CMS script, its integrity hash and the security headers in `public/_headers` (Cloudflare Pages, Cloudflare Workers and Netlify) and `vercel.json` (Vercel).
- Secrets or private data that the build could expose.

**Out of scope**
- Problems in Astro, Sveltia CMS, Pagefind or other dependencies. Please report those to their own projects.
- Your host's configuration (Cloudflare Pages, Netlify, Vercel, GitHub Pages).
- The **Custom Head Scripts** and **Custom Body Footer Scripts** settings. They insert raw HTML on purpose, and only people with write access to the repository can change them.
- Third-party services you turn on: Google Analytics, Tag Manager, AdSense, Giscus and Web3Forms.
