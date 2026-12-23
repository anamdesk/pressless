import { getCollection } from 'astro:content';
import { livePosts } from './post-rules';
import type { Locale } from './i18n';

export async function getLivePosts(lang?: Locale) {
  return livePosts(await getCollection('posts'), new Date(), lang);
}
