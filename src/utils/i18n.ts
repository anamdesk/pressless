export const LOCALES = ['en', 'id'] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = 'en';

export type Alternates = Partial<Record<Locale, string>>;

export function parseEntryId(id: string): { lang: Locale; slug: string } {
  const [first, ...rest] = id.split('/');
  if (LOCALES.includes(first as Locale) && rest.length > 0) {
    return { lang: first as Locale, slug: rest.join('/') };
  }
  return { lang: DEFAULT_LOCALE, slug: id };
}

export function localePrefix(lang: Locale): string {
  return lang === DEFAULT_LOCALE ? '' : `/${lang}`;
}

function alternatesFrom(langs: Set<Locale>, pathFor: (lang: Locale) => string): Alternates {
  const entry: Alternates = {};
  for (const lang of LOCALES) {
    if (langs.has(lang)) entry[lang] = pathFor(lang);
  }
  return entry;
}

// Content in two languages is the same translation pair only when the slug
// (the file path inside the language folder) is the same.
export function collectAlternates(
  ids: string[],
  pathFor: (lang: Locale, slug: string) => string
): Map<string, Alternates> {
  const langsBySlug = new Map<string, Set<Locale>>();
  for (const id of ids) {
    const { lang, slug } = parseEntryId(id);
    const langs = langsBySlug.get(slug) ?? new Set<Locale>();
    langs.add(lang);
    langsBySlug.set(slug, langs);
  }

  const alternates = new Map<string, Alternates>();
  for (const [slug, langs] of langsBySlug) {
    alternates.set(slug, alternatesFrom(langs, (lang) => pathFor(lang, slug)));
  }
  return alternates;
}

export function collectTagAlternates(entries: { id: string; tags?: string[] }[]): Map<string, Alternates> {
  const langsByTag = new Map<string, Set<Locale>>();
  for (const entry of entries) {
    const { lang } = parseEntryId(entry.id);
    for (const tag of entry.tags ?? []) {
      const langs = langsByTag.get(tag) ?? new Set<Locale>();
      langs.add(lang);
      langsByTag.set(tag, langs);
    }
  }

  const alternates = new Map<string, Alternates>();
  for (const [tag, langs] of langsByTag) {
    alternates.set(tag, alternatesFrom(langs, (lang) => tagPath(lang, tag)));
  }
  return alternates;
}

export function tagPath(lang: Locale, tag: string): string {
  return `${localePrefix(lang)}/tags/${encodeURIComponent(tag)}`;
}

export function hreflangLinks(alternates: Alternates): { hreflang: string; path: string }[] {
  const links: { hreflang: string; path: string }[] = [];
  for (const lang of LOCALES) {
    const path = alternates[lang];
    if (path) links.push({ hreflang: lang, path });
  }
  if (links.length < 2) return [];
  const xDefault = alternates[DEFAULT_LOCALE];
  if (xDefault) links.push({ hreflang: 'x-default', path: xDefault });
  return links;
}
