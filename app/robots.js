import { SITE } from '@/lib/site';

export default function robots() {
  return {
    rules: [
      { userAgent: '*', allow: '/', disallow: ['/quan-tri/', '/api/'] },
      // Bot lấy dữ liệu AI của Meta và Baidu: không đem khách hay thứ hạng, tốn tài nguyên (anh Công duyệt 11/12/2026).
      // Không đụng Googlebot, Bingbot, AhrefsBot, SemrushBot, facebookexternalhit (ảnh xem trước khi chia sẻ link).
      { userAgent: ['meta-externalagent', 'meta-webindexer', 'Baiduspider'], disallow: '/' },
      // Ahrefs, Semrush: vẫn cho quét (anh dùng để theo dõi web) nhưng chậm lại, tối đa ~20 trang/phút (13/12/2026).
      { userAgent: ['AhrefsBot', 'AhrefsSiteAudit', 'SemrushBot'], allow: '/', disallow: ['/quan-tri/', '/api/'], crawlDelay: 3 },
    ],
    sitemap: `${SITE.url.replace(/\/$/, '')}/sitemap.xml`,
  };
}
