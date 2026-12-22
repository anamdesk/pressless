export const LOCALES = ['en', 'id'] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = 'en';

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
