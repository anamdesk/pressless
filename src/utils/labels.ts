export const LOCALES = ['en', 'id'] as const;
export type Locale = (typeof LOCALES)[number];

/**
 * Teks antarmuka per bahasa. Satu sumber untuk label yang sebelumnya
 * ditulis ulang di setiap rute EN dan ID. Tambahkan baris baru di sini
 * (bukan di rute) saat ada teks yang perlu diperbaiki untuk kedua bahasa.
 */
export const labels = {
  en: {
    home: {
      title: 'Latest Posts',
      heading: 'Latest Posts',
      empty: 'No published posts yet. Create one in',
      older: 'Older Posts →',
    },
    category: {
      title: 'Category:',
    },
    archive: {
      title: (page: number) => `Posts - Page ${page}`,
      heading: (page: number) => `Latest Posts (Page ${page})`,
      newer: '← Newer Posts',
      pageOf: (page: number, last: number) => `Page ${page} of ${last}`,
      older: 'Older Posts →',
    },
    tag: {
      title: (tag: string) => `Tag: #${tag}`,
      description: (tag: string) => `Articles tagged with #${tag}`,
      backHome: '← Back to Home',
    },
    post: {
      by: 'By',
      related: 'Related Posts',
      comments: 'Comments',
      quickAnswer: 'Quick Answer:',
      faq: 'Frequently Asked Questions',
      tags: 'Tags: ',
      backHome: '← Back to all posts',
    },
    static: {
      yourName: 'Your Name',
      emailAddress: 'Email Address',
      message: 'Message',
      sendMessage: 'Send Message',
    },
    search: {
      title: 'Search Articles',
      note: 'Note: Search index is generated automatically during <code>npm run build</code>.',
    },
  },
  id: {
    home: {
      title: 'Artikel Terbaru',
      heading: 'Artikel Terbaru',
      empty: 'Belum ada artikel yang diterbitkan. Buat di',
      older: 'Lebih Lama →',
    },
    category: {
      title: 'Kategori:',
    },
    archive: {
      title: (page: number) => `Artikel - Halaman ${page}`,
      heading: (page: number) => `Artikel Terbaru (Halaman ${page})`,
      newer: '← Lebih Baru',
      pageOf: (page: number, last: number) => `Halaman ${page} dari ${last}`,
      older: 'Lebih Lama →',
    },
    tag: {
      title: (tag: string) => `Tag: #${tag}`,
      description: (tag: string) => `Artikel dengan tag #${tag}`,
      backHome: '← Kembali ke Beranda',
    },
    post: {
      by: 'Oleh',
      related: 'Artikel Terkait',
      comments: 'Komentar',
      quickAnswer: 'Ringkasan Cepat:',
      faq: 'Pertanyaan Umum (FAQ)',
      tags: 'Tag: ',
      backHome: '← Kembali ke Beranda',
    },
    static: {
      yourName: 'Nama Anda',
      emailAddress: 'Alamat Email',
      message: 'Pesan Anda',
      sendMessage: 'Kirim Pesan',
    },
    search: {
      title: 'Artikel Terbaru',
      note: 'Catatan: Indeks pencarian dibuat otomatis selama <code>npm run build</code>.',
    },
  },
} as const;

export function useLabels(lang: Locale) {
  return labels[lang];
}
