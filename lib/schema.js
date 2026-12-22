import { SITE, absUrl, href, mainImg } from '@/lib/site';
import { plain } from '@/lib/faq';

const strip = (h = '') => h.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();

const ORG_ALT = ['CPSTECH', 'Công ty TNHH Đầu tư Công nghệ CPS'];
const orgSameAs = () => [SITE.facebook, SITE.youtube, ...SITE.offices.filter((o) => o.map).map((o) => o.map.url)];

// Rút gọn, in ở layout chung cho mọi trang (cùng @id với bản đầy đủ ở trang chủ / liên hệ)
export const organizationBrief = () => ({
  '@context': 'https://schema.org',
  '@type': 'Organization',
  '@id': absUrl('/#organization'),
  name: 'CPSTECH',
  alternateName: ORG_ALT,
  legalName: SITE.company,
  url: absUrl('/'),
  logo: absUrl('/logo-cpstech.png'),
  telephone: SITE.hotline,
  sameAs: orgSameAs(),
});

export const organization = () => ({
  '@context': 'https://schema.org',
  '@type': 'Organization',
  '@id': absUrl('/#organization'),
  name: 'CPSTECH',
  alternateName: ORG_ALT,
  legalName: SITE.company,
  url: absUrl('/'),
  logo: absUrl('/logo-cpstech.png'),
  email: SITE.email,
  telephone: SITE.hotline,
  sameAs: orgSameAs(),
  department: SITE.offices.map((o) => ({
    '@type': 'Store',
    name: `CPSTECH ${o.city}`,
    telephone: o.phone,
    email: o.email,
    address: { '@type': 'PostalAddress', streetAddress: o.address, addressCountry: 'VN' },
    ...(o.map ? { geo: { '@type': 'GeoCoordinates', latitude: o.map.lat, longitude: o.map.lng }, hasMap: o.map.url } : {}),
    openingHoursSpecification: [
      { '@type': 'OpeningHoursSpecification', dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'], opens: '08:30', closes: '12:00' },
      { '@type': 'OpeningHoursSpecification', dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'], opens: '14:00', closes: '17:30' },
    ],
  })),
});

export const website = () => ({
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  '@id': absUrl('/#website'),
  url: absUrl('/'),
  name: 'CPSTECH',
  inLanguage: 'vi',
  publisher: { '@id': absUrl('/#organization') },
  potentialAction: {
    '@type': 'SearchAction',
    target: { '@type': 'EntryPoint', urlTemplate: absUrl('/tim-kiem/') + '?q={search_term_string}' },
    'query-input': 'required name=search_term_string',
  },
});

export const breadcrumb = (trail) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: [{ name: 'Trang chủ', slug: '' }, ...trail].map((t, i) => ({
    '@type': 'ListItem',
    position: i + 1,
    name: t.name,
    item: absUrl(href(t.slug)),
  })),
});

// Mã model lấy từ tên sản phẩm (bảng chưa có cột mã riêng): từ đầu tiên có cả chữ và số, hoặc số từ 3 chữ số,
// bỏ đơn vị (280kg, 12V, 3A…) và cấp chống nước (IP68). Không chắc chắn thì không khai báo.
const UNIT = /^\(?(\d{1,3}([.,]\d+)?(kg|v|vdc|vac|a|ah|mm|cm|m|g|w|mhz|khz|ghz|gb|mb|inch|in|k|mah|s|p)|\d{1,2})\)?$/i;
export function modelCode(name = '') {
  for (const raw of String(name).split(/\s+/)) {
    let t = raw.replace(/^[(\[]+/, '').replace(/[,.;:\]]+$/, '');
    if (!t.includes('(')) t = t.replace(/\)+$/, '');
    if (t.length < 2 || t.length > 30) continue;
    if (/^ip\d+$/i.test(t) || /^\d+v/i.test(t) || UNIT.test(t)) continue;
    const hasD = /\d/.test(t), hasL = /[A-Za-z]/.test(t);
    if ((hasD && hasL && /^[A-Za-z0-9][A-Za-z0-9\-\/.()+]*$/.test(t) && /[A-Z]|\d[a-z]?$/.test(t)) || /^\d{3,}[A-Za-z]?$/.test(t)) return t;
  }
  return null;
}

// Giao hàng (chính sách 15/12/2026): đơn từ 500.000đ miễn phí, dưới 500.000đ phí 30.000đ; toàn quốc,
// xử lý 0–1 ngày, giao 1–5 ngày. Dùng chung cho JSON-LD sản phẩm và nguồn cấp Merchant Center.
export const FREE_SHIP_FROM = 500000;
export const SHIP_FEE = 30000;
export const SHIP_DAYS = { handlingMin: 0, handlingMax: 1, transitMin: 1, transitMax: 5 };
export const shipFee = (price) => (Number(price) >= FREE_SHIP_FROM ? 0 : SHIP_FEE);
const shippingDetails = (price) => ({
  '@type': 'OfferShippingDetails',
  shippingRate: { '@type': 'MonetaryAmount', value: shipFee(price), currency: 'VND' },
  shippingDestination: { '@type': 'DefinedRegion', addressCountry: 'VN' },
  deliveryTime: {
    '@type': 'ShippingDeliveryTime',
    handlingTime: { '@type': 'QuantitativeValue', minValue: SHIP_DAYS.handlingMin, maxValue: SHIP_DAYS.handlingMax, unitCode: 'DAY' },
    transitTime: { '@type': 'QuantitativeValue', minValue: SHIP_DAYS.transitMin, maxValue: SHIP_DAYS.transitMax, unitCode: 'DAY' },
  },
});
// Chính sách đổi trả (16/12/2026): 7 ngày, gửi trả qua bưu điện; lỗi NSX/giao sai đổi miễn phí;
// trả không lý do hoàn 85% (phí 15%), khách chịu phí gửi trả.
export const RETURN_POLICY_PATH = '/chinh-sach-van-chuyen-doi-tra/';
const returnPolicy = {
  '@type': 'MerchantReturnPolicy',
  applicableCountry: 'VN',
  returnPolicyCategory: 'https://schema.org/MerchantReturnFiniteReturnWindow',
  merchantReturnDays: 7,
  returnMethod: 'https://schema.org/ReturnByMail',
  restockingFee: 15,
  itemDefectReturnFees: 'https://schema.org/FreeReturn',
  customerRemorseReturnFees: 'https://schema.org/ReturnFeesCustomerResponsibility',
  merchantReturnLink: absUrl(RETURN_POLICY_PATH),
};

export const product = (p) => {
  const price = Number(p.sale_price || p.price) || 0;
  const image = p.images?.length ? p.images : p.image_url ? [p.image_url] : undefined;
  if (!image) return null; // Merchant listing bắt buộc có ảnh
  // Google yêu cầu Product phải có offers (hoặc đánh giá). SP chưa có giá ("Liên hệ") thì không khai báo Product/Offer.
  if (!price) return null;
  const url = absUrl(href(p.slug));
  const model = modelCode(p.name);
  const ownBrand = !p.brand || /cpstech/i.test(p.brand);
  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: p.name,
    url,
    image,
    description: strip(p.seo_description || p.summary || p.content || '').slice(0, 500) || undefined,
    sku: model || `cps-${p.id}`,
    mpn: model && !ownBrand ? model : undefined,
    brand: p.brand ? { '@type': 'Brand', name: p.brand } : undefined,
    offers: {
      '@type': 'Offer',
      url,
      priceCurrency: 'VND',
      price,
      availability: p.discontinued ? 'https://schema.org/Discontinued' : 'https://schema.org/InStock',
      itemCondition: 'https://schema.org/NewCondition',
      seller: { '@id': absUrl('/#organization') },
      shippingDetails: shippingDetails(price),
      hasMerchantReturnPolicy: returnPolicy,
    },
  };
};

export const article = (post) => ({
  '@context': 'https://schema.org',
  '@type': 'BlogPosting',
  headline: post.title,
  url: absUrl(href(post.slug)),
  mainEntityOfPage: absUrl(href(post.slug)),
  image: post.cover_url ? [post.cover_url] : undefined,
  datePublished: post.published_at,
  dateModified: post.updated_at || post.published_at,
  author: { '@type': 'Organization', name: 'CPSTECH', url: absUrl('/') },
  publisher: { '@id': absUrl('/#organization') },
  inLanguage: 'vi',
});

// FAQPage: câu hỏi và trả lời dạng text thuần (bỏ thẻ HTML nếu có).
export const faqPage = (faq) => {
  const items = (Array.isArray(faq) ? faq : [])
    .map((f) => ({ q: plain(f?.q), a: plain(f?.a || f?.a_html) }))
    .filter((f) => f.q && f.a);
  return items.length
    ? {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: items.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
      }
    : null;
};

// Danh sách sản phẩm trên trang danh mục (đúng thứ tự và vị trí đang hiển thị).
export const itemList = (name, url, products, offset = 0) =>
  products?.length
    ? {
        '@context': 'https://schema.org',
        '@type': 'ItemList',
        name,
        url,
        numberOfItems: products.length,
        itemListElement: products.map((p, i) => ({
          '@type': 'ListItem',
          position: offset + i + 1,
          url: absUrl(href(p.slug)),
          name: p.name,
          ...(mainImg(p) ? { image: mainImg(p) } : {}),
        })),
      }
    : null;
