// URL structure mirrors the old WordPress site (cpstech.vn): every page ends with "/".
// Ảnh lưu trên Vercel Blob từ 28/11/2026 (bản gốc vẫn còn trên Supabase Storage).
const STORAGE = 'https://4hahhr1qlrehla11.public.blob.vercel-storage.com/cpstech';

/** @type {import('next').NextConfig} */
const nextConfig = {
  trailingSlash: true,
  // Dựng sẵn ~870 trang khi deploy: mỗi lần chỉ 4 trang song song, lỗi mạng thì thử lại (tránh dồn tải Supabase gói miễn phí).
  experimental: { staticGenerationMaxConcurrency: 4, staticGenerationRetryCount: 2 },
  images: {
    // Chỉ WebP (bỏ AVIF) và ít cỡ ảnh hơn để giảm số lượt biến đổi ảnh (Image Optimization) của Vercel.
    formats: ['image/webp'],
    deviceSizes: [384, 640, 828, 1080, 1200],
    imageSizes: [64, 128, 256],
    remotePatterns: [
      { protocol: 'https', hostname: '4hahhr1qlrehla11.public.blob.vercel-storage.com', pathname: '/**' },
      { protocol: 'https', hostname: 'grrgzgncwzvidwuyycdv.supabase.co', pathname: '/storage/v1/object/public/**' },
    ],
    minimumCacheTTL: 2678400,
  },
  async redirects() {
    return [
      // Old Rank Math / WordPress sitemaps → new sitemap
      { source: '/chinh-sach-doi-tra{/}?', destination: '/chinh-sach-van-chuyen-doi-tra/', permanent: true },
      { source: '/sitemap_index.xml', destination: '/sitemap.xml', permanent: true },
      { source: '/wp-sitemap.xml', destination: '/sitemap.xml', permanent: true },
      { source: '/:name(post|page|product|category|product_cat)-sitemap:n(\\d*).xml', destination: '/sitemap.xml', permanent: true },
      // WordPress pagination: /page/2/ and /<category>/page/2/
      { source: '/page/:n(\\d+){/}?', destination: '/tin-tuc/?trang=:n', permanent: true },
      { source: '/:slug/page/:n(\\d+){/}?', destination: '/:slug/?trang=:n', permanent: true },
      // Chuyên mục / thẻ kiểu WordPress còn trong Google (đang 404)
      { source: '/category/:slug/page/:n(\\d+){/}?', destination: '/:slug/?trang=:n', permanent: true },
      { source: '/category/:slug{/}?', destination: '/:slug/', permanent: true },
      { source: '/tag/:tag/feed{/}?', destination: '/tin-tuc/', permanent: true },
      // RSS feeds
      { source: '/feed{/}?', destination: '/tin-tuc/', permanent: true },
      { source: '/comments/feed{/}?', destination: '/tin-tuc/', permanent: true },
      { source: '/:slug/feed{/}?', destination: '/:slug/', permanent: true },
      // WooCommerce product tags and taxonomies
      { source: '/tu-khoa-san-pham/:tag{/}?', destination: '/', permanent: true },
      { source: '/tu-khoa-san-pham/:tag/page/:n{/}?', destination: '/', permanent: true },
      { source: '/tag/:tag{/}?', destination: '/tin-tuc/', permanent: true },
      { source: '/author/:name{/}?', destination: '/gioi-thieu-cpstech/', permanent: true },
      { source: '/tai-khoan/:path*', destination: '/lien-he/', permanent: true },
      // Đường dẫn kiểu WooCommerce cũ → đường dẫn gốc
      { source: '/danh-muc-san-pham/:a/:b{/}?', destination: '/:b/', permanent: true },
      { source: '/danh-muc-san-pham/:slug{/}?', destination: '/:slug/', permanent: true },
      { source: '/product/:slug{/}?', destination: '/:slug/', permanent: true },
      { source: '/san-pham/:slug{/}?', destination: '/:slug/', permanent: true },
      { source: '/san-pham{/}?', destination: '/', permanent: true },
      { source: '/cua-hang{/}?', destination: '/', permanent: true },
      { source: '/cua-hang/page/:n{/}?', destination: '/', permanent: true },
      { source: '/gio-hang{/}?', destination: '/lien-he/', permanent: true },
      { source: '/thanh-toan{/}?', destination: '/lien-he/', permanent: true },
      // Old media library → Vercel Blob copy
      { source: '/wp-content/uploads/:path*', destination: `${STORAGE}/:path*`, permanent: true },
      { source: '/template/uploads/:path*', destination: `${STORAGE}/:path*`, permanent: true },
    ];
  },
};

export default nextConfig;
