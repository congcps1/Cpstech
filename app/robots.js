import { SITE } from '@/lib/site';

export default function robots() {
  return {
    rules: [
      { userAgent: '*', allow: '/', disallow: ['/quan-tri/', '/api/'] },
      // Bot lấy dữ liệu AI của Meta và Baidu: không đem khách hay thứ hạng, tốn tài nguyên (anh Công duyệt 11/12/2026).
      // Không đụng Googlebot, Bingbot, AhrefsBot, SemrushBot, facebookexternalhit (ảnh xem trước khi chia sẻ link).
      { userAgent: ['meta-externalagent', 'meta-webindexer', 'Baiduspider'], disallow: '/' },
    ],
    sitemap: `${SITE.url.replace(/\/$/, '')}/sitemap.xml`,
  };
}
