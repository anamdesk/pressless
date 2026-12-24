import type { Locale } from './i18n';
export type { Locale };

/**
 * Interface text per language, shared by the routes for every language.
 */
export const labels = {
  en: {
    nav: {
      skip: 'Skip to content',
      main: 'Main menu',
      home: 'Home',
      search: 'Search',
      categories: 'Categories: ',
      follow: 'Follow: ',
      admin: 'Admin →',
      pagination: 'Pagination',
    },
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
    search: {
      title: 'Search',
      description: 'Search articles across the site.',
      heading: 'Search Articles',
      note: 'Note: Search index is generated automatically during',
    },
    static: {
      yourName: 'Your Name',
      emailAddress: 'Email Address',
      message: 'Message',
      sendMessage: 'Send Message',
    },
    post: {
      by: 'By',
      quickAnswer: 'Quick Answer:',
      faq: 'Frequently Asked Questions',
      tags: 'Tags: ',
      related: 'Related Posts',
      comments: 'Comments',
      readMore: 'Read more →',
      backHome: '← Back to all posts',
    },
    tag: {
      description: (tag: string) => `Articles tagged with #${tag}`,
      backHome: '← Back to Home',
    },
  },
  id: {
    nav: {
      skip: 'Lewati ke konten',
      main: 'Menu utama',
      home: 'Beranda',
      search: 'Cari',
      categories: 'Kategori: ',
      follow: 'Ikuti: ',
      admin: 'Admin →',
      pagination: 'Navigasi halaman',
    },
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
    search: {
      title: 'Cari',
      description: 'Cari artikel di seluruh situs.',
      heading: 'Cari Artikel',
      note: 'Catatan: indeks pencarian dibuat otomatis saat',
    },
    static: {
      yourName: 'Nama Anda',
      emailAddress: 'Alamat Email',
      message: 'Pesan Anda',
      sendMessage: 'Kirim Pesan',
    },
    post: {
      by: 'Oleh',
      quickAnswer: 'Ringkasan Cepat:',
      faq: 'Pertanyaan Umum (FAQ)',
      tags: 'Tag: ',
      related: 'Artikel Terkait',
      comments: 'Komentar',
      readMore: 'Baca selengkapnya →',
      backHome: '← Kembali ke Beranda',
    },
    tag: {
      description: (tag: string) => `Artikel dengan tag #${tag}`,
      backHome: '← Kembali ke Beranda',
    },
  },
  zh: {
    nav: {
      skip: '跳到正文',
      main: '主菜单',
      home: '首页',
      search: '搜索',
      categories: '分类：',
      follow: '关注：',
      admin: '管理后台 →',
      pagination: '分页',
    },
    home: {
      title: '最新文章',
      heading: '最新文章',
      empty: '暂无已发布文章。请在以下位置创建',
      older: '更早的文章 →',
    },
    category: {
      title: '分类：',
    },
    archive: {
      title: (page: number) => `文章 - 第 ${page} 页`,
      heading: (page: number) => `最新文章（第 ${page} 页）`,
      newer: '← 较新的文章',
      pageOf: (page: number, last: number) => `第 ${page} 页，共 ${last} 页`,
      older: '更早的文章 →',
    },
    search: {
      title: '搜索',
      description: '搜索本站文章。',
      heading: '搜索文章',
      note: '注意：搜索索引会自动生成，生成命令：',
    },
    static: {
      yourName: '您的姓名',
      emailAddress: '电子邮箱',
      message: '留言内容',
      sendMessage: '发送消息',
    },
    post: {
      by: '作者',
      quickAnswer: '快速摘要：',
      faq: '常见问题 (FAQ)',
      tags: '标签：',
      related: '相关文章',
      comments: '评论',
      readMore: '阅读全文 →',
      backHome: '← 返回文章列表',
    },
    tag: {
      description: (tag: string) => `带有 #${tag} 标签的文章`,
      backHome: '← 返回首页',
    },
  },
} as const;

export function useLabels(lang: Locale) {
  return labels[lang];
}
