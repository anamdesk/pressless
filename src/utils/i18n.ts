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
    const entry: Alternates = {};
    for (const lang of LOCALES) {
      if (langs.has(lang)) entry[lang] = pathFor(lang, slug);
    }
    alternates.set(slug, entry);
  }
  return alternates;
}

export function tagPath(lang: Locale, tag: string): string {
  return `${localePrefix(lang)}/tags/${encodeURIComponent(tag)}`;
}
