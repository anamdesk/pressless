import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_SITE_URL, siteUrl } from './site-url.ts';

test('siteUrl reads the site address from the hosting environment', () => {
  assert.equal(siteUrl({ SITE_URL: 'https://blog.example.com/' }), 'https://blog.example.com');
  assert.equal(siteUrl({ CF_PAGES_URL: 'https://my-blog.pages.dev' }), 'https://my-blog.pages.dev');
  assert.equal(
    siteUrl({
      DEPLOY_PRIME_URL: 'https://deploy--my-blog.netlify.app',
      URL: 'https://my-blog.netlify.app',
    }),
    'https://deploy--my-blog.netlify.app'
  );
  assert.equal(siteUrl({ URL: 'https://my-blog.netlify.app' }), 'https://my-blog.netlify.app');
  assert.equal(
    siteUrl({ VERCEL_PROJECT_PRODUCTION_URL: 'my-blog.vercel.app' }),
    'https://my-blog.vercel.app'
  );
});

test('siteUrl prefers an explicit SITE_URL and falls back to the demo address', () => {
  assert.equal(
    siteUrl({
      SITE_URL: 'https://blog.example.com',
      CF_PAGES_URL: 'https://my-blog.pages.dev',
    }),
    'https://blog.example.com'
  );
  assert.equal(siteUrl({}), DEFAULT_SITE_URL);
});
