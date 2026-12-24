import { getCollection } from 'astro:content';
import settings from '../data/settings.json';
import { localePrefix, parseEntryId, type Locale } from './i18n';

export interface NavLink {
  label: string;
  url: string;
  external?: boolean;
}

async function categoryLinks(lang: Locale): Promise<NavLink[]> {
  const categories = await getCollection('categories', ({ id }) => parseEntryId(id).lang === lang);
  return categories.map((cat) => ({ label: cat.data.title, url: `${localePrefix(lang)}/category/${parseEntryId(cat.id).slug}` }));
}

/** Name and address of a post's category, or undefined when the category does not exist in that language (it has no page to link to). */
export async function getCategoryLink(lang: Locale, slug: string): Promise<NavLink | undefined> {
  const url = `${localePrefix(lang)}/category/${slug}`;
  return (await categoryLinks(lang)).find((link) => link.url === url);
}

/** Menu and category links for one language. The menu lists pages unless Site Settings has items for that language. */
export async function getSiteNav(lang: Locale): Promise<{ menu: NavLink[]; categories: NavLink[] }> {
  const prefix = localePrefix(lang);
  const custom = ((settings.navItems || []) as (NavLink & { lang?: string })[])
    .filter((item) => !item.lang || item.lang === lang);
  const pages = await getCollection('pages', ({ id, data }) => data.showInNav && parseEntryId(id).lang === lang);

  return {
    menu: custom.length > 0
      ? custom
      : pages.map((page) => ({ label: page.data.title, url: `${prefix}/${parseEntryId(page.id).slug}` })),
    categories: await categoryLinks(lang),
  };
}
