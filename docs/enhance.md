# Paket Penyempurnaan Frontend: Pagefind Search, Arsip Tag, Pagination & Favicon (`sveltia-astro`)

Panduan ini menambahkan empat fitur pelengkap *frontend* agar proyek **`sveltia-astro`** setara dengan fitur navigasi dan pencarian standar WordPress, tanpa memerlukan server maupun database tambahan.

---

## 1. Apa Saja yang Ditambahkan?

1. **Pencarian Artikel Statis (`Pagefind` + `/search`):** Mengindeks seluruh hasil *build* secara otomatis lewat skrip `postbuild` di `package.json` dan menyediakan halaman pencarian cepat di `/search` dengan atribut `data-pagefind-body` pada artikel agar hasil pencarian bersih dari teks header/footer.
2. **Halaman Arsip Tag (`/tags/[tag]`):** Mengubah label tag di bawah artikel (`posts/[id].astro`) menjadi tautan aktif yang mengarah ke daftar artikel per tag.
3. **Pagination Halaman Depan (`/page/[page]`):** Membagi daftar artikel menjadi per **5 artikel per halaman** (bisa diubah sesuai kebutuhan) menggunakan fungsi bawaan Astro `paginate()`, lengkap dengan navigasi *Previous / Next*.
4. **Favicon & RSS Link di Header (`public/favicon.svg`):** Menambahkan ikon tab browser yang valid agar tidak muncul `404` saat browser meminta `/favicon.svg`.

---

## 2. Langkah 1: Instal `pagefind` & Atur Skrip `postbuild`

Jalankan perintah berikut di dalam folder utama proyek (`~/Works/smevagile/sveltia-astro`):

```bash
npm install -D pagefind

# Tambahkan perintah postbuild otomatis ke package.json agar Pagefind mengindeks folder dist/ setelah astro build
node -e '
const fs = require("fs");
const pkg = JSON.parse(fs.readFileSync("package.json", "utf8"));
pkg.scripts.postbuild = "pagefind --site dist";
fs.writeFileSync("package.json", JSON.stringify(pkg, null, 2) + "
");
'
```

---

## 3. Langkah 2: Buat Favicon, Halaman Pencarian, Arsip Tag & Pagination

Jalankan seluruh blok perintah ini di terminal proyekmu:

```bash
mkdir -p public src/pages/tags src/pages/page

# 1. Buat public/favicon.svg
cat << 'EOF' > public/favicon.svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <rect width="64" height="64" rx="14" fill="#2563eb"/>
  <path d="M20 42L32 18L44 42H37L32 31L27 42H20Z" fill="#ffffff"/>
</svg>
EOF

# 2. Perbarui src/layouts/BaseLayout.astro (Tambah Favicon & Tautan Search di Header)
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
  image = settings.logo || '',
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
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
    <title>{pageTitle}</title>
    <meta name="description" content={description} />
    <link rel="canonical" href={canonicalURL.href} />
    <link rel="alternate" type="application/rss+xml" title={settings.siteTitle} href="/rss.xml" />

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
        <a href="/" style="color: inherit; text-decoration: none;">
          <strong style="font-size: 1.35rem;">{settings.siteTitle}</strong>
        </a>
        <div style="font-size: 0.9rem; color: var(--muted);">{settings.tagline}</div>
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
        <div style="margin-bottom: 1rem;">
          <strong>Categories: </strong>
          {allCategories.map((cat, idx) => (
            <>
              <a href={`/category/${cat.id}`}>{cat.data.title}</a>
              {idx < allCategories.length - 1 && ' · '}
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

# 3. Buat src/pages/search.astro (Halaman Pencarian Pagefind)
cat << 'EOF' > src/pages/search.astro
---
import BaseLayout from '../layouts/BaseLayout.astro';
---

<BaseLayout title="Search" description="Search articles across the site.">
  <h1 style="margin-top: 0;">Search Articles</h1>
  <link href="/pagefind/pagefind-ui.css" rel="stylesheet" />
  <div id="search"></div>
  <script is:inline src="/pagefind/pagefind-ui.js"></script>
  <script is:inline>
    window.addEventListener('DOMContentLoaded', () => {
      if (window.PagefindUI) {
        new PagefindUI({ element: '#search', showSubResults: true });
      }
    });
  </script>
  <p style="font-size: 0.85rem; color: var(--muted); margin-top: 1.5rem;">
    Note: Search index is generated automatically during <code>npm run build</code>.
  </p>
</BaseLayout>
EOF

# 4. Buat src/pages/tags/[tag].astro (Halaman Arsip Tag)
cat << 'EOF' > src/pages/tags/[tag].astro
---
import { getCollection } from 'astro:content';
import BaseLayout from '../../layouts/BaseLayout.astro';

export async function getStaticPaths() {
  const allPosts = await getCollection('posts', ({ data }) => data.status === 'published');
  const uniqueTags = [...new Set(allPosts.flatMap((post) => post.data.tags || []))];

  return uniqueTags.map((tag) => {
    const filteredPosts = allPosts
      .filter((post) => post.data.tags?.includes(tag))
      .sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());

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

# 5. Perbarui src/pages/posts/[id].astro (Tag Dapat Diklik + Atribut data-pagefind-body)
cat << 'EOF' > src/pages/posts/[id].astro
---
import { getCollection, render } from 'astro:content';
import BaseLayout from '../../layouts/BaseLayout.astro';
import settings from '../../data/settings.json';

export async function getStaticPaths() {
  const posts = await getCollection('posts', ({ data }) => data.status === 'published');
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

  <p style="margin-top: 2.5rem;">
    <a href="/">← Back to all posts</a>
  </p>
</BaseLayout>
EOF

# 6. Buat src/pages/page/[page].astro & Perbarui src/pages/index.astro (Pagination 5 pos/halaman)
cat << 'EOF' > src/pages/page/[page].astro
---
import type { GetStaticPathsOptions } from 'astro';
import { getCollection } from 'astro:content';
import BaseLayout from '../../layouts/BaseLayout.astro';

export async function getStaticPaths({ paginate }: GetStaticPathsOptions) {
  const publishedPosts = await getCollection('posts', ({ data }) => data.status === 'published');
  const sortedPosts = publishedPosts.sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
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

cat << 'EOF' > src/pages/index.astro
---
import { getCollection } from 'astro:content';
import BaseLayout from '../layouts/BaseLayout.astro';

const PAGE_SIZE = 5;
const publishedPosts = await getCollection('posts', ({ data }) => data.status === 'published');
const allPosts = publishedPosts.sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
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
```

---

## 4. Uji Coba Build & Indeks Pencarian Pagefind

1. **Jalankan build produksi** (otomatis menjalankan `astro build` lalu `pagefind --site dist`):
   ```bash
   npm run build
   ```
2. **Uji fitur pencarian melalui preview server:**
   ```bash
   npm run preview
   ```
   Buka **`http://localhost:4321/search`** di browser dan ketik kata kunci (misalnya `Sveltia`)—hasil pencarian akan langsung muncul secara instan.
