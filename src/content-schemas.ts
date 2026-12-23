import type { SchemaContext } from 'astro:content';
import { z } from 'astro/zod';

const optionalDate = z.preprocess(
  (val) => (val === '' || val === null ? undefined : val),
  z.coerce.date().optional()
);

const optionalString = z.preprocess(
  (val) => (val === '' || val === null ? undefined : val),
  z.string().optional()
);

export function postsSchema({ image }: SchemaContext) {
  return z.object({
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
  });
}

export const categoriesSchema = z.object({
  title: z.string(),
  description: optionalString,
});

export const pagesSchema = z.object({
  title: z.string(),
  showInNav: z.boolean().default(true),
  enableContactForm: z.boolean().default(false),
});
