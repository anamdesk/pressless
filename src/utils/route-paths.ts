import { getCollection } from 'astro:content';
import { getLivePosts } from './posts';
import {
  collectTagAlternates,
  collectAlternates,
  localePrefix,
  parseEntryId,
  type Locale,
} from './i18n';

export async function getTagPaths(lang: Locale) {
  const allPosts = await getLivePosts();
  const alternates = collectTagAlternates(allPosts.map((post) => ({ id: post.id, tags: post.data.tags })));
  const posts = allPosts.filter((post) => parseEntryId(post.id).lang === lang);
  const uniqueTags = [...new Set(posts.flatMap((post) => post.data.tags || []))];
  return uniqueTags.map((tag) => ({
    params: { tag },
    props: {
      tag,
      posts: posts.filter((post) => post.data.tags?.includes(tag)),
      alternates: alternates.get(tag) ?? {},
    },
  }));
}

export async function getCategoryPaths(lang: Locale) {
  const categories = await getCollection('categories');
  const alternates = collectAlternates(categories.map((cat) => cat.id), (lang, slug) => `${localePrefix(lang)}/category/${slug}`);
  const posts = await getLivePosts(lang);
  return categories
    .filter((cat) => parseEntryId(cat.id).lang === lang)
    .map((cat) => {
      const { slug } = parseEntryId(cat.id);
      return {
        params: { category: slug },
        props: {
          category: cat,
          posts: posts.filter((p) => p.data.category === slug),
          alternates: alternates.get(slug) ?? {},
        },
      };
    });
}

export async function getPostPaths(lang: Locale, paramName: string) {
  const allPosts = await getLivePosts();
  const alternates = collectAlternates(allPosts.map((post) => post.id), (lang, slug) => `${localePrefix(lang)}/posts/${slug}`);
  return allPosts
    .filter((post) => parseEntryId(post.id).lang === lang)
    .map((post) => {
      const { slug } = parseEntryId(post.id);
      return {
        params: { [paramName]: slug },
        props: { post, alternates: alternates.get(slug) ?? {} },
      };
    });
}

export async function getStaticPagePaths(lang: Locale, paramName: string) {
  const pages = await getCollection('pages');
  const alternates = collectAlternates(pages.map((page) => page.id), (lang, slug) => `${localePrefix(lang)}/${slug}`);
  return pages
    .filter((page) => parseEntryId(page.id).lang === lang)
    .map((page) => {
      const { slug } = parseEntryId(page.id);
      return {
        params: { [paramName]: slug },
        props: { page, alternates: alternates.get(slug) ?? {} },
      };
    });
}
