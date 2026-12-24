import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { categoriesSchema, pagesSchema, postsSchema } from './content-schemas';
import { LOCALES } from './utils/i18n';

// Only active languages are loaded; content in a disabled language stays in the repo untouched.
const active = LOCALES.map((lang) => `${lang}/**/*.md`);

const posts = defineCollection({
  loader: glob({ pattern: active, base: './src/content/posts' }),
  schema: postsSchema,
});

const categories = defineCollection({
  loader: glob({ pattern: active, base: './src/content/categories' }),
  schema: categoriesSchema,
});

const pages = defineCollection({
  loader: glob({ pattern: active, base: './src/content/pages' }),
  schema: pagesSchema,
});

export const collections = { posts, categories, pages };
