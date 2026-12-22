# Panduan Sitemap XML & robots.txt Otomatis (`@astrojs/sitemap`)

Panduan ini menambahkan **peta situs XML otomatis** (`sitemap-index.xml`) serta berkas **`robots.txt` dinamis** pada proyek **`sveltia-astro`**, sekaligus mengecualikan halaman panel admin (`/admin`) agar tidak terindeks oleh mesin pencari seperti Google.

---

## 1. Catatan Validasi Teknis

1. **Wajib Mengisi `site` di `astro.config.mjs`:** Integrasi `@astrojs/sitemap` membutuhkan properti `site` berupa URL domain produksi (misalnya `https://sveltia-astro.pages.dev` atau domain kustommu) untuk menghasilkan URL absolut di dalam XML.
2. **Pengecualian Halaman Admin (`/admin`):** Melalui opsi `filter` pada `sitemap()`, halaman `/admin` otomatis tidak dimasukkan ke daftar indeks Google, dan `robots.txt` juga mengarahkan *crawler* untuk melewati jalur tersebut.
3. **`robots.txt` Dinamis (`src/pages/robots.txt.ts`):** Dibandingkan file statis biasa, endpoint Astro ini otomatis menyisipkan alamat `Sitemap:` yang selalu sinkron dengan nilai `site` di `astro.config.mjs`.

---

## 2. Skrip Eksekusi Satu Langkah (Jalankan di Terminal Proyek)

Pastikan kamu berada di dalam folder utama proyek (`~/Works/smevagile/sveltia-astro`), lalu jalankan perintah berikut:

```bash
# 1. Instal integrasi resmi @astrojs/sitemap
npm install @astrojs/sitemap

# 2. Perbarui astro.config.mjs (ganti URL site dengan domainmu nanti)
H="https://"
D="sveltia-astro.pages.dev"

cat << EOF > astro.config.mjs
// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: '${H}${D}',
  integrations: [
    sitemap({
      filter: (page) => !page.includes('/admin'),
    }),
  ],
});
EOF

# 3. Buat endpoint dinamis src/pages/robots.txt.ts
cat << 'EOF' > src/pages/robots.txt.ts
import type { APIRoute } from 'astro';

const getRobotsTxt = (sitemapURL: URL) => `User-agent: *
Allow: /
Disallow: /admin

Sitemap: ${sitemapURL.href}
`;

export const GET: APIRoute = ({ site }) => {
  const sitemapURL = new URL('sitemap-index.xml', site);
  return new Response(getRobotsTxt(sitemapURL), {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
    },
  });
};
EOF
```

---

## 3. Tambahkan Link Sitemap di `src/layouts/BaseLayout.astro` (Opsional & Direkomendasikan)

Agar mesin pencari dapat menemukan sitemap langsung dari kode sumber halaman, tambahkan tag `<link rel="sitemap" href="/sitemap-index.xml" />` di dalam `<head>` pada `src/layouts/BaseLayout.astro`:

```bash
sed -i '' 's|<title>{pageTitle}</title>|<title>{pageTitle}</title>
    <link rel="sitemap" href="/sitemap-index.xml" />|' src/layouts/BaseLayout.astro
```

---

## 4. Validasi Hasil Build

Catatan penting: `@astrojs/sitemap` hanya menghasilkan berkas XML saat proses **build produksi** (`npm run build`), bukan saat `npm run dev`.

1. **Jalankan build produksi:**
   ```bash
   npm run build
   ```
2. **Periksa berkas hasil build di folder `dist/`:**
   ```bash
   ls -la dist/sitemap* dist/robots.txt
   cat dist/robots.txt
   cat dist/sitemap-0.xml
   ```
3. Pastikan `dist/robots.txt` menampilkan baris `Sitemap:` yang valid dan `dist/sitemap-0.xml` mencantumkan semua URL pos, kategori, dan halaman tanpa menyertakan `/admin`.
