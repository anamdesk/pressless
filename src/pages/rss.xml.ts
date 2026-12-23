import rss from '@astrojs/rss';
import type { APIRoute } from 'astro';
import { getLivePosts } from '../utils/posts';
import { localePrefix, parseEntryId } from '../utils/i18n';
import settings from '../data/settings.json';

export const GET: APIRoute = async ({ site }) => {
  const baseUrl = site!; // always set: astro.config.mjs uses siteUrl()
  const sortedPosts = await getLivePosts();

  return rss({
    title: settings.siteTitle,
    description: settings.tagline,
    site: baseUrl,
    items: sortedPosts.map((post) => {
      const { lang, slug } = parseEntryId(post.id);
      return {
        title: post.data.title,
        pubDate: post.data.date,
        description: post.data.description || post.data.directAnswer || '',
        link: `${localePrefix(lang)}/posts/${slug}/`,
      };
    }),
  });
};
