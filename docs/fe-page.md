# Paket Lengkap Frontend & SEO: Sveltia CMS + Latest Astro

Skrip ini melengkapi proyek **`sveltia-astro`** agar seluruh halaman berfungsi utuh layaknya WordPress menggunakan **Astro Content Layer API** terbaru (`getCollection`, `render`, dan `entry.id`), lengkap dengan **Layout Utama, Header Navigasi, Footer, SEO Meta Tags (Open Graph), Halaman Detail Pos, Halaman Statis, serta Arsip Kategori**.

---

## 1. Struktur Berkas yang Akan Dibuat

```text
src/
├── layouts/
│   └── BaseLayout.astro          # Wrapper HTML, Header, Navigasi, Footer & SEO Meta Tags
└── pages/
    ├── index.astro               # Halaman Beranda (Daftar Pos Terbaru)
    ├── [id].astro                # Halaman Statis Dinamis (About, Contact, dll.)
    ├── posts/
    │   └── [id].astro            # Halaman Detail Artikel Lengkap
    └── category/
        └── [category].astro      # Halaman Arsip per Kategori
```

---

## 2. Skrip Eksekusi Satu Langkah (Jalankan di Terminal Proyek)

Pastikan kamu berada di dalam folder utama proyek (`~/Works/smevagile/sveltia-astro`), lalu jalankan seluruh perintah berikut sekaligus:

```bash
mkdir -p src/layouts src/pages/posts src/pages/category

# 1. Buat src/layouts/BaseLayout.astro (Layout Utama + SEO Meta Tags + Navigasi)
cat << 'EOF' > src/layouts/BaseLayout.astro
---
import { getCollection } from 'astro:content';
import settings from '../data/settings.json';

interface Props {
  title?: string;
  description?: string;
  image?: string;
}

const {
  title,
  description = settings.tagline,
  image = settings.logo || '',
} = Astro.props;

const pageTitle = title ? `${title} | ${settings.siteTitle}` : settings.siteTitle;
const navPages = await getCollection('pages', ({ data }) => data.showInNav);
const allCategories = await getCollection('categories');
---

<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>{pageTitle}</title>
    <meta name="description" content={description} />

    <!-- Open Graph / Social Media SEO -->
    <meta property="og:type" content="website" />
    <meta property="og:title" content={pageTitle} />
    <meta property="og:description" content={description} />
    {image && <meta property="og:image" content={image} />}

    <!-- Twitter Card -->
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content={pageTitle} />
    <meta name="twitter:description" content={description} />
    {image && <meta name="twitter:image" content={image} />}

    <style>
      :root {
        --bg: #ffffff;
        --text: #1a1a1a;
        --muted: #666666;
        --border: #e5e7eb;
        --accent: #2563eb;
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
      <div>{settings.footerText}</div>
    </footer>
  </body>
</html>
EOF

# 2. Buat src/pages/index.astro (Halaman Beranda)
cat << 'EOF' > src/pages/index.astro
---
import { getCollection } from 'astro:content';
import BaseLayout from '../layouts/BaseLayout.astro';

const publishedPosts = await getCollection('posts', ({ data }) => data.status === 'published');
const posts = publishedPosts.sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
---

<BaseLayout>
  <h1 style="margin-top: 0;">Latest Posts</h1>

  {posts.length === 0 ? (
    <p>No published posts yet. Create one in <a href="/admin/index.html">/admin/index.html</a>.</p>
  ) : (
    posts.map((post) => (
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
        {post.data.description && <p style="margin: 0 0 0.75rem 0;">{post.data.description}</p>}
        <a href={`/posts/${post.id}`}>Read more →</a>
      </article>
    ))
  )}
</BaseLayout>
EOF

# 3. Buat src/pages/posts/[id].astro (Halaman Detail Pos)
cat << 'EOF' > src/pages/posts/[id].astro
---
import { getCollection, render } from 'astro:content';
import BaseLayout from '../../layouts/BaseLayout.astro';

export async function getStaticPaths() {
  const posts = await getCollection('posts', ({ data }) => data.status === 'published');
  return posts.map((post) => ({
    params: { id: post.id },
    props: { post },
  }));
}

const { post } = Astro.props;
const { Content } = await render(post);
---

<BaseLayout
  title={post.data.title}
  description={post.data.description}
  image={post.data.thumbnail}
>
  <article>
    <header style="display: block; border-bottom: none; margin-bottom: 1.5rem; padding-bottom: 0;">
      <h1 style="margin: 0 0 0.5rem 0; line-height: 1.25;">{post.data.title}</h1>
      <div style="font-size: 0.9rem; color: var(--muted);">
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

    {post.data.thumbnail && (
      <img src={post.data.thumbnail} alt={post.data.title} style="margin-bottom: 1.5rem;" />
    )}

    <div class="post-content">
      <Content />
    </div>

    {post.data.tags && post.data.tags.length > 0 && (
      <div style="margin-top: 2rem; padding-top: 1rem; border-top: 1px solid var(--border);">
        <strong>Tags: </strong>
        {post.data.tags.map((tag) => (
          <span class="badge" style="margin-right: 0.35rem;">#{tag}</span>
        ))}
      </div>
    )}
  </article>

  <p style="margin-top: 2.5rem;">
    <a href="/">← Back to all posts</a>
  </p>
</BaseLayout>
EOF

# 4. Buat src/pages/[id].astro (Halaman Statis Dinamis: About, Contact, dll.)
cat << 'EOF' > src/pages/[id].astro
---
import { getCollection, render } from 'astro:content';
import BaseLayout from '../layouts/BaseLayout.astro';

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
  </article>
</BaseLayout>
EOF

# 5. Buat src/pages/category/[category].astro (Halaman Arsip Kategori)
cat << 'EOF' > src/pages/category/[category].astro
---
import { getCollection } from 'astro:content';
import BaseLayout from '../../layouts/BaseLayout.astro';

export async function getStaticPaths() {
  const categories = await getCollection('categories');
  const allPosts = await getCollection('posts', ({ data }) => data.status === 'published');

  return categories.map((cat) => {
    const filteredPosts = allPosts
      .filter((post) => post.data.category === cat.id)
      .sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());

    return {
      params: { category: cat.id },
      props: { category: cat, posts: filteredPosts },
    };
  });
}

const { category, posts } = Astro.props;
---

<BaseLayout
  title={`Category: ${category.data.title}`}
  description={category.data.description}
>
  <h1 style="margin-top: 0;">Category: {category.data.title}</h1>
  {category.data.description && (
    <p style="color: var(--muted); margin-bottom: 2rem;">{category.data.description}</p>
  )}

  {posts.length === 0 ? (
    <p>No posts found in this category.</p>
  ) : (
    posts.map((post) => (
      <article style="margin-bottom: 2rem; padding-bottom: 1.5rem; border-bottom: 1px solid var(--border);">
        <h2 style="margin: 0 0 0.25rem 0;">
          <a href={`/posts/${post.id}`}>{post.data.title}</a>
        </h2>
        <small style="color: var(--muted);">
          {post.data.date.toLocaleDateString('en-US', { dateStyle: 'medium' })}
        </small>
        {post.data.description && <p>{post.data.description}</p>}
      </article>
    ))
  )}

  <p style="margin-top: 2rem;">
    <a href="/">← Back to Home</a>
  </p>
</BaseLayout>
EOF
```

---

## 3. Uji Coba & Validasi Build

1. **Jalankan server pengembangan lokal:**
   ```bash
   npm run dev
   ```
2. **Buat contoh konten di CMS (`http://localhost:4321/admin/index.html`):**
   - Buat 1 **Category** (misalnya `Technology`).
   - Buat 1 **Page** (misalnya `About` dengan *Show in Navigation* aktif—tautan `About` akan otomatis muncul di header).
   - Buat 1 **Post** dengan status `published` dan pilih kategori `Technology`.
3. **Verifikasi hasil build produksi:**
   ```bash
   npm run build
   ```
   Pastikan perintah `npm run build` selesai tanpa error tipe data maupun rute halaman.
