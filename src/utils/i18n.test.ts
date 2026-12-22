import { test } from 'node:test';
import assert from 'node:assert/strict';
import { localePrefix, parseEntryId } from './i18n.ts';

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
