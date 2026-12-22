import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const optionalDate = z.preprocess(
  (val) => (val === '' || val === null ? undefined : val),
  z.coerce.date().optional()
);

const optionalString = z.preprocess(
  (val) => (val === '' || val === null ? undefined : val),
  z.string().optional()
);

const posts = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/posts' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      status: z.enum(['published', 'draft']).default('published'),
      date: z.coerce.date(),
      updatedDate: optionalDate,
      author: z.string().default('Admin'),
      thumbnail: z.preprocess((val) => (val === '' || val === null ? undefined : val), image().optional()),
      category: optionalString,
      tags: z.array(z.string()).optional(),
      description: optionalString,
      directAnswer: optionalString,
      faqs: z
        .array(
          z.object({
            question: z.string(),
            answer: z.string(),
          })
        )
        .optional(),
    }),
});

const categories = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/categories' }),
  schema: z.object({
    title: z.string(),
    description: optionalString,
  }),
});

const pages = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/pages' }),
  schema: z.object({
    title: z.string(),
    showInNav: z.boolean().default(true),
    enableContactForm: z.boolean().default(false),
  }),
});

export const collections = { posts, categories, pages };
