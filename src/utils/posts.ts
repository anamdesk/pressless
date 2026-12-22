import { getCollection } from 'astro:content';
import { parseEntryId, type Locale } from './i18n';

export async function getLivePosts(lang?: Locale) {
  const now = new Date();
  const posts = await getCollection('posts', ({ id, data }) => {
    const isLive = data.status === 'published' && data.date.valueOf() <= now.valueOf();
    if (!isLive) return false;
    if (!lang) return true;
    return parseEntryId(id).lang === lang;
  });
  return posts.sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
}
