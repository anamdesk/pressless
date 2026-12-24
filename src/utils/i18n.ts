import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import YAML from 'yaml';

export const SUPPORTED = {
  en: { label: 'English', dateLocale: 'en-US', giscusLocale: 'en' },
  id: { label: 'Indonesia', dateLocale: 'id-ID', giscusLocale: 'id' },
  zh: { label: '中文', dateLocale: 'zh-CN', giscusLocale: 'zh-CN' },
} as const;
export type Locale = keyof typeof SUPPORTED;

type Config = { i18n?: { locales?: string[]; default_locale?: string } };
type Settings = { enabledLanguages?: string[] };
// Build and tests run from the project root; a relative import URL breaks once Astro bundles prerender code into dist/.
const config = YAML.parse(
  readFileSync(resolve(process.cwd(), 'public/admin/config.yml'), 'utf8')
) as Config;
const settings = JSON.parse(
  readFileSync(resolve(process.cwd(), 'src/data/settings.json'), 'utf8')
) as Settings;

export function resolveLocales(raw: Config, enabled?: string[]): { locales: Locale[]; defaultLocale: Locale } {
  const configured = raw.i18n?.locales ?? [];
  const unknown = configured.filter((code) => !Object.hasOwn(SUPPORTED, code));
  if (unknown.length > 0) {
    throw new Error(
      `config.yml i18n.locales has unknown language code(s): ${unknown.join(', ')}. ` +
        `Supported: ${Object.keys(SUPPORTED).join(', ')}.`
    );
  }
  if (configured.length === 0) {
    throw new Error('config.yml i18n.locales must list at least one language.');
  }
  const defaultLocale = raw.i18n?.default_locale ?? 'en';
  if (!Object.hasOwn(SUPPORTED, defaultLocale)) {
    throw new Error(
      `config.yml i18n.default_locale "${defaultLocale}" is not supported. ` +
        `Supported: ${Object.keys(SUPPORTED).join(', ')}.`
    );
  }
  if (!configured.includes(defaultLocale)) {
    throw new Error(
      `config.yml i18n.default_locale "${defaultLocale}" must also be listed in i18n.locales.`
    );
  }
  if (enabled) {
    const unknownEnabled = enabled.filter((code) => !Object.hasOwn(SUPPORTED, code));
    if (unknownEnabled.length > 0) {
      throw new Error(
        `settings.json enabledLanguages has unknown language code(s): ${unknownEnabled.join(', ')}. ` +
          `Supported: ${Object.keys(SUPPORTED).join(', ')}.`
      );
    }
  }
  const active = enabled
    ? configured.filter((code) => code === defaultLocale || enabled.includes(code))
    : configured;
  return { locales: active as Locale[], defaultLocale: defaultLocale as Locale };
}

const { locales, defaultLocale } = resolveLocales(config, settings.enabledLanguages);
export const LOCALES = locales;
export const DEFAULT_LOCALE = defaultLocale;

export function dateLocale(lang: Locale): string {
  return SUPPORTED[lang].dateLocale;
}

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

// Content in different languages is the same translation pair only when the slug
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
