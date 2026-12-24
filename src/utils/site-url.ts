import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import type { AstroIntegration } from 'astro';

export const DEFAULT_SITE_URL = 'https://pressless.pages.dev';

type SiteEnv = Record<string, string | undefined>;

function siteAddressSetting(): string {
  // Read from the project root, like i18n.ts: a relative import URL breaks once Astro bundles prerender code.
  const settings = JSON.parse(readFileSync(resolve(process.cwd(), 'src/data/settings.json'), 'utf8'));
  return settings.siteUrl ?? '';
}

function withScheme(address: string): string {
  return /^https?:\/\//i.test(address) ? address : `https://${address}`;
}

/** Site Address from Site Settings → its origin. A value that is not a web address is ignored, so a typo cannot break the build. */
function settingOrigin(setting: string): string | undefined {
  const address = withScheme(setting.trim());
  return URL.canParse(address) && new URL(address).hostname.includes('.') ? new URL(address).origin : undefined;
}

/** `https://<hash>.<project>.pages.dev` → `https://<project>.pages.dev`: the hash names one deployment, not the site. */
function pagesAddress(url = ''): string | undefined {
  const project = url.match(/^https:\/\/(?:[^./]+\.)?([^./]+\.pages\.dev)\/?$/)?.[1];
  return project && `https://${project}`;
}

/** The site's own address, or undefined when neither the owner nor the host gives one. */
export function siteAddress(env: SiteEnv = process.env, setting = siteAddressSetting()): string | undefined {
  const raw =
    // Not DEPLOY_PRIME_URL/VERCEL_URL: they point at one deployment, not production.
    env.SITE_URL ||
    settingOrigin(setting) ||
    env.URL ||
    env.VERCEL_PROJECT_PRODUCTION_URL ||
    pagesAddress(env.CF_PAGES_URL);
  return raw && withScheme(raw).replace(/\/+$/, '');
}

export function siteUrl(env?: SiteEnv, setting?: string): string {
  return siteAddress(env, setting) ?? DEFAULT_SITE_URL;
}

/** False when `site` is only the demo fallback: pages must not name the demo as their official address. */
export function isSiteKnown(site: URL | string | undefined, address = siteAddress()): boolean {
  return Boolean(site) && (address !== undefined || new URL(site!).origin !== DEFAULT_SITE_URL);
}

export function siteAddressCheck(): AstroIntegration {
  return {
    name: 'pressless-site-address',
    hooks: {
      'astro:config:setup': ({ command, config, logger }) => {
        if (command === 'build' && !isSiteKnown(config.site)) {
          logger.warn('Your site address is not known. Set Site Address in Site Settings (or SITE_URL at your host), or the sitemap and RSS point to the Pressless demo.');
        }
      },
    },
  };
}
