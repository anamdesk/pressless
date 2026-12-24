# Roadmap

Pressless is a lean core that is easy to extend: what most blogs need is built in and can be turned on or off in **Site Settings**, and the rest comes as optional plugins (standard [Astro integrations](https://docs.astro.build/en/guides/integrations-guide/)).

Want to help? Pick an item and open an issue first, so we can agree on the approach.

## Now

- [ ] **Split the theme from the core:** keep the layouts and components in one theme folder that gets ready-made data, so a new theme is just a copied folder.
- [x] **Shared page templates for both languages, so a fix is made once:** remove the duplicated English and Indonesian route files. Done in v0.2.0.
- [ ] **WordPress importer:** a script that turns a WordPress export (WXR XML) into Pressless Markdown posts, pages, categories and images.
- [x] **More languages:** English, Indonesian and Mandarin, with a language switch (`i18n.locales` in `public/admin/config.yml`). Done (Unreleased, target v0.3.0).

## Next: built-in features, each with an on/off switch

- [ ] Table of contents generated from the headings
- [ ] Reading time
- [ ] Redirects managed in the editor (written to `public/_redirects`)
- [ ] Breadcrumbs with `BreadcrumbList` schema
- [ ] Automatic social share (Open Graph) image for each post
- [ ] Share buttons (plain links, no JavaScript)
- [ ] Authors collection (photo, bio, links) with `Person` schema
- [ ] Post series with previous/next navigation
- [ ] Cookie consent that controls GA, GTM and AdSense
- [ ] Dark mode

## Later

- [ ] Plugin system based on Astro integrations, starting with a newsletter plugin (Buttondown or MailerLite)
- [ ] Scheduled rebuilds, so future-dated posts go live on their own (Cloudflare Pages deploy hook + GitHub Actions cron)
- [ ] **Base path support:** build every internal link from `import.meta.env.BASE_URL`, so Pressless also runs under a sub-path such as `USERNAME.github.io/REPO` on GitHub Pages without a custom domain
- [ ] More themes

## Not planned

Online stores, memberships and reader logins need a server and a database. Use a hosted service instead (for example Lemon Squeezy or Gumroad) and link to it.
