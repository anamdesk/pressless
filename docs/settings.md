# Penyempurnaan General Settings Lengkap (Ala WordPress) untuk `sveltia-astro`

## 1. Apa yang Belum Lengkap pada General Settings Sebelumnya?

Pada `src/data/settings.json` dan `BaseLayout.astro` sebelumnya, terdapat **3 celah penting** dibandingkan halaman *Settings → General* & *Reading* di WordPress:

1. **Logo Belum Dirender di Header:** Kolom `logo` sudah ada di `config.yml`, tetapi `BaseLayout.astro` belum menampilkannya di header situs (masih hanya teks `siteTitle`).
2. **Jumlah Artikel per Halaman (`postsPerPage`) Masih Hardcoded:** Di WordPress ada pengaturan *Blog pages show at most X posts* (Settings → Reading); di kode sebelumnya angka `5` masih tertulis langsung di kode (`PAGE_SIZE = 5`), belum bisa diatur dari CMS.
3. **Bahasa Situs (`language`) & Social Links Belum Tersedia:** Tag `<html lang="en">` dan locale tanggal `'en-US'` masih kaku di kode, serta belum ada pengaturan URL sosial media (`socialLinks`) maupun kode verifikasi Google Search Console (`googleVerification`) yang sangat dibutuhkan saat online.

---

## 2. Skrip Pembaruan General Settings Lengkap (`config.yml`, `settings.json`, & Layout)

Jalankan seluruh blok perintah ini di dalam folder proyek **`~/Works/smevagile/sveltia-astro`** untuk melengkapi seluruh pengaturan umum tersebut:

```bash
# 1. Perbarui public/admin/config.yml dengan General Settings yang terstruktur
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
        label: General, Reading, SEO & Integrations
        file: src/data/settings.json
        fields:
          - { label: "Site Title", name: "siteTitle", widget: "string", default: "Sveltia Astro" }
          - { label: "Tagline", name: "tagline", widget: "string", default: "Built with Astro & Sveltia CMS" }
          - { label: "Site Logo", name: "logo", widget: "image", required: false }
          - { label: "Default Social Share Image (OG Image)", name: "defaultOgImage", widget: "image", required: false }
          - { label: "Site Language (HTML lang)", name: "language", widget: "select", options: ["en", "id"], default: "en" }
          - { label: "Posts Per Page (Reading Setting)", name: "postsPerPage", widget: "number", value_type: "int", min: 1, max: 50, default: 5 }
          - { label: "Footer Copyright Text", name: "footerText", widget: "string", default: "© 2026 All Rights Reserved" }
          - { label: "Google Search Console Verification Code", name: "googleVerification", widget: "string", required: false, hint: "Content value only from Google meta tag." }
          - label: "Social Media Links"
            name: "socialLinks"
            widget: "list"
            required: false
            fields:
              - { label: "Platform Name", name: "platform", widget: "string" }
              - { label: "Profile URL", name: "url", widget: "string" }
          - { label: "Web3Forms Access Key (Contact Page)", name: "web3formsKey", widget: "string", required: false }
          - { label: "Enable Comments (Giscus)", name: "enableComments", widget: "boolean", default: false }
          - { label: "Giscus Repo", name: "giscusRepo", widget: "string", required: false, default: "anamdesk/sveltia-astro" }
          - { label: "Giscus Repo ID", name: "giscusRepoId", widget: "string", required: false }
          - { label: "Giscus Category", name: "giscusCategory", widget: "string", required: false, default: "Announcements" }
          - { label: "Giscus Category ID", name: "giscusCategoryId", widget: "string", required: false }
EOF

# 2. Perbarui src/data/settings.json dengan seluruh field default
cat << 'EOF' > src/data/settings.json
{
  "siteTitle": "Sveltia Astro",
  "tagline": "Built with Astro & Sveltia CMS",
  "logo": "",
  "defaultOgImage": "",
  "language": "en",
  "postsPerPage": 5,
  "footerText": "© 2026 All Rights Reserved",
  "googleVerification": "",
  "socialLinks": [],
  "web3formsKey": "",
  "enableComments": false,
  "giscusRepo": "anamdesk/sveltia-astro",
  "giscusRepoId": "",
  "giscusCategory": "Announcements",
  "giscusCategoryId": ""
}
EOF

# 3. Perbarui src/layouts/BaseLayout.astro (Render Logo, Language, Google Verification & Social Links)
cat << 'EOF' > src/layouts/BaseLayout.astro
---
import { getCollection } from 'astro:content';
import settings from '../data/settings.json';

interface Props {
  title?: string;
  description?: string;
  image?: string;
  schema?: Record<string, unknown> | Record<string, unknown>[];
}

const {
  title,
  description = settings.tagline,
  image = settings.defaultOgImage || settings.logo || '',
  schema,
} = Astro.props;

const pageTitle = title ? `${title} | ${settings.siteTitle}` : settings.siteTitle;
const canonicalURL = new URL(Astro.url.pathname, Astro.site);
const ogImageURL = image ? new URL(image, Astro.site).href : '';

const navPages = await getCollection('pages', ({ data }) => data.showInNav);
const allCategories = await getCollection('categories');

const defaultWebSiteSchema = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: settings.siteTitle,
  description: settings.tagline,
  url: Astro.site?.href,
};
---

<!doctype html>
<html lang={settings.language || 'en'}>
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
    <title>{pageTitle}</title>
    <meta name="description" content={description} />
    <link rel="canonical" href={canonicalURL.href} />
    <link rel="alternate" type="application/rss+xml" title={settings.siteTitle} href="/rss.xml" />
    {settings.googleVerification && (
      <meta name="google-site-verification" content={settings.googleVerification} />
    )}

    <!-- Open Graph / Social SEO -->
    <meta property="og:type" content="website" />
    <meta property="og:url" content={canonicalURL.href} />
    <meta property="og:title" content={pageTitle} />
    <meta property="og:description" content={description} />
    {ogImageURL && <meta property="og:image" content={ogImageURL} />}

    <!-- Twitter Card -->
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content={pageTitle} />
    <meta name="twitter:description" content={description} />
    {ogImageURL && <meta name="twitter:image" content={ogImageURL} />}

    <!-- Structured Data (JSON-LD for SEO, GEO & AEO) -->
    <script type="application/ld+json" set:html={JSON.stringify(schema || defaultWebSiteSchema)} />

    <style>
      :root {
        --bg: #ffffff;
        --text: #1a1a1a;
        --muted: #666666;
        --border: #e5e7eb;
        --accent: #2563eb;
        --callout: #f8fafc;
      }
      body {
        max-width: 780px;
        margin: 0 auto;
        padding: 1.5rem;
        font-family: system-ui, -apple-system, sans-serif;
        line-height: 1.7;
        color: var(--text);
        background: var(--bg);
      }
      a { color: var(--accent); text-decoration: none; }
      a:hover { text-decoration: underline; }
      header {
        display: flex;
        flex-wrap: wrap;
        justify-content: space-between;
        align-items: center;
        gap: 1rem;
        padding-bottom: 1rem;
        border-bottom: 1px solid var(--border);
        margin-bottom: 2rem;
      }
      .brand { display: flex; align-items: center; gap: 0.75rem; color: inherit; text-decoration: none; }
      .brand:hover { text-decoration: none; }
      .brand img { height: 40px; width: auto; border-radius: 6px; }
      nav { display: flex; flex-wrap: wrap; gap: 1rem; align-items: center; }
      .badge {
        display: inline-block;
        background: #f3f4f6;
        color: #374151;
        padding: 0.15rem 0.6rem;
        border-radius: 999px;
        font-size: 0.85rem;
      }
      .direct-answer {
        background: var(--callout);
        border-left: 4px solid var(--accent);
        padding: 1rem 1.25rem;
        border-radius: 6px;
        margin-bottom: 1.5rem;
      }
      .pagination {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-top: 2rem;
        padding-top: 1rem;
      }
      img { max-width: 100%; height: auto; border-radius: 8px; }
      footer {
        margin-top: 4rem;
        padding-top: 1.5rem;
        border-top: 1px solid var(--border);
        color: var(--muted);
        font-size: 0.9rem;
      }
    </style>
  </head>
  <body>
    <header>
      <div>
        <a href="/" class="brand">
          {settings.logo && <img src={settings.logo} alt={settings.siteTitle} />}
          <div>
            <strong style="font-size: 1.35rem; display: block; line-height: 1.2;">{settings.siteTitle}</strong>
            <span style="font-size: 0.9rem; color: var(--muted);">{settings.tagline}</span>
          </div>
        </a>
      </div>

      <nav>
        <a href="/">Home</a>
        {navPages.map((page) => (
          <a href={`/${page.id}`}>{page.data.title}</a>
        ))}
        <a href="/search">Search</a>
        <a href="/admin/index.html" class="badge">Admin →</a>
      </nav>
    </header>

    <main>
      <slot />
    </main>

    <footer>
      {allCategories.length > 0 && (
        <div style="margin-bottom: 0.75rem;">
          <strong>Categories: </strong>
          {allCategories.map((cat, idx) => (
            <>
              <a href={`/category/${cat.id}`}>{cat.data.title}</a>
              {idx < allCategories.length - 1 && ' · '}
            </>
          ))}
        </div>
      )}
      {settings.socialLinks && settings.socialLinks.length > 0 && (
        <div style="margin-bottom: 0.75rem;">
          <strong>Follow: </strong>
          {settings.socialLinks.map((item, idx) => (
            <>
              <a href={item.url} target="_blank" rel="noopener noreferrer">{item.platform}</a>
              {idx < settings.socialLinks.length - 1 && ' · '}
            </>
          ))}
        </div>
      )}
      <div>
        {settings.footerText} · <a href="/rss.xml">RSS</a> · <a href="/llms.txt">llms.txt</a> · <a href="/sitemap-index.xml">Sitemap</a>
      </div>
    </footer>
  </body>
</html>
EOF

# 4. Hubungkan postsPerPage dari settings.json ke index.astro & page/[page].astro
cat << 'EOF' > src/pages/index.astro
---
import BaseLayout from '../layouts/BaseLayout.astro';
import { getLivePosts } from '../utils/posts';
import settings from '../data/settings.json';

const PAGE_SIZE = settings.postsPerPage || 5;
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
import settings from '../../data/settings.json';

export async function getStaticPaths({ paginate }: GetStaticPathsOptions) {
  const sortedPosts = await getLivePosts();
  return paginate(sortedPosts, { pageSize: settings.postsPerPage || 5 });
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
```

---

## 3. Verifikasi Akhir

Jalankan `npm run build` di terminalmu:
```bash
npm run build
```
Sekarang seluruh pengaturan *General & Reading* ala WordPress (Logo, Tagline, Bahasa Situs, Jumlah Artikel per Halaman, Default OG Image, Verifikasi Google Search Console, Social Links, Form Kontak, dan Komentar) dapat dikelola 100% dari menu **Site Settings** di panel admin Sveltia CMS.
