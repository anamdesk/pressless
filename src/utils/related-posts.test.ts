import { test } from 'node:test';
import assert from 'node:assert/strict';
import { relatedPosts } from './related-posts.ts';

const post = (id: string, category?: string, tags?: string[]) => ({ id, data: { category, tags } });
const ids = (posts: { id: string }[]) => posts.map((p) => p.id);

test('relatedPosts matches the category or a shared tag and leaves out the post itself', () => {
  const current = post('en/a', 'tech', ['astro']);
  const all = [current, post('en/b', 'tech'), post('en/c', 'news', ['astro', 'x']), post('en/d', 'news', ['x']), post('en/e')];
  assert.deepEqual(ids(relatedPosts(current, all)), ['en/b', 'en/c']);
});

test('relatedPosts does not match posts only because both have no category or tags', () => {
  const current = post('en/a');
  assert.deepEqual(relatedPosts(current, [current, post('en/b'), post('en/c', 'tech', ['astro'])]), []);
});

test('relatedPosts keeps the given order and stops at the limit', () => {
  const current = post('en/a', 'tech');
  const all = ['en/e', 'en/d', 'en/c', 'en/b'].map((id) => post(id, 'tech'));
  assert.deepEqual(ids(relatedPosts(current, all)), ['en/e', 'en/d', 'en/c']);
});
