import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import YAML from 'yaml';
import type { ImageFunction } from 'astro:content';
import { z } from 'astro/zod';
import { categoriesSchema, pagesSchema, postsSchema } from './content-schemas.ts';

type CmsField = { name?: string };
type CmsCollection = {
  name: string;
  fields?: CmsField[];
  field_groups?: { fields?: CmsField[] }[];
  files?: { fields?: CmsField[] }[];
};

const config = YAML.parse(
  readFileSync(new URL('../public/admin/config.yml', import.meta.url), 'utf8')
) as { collections: CmsCollection[] };
const settings = JSON.parse(
  readFileSync(new URL('./data/settings.json', import.meta.url), 'utf8')
) as Record<string, unknown>;

function cmsCollection(name: string): CmsCollection {
  const collection = config.collections.find((entry) => entry.name === name);
  assert.ok(collection, `Missing CMS collection: ${name}`);
  return collection;
}

function cmsFields(fields: CmsField[] = []): string[] {
  return fields
    .map((field) => field.name)
    // `body` is the Markdown content field, not a frontmatter schema key.
    .filter((name): name is string => Boolean(name) && name !== 'body')
    .sort();
}

test('content schemas match the CMS collection fields', () => {
  const image = (() => z.any()) as unknown as ImageFunction;
  const posts = cmsCollection('posts');
  const categories = cmsCollection('categories');
  const pages = cmsCollection('pages');

  assert.deepEqual(
    cmsFields([
      ...(posts.fields ?? []),
      ...(posts.field_groups ?? []).flatMap((group) => group.fields ?? []),
    ]),
    Object.keys(postsSchema({ image }).shape).sort()
  );
  assert.deepEqual(cmsFields(categories.fields), Object.keys(categoriesSchema.shape).sort());
  assert.deepEqual(cmsFields(pages.fields), Object.keys(pagesSchema.shape).sort());
});

test('site settings match the CMS settings fields', () => {
  const settingsFields = cmsCollection('settings').files?.flatMap((file) => file.fields ?? []);
  assert.deepEqual(cmsFields(settingsFields), Object.keys(settings).sort());
});
