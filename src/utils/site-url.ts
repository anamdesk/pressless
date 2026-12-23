export const DEFAULT_SITE_URL = 'https://pressless.pages.dev';

type SiteEnv = Record<string, string | undefined>;

export function siteUrl(env: SiteEnv = process.env): string {
  const raw =
    env.SITE_URL ||
    env.CF_PAGES_URL ||
    env.DEPLOY_PRIME_URL ||
    env.URL ||
    env.VERCEL_PROJECT_PRODUCTION_URL ||
    env.VERCEL_URL ||
    DEFAULT_SITE_URL;

  const withScheme = /^https?:\/\//.test(raw) ? raw : `https://${raw}`;
  return withScheme.replace(/\/+$/, '');
}
