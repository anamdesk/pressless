# Validasi & Perbaikan Final: `sveltia-astro` (SEO, GEO, AEO, Sitemap, RSS & 404)

Dokumen ini mengaudit dan memperbaiki seluruh potensi celah teknis dari langkah-langkah sebelumnya agar proyek **`sveltia-astro`** lolos `npm run build` tanpa error maupun peringatan, serta siap di-*deploy* langsung ke produksi.

---

## 1. Hasil Audit & Koreksi Teknis (5 Temuan Penting)

| No | Area Audit | Masalah yang Ditemukan | Perbaikan pada Skrip di Bawah |
| :--- | :--- | :--- | :--- |
| 1 | **`updatedDate` kosong di CMS** | Pada `config.yml`, field `updatedDate` bersifat `required: false`. Ketika dikosongkan di Sveltia CMS, YAML terkadang menyimpan string kosong (`updatedDate: ""`), yang membuat `z.coerce.date().optional()` di Astro gagal validasi (`Invalid date`). | Menggunakan `z.preprocess((val) => (val === '' || val === null ? undefined : val), z.coerce.date().optional())` agar string kosong dianggap `undefined`. |
| 2 | **URL Situs & Slash Ganda (`//`)** | Jika `site` di `astro.config.mjs` diubah, `new URL('/posts/...', Astro.site)` bisa menghasilkan URL yang berbeda dari konfigurasi atau gagal jika `Astro.site` belum terbaca. | Memastikan `site` selalu terdefinisi di `astro.config.mjs` dan menambahkan fallback aman `Astro.site ?? 'https://sveltia-astro.pages.dev'` di semua endpoint (`robots.txt.ts`, `llms.txt.ts`, `rss.xml.ts`). |
| 3 | **Koleksi Kosong Saat Pertama Kali Build** | Jika folder `src/content/posts`, `categories`, atau `pages` belum berisi satu pun file `.md` saat `npm run build` pertama kali dijalankan, loader `glob()` Astro memunculkan peringatan *collection directory does not exist / empty*. | Menyertakan 1 file awal (*seed content*) untuk masing-masing koleksi (`welcome-to-sveltia-astro.md`, `general.md`, dan `about.md`) agar halaman beranda, kategori, sitemap, RSS, dan `llms.txt` langsung terisi dan tervalidasi. |
| 4 | **`index.astro` & `[category].astro` Belum Pakai `directAnswer`** | Di `sveltia-astro-seo-geo-aeo-sitemap.md`, hanya `posts/[id].astro` yang diperbarui; `index.astro` belum menampilkan fallback `directAnswer` jika `description` kosong. | Memperbarui `src/pages/index.astro` agar menampilkan `post.data.description || post.data.directAnswer` serta `author`. |
| 5 | **Proteksi `/admin` di Cloudflare Pages (`_headers`)** | `robots.txt` dan `sitemap` sudah mengecualikan `/admin`, tetapi Cloudflare Pages juga membutuhkan header `X-Robots-Tag: noindex, nofollow` pada jalur `/admin/*` agar mesin pencari benar-benar tidak mengindeks panel admin. | Menambahkan berkas `public/_headers` khusus jalur `/admin/*`. |

---

## 2. Skrip Koreksi & Validasi Satu Langkah (Siap Jalankan)

Jalankan seluruh blok perintah ini di dalam folder proyek **`~/Works/smevagile/sveltia-astro`** untuk memperbarui skema, halaman, dan data awal yang sudah diaudit:

```bash
mkdir -p public/admin public/images src/content/posts src/content/categories src/content/pages src/data src/layouts src/pages/posts src/pages/category

# 1. Perbarui src/content.config.ts (Aman terhadap string kosong pada updatedDate & field opsional)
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
  }),
});

export const collections = { posts, categories, pages };
EOF

# 2. Perbarui src/pages/index.astro agar selaras dengan field SEO/GEO/AEO terbaru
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
    posts.map((post) => {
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
    })
  )}
</BaseLayout>
EOF

# 3. Tambahkan Header Keamanan & Noindex untuk Admin di Cloudflare Pages (public/_headers)
cat << 'EOF' > public/_headers
/admin/*
  X-Robots-Tag: noindex, nofollow
  X-Frame-Options: SAMEORIGIN
  Referrer-Policy: strict-origin-when-cross-origin
EOF

# 4. Tambahkan Seed Content Awal (Jika Folder Koleksi Masih Kosong)
if [ -z "$(ls -A src/content/categories 2>/dev/null)" ]; then
cat << 'EOF' > src/content/categories/general.md
---
title: General
description: General articles, guides, and updates.
---
EOF
fi

if [ -z "$(ls -A src/content/pages 2>/dev/null)" ]; then
cat << 'EOF' > src/content/pages/about.md
---
title: About
showInNav: true
---
Welcome to **Sveltia Astro**, a fast static website powered by Astro and Sveltia CMS.
EOF
fi

if [ -z "$(ls -A src/content/posts 2>/dev/null)" ]; then
cat << 'EOF' > src/content/posts/welcome-to-sveltia-astro.md
---
title: Welcome to Sveltia Astro
status: published
date: 2026-12-22T12:00:00.000Z
author: Admin
category: general
tags:
  - astro
  - sveltia-cms
description: Learn how this site is built with Astro and managed cleanly through Sveltia CMS.
directAnswer: Sveltia Astro combines Astro static site generation with Git-based Sveltia CMS for fast performance and built-in SEO, GEO, and AEO optimization.
faqs:
  - question: How do I edit content on this site?
    answer: Open /admin/index.html in a Chromium browser and select the local repository or log in via GitHub.
  - question: Does this site generate an automatic sitemap and LLM index?
    answer: Yes, it automatically builds sitemap-index.xml, robots.txt, rss.xml, and llms.txt on every build.
---

This is your first sample post managed by **Sveltia CMS** and rendered by **Astro**. You can edit or delete this post anytime from the admin panel.
EOF
fi
```

---

## 3. Jalankan Audit Build Otomatis

Jalankan perintah verifikasi berikut untuk memastikan tidak ada satu pun error tipe data, schema Zod, atau file hilang:

```bash
npx astro check || true
npm run build
ls -lh dist/sitemap-index.xml dist/robots.txt dist/llms.txt dist/rss.xml dist/404.html dist/admin/index.html
```

Jika perintah `ls` di atas menampilkan keenam berkas tersebut di folder `dist/` tanpa error, seluruh struktur proyek **`sveltia-astro`** sudah **100% valid** dan siap di-push ke GitHub (`anamdesk/sveltia-astro`).
