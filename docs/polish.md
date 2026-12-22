# Paket Penyempurnaan Pra-Deploy: Tab Editor CMS, Scheduled Posts, Form Kontak & Toggle Komentar (`sveltia-astro`)

Panduan ini melengkapi proyek **`sveltia-astro`** dengan tiga fitur penting sebelum proyek di-*push* ke GitHub (`anamdesk/sveltia-astro`) dan di-*deploy* ke Cloudflare Pages:

1. **Tab Editor di Sveltia CMS (`field_groups`):** Memecah formulir artikel di `public/admin/config.yml` menjadi tiga tab rapi (**Content**, **SEO & AEO**, dan **Publishing & Taxonomy**) agar jauh lebih nyaman saat menulis.
2. **Filter *Scheduled Posts* (`date <= now`):** Memastikan artikel dengan tanggal terbit di masa depan otomatis tidak tampil di beranda, halaman arsip, pagination, sitemap, maupun `llms.txt` sampai jadwalnya tiba.
3. **Halaman Kontak (`/contact`) & Komponen Komentar Terkontrol dari CMS:** Menambahkan opsi pengaturan form kontak (Web3Forms) dan komentar artikel (Giscus) di menu **Site Settings** sehingga dapat diaktifkan kapan saja tanpa mengedit kode lagi.

---

## 1. Langkah 1: Perbarui `public/admin/config.yml` & `src/data/settings.json`

Skrip ini menata ulang formulir `posts` menjadi tab-tab bersih serta menambahkan pengaturan `contactAccessKey` dan pengaturan Giscus di `settings.json` (tetap mempertahankan struktur data lama agar kompatibel):

```bash
mkdir -p public/admin src/data src/content/pages src/utils

# 1. Perbarui public/admin/config.yml dengan Tab Editor (field_groups) & Pengaturan Komentar/Kontak
cat << 'EOF' > public/admin/config.yml
backend:
  name: github
  repo: anamdesk/sveltia-astro
  branch: main

media_folder: public/images
public_folder: /images

slug:
  encoding: ascii
  clean_accents: true

collections:
  - name: posts
    label: Posts
    label_singular: Post
    folder: src/content/posts
    create: true
    slug: "{{slug}}"
    summary: "{{title}} — {{status}} ({{date}})"
    field_groups:
      - name: content_tab
        label: Content
        fields:
          - { label: "Title", name: "title", widget: "string" }
          - { label: "Featured Image", name: "thumbnail", widget: "image", required: false }
          - { label: "Content", name: "body", widget: "markdown" }
      - name: seo_aeo_tab
        label: SEO & AEO
        fields:
          - { label: "Meta Description (SEO)", name: "description", widget: "text", required: false }
          - label: "Direct Answer / Key Summary (AEO & GEO)"
            name: "directAnswer"
            widget: "text"
            required: false
            hint: "1-2 sentence concise answer for AI engines and Featured Snippets."
          - label: "FAQ Items (AEO Schema)"
            name: "faqs"
            widget: "list"
            required: false
            fields:
              - { label: "Question", name: "question", widget: "string" }
              - { label: "Answer", name: "answer", widget: "text" }
      - name: publish_tab
        label: Publishing & Taxonomy
        fields:
          - { label: "Status", name: "status", widget: "select", options: ["published", "draft"], default: "published" }
          - { label: "Publish Date", name: "date", widget: "datetime" }
          - { label: "Updated Date", name: "updatedDate", widget: "datetime", required: false }
          - { label: "Author", name: "author", widget: "string", default: "Admin" }
          - label: "Category"
            name: "category"
            widget: "relation"
            collection: "categories"
            search_fields: ["title"]
            value_field: "{{slug}}"
            display_fields: ["title"]
            required: false
          - { label: "Tags", name: "tags", widget: "list", required: false }

  - name: categories
    label: Categories
    label_singular: Category
    folder: src/content/categories
    create: true
    slug: "{{slug}}"
    fields:
      - { label: "Category Name", name: "title", widget: "string" }
      - { label: "Description", name: "description", widget: "text", required: false }

  - name: pages
    label: Pages
    label_singular: Page
    folder: src/content/pages
    create: true
    slug: "{{slug}}"
    fields:
      - { label: "Page Title", name: "title", widget: "string" }
      - { label: "Show in Navigation", name: "showInNav", widget: "boolean", default: true }
      - { label: "Enable Contact Form on This Page", name: "enableContactForm", widget: "boolean", default: false }
      - { label: "Content", name: "body", widget: "markdown" }

  - name: settings
    label: Site Settings
    files:
      - name: general
        label: General, Contact & Comments
        file: src/data/settings.json
        fields:
          - { label: "Site Title", name: "siteTitle", widget: "string", default: "Sveltia Astro" }
          - { label: "Tagline", name: "tagline", widget: "string", default: "Built with Astro & Sveltia CMS" }
          - { label: "Logo", name: "logo", widget: "image", required: false }
          - { label: "Footer Text", name: "footerText", widget: "string", default: "© 2026 All Rights Reserved" }
          - { label: "Web3Forms Access Key (Contact Page)", name: "web3formsKey", widget: "string", required: false, hint: "Get free key at web3forms.com to activate the contact form." }
          - { label: "Enable Comments (Giscus)", name: "enableComments", widget: "boolean", default: false }
          - { label: "Giscus Repo (e.g. anamdesk/sveltia-astro)", name: "giscusRepo", widget: "string", required: false, default: "anamdesk/sveltia-astro" }
          - { label: "Giscus Repo ID", name: "giscusRepoId", widget: "string", required: false }
          - { label: "Giscus Category", name: "giscusCategory", widget: "string", required: false, default: "Announcements" }
          - { label: "Giscus Category ID", name: "giscusCategoryId", widget: "string", required: false }
EOF

# 2. Perbarui src/data/settings.json agar memiliki seluruh key default dengan aman
cat << 'EOF' > src/data/settings.json
{
  "siteTitle": "Sveltia Astro",
  "tagline": "Built with Astro & Sveltia CMS",
  "logo": "",
  "footerText": "© 2026 All Rights Reserved",
  "web3formsKey": "",
  "enableComments": false,
  "giscusRepo": "anamdesk/sveltia-astro",
  "giscusRepoId": "",
  "giscusCategory": "Announcements",
  "giscusCategoryId": ""
}
EOF
```

---

## 2. Langkah 2: Buat Helper Filter *Scheduled Posts* (`src/utils/posts.ts`) & Perbarui Schema Pages

Dengan satu fungsi terpusat `getLivePosts()`, seluruh halaman (Beranda, Detail Pos, Kategori, Tag, Pagination, RSS, dan `llms.txt`) otomatis memfilter artikel yang berstatus `published` **dan** memiliki tanggal terbit `<= waktu saat build`:

```bash
# 1. Buat helper src/utils/posts.ts
cat << 'EOF' > src/utils/posts.ts
import { getCollection } from 'astro:content';

export async function getLivePosts() {
  const now = new Date();
  const posts = await getCollection('posts', ({ data }) => {
    return data.status === 'published' && data.date.valueOf() <= now.valueOf();
  });
  return posts.sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
}
EOF

# 2. Perbarui src/content.config.ts untuk mendukung field enableContactForm pada pages
cat << 'EOF' > src/content.config.ts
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
  schema: z.object({
    title: z.string(),
    status: z.enum(['published', 'draft']).default('published'),
    date: z.coerce.date(),
    updatedDate: optionalDate,
    author: z.string().default('Admin'),
    thumbnail: optionalString,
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
EOF
```

---

## 3. Langkah 3: Terapkan `getLivePosts()` + Tambahkan Halaman Contact & Komentar Giscus

Jalankan skrip ini untuk memperbarui semua halaman yang membaca daftar artikel serta menambahkan formulir kontak dan komentar terkontrol dari `settings.json`:

```bash
# 1. Buat halaman awal src/content/pages/contact.md
cat << 'EOF' > src/content/pages/contact.md
---
title: Contact
showInNav: true
enableContactForm: true
---
Have a question or want to collaborate? Send a message using the form below.
EOF

# 2. Perbarui src/pages/[id].astro (Merender halaman statis + Form Kontak jika enableContactForm: true)
cat << 'EOF' > src/pages/[id].astro
---
import { getCollection, render } from 'astro:content';
import BaseLayout from '../layouts/BaseLayout.astro';
import settings from '../data/settings.json';

export async function getStaticPaths() {
  const pages = await getCollection('pages');
  return pages.map((page) => ({
    params: { id: page.id },
    props: { page },
  }));
}

const { page } = Astro.props;
const { Content } = await render(page);
---

<BaseLayout title={page.data.title}>
  <article>
    <h1 style="margin-top: 0;">{page.data.title}</h1>
    <Content />

    {page.data.enableContactForm && (
      <section style="margin-top: 2rem; padding: 1.5rem; border: 1px solid var(--border); border-radius: 8px; background: var(--callout);">
        {settings.web3formsKey ? (
          <form action="https://api.web3forms.com/submit" method="POST" style="display: grid; gap: 1rem;">
            <input type="hidden" name="access_key" value={settings.web3formsKey} />
            <input type="checkbox" name="botcheck" style="display: none;" />

            <label style="display: grid; gap: 0.35rem;">
              <strong>Your Name</strong>
              <input type="text" name="name" required style="padding: 0.6rem; border: 1px solid var(--border); border-radius: 6px;" />
            </label>

            <label style="display: grid; gap: 0.35rem;">
              <strong>Email Address</strong>
              <input type="email" name="email" required style="padding: 0.6rem; border: 1px solid var(--border); border-radius: 6px;" />
            </label>

            <label style="display: grid; gap: 0.35rem;">
              <strong>Message</strong>
              <textarea name="message" rows="5" required style="padding: 0.6rem; border: 1px solid var(--border); border-radius: 6px;"></textarea>
            </label>

            <button type="submit" style="padding: 0.7rem 1.25rem; background: var(--accent); color: #fff; border: none; border-radius: 6px; font-weight: 600; cursor: pointer; width: fit-content;">
              Send Message
            </button>
          </form>
        ) : (
          <p style="margin: 0; color: var(--muted);">
            Contact form is ready. Add your free <strong>Web3Forms Access Key</strong> in <em>Site Settings → General, Contact & Comments</em> to activate submissions.
          </p>
        )}
      </section>
    )}
  </article>
</BaseLayout>
EOF

# 3. Perbarui src/pages/posts/[id].astro (Gunakan getLivePosts() + Komentar Giscus Opsional)
cat << 'EOF' > src/pages/posts/[id].astro
---
import { render } from 'astro:content';
import BaseLayout from '../../layouts/BaseLayout.astro';
import { getLivePosts } from '../../utils/posts';
import settings from '../../data/settings.json';

export async function getStaticPaths() {
  const posts = await getLivePosts();
  return posts.map((post) => ({
    params: { id: post.id },
    props: { post },
  }));
}

const { post } = Astro.props;
const { Content } = await render(post);

const postUrl = new URL(`/posts/${post.id}`, Astro.site).href;
const imageUrl = post.data.thumbnail ? new URL(post.data.thumbnail, Astro.site).href : undefined;

const schemas: Record<string, unknown>[] = [
  {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.data.title,
    description: post.data.description || post.data.directAnswer || '',
    datePublished: post.data.date.toISOString(),
    dateModified: (post.data.updatedDate || post.data.date).toISOString(),
    author: { '@type': 'Person', name: post.data.author },
    publisher: { '@type': 'Organization', name: settings.siteTitle },
    mainEntityOfPage: postUrl,
    ...(imageUrl ? { image: [imageUrl] } : {}),
  },
  {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: new URL('/', Astro.site).href },
      { '@type': 'ListItem', position: 2, name: post.data.title, item: postUrl },
    ],
  },
];

if (post.data.faqs && post.data.faqs.length > 0) {
  schemas.push({
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: post.data.faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: { '@type': 'Answer', text: faq.answer },
    })),
  });
}

const showGiscus = settings.enableComments && settings.giscusRepo && settings.giscusRepoId && settings.giscusCategoryId;
---

<BaseLayout
  title={post.data.title}
  description={post.data.description || post.data.directAnswer}
  image={post.data.thumbnail}
  schema={schemas}
>
  <article data-pagefind-body>
    <nav aria-label="Breadcrumb" data-pagefind-ignore style="font-size: 0.85rem; color: var(--muted); margin-bottom: 1rem;">
      <a href="/">Home</a> / <span>{post.data.title}</span>
    </nav>

    <header style="display: block; border-bottom: none; margin-bottom: 1.5rem; padding-bottom: 0;">
      <h1 style="margin: 0 0 0.5rem 0; line-height: 1.25;">{post.data.title}</h1>
      <div style="font-size: 0.9rem; color: var(--muted);">
        By <strong>{post.data.author}</strong> ·
        <time datetime={post.data.date.toISOString()}>
          {post.data.date.toLocaleDateString('en-US', { dateStyle: 'long' })}
        </time>
        {post.data.category && (
          <>
            {' · '}
            <a href={`/category/${post.data.category}`} class="badge">{post.data.category}</a>
          </>
        )}
      </div>
    </header>

    {post.data.directAnswer && (
      <aside class="direct-answer" aria-label="Key Summary">
        <strong>Quick Answer:</strong> {post.data.directAnswer}
      </aside>
    )}

    {post.data.thumbnail && (
      <img src={post.data.thumbnail} alt={post.data.title} style="margin-bottom: 1.5rem;" />
    )}

    <div class="post-content">
      <Content />
    </div>

    {post.data.faqs && post.data.faqs.length > 0 && (
      <section style="margin-top: 2.5rem; padding-top: 1.5rem; border-top: 1px solid var(--border);">
        <h2>Frequently Asked Questions</h2>
        {post.data.faqs.map((faq) => (
          <details style="margin-bottom: 1rem; padding: 0.75rem 1rem; border: 1px solid var(--border); border-radius: 6px;">
            <summary style="font-weight: 600; cursor: pointer;">{faq.question}</summary>
            <p style="margin: 0.75rem 0 0 0;">{faq.answer}</p>
          </details>
        ))}
      </section>
    )}

    {post.data.tags && post.data.tags.length > 0 && (
      <div data-pagefind-ignore style="margin-top: 2rem; padding-top: 1rem; border-top: 1px solid var(--border);">
        <strong>Tags: </strong>
        {post.data.tags.map((tag) => (
          <a href={`/tags/${tag}`} class="badge" style="margin-right: 0.35rem;">#{tag}</a>
        ))}
      </div>
    )}
  </article>

  {showGiscus && (
    <section style="margin-top: 2.5rem; padding-top: 1.5rem; border-top: 1px solid var(--border);">
      <h2>Comments</h2>
      <script
        is:inline
        src="https://giscus.app/client.js"
        data-repo={settings.giscusRepo}
        data-repo-id={settings.giscusRepoId}
        data-category={settings.giscusCategory}
        data-category-id={settings.giscusCategoryId}
        data-mapping="pathname"
        data-strict="0"
        data-reactions-enabled="1"
        data-emit-metadata="0"
        data-input-position="top"
        data-theme="preferred_color_scheme"
        data-lang="en"
        crossorigin="anonymous"
        async
      ></script>
    </section>
  )}

  <p style="margin-top: 2.5rem;">
    <a href="/">← Back to all posts</a>
  </p>
</BaseLayout>
EOF

# 4. Perbarui index.astro, page/[page].astro, category/[category].astro, tags/[tag].astro, rss.xml.ts & llms.txt.ts agar semua memakai getLivePosts()
cat << 'EOF' > src/pages/index.astro
---
import BaseLayout from '../layouts/BaseLayout.astro';
import { getLivePosts } from '../utils/posts';

const PAGE_SIZE = 5;
const allPosts = await getLivePosts();
const posts = allPosts.slice(0, PAGE_SIZE);
const hasNextPage = allPosts.length > PAGE_SIZE;
---

<BaseLayout>
  <h1 style="margin-top: 0;">Latest Posts</h1>

  {posts.length === 0 ? (
    <p>No published posts yet. Create one in <a href="/admin/index.html">/admin/index.html</a>.</p>
  ) : (
    <>
      {posts.map((post) => {
        const summary = post.data.description || post.data.directAnswer;
        return (
          <article style="margin-bottom: 2.5rem; padding-bottom: 2rem; border-bottom: 1px solid var(--border);">
            {post.data.thumbnail && (
              <a href={`/posts/${post.id}`}>
                <img src={post.data.thumbnail} alt={post.data.title} style="margin-bottom: 1rem;" />
              </a>
            )}
            <h2 style="margin: 0 0 0.4rem 0;">
              <a href={`/posts/${post.id}`} style="color: inherit;">{post.data.title}</a>
            </h2>
            <div style="font-size: 0.9rem; color: var(--muted); margin-bottom: 0.75rem;">
              By <strong>{post.data.author}</strong> ·{' '}
              <time datetime={post.data.date.toISOString()}>
                {post.data.date.toLocaleDateString('en-US', { dateStyle: 'medium' })}
              </time>
              {post.data.category && (
                <>
                  {' · '}
                  <a href={`/category/${post.data.category}`} class="badge">{post.data.category}</a>
                </>
              )}
            </div>
            {summary && <p style="margin: 0 0 0.75rem 0;">{summary}</p>}
            <a href={`/posts/${post.id}`}>Read more →</a>
          </article>
        );
      })}

      {hasNextPage && (
        <nav class="pagination" aria-label="Pagination">
          <span></span>
          <a href="/page/2" class="badge">Older Posts →</a>
        </nav>
      )}
    </>
  )}
</BaseLayout>
EOF

cat << 'EOF' > src/pages/page/[page].astro
---
import type { GetStaticPathsOptions } from 'astro';
import BaseLayout from '../../layouts/BaseLayout.astro';
import { getLivePosts } from '../../utils/posts';

export async function getStaticPaths({ paginate }: GetStaticPathsOptions) {
  const sortedPosts = await getLivePosts();
  return paginate(sortedPosts, { pageSize: 5 });
}

const { page } = Astro.props;
---

<BaseLayout title={`Posts - Page ${page.currentPage}`}>
  <h1 style="margin-top: 0;">Latest Posts (Page {page.currentPage})</h1>

  {page.data.map((post) => {
    const summary = post.data.description || post.data.directAnswer;
    return (
      <article style="margin-bottom: 2.5rem; padding-bottom: 2rem; border-bottom: 1px solid var(--border);">
        {post.data.thumbnail && (
          <a href={`/posts/${post.id}`}>
            <img src={post.data.thumbnail} alt={post.data.title} style="margin-bottom: 1rem;" />
          </a>
        )}
        <h2 style="margin: 0 0 0.4rem 0;">
          <a href={`/posts/${post.id}`} style="color: inherit;">{post.data.title}</a>
        </h2>
        <div style="font-size: 0.9rem; color: var(--muted); margin-bottom: 0.75rem;">
          By <strong>{post.data.author}</strong> ·{' '}
          <time datetime={post.data.date.toISOString()}>
            {post.data.date.toLocaleDateString('en-US', { dateStyle: 'medium' })}
          </time>
          {post.data.category && (
            <>
              {' · '}
              <a href={`/category/${post.data.category}`} class="badge">{post.data.category}</a>
            </>
          )}
        </div>
        {summary && <p style="margin: 0 0 0.75rem 0;">{summary}</p>}
        <a href={`/posts/${post.id}`}>Read more →</a>
      </article>
    );
  })}

  <nav class="pagination" aria-label="Pagination">
    <div>
      {page.url.prev && <a href={page.currentPage === 2 ? '/' : page.url.prev} class="badge">← Newer Posts</a>}
    </div>
    <span style="font-size: 0.9rem; color: var(--muted);">Page {page.currentPage} of {page.lastPage}</span>
    <div>
      {page.url.next && <a href={page.url.next} class="badge">Older Posts →</a>}
    </div>
  </nav>
</BaseLayout>
EOF

cat << 'EOF' > src/pages/category/[category].astro
---
import { getCollection } from 'astro:content';
import BaseLayout from '../../layouts/BaseLayout.astro';
import { getLivePosts } from '../../utils/posts';

export async function getStaticPaths() {
  const categories = await getCollection('categories');
  const allPosts = await getLivePosts();

  return categories.map((cat) => {
    const filteredPosts = allPosts.filter((post) => post.data.category === cat.id);
    return {
      params: { category: cat.id },
      props: { category: cat, posts: filteredPosts },
    };
  });
}

const { category, posts } = Astro.props;
---

<BaseLayout title={`Category: ${category.data.title}`} description={category.data.description}>
  <h1 style="margin-top: 0;">Category: {category.data.title}</h1>
  {category.data.description && <p style="color: var(--muted);">{category.data.description}</p>}

  {posts.length === 0 ? (
    <p>No posts in this category yet.</p>
  ) : (
    posts.map((post) => {
      const summary = post.data.description || post.data.directAnswer;
      return (
        <article style="margin-bottom: 2rem; padding-bottom: 1.5rem; border-bottom: 1px solid var(--border);">
          <h2 style="margin: 0 0 0.25rem 0;">
            <a href={`/posts/${post.id}`}>{post.data.title}</a>
          </h2>
          <small style="color: var(--muted);">
            {post.data.date.toLocaleDateString('en-US', { dateStyle: 'medium' })}
          </small>
          {summary && <p>{summary}</p>}
        </article>
      );
    })
  )}
</BaseLayout>
EOF

cat << 'EOF' > src/pages/tags/[tag].astro
---
import BaseLayout from '../../layouts/BaseLayout.astro';
import { getLivePosts } from '../../utils/posts';

export async function getStaticPaths() {
  const allPosts = await getLivePosts();
  const uniqueTags = [...new Set(allPosts.flatMap((post) => post.data.tags || []))];

  return uniqueTags.map((tag) => {
    const filteredPosts = allPosts.filter((post) => post.data.tags?.includes(tag));
    return {
      params: { tag },
      props: { tag, posts: filteredPosts },
    };
  });
}

const { tag, posts } = Astro.props;
---

<BaseLayout title={`Tag: #${tag}`} description={`Articles tagged with #${tag}`}>
  <h1 style="margin-top: 0;">Tag: #{tag}</h1>

  {posts.map((post) => {
    const summary = post.data.description || post.data.directAnswer;
    return (
      <article style="margin-bottom: 2rem; padding-bottom: 1.5rem; border-bottom: 1px solid var(--border);">
        <h2 style="margin: 0 0 0.25rem 0;">
          <a href={`/posts/${post.id}`}>{post.data.title}</a>
        </h2>
        <small style="color: var(--muted);">
          {post.data.date.toLocaleDateString('en-US', { dateStyle: 'medium' })}
        </small>
        {summary && <p>{summary}</p>}
      </article>
    );
  })}

  <p style="margin-top: 2rem;">
    <a href="/">← Back to Home</a>
  </p>
</BaseLayout>
EOF

cat << 'EOF' > src/pages/rss.xml.ts
import rss from '@astrojs/rss';
import type { APIRoute } from 'astro';
import { getLivePosts } from '../utils/posts';
import settings from '../data/settings.json';

export const GET: APIRoute = async ({ site }) => {
  const baseUrl = site ?? new URL('https://sveltia-astro.pages.dev');
  const sortedPosts = await getLivePosts();

  return rss({
    title: settings.siteTitle,
    description: settings.tagline,
    site: baseUrl,
    items: sortedPosts.map((post) => ({
      title: post.data.title,
      pubDate: post.data.date,
      description: post.data.description || post.data.directAnswer || '',
      link: `/posts/${post.id}/`,
    })),
  });
};
EOF

cat << 'EOF' > src/pages/llms.txt.ts
import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { getLivePosts } from '../utils/posts';
import settings from '../data/settings.json';

export const GET: APIRoute = async ({ site }) => {
  const baseUrl = site ?? new URL('https://sveltia-astro.pages.dev');
  const sortedPosts = await getLivePosts();
  const pages = await getCollection('pages');

  const lines = [
    `# ${settings.siteTitle}`,
    ``,
    `> ${settings.tagline}`,
    ``,
    `## Key Pages`,
    `- [Home](${new URL('/', baseUrl).href})`,
    ...pages.map((p) => `- [${p.data.title}](${new URL(`/${p.id}`, baseUrl).href})`),
    ``,
    `## Published Articles`,
    ...sortedPosts.map((post) => {
      const url = new URL(`/posts/${post.id}`, baseUrl).href;
      const summary = post.data.directAnswer || post.data.description || '';
      return `- [${post.data.title}](${url})${summary ? `: ${summary}` : ''}`;
    }),
  ];

  return new Response(lines.join('
') + '
', {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
EOF
```

---

## 4. Validasi Akhir Sebelum Push ke GitHub

Jalankan perintah berikut untuk memastikan seluruh skema, tipe TypeScript, dan *build* produksi berjalan bersih:

```bash
npm run build
ls -lh dist/contact/index.html dist/search/index.html dist/sitemap-index.xml dist/llms.txt dist/rss.xml
```

Setelah kelima berkas di atas terverifikasi ada di `dist/`, proyek **`sveltia-astro`** kamu sudah **100% siap di-*push* ke GitHub (`anamdesk/sveltia-astro`) dan di-*deploy* ke Cloudflare Pages**.
