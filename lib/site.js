import { SOLUTIONS } from '@/lib/solutions';
export const SITE = {
  name: 'CPSTECH',
  company: 'Công ty TNHH CPSTECH',
  tagline: 'Chuyên thiết bị an ninh',
  url: process.env.NEXT_PUBLIC_SITE_URL || 'https://cpstech.vn',
  description:
    'CPSTECH cung cấp và lắp đặt máy chấm công, hệ thống kiểm soát ra vào, khóa điện tử thông minh cho gia đình, văn phòng, khách sạn. Chính hãng – đổi mới trong 1 tuần nếu lỗi nhà sản xuất.',
  hotline: '0944.343.868',
  hotlineTel: '0944343868',
  zalo: 'https://zalo.me/0944343868',
  zaloLabel: '0944.343.868',
  email: 'congpv.cps@gmail.com',
  facebook: 'https://www.facebook.com/congnghecps',
  youtube: 'https://www.youtube.com/channel/UC8TArdLmRKi_goKSN3oxInA',
  payment: 'Nhận thanh toán: tiền mặt khi nhận hàng, chuyển khoản ngân hàng.',
  hours: 'Thứ 2 – Chủ nhật: 8:30–12:00, 14:00–17:30 · Hỗ trợ kỹ thuật 24/24',
  offices: [
    { city: 'Hà Nội', address: 'Tòa N01, 87 Lĩnh Nam, Vĩnh Tuy, Hà Nội', phone: '0944.343.868', tel: '0944343868', email: 'congpv.cps@gmail.com',
      // Hồ sơ Google Maps (Google Business Profile) "Công ty TNHH đầu tư công nghệ CPS" — đã trỏ về cpstech.vn
      map: {
        url: 'https://maps.google.com/?cid=1029725606607733582',
        embed: 'https://maps.google.com/maps?q=C%C3%B4ng%20ty%20TNHH%20%C4%91%E1%BA%A7u%20t%C6%B0%20c%C3%B4ng%20ngh%E1%BB%87%20CPS@20.9892801,105.8661824&hl=vi&z=16&output=embed',
        dir: 'https://www.google.com/maps/dir/?api=1&destination=20.9892801,105.8661824',
        lat: 20.9892801, lng: 105.8661824,
      } },
    { city: 'TP. Hồ Chí Minh', address: '821 An Dương Vương, Phường Phú Lâm, TP.HCM', phone: '0931.783.111', tel: '0931783111', email: 'kinhdoanh1.cps@gmail.com' },
  ],
};

// Danh mục con chỉ gồm những danh mục đang có sản phẩm (danh mục rỗng bị noindex).
const c = (slug, label, children) => ({ href: `/${slug}/`, label, ...(children ? { children } : {}) });
// Bộ lọc trong trang danh mục (?loai=key). `loai`: lọc theo cột cps_products.loai (trigger DB tự gán theo tên);
// `all`/`none`: lọc theo tên sản phẩm (ilike của PostgREST).
// Lọc theo loại máy cho 6 trang hãng máy chấm công (18/12, anh duyệt) – theo tên sản phẩm.
const TA_TYPES = [
  { key: 'khuon-mat', label: 'Khuôn mặt', all: ['*khuôn mặt*'] },
  { key: 'van-tay', label: 'Vân tay', all: ['*vân tay*'], none: ['*khuôn mặt*'] },
  { key: 'the-cam-ung', label: 'Thẻ cảm ứng', all: ['*thẻ*'], none: ['*vân tay*', '*khuôn mặt*', '*thẻ giấy*'] },
  { key: 'the-giay', label: 'Thẻ giấy', all: ['*thẻ giấy*'] },
  { key: 'kiem-soat-cua', label: 'Kiểm soát cửa', all: ['*kiểm soát*'] },
];
export const CATEGORY_FILTERS = {
  ...Object.fromEntries(['ronald-jack', 'zkteco', 'suprema', 'soyal', 'virdi', 'wise-eye'].map((h) => [`may-cham-cong-${h}`, TA_TYPES])),
  'phu-kien-kiem-soat-ra-vao': [
    { key: 'khoa-tha-chot', label: 'Khóa thả chốt', loai: 'tha-chot' },
    { key: 'khoa-hut-nam-cham', label: 'Khóa hút nam châm', loai: 'nam-cham' },
    { key: 'nut-bam', label: 'Nút bấm', loai: 'nut-bam' },
    { key: 'tu-nguon', label: 'Tủ nguồn', loai: 'nguon' },
    { key: 'khoa-lay-dien', label: 'Khóa lẫy điện', loai: 'lay-dien' },
    { key: 'phu-kien-khac', label: 'Phụ kiện khác', loai: 'khac' },
  ],
};

// Menu dự phòng: chỉ dùng khi không đọc được bảng cps_categories (menu thật dựng ở lib/db.js → getMainMenu).
// Menu "Giải pháp": 6 trang giải pháp theo công trình (lib/solutions.js)
export const SOLUTION_MENU = SOLUTIONS.map((x) => ({ href: `/giai-phap/${x.slug}/`, label: x.name }));

export const MAIN_MENU = [
  { href: '/may-cham-cong/', label: 'Máy chấm công', children: [
    c('may-cham-cong-bang-van-tay', 'Máy chấm công vân tay'),
    c('may-cham-cong-bang-khuon-mat', 'Máy chấm công khuôn mặt'),
    c('may-cham-cong-bang-the', 'Máy chấm công thẻ từ'),
    c('may-cham-cong-kiem-soat-ra-vao-cua', 'Máy chấm công kiểm soát cửa'),
    c('may-cham-cong-ronald-jack', 'Máy chấm công Ronald Jack'),
    c('may-cham-cong-wise-eye', 'Máy chấm công Wise Eye'),
    c('may-cham-cong-zkteco', 'Máy chấm công ZKTeco'),
    c('may-cham-cong-suprema', 'Máy chấm công Suprema'),
    c('may-cham-cong-virdi', 'Máy chấm công Virdi'),
    c('may-cham-cong-soyal', 'Máy chấm công Soyal'),
    c('phu-kien-may-cham-cong', 'Phụ kiện máy chấm công'),
  ] },
  { href: '/he-thong-thiet-bi-kiem-soat-ra-vao/', label: 'Kiểm soát ra vào', children: [
    c('kiem-soat-cua-ra-vao', 'Kiểm soát cửa ra vào', [
      c('kiem-soat-cua-ra-vao-bang-the', 'Kiểm soát cửa bằng thẻ'),
      c('kiem-soat-cua-bang-van-tay', 'Kiểm soát cửa bằng vân tay'),
      c('he-thong-kiem-soat-ra-vao-khuon-mat', 'Kiểm soát cửa bằng khuôn mặt'),
      c('phu-kien-kiem-soat-ra-vao', 'Khóa thả chốt, khóa nam châm & phụ kiện'),
    ]),
    c('kiem-soat-an-ninh-cong', 'Kiểm soát an ninh cổng', [
      c('tripod-barrier', 'Tripod barrier'),
    ]),
    c('kiem-soat-thang-may', 'Kiểm soát thang máy'),
    c('bo-dieu-khien-chung-tam', 'Bộ điều khiển trung tâm'),
  ] },
  { href: '/khoa-dien-tu-thong-minh/', label: 'Khóa điện tử', children: [
    c('khoa-cua-bang-van-tay', 'Khóa cửa vân tay'),
    c('khoa-cua-go', 'Khóa điện tử cửa gỗ'),
    c('khoa-cua-sat', 'Khóa cửa cổng sắt – cửa thép'),
    c('khoa-cua-kinh', 'Khóa cửa kính'),
    c('khoa-khuon-mat', 'Khóa điện tử khuôn mặt'),
    c('khoa-khach-san', 'Khóa khách sạn'),
    c('khoa-tu-ca-nhan-locker-thong-minh', 'Khóa tủ locker – khóa tủ đồ', [
      c('khoa-tu-locker-the-tu', 'Khóa tủ locker thẻ từ'),
      c('khoa-tu-locker-ma-so', 'Khóa tủ locker mã số'),
      c('vong-deo-tay-the-tu', 'Vòng đeo tay thẻ từ'),
    ]),
  ] },
  { href: '/#giai-phap', label: 'Giải pháp', children: SOLUTION_MENU },
  { href: '/tin-tuc/', label: 'Tin tức' },
  { href: '/video/', label: 'Video' },
  { href: '/lien-he/', label: 'Liên hệ' },
];

// Mục cấp 1 của menu. `cat`: danh mục gốc trong cps_categories — danh mục con đọc từ bảng (parent_slug),
// sắp theo cột sort, tự ẩn danh mục chưa có sản phẩm đã đăng. Mục không có `cat` là trang tĩnh.
export const MENU_ROOTS = [
  { href: '/may-cham-cong/', label: 'Máy chấm công', cat: 'may-cham-cong' },
  { href: '/he-thong-thiet-bi-kiem-soat-ra-vao/', label: 'Kiểm soát ra vào', cat: 'he-thong-thiet-bi-kiem-soat-ra-vao' },
  { href: '/khoa-dien-tu-thong-minh/', label: 'Khóa điện tử', cat: 'khoa-dien-tu-thong-minh' },
  // 16/12 (anh duyệt): "Phần mềm" (chỉ 1 SP) thay bằng "Giải pháp" → 6 trang /giai-phap/. Link /phan-mem/ chuyển xuống chân trang.
  { href: '/#giai-phap', label: 'Giải pháp', children: SOLUTION_MENU },
  { href: '/tin-tuc/', label: 'Tin tức' },
  { href: '/video/', label: 'Video' },
  { href: '/lien-he/', label: 'Liên hệ' },
];

// Nhãn ngắn trong menu (giữ đúng chữ của link menu cũ để không đổi anchor text).
// Danh mục không có ở đây thì menu dùng tên trong cps_categories.
export const MENU_LABELS = {
  'may-cham-cong-bang-khuon-mat': 'Máy chấm công khuôn mặt',
  'may-cham-cong-bang-the': 'Máy chấm công thẻ từ',
  'may-cham-cong-kiem-soat-ra-vao-cua': 'Máy chấm công kiểm soát cửa',
  'khoa-cua-bang-van-tay': 'Khóa cửa vân tay',
  'khoa-cua-sat': 'Khóa cửa cổng sắt – cửa thép',
  'khoa-tu-ca-nhan-locker-thong-minh': 'Khóa tủ locker – khóa tủ đồ',
};

export const formatVND = (n) =>
  n == null ? null : new Intl.NumberFormat('vi-VN').format(n) + '₫';

// Every internal URL ends with "/" (same as the old WordPress site).
export const href = (slug) => (slug ? `/${String(slug).replace(/^\/+|\/+$/g, '')}/` : '/');
export const absUrl = (path = '/') => SITE.url.replace(/\/$/, '') + path;

// Titles/descriptions Google already shows for cpstech.vn (from Rank Math), kept verbatim.
export const STATIC_SEO = {
  home: {
    title: 'Khóa cửa thông minh, khóa tủ locker, kiểm soát ra vào | CPSTECH',
    description: 'Khóa cửa thông minh tích hợp hệ thống kiểm soát ra vào tự động, hiện đại – an ninh, tiết kiệm chi phí cho gia đình, văn phòng, khách sạn',
  },
  shop: { title: 'Sản phẩm', description: 'Sản phẩm Archive - CPSTECH - CHUYÊN THIẾT BỊ AN NINH' },
  news: { title: 'Tin tức – CPSTECH – CHUYÊN THIẾT BỊ AN NINH', description: 'Tin tức, hướng dẫn sử dụng máy chấm công, khóa vân tay, hệ thống kiểm soát ra vào từ CPSTECH.' },
  contact: {
    title: 'Liên hệ CPSTECH - Tư vấn, báo giá kiểm soát ra vào',
    description: 'Liên hệ CPSTECH ngay để được tư vấn, khảo sát và báo giá giải pháp kiểm soát ra vào chuyên nghiệp. Hỗ trợ nhanh qua hotline 0944.343.868.',
  },
};

// Open Graph chung. Next.js không gộp openGraph của trang con với layout, nên mọi trang dùng hàm này
// để luôn có og:url (trùng canonical), og:site_name, og:locale.
export const BASE_OG = { siteName: 'CPSTECH', locale: 'vi_VN', type: 'website', images: ['/og-default.png'] };
// Link ảnh gốc tuyệt đối (Blob giữ nguyên; đường dẫn tương đối thì thêm tên miền). Không dùng /_next/image.
export const imgAbs = (u) => (!u ? null : /^https?:\/\//.test(u) ? u : u.startsWith('//') ? 'https:' + u : absUrl(u.startsWith('/') ? u : '/' + u));
export const mainImg = (p) => imgAbs(p?.image_url || p?.images?.[0]);
export const firstImgInHtml = (html) => {
  const m = String(html || '').match(/<img[^>]+src=["']([^"']+)["']/i);
  return m && !/^data:/.test(m[1]) ? imgAbs(m[1]) : null;
};
// twitter:image đi cùng og:image (Next.js không tự lấy og cho twitter khi layout đã đặt twitter.images).
export const tw = (img) => ({ card: 'summary_large_image', images: [img || '/og-default.png'] });
export const og = (url, extra = {}) => ({ ...BASE_OG, ...extra, url, images: extra.images || BASE_OG.images });

// Bộ lọc trang Tin tức (15/12): hàng 1 = loại bài (mỗi loại là 1 chuyên mục có URL thật, được index),
// hàng 2 = nhóm sản phẩm (?loai=, noindex để không sinh trang trùng).
export const POST_TYPES = [
  { slug: null, name: 'Tất cả', path: '/tin-tuc/' },
  { slug: 'cong-trinh-da-thi-cong', name: 'Công trình thực tế' },
  { slug: 'huong-dan-su-dung', name: 'Hướng dẫn sử dụng' },
  { slug: 'tu-van-chon-mua', name: 'Tư vấn chọn mua & báo giá' },
  { slug: 'kien-thuc-thiet-bi', name: 'Kiến thức thiết bị' },
];
export const POST_TOPICS = [
  { slug: 'khoa-cua-dien-tu', name: 'Khóa cửa điện tử' },
  { slug: 'khoa-tu-locker', name: 'Khóa tủ locker' },
  { slug: 'kiem-soat-ra-vao', name: 'Kiểm soát ra vào' },
  { slug: 'may-cham-cong', name: 'Máy chấm công' },
  { slug: 'khoa-khach-san', name: 'Khóa khách sạn' },
  { slug: 'cong-xoay-thang-may', name: 'Cổng xoay & thang máy' },
];
export const isPostTopic = (t) => !t || POST_TOPICS.some((x) => x.slug === t);
