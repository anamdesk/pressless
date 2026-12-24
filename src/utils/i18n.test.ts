import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import YAML from 'yaml';
import { DEFAULT_LOCALE, LOCALES, SUPPORTED, collectAlternates, collectTagAlternates, hreflangLinks, localePrefix, parseEntryId, resolveLocales, tagPath } from './i18n.ts';

// Sites may turn languages off or change the default; cases with fixed en/id/zh paths only hold for the shipped setup.
const skip = (DEFAULT_LOCALE !== 'en' || Object.keys(SUPPORTED).some((lang) => !LOCALES.includes(lang as keyof typeof SUPPORTED)))
  && 'needs every language active and English as the default';

test('parseEntryId reads the language folder', { skip }, () => {
  assert.deepEqual(parseEntryId('en/hello'), { lang: 'en', slug: 'hello' });
  assert.deepEqual(parseEntryId('id/a/b'), { lang: 'id', slug: 'a/b' });
  assert.deepEqual(parseEntryId('zh/a'), { lang: 'zh', slug: 'a' });
});

test('parseEntryId falls back to the default language', { skip }, () => {
  assert.deepEqual(parseEntryId('hello'), { lang: 'en', slug: 'hello' });
  assert.deepEqual(parseEntryId('fr/hello'), { lang: 'en', slug: 'fr/hello' });
  assert.deepEqual(parseEntryId('id'), { lang: 'en', slug: 'id' });
});

test('localePrefix is empty only for the default language', { skip }, () => {
  assert.equal(localePrefix('en'), '');
  assert.equal(localePrefix('id'), '/id');
  assert.equal(localePrefix('zh'), '/zh');
});

test('collectAlternates pairs entries that share the same slug across language folders', { skip }, () => {
  const alternates = collectAlternates(
    ['en/about', 'id/about', 'en/only-en', 'id/only-id', 'en/post', 'id/post'],
    (lang, slug) => `${localePrefix(lang)}/${slug}`
  );
  assert.deepEqual(alternates.get('about'), { en: '/about', id: '/id/about' });
  assert.deepEqual(alternates.get('post'), { en: '/post', id: '/id/post' });
  assert.deepEqual(alternates.get('only-en'), { en: '/only-en' });
  assert.deepEqual(alternates.get('only-id'), { id: '/id/only-id' });
});

test('collectAlternates does not pair different slugs', { skip }, () => {
  const alternates = collectAlternates(
    ['en/hello-world', 'id/welcome-to-pressless'],
    (lang, slug) => `${localePrefix(lang)}/${slug}`
  );
  assert.deepEqual(alternates.get('hello-world'), { en: '/hello-world' });
  assert.deepEqual(alternates.get('welcome-to-pressless'), { id: '/id/welcome-to-pressless' });
});

test('tagPath encodes tags and prefixes the language', { skip }, () => {
  assert.equal(tagPath('en', 'astro'), '/tags/astro');
  assert.equal(tagPath('id', 'sveltia-cms'), '/id/tags/sveltia-cms');
  assert.equal(tagPath('en', 'web dev'), '/tags/web%20dev');
});

test('collectTagAlternates pairs tags used in both languages', { skip }, () => {
  const alternates = collectTagAlternates([
    { id: 'en/one', tags: ['astro', 'only-en'] },
    { id: 'id/dua', tags: ['astro', 'web dev'] },
  ]);
  assert.deepEqual(alternates.get('astro'), { en: '/tags/astro', id: '/id/tags/astro' });
  assert.deepEqual(alternates.get('only-en'), { en: '/tags/only-en' });
  assert.deepEqual(alternates.get('web dev'), { id: '/id/tags/web%20dev' });
});

test('hreflangLinks emits tags only for a real pair', { skip }, () => {
  assert.deepEqual(hreflangLinks({}), []);
  assert.deepEqual(hreflangLinks({ en: '/posts/foo' }), []);
  assert.deepEqual(hreflangLinks({ en: '/about', id: '/id/about' }), [
    { hreflang: 'en', path: '/about' },
    { hreflang: 'id', path: '/id/about' },
    { hreflang: 'x-default', path: '/about' },
  ]);
});

test('LOCALES and DEFAULT_LOCALE come from config.yml and Site Settings', () => {
  const config = YAML.parse(
    readFileSync(new URL('../../public/admin/config.yml', import.meta.url), 'utf8')
  ) as { i18n: { locales: string[]; default_locale: string } };
  const settings = JSON.parse(
    readFileSync(new URL('../data/settings.json', import.meta.url), 'utf8')
  ) as { enabledLanguages?: string[] };
  assert.deepEqual(LOCALES, resolveLocales(config, settings.enabledLanguages).locales);
  assert.equal(DEFAULT_LOCALE, config.i18n.default_locale);
  for (const lang of LOCALES) assert.ok(lang in SUPPORTED);
});

test('resolveLocales applies enabledLanguages from Site Settings and keeps the default language', () => {
  const config = { i18n: { locales: ['en', 'id', 'zh'], default_locale: 'en' } };
  assert.deepEqual(resolveLocales(config, ['en', 'id']).locales, ['en', 'id']);
  assert.deepEqual(resolveLocales(config, []).locales, ['en']);
  assert.deepEqual(
    resolveLocales({ i18n: { locales: ['en', 'zh'], default_locale: 'zh' } }, ['en']).locales,
    ['en', 'zh']
  );
  assert.deepEqual(
    resolveLocales({ i18n: { locales: ['en', 'zh'], default_locale: 'zh' } }, []).locales,
    ['zh']
  );
  assert.deepEqual(resolveLocales(config, ['en', 'id', 'zh']).locales, ['en', 'id', 'zh']);
  assert.throws(() => resolveLocales(config, ['en', 'xx']), /enabledLanguages has unknown language/);
});

test('settings.json enabled languages are languages the site supports', () => {
  const settings = JSON.parse(
    readFileSync(new URL('../data/settings.json', import.meta.url), 'utf8')
  ) as { enabledLanguages: string[] };
  for (const lang of settings.enabledLanguages) assert.ok(lang in SUPPORTED);
});

test('resolveLocales rejects bad language config', () => {
  assert.throws(() => resolveLocales({ i18n: { locales: ['en', 'xx'] } }), /unknown language code.*xx/);
  assert.throws(() => resolveLocales({ i18n: { locales: ['toString'] } }), /unknown language code/);
  assert.throws(() => resolveLocales({ i18n: { locales: [] } }), /at least one language/);
  assert.throws(() => resolveLocales({ i18n: { locales: ['en', 'id'], default_locale: 'zh' } }), /must also be listed/);
  assert.deepEqual(resolveLocales({ i18n: { locales: ['en', 'zh'], default_locale: 'en' } }), {
    locales: ['en', 'zh'],
    defaultLocale: 'en',
  });
});
