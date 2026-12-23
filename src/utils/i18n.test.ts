import { test } from 'node:test';
import assert from 'node:assert/strict';
import { collectAlternates, localePrefix, parseEntryId, tagPath } from './i18n.ts';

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
