# Validasi & Perbaikan `llms.txt` (Serta `llm.txt` Alias) di `sveltia-astro`

## 1. Mengapa Tidak Ditemukan Saat Dicek?

Ada **3 penyebab utama** mengapa berkas tersebut tidak muncul saat kamu memeriksanya:

1. **Perbedaan Ejaan Nama File (`llms.txt` vs `llm.txt`):**
   Standar resmi GEO menggunakan huruf **`s`** jamak (**`/llms.txt`** dengan dua `l` dan `s`), sehingga jika kamu mengecek `/llm.txt` (tanpa `s`), hasilnya `404 Not Found`. Solusinya: kita buat keduanya (**`/llms.txt`** sebagai utama dan **`/llm.txt`** sebagai alias/redirect) agar keduanya bisa diakses.
2. **Skrip Pembuat Endpoint Belum Pernah Dieksekusi di Terminal Proyek:**
   Berkas `src/pages/llms.txt.ts` hanya akan tercipta setelah kamu menjalankan blok perintah `cat << 'EOF' > src/pages/llms.txt.ts` di dalam folder proyek.
3. **Mode `npm run dev` vs `npm run build` (`dist/`):**
   Di mode `npm run dev`, Astro merender endpoint `.ts` secara dinamis di memori (belum muncul di folder `dist/`), dan membutuhkan `site` yang valid di `astro.config.mjs` agar `new URL('/', site)` tidak melempar error `Invalid URL`.

---

## 2. Perintah Validasi & Pembuatan `llms.txt` + `llm.txt` (Siap Jalankan)

Jalankan blok perintah ini di dalam folder proyek **`~/Works/smevagile/sveltia-astro`**:

```bash
mkdir -p src/pages

# 1. Buat src/pages/llms.txt.ts (Standar Utama GEO dengan fallback site aman)
cat << 'EOF' > src/pages/llms.txt.ts
import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import settings from '../data/settings.json';

export const GET: APIRoute = async ({ site }) => {
  const baseUrl = site ?? new URL('https://sveltia-astro.pages.dev');
  const posts = await getCollection('posts', ({ data }) => data.status === 'published');
  const sortedPosts = posts.sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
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

# 2. Buat src/pages/llm.txt.ts (Alias agar /llm.txt maupun /llms.txt sama-sama valid)
cat << 'EOF' > src/pages/llm.txt.ts
export { GET } from './llms.txt';
EOF
```

---

## 3. Cara Memverifikasi Keberadaannya

1. **Jalankan build produksi:**
   ```bash
   npm run build
   ```
2. **Cek fisik file hasil build di folder `dist/`:**
   ```bash
   ls -lh dist/llms.txt dist/llm.txt
   cat dist/llms.txt
   ```
3. **Cek lewat browser (saat `npm run dev` atau `npm run preview` aktif):**
   * `http://localhost:4321/llms.txt`
   * `http://localhost:4321/llm.txt`
