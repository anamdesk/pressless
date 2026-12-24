# Memasang Pressless di Cloudflare

Panduan ini membawamu dari nol sampai punya situs online yang bisa langsung ditulisi. Kamu butuh akun GitHub dan akun Cloudflare, keduanya gratis. Tidak perlu menulis kode, dan prosesnya sekitar 20 menit.

[Read in English](setup-cloudflare.md)

## 1. Buat salinanmu sendiri

1. Buka [anamdesk/pressless](https://github.com/anamdesk/pressless), lalu klik **Use this template → Create a new repository**.
2. Beri nama, misalnya `blog-saya`, dan pilih **Public**.
3. Klik **Create repository**.

## 2. Editor menemukan salinanmu sendiri

Tidak ada yang perlu diedit di sini. Setiap build mengarahkan editor ke repo GitHub asalnya.

Untuk memeriksanya setelah langkah 3, buka `https://SITUS-KAMU/admin/config.yml` dan lihat baris `repo:`. Isinya harus `USERNAME-KAMU/NAMA-REPO`. Kalau masih `anamdesk/pressless`, buka `public/admin/config.yml` di repo-mu, klik ikon pensil, ubah baris `repo:` itu sendiri, lalu klik **Commit changes**.

## 3. Deploy di Cloudflare

Cloudflare punya dua produk untuk situs statis: **Pages** dan **Workers**. Keduanya gratis untuk blog seperti ini. Pilih salah satu:

- **Pages** adalah cara paling sederhana. Kamu mengisi form dan Cloudflare membangun situsnya.
- **Workers** adalah platform Cloudflare yang lebih baru. Pressless sudah menyertakan `wrangler.jsonc`, jadi file statis di `dist/` bisa di-deploy tanpa adapter atau kode server.

### Pilihan A: Cloudflare Pages

1. Di [dashboard Cloudflare](https://dash.cloudflare.com), buka **Workers & Pages → Create**.
2. Layar pertama adalah pengaturan Worker. Di bagian bawah halaman, klik tautan kecil **Looking to deploy Pages? Get started**.
3. Pilih **Import an existing Git repository**, hubungkan GitHub, lalu pilih repo-mu.
4. Isi:

   | Kolom | Isi |
   |---|---|
   | Production branch | `main` |
   | Framework preset | **Astro** |
   | Build command | `npm run build` |
   | Build output directory | `dist` |

5. Klik **Save and Deploy**. Sekitar satu atau dua menit kemudian situsmu online di `https://NAMA-PROYEK.pages.dev`.

### Pilihan B: Cloudflare Workers

1. Di [dashboard Cloudflare](https://dash.cloudflare.com), buka **Workers & Pages → Create** dan impor repo Git-mu.
2. Isi:

   | Kolom | Isi |
   |---|---|
   | Production branch | `main` |
   | Build command | `npm run build` |
   | Deploy command | `npx wrangler deploy` (bawaan) |

3. Klik **Deploy** dan tunggu sampai log build selesai. Situsmu online di `https://NAMA-WORKER.SUBDOMAIN-KAMU.workers.dev`.

**Tanda berhasil:** proyekmu muncul di daftar **Workers & Pages**, dan alamatnya membuka situsmu. Selama tombol deploy belum diklik, mengisi formulir saja belum membuat apa pun.

Pressless adalah situs statis. Jangan jalankan `npx astro add cloudflare` dan jangan merge pull request yang menambahkan adapter Cloudflare; `wrangler.jsonc` bawaan sudah mengunggah `dist/`.

## 4. Atur alamat situs

- **Pages, dengan alamat gratis `pages.dev`:** tidak perlu apa-apa. Build menemukannya sendiri.
- **Workers, atau domain sendiri:** setelah masuk ke editor (langkah 5), buka **Site Settings → General → Site Address**, isi alamat lengkapmu, misalnya `https://blog-saya.SUBDOMAIN-KAMU.workers.dev` atau `https://blog.example.com`, lalu simpan.

Mesin pencari, sitemap dan RSS memakai alamat ini, jadi atur dulu sebelum situs kamu bagikan.

Kamu juga bisa mengisinya sebagai build variable bernama `SITE_URL`, yang didahulukan dari Site Address. Di Pages letaknya di **Settings → Variables and Secrets** (untuk **Production**), di Workers di **Settings → Build → Build variables and secrets**. Setelah itu, deploy ulang.

## 5. Masuk ke editor dan mulai menulis

Kamu masuk dengan access token GitHub, semacam kata sandi yang hanya berlaku untuk repo yang kamu pilih.

1. Buka [halaman GitHub yang sudah terisi ini](https://github.com/settings/personal-access-tokens/new?name=Pressless+editor&expires_in=90&contents=write). Nama, masa berlaku 90 hari, dan izin **Contents: Read and write** sudah terisi.
2. **Repository access:** pilih **Only select repositories**, lalu pilih repo blogmu. Pastikan repo itu sudah muncul di daftar di bawah menu. Kalau repo-nya milik organisasi, pilih dulu organisasinya di **Resource owner**.
3. Klik **Generate token** dan salin tokennya. Simpan di password manager, karena GitHub hanya menampilkannya sekali.
4. Buka `https://SITUS-KAMU/admin`, pilih **Sign In Using Access Token**, lalu tempel tokennya.
5. Ubah sebuah post dan klik **Save**. Perubahan masuk sebagai commit di repo-mu, dan situs diperbarui sekitar satu atau dua menit kemudian.

Langkah 2 wajib. Token tanpa repo, atau tanpa **Contents: Read and write**, tetap bisa masuk dan membaca repo publikmu, tapi gagal menyimpan dengan pesan "Resource not accessible by personal access token".

Token berhenti berlaku setelah 90 hari. Kalau sudah lewat, hapus token lama di [github.com/settings/personal-access-tokens](https://github.com/settings/personal-access-tokens), lalu ulangi langkah 1 sampai 4.

[Token classic](https://github.com/settings/tokens/new) dengan scope `repo` juga bisa, tapi bisa mengakses semua repo-mu, jadi lebih baik pakai token fine-grained.

## 6. Opsional: Sign In with GitHub

![Empat langkah: deploy layanan login, buat GitHub App, isi pengaturan layanan login, lalu tambahkan base_url ke config.yml](../.github/assets/github-sign-in.svg)

Langkah ini menambahkan tombol **Sign In with GitHub**, jadi kamu tidak perlu menempel token. Ikuti urutannya, karena setiap langkah butuh hasil dari langkah sebelumnya.

1. **Deploy layanan login.** Buka [tautan deploy sveltia-cms-auth](https://deploy.workers.cloudflare.com/?url=https://github.com/sveltia/sveltia-cms-auth), biarkan nama proyek `sveltia-cms-auth`, lalu klik **Deploy**. Salin alamatnya, misalnya `https://sveltia-cms-auth.SUBDOMAIN-KAMU.workers.dev`.
2. **Buat GitHub App.** Buka [form yang sudah terisi ini](https://github.com/settings/apps/new?name=Sveltia+CMS+Auth&url=https://github.com/sveltia/sveltia-cms-auth&webhook_active=false&contents=write&pull_requests=write).
   - GitHub App name: nama apa saja yang belum dipakai orang lain.
   - Redirect URI: alamat layanan login ditambah `/callback`, misalnya `https://sveltia-cms-auth.SUBDOMAIN-KAMU.workers.dev/callback`. Tanpa `/callback`, login akan gagal.
   - Repository permissions: **Contents** dan **Pull requests** diatur *Read and write*. Sisanya biarkan *No access*.
   - Klik **Create GitHub App**. Salin **Client ID** (diawali `Iv`). Klik **Generate a new client secret** dan langsung salin.
   - Di menu kiri, buka **Install App → Install → Only select repositories**, pilih repo blog-mu, lalu klik **Install**. Lalu pastikan App muncul di [github.com/settings/installations](https://github.com/settings/installations). Membuat App saja belum cukup: tanpa install, login berhasil tapi menyimpan gagal.
3. **Isi pengaturan layanan login.** Di Cloudflare, buka **Workers & Pages → sveltia-cms-auth → Settings → Variables and Secrets**, lalu tambahkan:

   | Nama | Nilai | Tipe |
   |---|---|---|
   | `GITHUB_CLIENT_ID` | Client ID | Text |
   | `GITHUB_CLIENT_SECRET` | client secret | **Secret** |
   | `ALLOWED_DOMAINS` | alamat situsmu tanpa `https://`, misalnya `blog-saya.pages.dev` | Text |

   Lalu klik **Deploy**.
4. **Beri tahu editor alamat layanan login.** Di `public/admin/config.yml`, ganti baris `base_url:` milik demo di bawah `backend:` dengan alamat layanan login-mu (tambahkan kalau barisnya tidak ada), lalu commit:

   ```yaml
   base_url: https://sveltia-cms-auth.SUBDOMAIN-KAMU.workers.dev
   ```

Setelah Cloudflare selesai membangun ulang, muat ulang `/admin` dengan Cmd+Shift+R (Ctrl+Shift+R di Windows), lalu klik **Sign In with GitHub**.

## Bahasa

Pressless menyertakan bahasa Inggris (`en`), Indonesia (`id`) dan Mandarin (`zh`). Buka **Site Settings → Languages & Menu → Enabled Languages** di editor dan centang bahasa yang ingin tampil di situs. Konten bahasa yang dimatikan tetap di repo dan muncul lagi saat dicentang kembali. Bahasa Inggris adalah bahasa default dan selalu aktif. Editor menawarkan semua bahasa yang ada di `i18n.locales` pada `public/admin/config.yml`.

## Jangan simpan rahasia di repo

Jangan pernah menaruh client secret atau token di file dalam repo, termasuk `.env.local`. Repo-mu bisa saja publik, dan Git menyimpan setiap versi file. Simpan rahasia di password manager dan di variabel **Secret** Cloudflare. Kalau sebuah rahasia sempat masuk ke file atau ke percakapan, buat yang baru dan hapus yang lama.

## Masalah umum

| Yang kamu lihat | Yang harus dilakukan |
|---|---|
| Build gagal dengan "Pagefind was not able to build an index" | Pastikan build command-mu `npm run build` dan folder output-nya `dist`. Jangan jalankan `npx astro add cloudflare`; Pressless itu statis dan memakai `wrangler.jsonc` bawaan. |
| Repo-mu tidak ada di daftar Cloudflare | Cloudflare belum punya akses. Buka [github.com/settings/installations](https://github.com/settings/installations), klik **Configure** di **Cloudflare Workers and Pages**, tambahkan repo-mu, simpan, lalu muat ulang halaman Cloudflare. |
| Sitemap atau RSS masih mengarah ke `pressless.pages.dev` | Isi **Site Settings → General → Site Address** (langkah 4), lalu simpan. |
| Link mengarah ke nama lama setelah situs diganti nama atau diberi domain | Alamat ditulis saat build. Perbarui **Site Address** atau `SITE_URL` bila kamu mengisi salah satunya, lalu deploy ulang. |
| Editor menampilkan artikel demo, atau mencoba menyimpan ke `anamdesk/pressless` | Repo-mu tidak terdeteksi. Isi sendiri baris `repo:` (langkah 2). |
| Tombol **Sign In with GitHub** tidak ada di editor | Ini normal di situs baru. Masuk dengan token (langkah 5), atau pasang tombolnya (langkah 6). |
| Sign In with GitHub membuka `api.netlify.com` | `base_url` belum ada di `config.yml`, atau perubahannya belum tayang. Cek langkah 6.4, tunggu build selesai, lalu muat ulang dengan Cmd+Shift+R. |
| Jendela login menampilkan "GitHub App client ID or secret is not configured" | Variabel layanan login belum diisi, atau sudah diisi tapi belum klik **Deploy**. Ulangi langkah 6.3. |
| GitHub bilang redirect URI tidak valid | Redirect URI di GitHub App harus diakhiri `/callback`. |
| Menyimpan gagal dengan "Resource not accessible by personal access token" | Token belum punya repo atau izin tulis. Edit token: pilih repo-mu dan tambahkan **Contents: Read and write** (langkah 5). |
| Menyimpan gagal dengan "Resource not accessible by integration" | GitHub App belum di-install di repo-mu. Install (langkah 6), lalu sign out dan masuk lagi di editor. |
| Menyimpan berhasil tapi situs tidak berubah | Tunggu satu atau dua menit sampai Cloudflare selesai membangun ulang, lalu muat ulang. Cek build di **Workers & Pages → proyekmu → Deployments**. |
