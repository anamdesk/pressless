import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import YAML from 'yaml';
import { DEFAULT_LOCALE, LOCALES, SUPPORTED, collectAlternates, collectTagAlternates, hreflangLinks, localePrefix, parseEntryId, resolveLocales, tagPath } from './i18n.ts';

test('parseEntryId reads the language folder', () => {
  assert.deepEqual(parseEntryId('en/hello'), { lang: 'en', slug: 'hello' });
  assert.deepEqual(parseEntryId('id/a/b'), { lang: 'id', slug: 'a/b' });
  assert.deepEqual(parseEntryId('zh/a'), { lang: 'zh', slug: 'a' });
});

test('parseEntryId falls back to the default language', () => {
  assert.deepEqual(parseEntryId('hello'), { lang: 'en', slug: 'hello' });
  assert.deepEqual(parseEntryId('fr/hello'), { lang: 'en', slug: 'fr/hello' });
  assert.deepEqual(parseEntryId('id'), { lang: 'en', slug: 'id' });
});

test('localePrefix is empty only for the default language', () => {
  assert.equal(localePrefix('en'), '');
  assert.equal(localePrefix('id'), '/id');
  assert.equal(localePrefix('zh'), '/zh');
});

test('collectAlternates pairs entries that share the same slug across language folders', () => {
  const alternates = collectAlternates(
    ['en/about', 'id/about', 'en/only-en', 'id/only-id', 'en/post', 'id/post'],
    (lang, slug) => `${localePrefix(lang)}/${slug}`
  );
  assert.deepEqual(alternates.get('about'), { en: '/about', id: '/id/about' });
  assert.deepEqual(alternates.get('post'), { en: '/post', id: '/id/post' });
  assert.deepEqual(alternates.get('only-en'), { en: '/only-en' });
  assert.deepEqual(alternates.get('only-id'), { id: '/id/only-id' });
});

test('collectAlternates does not pair different slugs', () => {
  const alternates = collectAlternates(
    ['en/hello-world', 'id/welcome-to-pressless'],
    (lang, slug) => `${localePrefix(lang)}/${slug}`
  );
  assert.deepEqual(alternates.get('hello-world'), { en: '/hello-world' });
  assert.deepEqual(alternates.get('welcome-to-pressless'), { id: '/id/welcome-to-pressless' });
});

test('tagPath encodes tags and prefixes the language', () => {
  assert.equal(tagPath('en', 'astro'), '/tags/astro');
  assert.equal(tagPath('id', 'sveltia-cms'), '/id/tags/sveltia-cms');
  assert.equal(tagPath('en', 'web dev'), '/tags/web%20dev');
});

test('collectTagAlternates pairs tags used in both languages', () => {
  const alternates = collectTagAlternates([
    { id: 'en/one', tags: ['astro', 'only-en'] },
    { id: 'id/dua', tags: ['astro', 'web dev'] },
  ]);
  assert.deepEqual(alternates.get('astro'), { en: '/tags/astro', id: '/id/tags/astro' });
  assert.deepEqual(alternates.get('only-en'), { en: '/tags/only-en' });
  assert.deepEqual(alternates.get('web dev'), { id: '/id/tags/web%20dev' });
});

test('hreflangLinks emits tags only for a real pair', () => {
  assert.deepEqual(hreflangLinks({}), []);
  assert.deepEqual(hreflangLinks({ en: '/posts/foo' }), []);
  assert.deepEqual(hreflangLinks({ en: '/about', id: '/id/about' }), [
    { hreflang: 'en', path: '/about' },
    { hreflang: 'id', path: '/id/about' },
    { hreflang: 'x-default', path: '/about' },
  ]);
});

test('LOCALES and DEFAULT_LOCALE come from config.yml', () => {
  const config = YAML.parse(
    readFileSync(new URL('../../public/admin/config.yml', import.meta.url), 'utf8')
  ) as { i18n: { locales: string[]; default_locale: string } };
  assert.deepEqual(LOCALES, config.i18n.locales);
  assert.equal(DEFAULT_LOCALE, config.i18n.default_locale);
  for (const lang of LOCALES) assert.ok(lang in SUPPORTED);
});

test('resolveLocales rejects bad language config', () => {
  assert.throws(() => resolveLocales({ i18n: { locales: ['en', 'xx'] } }), /unknown language code.*xx/);
  assert.throws(() => resolveLocales({ i18n: { locales: [] } }), /at least one language/);
  assert.throws(() => resolveLocales({ i18n: { locales: ['en', 'id'], default_locale: 'zh' } }), /must also be listed/);
  assert.deepEqual(resolveLocales({ i18n: { locales: ['en', 'zh'], default_locale: 'en' } }), {
    locales: ['en', 'zh'],
    defaultLocale: 'en',
  });
});
