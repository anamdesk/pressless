# Branching and releasing

How changes get into Pressless and how a version is published. It is written for maintainers, but anyone can read it to see how releases work.

## Branches

- **`main`** is the only long-lived branch. It must always be ready to release.
- Work happens on short-lived branches made from `main`, then merges back through a pull request:

  | Prefix | For | Example |
  |---|---|---|
  | `feat/` | New features | `feat/reading-time` |
  | `fix/` | Bug fixes | `fix/category-link-404` |
  | `docs/` | Documentation only | `docs/netlify-guide` |
  | `chore/` | Upkeep: dependencies, CI, cleanup | `chore/bump-astro` |

- Pull requests are **squash merged**, so each one becomes a single commit on `main`. Delete the branch after merging.
- No `develop` branch. A `release/X.x` branch is made only to patch an older major version (see [Patching an old version](#patching-an-old-version)).

### Protect `main` on GitHub

Set this once in **Settings → Rules → Rulesets** (or **Branches → Branch protection rules**) for `main`:

- Require a pull request before merging.
- Require the **CI** status check to pass.
- Block force pushes and branch deletion.
- Allow squash merging only (**Settings → General → Pull Requests**).

## Version numbers

Pressless uses [Semantic Versioning](https://semver.org): `vMAJOR.MINOR.PATCH`.

| Bump | When | Example |
|---|---|---|
| **Patch** | Bug fixes only. Nothing for sites to change. | `0.1.0` → `0.1.1` |
| **Minor** | New features that do not break existing sites. | `0.1.1` → `0.2.0` |
| **Major** | Sites must change something to upgrade, such as a renamed content field, a moved folder or a changed CMS config. | `0.9.0` → `1.0.0` |

While the version starts with `0.`, a minor release may still include breaking changes, but it must say so under **How to upgrade** in the changelog.

## Release checklist

1. **Start from an up-to-date `main`** with green CI.
2. **Run the checks locally:**
   ```sh
   npm ci
   npm test
   npm run check
   npm run build
   ```
3. **Pressless-specific checks:**
   - If Sveltia CMS was upgraded, the `integrity` hash in `public/admin/index.html` matches the new file, and `/admin` opens with no console errors.
   - New content fields exist in both `src/content-schemas.ts` and `public/admin/config.yml`, and new settings fields exist in both `src/data/settings.json` and `public/admin/config.yml`.
   - `npm test` also passes in a copy of the project whose `public/admin/config.yml` has its own `repo` and `base_url`, as on a user's site.
   - The sample content in every language still builds, and `npm run preview` shows the home page, a post, a category and the search page in each language.
4. **Update `CHANGELOG.md`:** move the items under **Unreleased** into a new version section with today's date, use the headings Added, Changed, Fixed and Security, and add **How to upgrade** steps if sites must change anything. Update the compare links at the bottom.
5. **Bump `version`** in `package.json` and `package-lock.json`: `npm version 0.2.0 --no-git-tag-version`.
6. **Open a release pull request.** `main` only accepts pull requests:
   ```sh
   git switch -c chore/release-v0.2.0
   git commit -am "Release v0.2.0"
   git push -u origin chore/release-v0.2.0
   gh pr create --base main --title "Release v0.2.0"
   ```
   Squash merge it when CI is green.
7. **Tag the merged commit** after CI passes on `main`:
   ```sh
   git switch main
   git pull --ff-only
   git tag -a v0.2.0 -m "v0.2.0"
   git push origin v0.2.0
   ```
8. **Publish a GitHub Release** from the tag, with that version's changelog section as the notes:
   ```sh
   gh release create v0.2.0 --title "v0.2.0" --notes-file <(awk '/^## \[0.2.0\]/{f=1;next} /^(## \[|\[)/{f=0} f' CHANGELOG.md)
   ```
   Add `--prerelease` for versions like `v0.2.0-beta.1`.

## Tag rules

- Tag only commits on `main` that passed CI.
- Use annotated tags (`git tag -a`) named `vX.Y.Z`.
- Never move or delete a tag once it is pushed. If a release is wrong, publish a new patch release.

## Patching an old version

Only when a fix, usually a security fix, must reach users who cannot move to the latest major version yet:

1. Create the branch from the last tag of that version: `git switch -c release/1.x v1.4.0`.
2. Apply the fix (cherry-pick it from `main` when possible) and run the release checklist on that branch.
3. Tag it `v1.4.1` and publish the release. The branch stays for later patches to `1.x`.

## Secrets

Never put tokens or keys used for releasing (for example a Cloudflare deploy hook) in the repo. Store them in **Settings → Secrets and variables → Actions**.
