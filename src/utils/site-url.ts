export const DEFAULT_SITE_URL = 'https://pressless.pages.dev';

type SiteEnv = Record<string, string | undefined>;

export function siteUrl(env: SiteEnv = process.env): string {
  const raw =
    // Not DEPLOY_PRIME_URL/VERCEL_URL/CF_PAGES_URL: they point at one deployment, not production.
    env.SITE_URL ||
    env.URL ||
    env.VERCEL_PROJECT_PRODUCTION_URL ||
    DEFAULT_SITE_URL;

  const withScheme = /^https?:\/\//.test(raw) ? raw : `https://${raw}`;
  return withScheme.replace(/\/+$/, '');
}
