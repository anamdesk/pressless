# Contributing to Pressless

Thanks for helping! Bug reports, ideas and pull requests are all welcome.

## Before you start

- **Bug:** open an issue with the steps to reproduce it.
- **Security problem:** do not open a public issue. Follow [SECURITY.md](SECURITY.md).
- **New feature:** open an issue first, or pick an item from the [roadmap](.github/ROADMAP.md), so we can agree on the approach before you write code.

## Set up

You need Node.js 22 or newer.

```sh
npm install
npm run dev
```

Open `http://localhost:4321`. The editor is at `/admin` (choose **Work with Local Repository**).

## Guidelines

- **Keep it small.** Pick the smallest change that solves the problem. Don't add a dependency for something a few lines can do.
- **Make features optional.** A feature that not every site needs gets an on/off switch in Site Settings (`src/data/settings.json` and `public/admin/config.yml`), like `enableComments`.
- **Support every language in `src/utils/labels.ts`.** Text the reader sees must have a label for each supported language (English, Indonesian, Mandarin). Pair a translation by using the same slug in each language folder.
- **Keep the theme and the core apart.** Logic goes in `src/utils/` and `src/pages/`; markup and styles go in `src/layouts/`, `src/components/` and `src/styles/`.

Using an AI coding agent? Point it to [AGENTS.md](AGENTS.md). It holds the project map and the rules above.

## Branches

Create a short-lived branch from `main` and open a pull request back into it. Name it by type: `feat/...`, `fix/...`, `docs/...` or `chore/...` (for example `feat/reading-time`). Pull requests are squash merged. More in [RELEASING.md](.github/RELEASING.md).

## Before you open a pull request

```sh
npm test        # all tests must pass
npm run check   # must show 0 errors
npm run build   # must finish without errors
```

Write a short commit message that says what changed, for example `Add reading time to posts`. Then fill in the pull request template.
