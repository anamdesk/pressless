import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import YAML from 'yaml';
import { SUPPORTED } from './i18n.ts';
import { labels } from './labels.ts';

function shape(value: unknown): unknown {
  if (value && typeof value === 'object') {
    return Object.fromEntries(
      Object.entries(value).sort(([a], [b]) => a.localeCompare(b)).map(([k, v]) => [k, shape(v)])
    );
  }
  return typeof value;
}

test('every supported language has the same label keys', () => {
  const expected = shape(labels.en);
  for (const lang of Object.keys(SUPPORTED) as (keyof typeof labels)[]) {
    assert.deepEqual(shape(labels[lang]), expected, `labels for ${lang} differ from en`);
  }
});

type CmsField = { name?: string; options?: { value: string }[] };

test('CMS language options cover every supported language', () => {
  const config = YAML.parse(
    readFileSync(new URL('../../public/admin/config.yml', import.meta.url), 'utf8')
  ) as { collections: { name: string; files?: { fields?: CmsField[]; field_groups?: { fields?: CmsField[] }[] }[] }[] };
  const settings = config.collections.find((c) => c.name === 'settings');
  const fields = settings?.files?.flatMap((f) => [f, ...(f.field_groups ?? [])]).flatMap((group) => group.fields ?? []) ?? [];
  const navItems = fields.find((f) => f.name === 'navItems');
  const langOptions = (navItems as unknown as { fields?: { name?: string; options?: { value: string }[] }[] }).fields
    ?.find((f) => f.name === 'lang')?.options ?? [];
  const values = langOptions.map((o) => o.value);
  for (const lang of Object.keys(SUPPORTED)) assert.ok(values.includes(lang), `CMS lang option missing: ${lang}`);
  const enabled = fields.find((f) => f.name === 'enabledLanguages');
  const enabledValues = (enabled?.options ?? []).map((o) => o.value);
  for (const lang of Object.keys(SUPPORTED)) assert.ok(enabledValues.includes(lang), `CMS enabledLanguages option missing: ${lang}`);
});
