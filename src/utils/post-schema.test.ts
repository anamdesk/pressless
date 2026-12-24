import { test } from 'node:test';
import assert from 'node:assert/strict';
import { postSchemas } from './post-schema.ts';

const date = new Date('2026-12-20T00:00:00Z');
const page = { lang: 'en', url: 'https://example.com/posts/a' } as const;

test('postSchemas builds only an Article for a minimal post', () => {
  assert.deepEqual(postSchemas({ title: 'A', date, author: 'Admin', faqs: [] }, page), [
    {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: 'A',
      description: '',
      datePublished: '2026-12-20T00:00:00.000Z',
      dateModified: '2026-12-20T00:00:00.000Z',
      author: { '@type': 'Person', name: 'Admin' },
      inLanguage: 'en',
      mainEntityOfPage: 'https://example.com/posts/a',
    },
  ]);
});

test('postSchemas leaves out the page address when it is not known', () => {
  const [article] = postSchemas({ title: 'A', date, author: 'Admin' }, { lang: 'en' });
  assert.equal('mainEntityOfPage' in article, false);
});

test('postSchemas uses the Quick Answer, updated date, image and FAQ when present', () => {
  const [article, faq] = postSchemas(
    {
      title: 'A',
      directAnswer: 'Short answer',
      date,
      updatedDate: new Date('2026-12-24T00:00:00Z'),
      author: 'Admin',
      faqs: [{ question: 'Q?', answer: 'Yes.' }],
    },
    { ...page, imageUrl: 'https://example.com/a.png' }
  );
  assert.equal(article.description, 'Short answer');
  assert.equal(article.dateModified, '2026-12-24T00:00:00.000Z');
  assert.equal(article.image, 'https://example.com/a.png');
  assert.equal(faq['@type'], 'FAQPage');
  assert.deepEqual(faq.mainEntity, [
    { '@type': 'Question', name: 'Q?', acceptedAnswer: { '@type': 'Answer', text: 'Yes.' } },
  ]);
});
