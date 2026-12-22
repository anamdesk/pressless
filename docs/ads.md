# Patch Analytics, Tag Manager, AdSense (`ads.txt`) & Custom Scripts (`sveltia-astro`)

Patch ini melengkapi proyek **`sveltia-astro`** agar mendukung **Google Analytics 4 (GA4), Google Tag Manager (GTM), Google Search Console, Google AdSense (beserta `/ads.txt` dinamis), dan Custom Head/Body Scripts** (Meta Pixel, TikTok Pixel, Bing Webmaster, jaringan iklan lainnya) langsung dari menu **Site Settings** di Sveltia CMS tanpa mengedit kode lagi.

---

## 1. Perbarui `public/admin/config.yml` & `src/data/settings.json`

Skrip ini menambahkan bagian **Analytics, Verification & Ads** ke `config.yml` dan memperbarui `src/data/settings.json` secara aman dengan Node.js agar data lama (judul situs, logo, Web3Forms, Giscus, dll.) tetap terjaga:

```bash
# 1. Perbarui public/admin/config.yml (menambahkan field Analytics, GTM, AdSense, ads.txt, & Custom Scripts)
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

i18n:
  structure: multiple_folders
  locales: [en, id]
  default_locale: en

collections:
  - name: posts
    label: Posts
    label_singular: Post
    folder: src/content/posts
    create: true
    i18n: true
    slug: "{{slug}}"
    summary: "{{title}} — {{status}} ({{date}})"
    field_groups:
      - name: content_tab
        label: Content
        fields:
          - { label: "Title", name: "title", widget: "string", i18n: true }
          - { label: "Featured Image", name: "thumbnail", widget: "image", required: false, i18n: duplicate }
          - { label: "Content", name: "body", widget: "markdown", i18n: true }
      - name: seo_aeo_tab
        label: SEO & AEO
        fields:
          - { label: "Meta Description (SEO)", name: "description", widget: "text", required: false, i18n: true }
          - label: "Direct Answer / Key Summary (AEO & GEO)"
            name: "directAnswer"
            widget: "text"
            required: false
            i18n: true
          - label: "FAQ Items (AEO Schema)"
            name: "faqs"
            widget: "list"
            required: false
            i18n: true
            fields:
              - { label: "Question", name: "question", widget: "string" }
              - { label: "Answer", name: "answer", widget: "text" }
      - name: publish_tab
        label: Publishing & Taxonomy
        fields:
          - { label: "Status", name: "status", widget: "select", options: ["published", "draft"], default: "published", i18n: duplicate }
          - { label: "Publish Date", name: "date", widget: "datetime", i18n: duplicate }
          - { label: "Updated Date", name: "updatedDate", widget: "datetime", required: false, i18n: duplicate }
          - { label: "Author", name: "author", widget: "string", default: "Admin", i18n: duplicate }
          - label: "Category"
            name: "category"
            widget: "relation"
            collection: "categories"
            search_fields: ["title"]
            value_field: "{{slug}}"
            display_fields: ["title"]
            required: false
            i18n: duplicate
          - { label: "Tags", name: "tags", widget: "list", required: false, i18n: true }

  - name: categories
    label: Categories
    label_singular: Category
    folder: src/content/categories
    create: true
    i18n: true
    slug: "{{slug}}"
    fields:
      - { label: "Category Name", name: "title", widget: "string", i18n: true }
      - { label: "Description", name: "description", widget: "text", required: false, i18n: true }

  - name: pages
    label: Pages
    label_singular: Page
    folder: src/content/pages
    create: true
    i18n: true
    slug: "{{slug}}"
    fields:
      - { label: "Page Title", name: "title", widget: "string", i18n: true }
      - { label: "Show in Navigation", name: "showInNav", widget: "boolean", default: true, i18n: duplicate }
      - { label: "Enable Contact Form on This Page", name: "enableContactForm", widget: "boolean", default: false, i18n: duplicate }
      - { label: "Content", name: "body", widget: "markdown", i18n: true }

  - name: settings
    label: Site Settings
    files:
      - name: general
        label: General, SEO, Analytics & Ads
        file: src/data/settings.json
        fields:
          - { label: "Site Title", name: "siteTitle", widget: "string", default: "Sveltia Astro" }
          - { label: "Tagline", name: "tagline", widget: "string", default: "Built with Astro & Sveltia CMS" }
          - { label: "Site Logo", name: "logo", widget: "image", required: false }
          - { label: "Default Social Share Image (OG Image)", name: "defaultOgImage", widget: "image", required: false }
          - { label: "Posts Per Page", name: "postsPerPage", widget: "number", value_type: "int", min: 1, max: 50, default: 5 }
          - { label: "Footer Copyright Text", name: "footerText", widget: "string", default: "© 2026 All Rights Reserved" }
          - label: "Social Media Links"
            name: "socialLinks"
            widget: "list"
            required: false
            fields:
              - { label: "Platform Name", name: "platform", widget: "string" }
              - { label: "Profile URL", name: "url", widget: "string" }
          - { label: "Google Search Console Verification Code", name: "googleVerification", widget: "string", required: false, hint: "Content value only from Google meta tag." }
          - { label: "Google Analytics 4 Measurement ID", name: "gaMeasurementId", widget: "string", required: false, hint: "Format: G-XXXXXXXXXX" }
          - { label: "Google Tag Manager ID", name: "gtmId", widget: "string", required: false, hint: "Format: GTM-XXXXXXX (manage GA4, Meta Pixel, TikTok Pixel, Google Ads via GTM)" }
          - { label: "Google AdSense Client ID", name: "adsenseClientId", widget: "string", required: false, hint: "Format: ca-pub-XXXXXXXXXXXXXXXX" }
          - { label: "ads.txt Content", name: "adsTxtContent", widget: "text", required: false, hint: "Example: google.com, pub-XXXXXXXXXXXXXXXX, DIRECT, f08c47fec0942fa0" }
          - { label: "Custom Head Scripts (Meta Pixel, Bing, Verification, etc.)", name: "customHeadScripts", widget: "text", required: false }
          - { label: "Custom Body Footer Scripts", name: "customBodyScripts", widget: "text", required: false }
          - { label: "Web3Forms Access Key (Contact Page)", name: "web3formsKey", widget: "string", required: false }
          - { label: "Enable Comments (Giscus)", name: "enableComments", widget: "boolean", default: false }
          - { label: "Giscus Repo", name: "giscusRepo", widget: "string", required: false, default: "anamdesk/sveltia-astro" }
          - { label: "Giscus Repo ID", name: "giscusRepoId", widget: "string", required: false }
          - { label: "Giscus Category", name: "giscusCategory", widget: "string", required: false, default: "Announcements" }
          - { label: "Giscus Category ID", name: "giscusCategoryId", widget: "string", required: false }
EOF

# 2. Merge properti baru ke src/data/settings.json tanpa menghapus pengaturan yang sudah ada
node -e '
const fs = require("fs");
const path = "src/data/settings.json";
const current = fs.existsSync(path) ? JSON.parse(fs.readFileSync(path, "utf8")) : {};
const defaults = {
  siteTitle: "Sveltia Astro",
  tagline: "Built with Astro & Sveltia CMS",
  logo: "",
  defaultOgImage: "",
  postsPerPage: 5,
  footerText: "© 2026 All Rights Reserved",
  socialLinks: [],
  googleVerification: "",
  gaMeasurementId: "",
  gtmId: "",
  adsenseClientId: "",
  adsTxtContent: "",
  customHeadScripts: "",
  customBodyScripts: "",
  web3formsKey: "",
  enableComments: false,
  giscusRepo: "anamdesk/sveltia-astro",
  giscusRepoId: "",
  giscusCategory: "Announcements",
  giscusCategoryId: ""
};
fs.writeFileSync(path, JSON.stringify({ ...defaults, ...current }, null, 2) + "
");
'
```

---

## 2. Tambahkan Endpoint `/ads.txt` & Perbarui `src/layouts/BaseLayout.astro`

Jalankan perintah berikut untuk membuat berkas dinamis `src/pages/ads.txt.ts` dan menyuntikkan skrip **GA4**, **GTM**, **Google AdSense**, serta **Custom Head/Body Scripts** ke layout utama:

```bash
# 1. Buat endpoint dinamis src/pages/ads.txt.ts
cat << 'EOF' > src/pages/ads.txt.ts
import type { APIRoute } from 'astro';
import settings from '../data/settings.json';

export const GET: APIRoute = async () => {
  const body = (settings.adsTxtContent || '').trim();
  return new Response(body ? body + '
' : '# No ads.txt entries configured yet.
', {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
EOF

# 2. Perbarui src/layouts/BaseLayout.astro dengan GA4, GTM, AdSense & Custom Scripts
cat << 'EOF' > src/layouts/BaseLayout.astro
---
import { getCollection } from 'astro:content';
import settings from '../data/settings.json';
import { DEFAULT_LOCALE, LOCALES, localePrefix, parseEntryId, type Locale } from '../utils/i18n';

interface Props {
  title?: string;
  description?: string;
  image?: string;
  lang?: Locale;
  schema?: Record<string, unknown> | Record<string, unknown>[];
}

const {
  title,
  description = settings.tagline,
  image = settings.defaultOgImage || settings.logo || '',
  lang = DEFAULT_LOCALE,
  schema,
} = Astro.props;

const prefix = localePrefix(lang);
const pageTitle = title ? `${title} | ${settings.siteTitle}` : settings.siteTitle;
const canonicalURL = new URL(Astro.url.pathname, Astro.site);
const ogImageURL = image ? new URL(image, Astro.site).href : '';

const cleanPath = Astro.url.pathname.replace(/^\/id(?=\/|$)/, '') || '/';

const allPages = await getCollection('pages', ({ id, data }) => data.showInNav && parseEntryId(id).lang === lang);
const allCategories = await getCollection('categories', ({ id }) => parseEntryId(id).lang === lang);

const defaultWebSiteSchema = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: settings.siteTitle,
  description: settings.tagline,
  inLanguage: lang,
  url: Astro.site?.href,
};
---

<!doctype html>
<html lang={lang}>
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
    <title>{pageTitle}</title>
    <meta name="description" content={description} />
    <link rel="canonical" href={canonicalURL.href} />
    <link rel="alternate" type="application/rss+xml" title={settings.siteTitle} href="/rss.xml" />

    <!-- Hreflang SEO untuk Multibahasa -->
    {LOCALES.map((loc) => {
      const altPath = loc === DEFAULT_LOCALE ? cleanPath : `/${loc}${cleanPath === '/' ? '' : cleanPath}`;
      return <link rel="alternate" hreflang={loc} href={new URL(altPath, Astro.site).href} />;
    })}
    <link rel="alternate" hreflang="x-default" href={new URL(cleanPath, Astro.site).href} />

    <!-- Google Search Console Verification -->
    {settings.googleVerification && (
      <meta name="google-site-verification" content={settings.googleVerification} />
    )}

    <!-- Google Tag Manager (Head) -->
    {settings.gtmId && (
      <script is:inline define:vars={{ gtmId: settings.gtmId }}>
        (function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
        new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
        j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
        'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
        })(window,document,'script','dataLayer',gtmId);
      </script>
    )}

    <!-- Google Analytics 4 (gtag.js) -->
    {settings.gaMeasurementId && (
      <>
        <script is:inline async src={`https://www.googletagmanager.com/gtag/js?id=${settings.gaMeasurementId}`}></script>
        <script is:inline define:vars={{ gaId: settings.gaMeasurementId }}>
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          gtag('js', new Date());
          gtag('config', gaId);
        </script>
      </>
    )}

    <!-- Google AdSense -->
    {settings.adsenseClientId && (
      <script
        is:inline
        async
        src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${settings.adsenseClientId}`}
        crossorigin="anonymous"
      ></script>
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

    <!-- Custom Head Scripts (Meta Pixel, Bing, Third-Party Ads) -->
    {settings.customHeadScripts && <Fragment set:html={settings.customHeadScripts} />}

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
      .brand img { height: 40px; width: auto; border-radius: 6px; }
      nav { display: flex; flex-wrap: wrap; gap: 0.85rem; align-items: center; }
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
    <!-- Google Tag Manager (noscript) -->
    {settings.gtmId && (
      <noscript>
        <iframe
          src={`https://www.googletagmanager.com/ns.html?id=${settings.gtmId}`}
          height="0"
          width="0"
          style="display:none;visibility:hidden"
        ></iframe>
      </noscript>
    )}

    <header>
      <div>
        <a href={prefix || '/'} class="brand">
          {settings.logo && <img src={settings.logo} alt={settings.siteTitle} />}
          <div>
            <strong style="font-size: 1.35rem; display: block; line-height: 1.2;">{settings.siteTitle}</strong>
            <span style="font-size: 0.9rem; color: var(--muted);">{settings.tagline}</span>
          </div>
        </a>
      </div>

      <nav>
        <a href={prefix || '/'}>{lang === 'id' ? 'Beranda' : 'Home'}</a>
        {allPages.map((page) => {
          const { slug } = parseEntryId(page.id);
          return <a href={`${prefix}/${slug}`}>{page.data.title}</a>;
        })}
        <a href="/search">{lang === 'id' ? 'Cari' : 'Search'}</a>
        <span style="border-left: 1px solid var(--border); padding-left: 0.6rem; font-size: 0.85rem;">
          <a href={cleanPath} style={lang === 'en' ? 'font-weight: 700;' : ''}>EN</a> |{' '}
          <a href={`/id${cleanPath === '/' ? '' : cleanPath}`} style={lang === 'id' ? 'font-weight: 700;' : ''}>ID</a>
        </span>
        <a href="/admin/index.html" class="badge">Admin →</a>
      </nav>
    </header>

    <main>
      <slot />
    </main>

    <footer>
      {allCategories.length > 0 && (
        <div style="margin-bottom: 0.75rem;">
          <strong>{lang === 'id' ? 'Kategori: ' : 'Categories: '}</strong>
          {allCategories.map((cat, idx) => {
            const { slug } = parseEntryId(cat.id);
            return (
              <>
                <a href={`${prefix}/category/${slug}`}>{cat.data.title}</a>
                {idx < allCategories.length - 1 && ' · '}
              </>
            );
          })}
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

    <!-- Custom Body Footer Scripts -->
    {settings.customBodyScripts && <Fragment set:html={settings.customBodyScripts} />}
  </body>
</html>
EOF
```

---

## 3. Verifikasi Build & Endpoint `ads.txt`

Jalankan perintah berikut di terminal untuk memastikan tidak ada kesalahan sintaks dan file `dist/ads.txt` berhasil dibuat:

```bash
npm run build
ls -lh dist/ads.txt
```
