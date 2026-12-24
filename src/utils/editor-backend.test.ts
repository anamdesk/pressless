import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { parse, parseDocument } from 'yaml';
import { buildRepo, ownBackend } from './editor-backend.ts';

// The demo's own backend, so these tests also pass on a site that changed its config.yml.
const doc = parseDocument(readFileSync(new URL('../../public/admin/config.yml', import.meta.url), 'utf8'));
doc.set('backend', doc.createNode({
  name: 'github',
  repo: 'anamdesk/pressless',
  branch: 'main',
  base_url: 'https://sveltia-cms-auth.anamdesk.workers.dev',
}));
const config = doc.toString();
const noOrigin = () => '';

test('buildRepo reads the repo from Vercel, Netlify or the Git remote', () => {
  const vercel = { VERCEL_GIT_PROVIDER: 'github', VERCEL_GIT_REPO_OWNER: 'jane', VERCEL_GIT_REPO_SLUG: 'my.blog' };
  assert.equal(buildRepo(vercel, noOrigin), 'jane/my.blog');
  assert.equal(buildRepo({ REPOSITORY_URL: 'https://github.com/jane/blog' }, noOrigin), 'jane/blog');
  assert.equal(buildRepo({ REPOSITORY_URL: 'git@github.com:jane/blog.git' }, noOrigin), 'jane/blog');
  assert.equal(buildRepo({}, () => 'https://github.com/jane/blog.git\n'), 'jane/blog');
  assert.equal(buildRepo({}, () => 'ssh://git@github.com/jane/blog.git'), 'jane/blog');
});

test('buildRepo drops credentials from the Git remote', () => {
  assert.equal(buildRepo({}, () => 'https://x-access-token:s3cret@github.com/jane/blog.git'), 'jane/blog');
});

test('buildRepo ignores repos that are not on GitHub', () => {
  assert.equal(buildRepo({}, noOrigin), undefined);
  assert.equal(buildRepo({}, () => 'https://gitlab.com/jane/blog.git'), undefined);
  assert.equal(buildRepo({}, () => 'https://notgithub.com/jane/blog.git'), undefined);
  assert.equal(
    buildRepo({ VERCEL_GIT_PROVIDER: 'gitlab', VERCEL_GIT_REPO_OWNER: 'jane', VERCEL_GIT_REPO_SLUG: 'blog' }, noOrigin),
    undefined
  );
});

test('ownBackend replaces only the demo repo and sign-in helper', () => {
  const before = parse(config);
  const after = parse(ownBackend(config, 'jane/blog'));
  assert.deepEqual(after.backend, { name: 'github', repo: 'jane/blog', branch: 'main', auth_methods: ['token'] });
  assert.deepEqual({ ...after, backend: null }, { ...before, backend: null });
});

test('ownBackend keeps the demo as it is, and when no repo is found', () => {
  assert.equal(ownBackend(config, 'anamdesk/pressless'), config);
  assert.equal(ownBackend(config, undefined), config);
});

test('ownBackend keeps values the site owner set', () => {
  const own = 'backend:\n  name: github\n  repo: jane/site\n  base_url: https://auth.jane.workers.dev\n';
  assert.deepEqual(parse(ownBackend(own, 'jane/other')), parse(own));
  const ownHelper = own.replace('jane/site', 'anamdesk/pressless');
  assert.deepEqual(parse(ownBackend(ownHelper, 'jane/blog')).backend, {
    name: 'github', repo: 'jane/blog', base_url: 'https://auth.jane.workers.dev',
  });
});

test('ownBackend keeps Sign In with GitHub when the owner removed base_url to use Netlify sign-in', () => {
  const netlify = 'backend:\n  name: github\n  repo: anamdesk/pressless\n';
  assert.deepEqual(parse(ownBackend(netlify, 'jane/blog')).backend, { name: 'github', repo: 'jane/blog' });
});

test('ownBackend keeps auth_methods the site owner set', () => {
  const own = config.replace('  branch: main\n', '  branch: main\n  auth_methods: [oauth, token]\n');
  assert.deepEqual(parse(ownBackend(own, 'jane/blog')).backend.auth_methods, ['oauth', 'token']);
});
