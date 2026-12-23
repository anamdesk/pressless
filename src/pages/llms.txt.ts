import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { getLivePosts } from '../utils/posts';
import { localePrefix, parseEntryId } from '../utils/i18n';
import settings from '../data/settings.json';

export const GET: APIRoute = async ({ site }) => {
  const baseUrl = site!; // always set: astro.config.mjs uses siteUrl()
  const sortedPosts = await getLivePosts();
  const pages = await getCollection('pages');

  const lines = [
    `# ${settings.siteTitle}`,
    ``,
    `> ${settings.tagline}`,
    ``,
    `## Key Pages`,
    `- [Home](${new URL('/', baseUrl).href})`,
    ...pages.map((p) => {
      const { lang, slug } = parseEntryId(p.id);
      return `- [${p.data.title}](${new URL(`${localePrefix(lang)}/${slug}`, baseUrl).href})`;
    }),
    ``,
    `## Published Articles`,
    ...sortedPosts.map((post) => {
      const { lang, slug } = parseEntryId(post.id);
      const url = new URL(`${localePrefix(lang)}/posts/${slug}`, baseUrl).href;
      const summary = post.data.directAnswer || post.data.description || '';
      return `- [${post.data.title}](${url})${summary ? `: ${summary}` : ''}`;
    }),
  ];

  return new Response(lines.join('\n') + '\n', {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
