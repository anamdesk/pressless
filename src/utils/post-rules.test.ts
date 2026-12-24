import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_LOCALE, LOCALES } from './i18n.ts';
import { isLive, livePosts } from './post-rules.ts';

function post(id: string, status: 'published' | 'draft', date: string) {
  return { id, data: { status, date: new Date(date) } };
}

test('isLive accepts published posts up to the build time', () => {
  const now = new Date('2026-12-23T12:00:00Z');
  assert.equal(isLive(post('en/old', 'published', '2026-12-22T12:00:00Z'), now), true);
  assert.equal(isLive(post('en/now', 'published', '2026-12-23T12:00:00Z'), now), true);
  assert.equal(isLive(post('en/future', 'published', '2026-12-23T12:00:00.001Z'), now), false);
  assert.equal(isLive(post('en/draft', 'draft', '2026-12-22T12:00:00Z'), now), false);
});

test('livePosts drops drafts, future posts and other languages, newest first', { skip: (DEFAULT_LOCALE !== 'en' || !LOCALES.includes('id')) && 'needs English as the default and Indonesian active' }, () => {
  const now = new Date('2026-12-23T12:00:00Z');
  const posts = [
    post('en/old', 'published', '2026-12-01T00:00:00Z'),
    post('en/future', 'published', '2026-12-24T00:00:00Z'),
    post('en/draft', 'draft', '2026-12-20T00:00:00Z'),
    post('id/new', 'published', '2026-12-22T00:00:00Z'),
    post('en/new', 'published', '2026-12-21T00:00:00Z'),
  ];

  assert.deepEqual(
    livePosts(posts, now).map((entry) => entry.id),
    ['id/new', 'en/new', 'en/old']
  );
  assert.deepEqual(
    livePosts(posts, now, 'en').map((entry) => entry.id),
    ['en/new', 'en/old']
  );
  assert.deepEqual(
    livePosts(posts, now, 'id').map((entry) => entry.id),
    ['id/new']
  );
});
