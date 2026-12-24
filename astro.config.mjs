import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { editorBackend } from './src/utils/editor-backend.ts';
import { siteAddressCheck, siteUrl } from './src/utils/site-url.ts';
import { DEFAULT_LOCALE, LOCALES, SUPPORTED } from './src/utils/i18n.ts';

export default defineConfig({
  site: siteUrl(),
  i18n: {
    defaultLocale: DEFAULT_LOCALE,
    locales: LOCALES,
    routing: {
      prefixDefaultLocale: false,
    },
  },
  integrations: [
    sitemap({
      filter: (page) => !page.includes('/admin'),
      i18n: {
        defaultLocale: DEFAULT_LOCALE,
        locales: Object.fromEntries(LOCALES.map((lang) => [lang, SUPPORTED[lang].dateLocale])),
      },
    }),
    editorBackend(),
    siteAddressCheck(),
  ],
});
