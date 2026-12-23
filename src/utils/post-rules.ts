import { parseEntryId, type Locale } from './i18n.ts';

type PostLike = {
  id: string;
  data: { status: 'published' | 'draft'; date: Date };
};

export function isLive(post: PostLike, now: Date): boolean {
  return post.data.status === 'published' && post.data.date.valueOf() <= now.valueOf();
}

export function livePosts<T extends PostLike>(posts: T[], now: Date, lang?: Locale): T[] {
  return posts
    .filter((post) => isLive(post, now) && (!lang || parseEntryId(post.id).lang === lang))
    .sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
}
