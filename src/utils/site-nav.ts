import { getCollection } from 'astro:content';
import settings from '../data/settings.json';
import { localePrefix, parseEntryId, type Locale } from './i18n';

export interface NavLink {
  label: string;
  url: string;
  external?: boolean;
}

/** Menu and category links for one language. The menu lists pages unless Site Settings has items for that language. */
export async function getSiteNav(lang: Locale): Promise<{ menu: NavLink[]; categories: NavLink[] }> {
  const prefix = localePrefix(lang);
  const custom = ((settings.navItems || []) as (NavLink & { lang?: string })[])
    .filter((item) => !item.lang || item.lang === lang);
  const pages = await getCollection('pages', ({ id, data }) => data.showInNav && parseEntryId(id).lang === lang);
  const categories = await getCollection('categories', ({ id }) => parseEntryId(id).lang === lang);

  return {
    menu: custom.length > 0
      ? custom
      : pages.map((page) => ({ label: page.data.title, url: `${prefix}/${parseEntryId(page.id).slug}` })),
    categories: categories.map((cat) => ({ label: cat.data.title, url: `${prefix}/category/${parseEntryId(cat.id).slug}` })),
  };
}
