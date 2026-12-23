import { test } from 'node:test';
import assert from 'node:assert/strict';
import { collectAlternates, collectTagAlternates, hreflangLinks, localePrefix, parseEntryId, tagPath } from './i18n.ts';

test('parseEntryId reads the language folder', () => {
  assert.deepEqual(parseEntryId('en/hello'), { lang: 'en', slug: 'hello' });
  assert.deepEqual(parseEntryId('id/a/b'), { lang: 'id', slug: 'a/b' });
});

test('parseEntryId falls back to the default language', () => {
  assert.deepEqual(parseEntryId('hello'), { lang: 'en', slug: 'hello' });
  assert.deepEqual(parseEntryId('fr/hello'), { lang: 'en', slug: 'fr/hello' });
  assert.deepEqual(parseEntryId('id'), { lang: 'en', slug: 'id' });
});

test('localePrefix is empty only for the default language', () => {
  assert.equal(localePrefix('en'), '');
  assert.equal(localePrefix('id'), '/id');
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
