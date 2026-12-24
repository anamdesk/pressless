import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_SITE_URL, isSiteKnown, siteAddress, siteUrl } from './site-url.ts';

test('siteUrl reads the site address from SITE_URL or the Netlify and Vercel environment', () => {
  assert.equal(siteUrl({ SITE_URL: 'https://blog.example.com/' }, ''), 'https://blog.example.com');
  assert.equal(
    siteUrl({ DEPLOY_PRIME_URL: 'https://main--my-blog.netlify.app', URL: 'https://my-blog.netlify.app' }, ''),
    'https://my-blog.netlify.app'
  );
  assert.equal(siteUrl({ URL: 'https://my-blog.netlify.app' }, ''), 'https://my-blog.netlify.app');
  assert.equal(siteUrl({ VERCEL_PROJECT_PRODUCTION_URL: 'my-blog.vercel.app' }, ''), 'https://my-blog.vercel.app');
});

test('siteUrl turns the Cloudflare Pages deployment address into the project address', () => {
  assert.equal(siteUrl({ CF_PAGES_URL: 'https://403c5f49.my-blog.pages.dev' }, ''), 'https://my-blog.pages.dev');
  assert.equal(siteUrl({ CF_PAGES_URL: 'https://my-blog-4xy.pages.dev' }, ''), 'https://my-blog-4xy.pages.dev');
  assert.equal(siteAddress({ CF_PAGES_URL: 'https://example.com' }, ''), undefined);
});

test('SITE_URL wins over Site Address, which wins over the host', () => {
  const host = { URL: 'https://my-blog.netlify.app', CF_PAGES_URL: 'https://403c5f49.my-blog.pages.dev' };
  assert.equal(siteUrl(host, 'https://blog.example.com'), 'https://blog.example.com');
  assert.equal(siteUrl({ ...host, SITE_URL: 'https://www.example.com' }, 'https://blog.example.com'), 'https://www.example.com');
});

test('Site Address accepts what people type and ignores what is not an address', () => {
  assert.equal(siteAddress({}, ' blog.example.com/ '), 'https://blog.example.com');
  assert.equal(siteAddress({}, 'https://blog.example.com/about'), 'https://blog.example.com');
  for (const bad of ['', '   ', 'my blog', 'myblog', 'https://']) assert.equal(siteAddress({}, bad), undefined, bad);
});

test('an unknown address falls back to the demo and is reported as unknown', () => {
  assert.equal(siteUrl({}, ''), DEFAULT_SITE_URL);
  assert.equal(isSiteKnown(DEFAULT_SITE_URL, siteAddress({}, '')), false);
  assert.equal(isSiteKnown(new URL(DEFAULT_SITE_URL), DEFAULT_SITE_URL), true);
  // `site` edited by hand in astro.config.mjs
  assert.equal(isSiteKnown('https://blog.example.com', siteAddress({}, '')), true);
});
