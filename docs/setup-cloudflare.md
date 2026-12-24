# Set up Pressless on Cloudflare

This guide takes you from nothing to a live site you can write on. You need a free GitHub account and a free Cloudflare account. No coding is needed, and it takes about 20 minutes.

[Baca dalam bahasa Indonesia](setup-cloudflare.id.md)

## 1. Make your own copy

1. Open [anamdesk/pressless](https://github.com/anamdesk/pressless) and click **Use this template → Create a new repository**.
2. Pick a name, for example `my-blog`, and choose **Public**.
3. Click **Create repository**.

## 2. The editor finds your copy by itself

There is nothing to edit here. Each build points the editor to the GitHub repository it was built from.

To check it after step 3, open `https://YOUR-SITE/admin/config.yml` and look at the `repo:` line. It should show `YOUR-USERNAME/YOUR-REPO`. If it still says `anamdesk/pressless`, open `public/admin/config.yml` in your repository, click the pencil icon, change the `repo:` line yourself, and click **Commit changes**.

## 3. Deploy on Cloudflare

Cloudflare offers two products for a static site: **Pages** and **Workers**. Both are free for a blog like this. Pick one:

- **Pages** is the simpler setup. You fill in a form and Cloudflare builds the site.
- **Workers** is Cloudflare's newer platform. Pressless includes `wrangler.jsonc`, so it deploys the static files in `dist/` without an adapter or any server code.

### Option A: Cloudflare Pages

1. In the [Cloudflare dashboard](https://dash.cloudflare.com), open **Workers & Pages → Create**.
2. The first screen sets up a Worker. At the bottom of the page, click the small link **Looking to deploy Pages? Get started**.
3. Choose **Import an existing Git repository**, connect GitHub, and pick your repository.
4. Fill in:

   | Field | Value |
   |---|---|
   | Production branch | `main` |
   | Framework preset | **Astro** |
   | Build command | `npm run build` |
   | Build output directory | `dist` |

5. Click **Save and Deploy**. After a minute or two your site is live at `https://YOUR-PROJECT.pages.dev`.

### Option B: Cloudflare Workers

1. In the [Cloudflare dashboard](https://dash.cloudflare.com), open **Workers & Pages → Create** and import your Git repository.
2. Fill in:

   | Field | Value |
   |---|---|
   | Production branch | `main` |
   | Build command | `npm run build` |
   | Deploy command | `npx wrangler deploy` (the default) |

3. Click **Deploy** and wait for the build log to finish. Your site is live at `https://YOUR-WORKER.YOUR-SUBDOMAIN.workers.dev`.

**How to tell it worked:** your project is listed under **Workers & Pages**, and its address opens your site. The form alone creates nothing until you click the deploy button.

Pressless is a static site. Don't run `npx astro add cloudflare` and don't merge a pull request that adds a Cloudflare adapter; the included `wrangler.jsonc` already uploads `dist/`.

## 4. Set your site address

- **Pages, with the free `pages.dev` address:** nothing to do. The build finds it.
- **Workers, or your own domain:** after you sign in (step 5), open **Site Settings → General → Site Address**, enter your full address, for example `https://my-blog.YOUR-SUBDOMAIN.workers.dev` or `https://blog.example.com`, and save.

Search engines, the sitemap and RSS use this address, so set it before you share the site.

You can also set it as a build variable named `SITE_URL`, which wins over Site Address. On Pages it is under **Settings → Variables and Secrets** (for **Production**), on Workers under **Settings → Build → Build variables and secrets**. Redeploy afterwards.

## 5. Sign in to the editor and write

You sign in with a GitHub access token, a kind of password that only works for the repository you pick.

1. Open [this pre-filled GitHub page](https://github.com/settings/personal-access-tokens/new?name=Pressless+editor&expires_in=90&contents=write). The name, the 90-day expiration and the **Contents: Read and write** permission are already filled in.
2. **Repository access:** choose **Only select repositories**, then pick your blog repository. Check that it now shows in the list under the menu. If the repository belongs to an organization, choose that organization under **Resource owner** first.
3. Click **Generate token** and copy it. Save it in a password manager. GitHub shows it only once.
4. Open `https://YOUR-SITE/admin`, choose **Sign In Using Access Token**, and paste the token.
5. Edit a post and click **Save**. The change is committed to your repository, and the site updates a minute or two later.

Don't skip step 2. A token with no repository, or without **Contents: Read and write**, can still sign in and read your public repository, but saving fails with "Resource not accessible by personal access token".

The token stops working after 90 days. Then delete the old one at [github.com/settings/personal-access-tokens](https://github.com/settings/personal-access-tokens) and repeat steps 1 to 4.

A [classic token](https://github.com/settings/tokens/new) with the `repo` scope also works, but it can reach all your repositories, so prefer the fine-grained token.

## 6. Optional: Sign In with GitHub

![Four steps: deploy the sign-in helper, create a GitHub App, fill in the helper settings, then add base_url to config.yml](../.github/assets/github-sign-in.svg)

This adds a **Sign In with GitHub** button, so you don't paste a token. Do the steps in this order, because each one needs something from the one before.

1. **Deploy the sign-in helper.** Open [the sveltia-cms-auth deploy link](https://deploy.workers.cloudflare.com/?url=https://github.com/sveltia/sveltia-cms-auth), keep the project name `sveltia-cms-auth`, and click **Deploy**. Copy its address, for example `https://sveltia-cms-auth.YOUR-SUBDOMAIN.workers.dev`.
2. **Create a GitHub App.** Open [this pre-filled form](https://github.com/settings/apps/new?name=Sveltia+CMS+Auth&url=https://github.com/sveltia/sveltia-cms-auth&webhook_active=false&contents=write&pull_requests=write).
   - GitHub App name: any unique name.
   - Redirect URI: your helper address followed by `/callback`, for example `https://sveltia-cms-auth.YOUR-SUBDOMAIN.workers.dev/callback`. Without `/callback`, sign-in fails.
   - Repository permissions: **Contents** and **Pull requests** set to *Read and write*. Leave everything else at *No access*.
   - Click **Create GitHub App**. Copy the **Client ID** (it starts with `Iv`). Click **Generate a new client secret** and copy it right away.
   - In the left menu, open **Install App → Install → Only select repositories**, pick your blog repository, and click **Install**. Then check that the App shows at [github.com/settings/installations](https://github.com/settings/installations). Creating the App is not enough: without the install, signing in works but saving fails.
3. **Give the helper its settings.** In Cloudflare, open **Workers & Pages → sveltia-cms-auth → Settings → Variables and Secrets** and add:

   | Name | Value | Type |
   |---|---|---|
   | `GITHUB_CLIENT_ID` | the Client ID | Text |
   | `GITHUB_CLIENT_SECRET` | the client secret | **Secret** |
   | `ALLOWED_DOMAINS` | your site's host without `https://`, for example `my-blog.pages.dev` | Text |

   Then click **Deploy**.
4. **Tell the editor about the helper.** In `public/admin/config.yml`, replace the demo's `base_url:` line under `backend:` with your helper address (add the line if it is missing) and commit:

   ```yaml
   base_url: https://sveltia-cms-auth.YOUR-SUBDOMAIN.workers.dev
   ```

After Cloudflare rebuilds, reload `/admin` with Cmd+Shift+R (Ctrl+Shift+R on Windows) and click **Sign In with GitHub**.

## Languages

Pressless ships with English (`en`), Indonesian (`id`) and Mandarin (`zh`). Open **Site Settings → Languages & Menu → Enabled Languages** in the editor and tick the languages you want on the site. Content in a disabled language stays in the repository and comes back when you tick it again. English is the default language and always stays on. The editor offers every language listed in `i18n.locales` in `public/admin/config.yml`.

## Keep secrets out of your repository

Never put the client secret or a token in a file in your repository, not even `.env.local`. Your repository may be public, and Git keeps every version. Store secrets in a password manager and in Cloudflare's **Secret** variables. If a secret ever lands in a file or a chat, make a new one and delete the old one.

## Common problems

| What you see | What to do |
|---|---|
| Build fails with "Pagefind was not able to build an index" | Check that your build command is `npm run build` and the output directory is `dist`. Don't run `npx astro add cloudflare`; Pressless is static and uses the included `wrangler.jsonc`. |
| Your repository is not in Cloudflare's list | Cloudflare has no access to it. Open [github.com/settings/installations](https://github.com/settings/installations), click **Configure** next to **Cloudflare Workers and Pages**, add the repository, save, and reload the Cloudflare page. |
| The sitemap or RSS still points to `pressless.pages.dev` | Fill in **Site Settings → General → Site Address** (step 4) and save. |
| Links point to an old name after you renamed the site or added a domain | The address is written at build time. Update **Site Address** or `SITE_URL` if you set one of them, then redeploy. |
| The editor shows the demo's posts, or tries to save to `anamdesk/pressless` | Your repository was not detected. Set the `repo:` line yourself (step 2). |
| The editor has no **Sign In with GitHub** button | This is normal on a new site. Sign in with a token (step 5), or set up the button (step 6). |
| Sign In with GitHub opens `api.netlify.com` | `base_url` is missing in `config.yml`, or the change is not live yet. Check step 6.4, wait for the rebuild, and reload with Cmd+Shift+R. |
| The sign-in window says "GitHub App client ID or secret is not configured" | The helper has no variables yet, or they were saved without clicking **Deploy**. Repeat step 6.3. |
| GitHub says the redirect URI is not valid | The GitHub App's Redirect URI must end with `/callback`. |
| Saving fails with "Resource not accessible by personal access token" | The token has no repository or no write access. Edit it: pick your repository and add **Contents: Read and write** (step 5). |
| Saving fails with "Resource not accessible by integration" | The GitHub App is not installed on your repository. Install it (step 6), then sign out and sign in again in the editor. |
| Saving works but the site doesn't change | Wait a minute or two for Cloudflare to rebuild, then reload. Check the build in **Workers & Pages → your project → Deployments**. |
