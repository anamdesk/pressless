import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { categoriesSchema, pagesSchema, postsSchema } from './content-schemas';

const posts = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/posts' }),
  schema: postsSchema,
});

const categories = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/categories' }),
  schema: categoriesSchema,
});

const pages = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/pages' }),
  schema: pagesSchema,
});

export const collections = { posts, categories, pages };
