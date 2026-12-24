# Pressless brand guide

Use this guide when you make anything that carries the Pressless name: themes, docs, posts, slides or social images.

## Name

- Write it **Pressless**: one word, capital P, the rest lowercase. Not PressLess, PRESSLESS or Press-less.
- Use `pressless` (all lowercase) only in technical names: the npm package, the repo `anamdesk/pressless`, domains and file names.

## Tagline and story

**Tagline:** Publish everything. Maintain nothing.

**The name:** *Press* is everything you love about publishing: posts, drafts, categories, settings, and an editor anyone can use. *-less* is everything you no longer carry: no server, no database, no plugin updates, and no hosting bill.

**One-line pitch:** A fast, multilingual blog you edit in the browser. Your posts live as Markdown in your own Git repo, and your site ships as static pages, hosted for free.

## Logo

The mark is a P and an L that share one stem. The bowl of the P stops short of the stem: that open gap is the *-less*. The orange foot of the L is the line where content gets published, and it ends in line with the outer edge of the bowl.

| File | Use it on |
|---|---|
| `public/logo.svg` | Light backgrounds |
| `public/logo-dark.svg` | Dark backgrounds |
| `public/favicon.svg` | App icons and browser tabs (mark on a white rounded square) |
| `.github/assets/social-preview.png` | Link previews of the GitHub repo (1280 × 640) |

**Do**
- Keep clear space around the mark of at least the width of its stem.
- Use it at 16 px or larger. The gap reads best from 32 px.

**Don't**
- Close the gap in the P, recolor parts of the mark, stretch it, rotate it or add effects (shadows, gradients, outlines).
- Put `logo.svg` on a dark background. Use `logo-dark.svg` or `favicon.svg` instead.

## Colors

| Name | Hex | Use |
|---|---|---|
| Pressless Blue | `#2271B1` | The P, links, primary buttons (`--accent` in the theme) |
| Pressless Blue on dark backgrounds | `#72AEE6` | The P and links in graphics on dark backgrounds, such as slides and social images, and the accent of the editor's dark theme. The site has no dark mode yet (see [ROADMAP](ROADMAP.md)). |
| Publish Orange | `#FF3E00` | The L foot. Use sparingly as a highlight, never for body text |
| Ink | `#1D2327` | Headings and body text |
| Muted | `#666666` | Secondary text |
| Border | `#E5E7EB` | Dividers |
| Surface | `#FFFFFF`, `#F8FAFC`, `#F3F4F6` | Page background, Quick Answer box, badges |
| Badge text | `#374151` | Text on light badges |

The blue nods to WordPress and the orange to Svelte (Sveltia CMS is built with it). Both are our own values, not the official WordPress or Svelte brand colors.

## Typography

- **Site and UI:** the system font stack (`system-ui, -apple-system, sans-serif`). It loads instantly, which fits "Maintain nothing".
- **Wordmark and graphics:** [Outfit](https://fonts.google.com/specimen/Outfit) Bold, free under the SIL Open Font License.

## Voice

- **Plain and direct.** Short sentences, everyday words. Explain a technical term the first time you use it.
- **Honest.** Claim only what Pressless does today. Planned features say "planned" and link to the [roadmap](ROADMAP.md).
- **Friendly to both audiences.** A blogger and a developer should both understand the first paragraph of anything we write.

## WordPress trademark

Pressless is not affiliated with or endorsed by the WordPress Foundation or Automattic.

- Don't use WordPress (or any other product name) in the tagline or a headline. Pressless stands on its own.
- Mention WordPress only in factual comparisons, such as the table in the README, or to describe the feel ("WordPress-style editor").
- Never suggest Pressless is an official WordPress product. Write "WordPress", not "WP".
