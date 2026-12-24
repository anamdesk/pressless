import type { Locale } from './i18n';

interface PostData {
  title: string;
  description?: string;
  directAnswer?: string;
  date: Date;
  updatedDate?: Date;
  author: string;
  faqs?: { question: string; answer: string }[];
}

/** JSON-LD for a post: Article, plus FAQPage when the post has FAQ items. */
export function postSchemas(data: PostData, page: { lang: Locale; url?: string; imageUrl?: string }) {
  const schemas: Record<string, unknown>[] = [
    {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: data.title,
      description: data.description || data.directAnswer || '',
      datePublished: data.date.toISOString(),
      dateModified: (data.updatedDate || data.date).toISOString(),
      author: { '@type': 'Person', name: data.author },
      inLanguage: page.lang,
      ...(page.url ? { mainEntityOfPage: page.url } : {}),
      ...(page.imageUrl ? { image: page.imageUrl } : {}),
    },
  ];

  if (data.faqs && data.faqs.length > 0) {
    schemas.push({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: data.faqs.map((faq) => ({
        '@type': 'Question',
        name: faq.question,
        acceptedAnswer: { '@type': 'Answer', text: faq.answer },
      })),
    });
  }
  return schemas;
}
