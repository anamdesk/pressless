import type { Locale } from './i18n';
export type { Locale };

/**
 * Interface text per language, shared by the EN and ID routes.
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
    static: {
      yourName: 'Your Name',
      emailAddress: 'Email Address',
      message: 'Message',
      sendMessage: 'Send Message',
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
    static: {
      yourName: 'Nama Anda',
      emailAddress: 'Alamat Email',
      message: 'Pesan Anda',
      sendMessage: 'Kirim Pesan',
    },
  },
} as const;

export function useLabels(lang: Locale) {
  return labels[lang];
}
