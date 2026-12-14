import { SITE, absUrl, href, mainImg } from '@/lib/site';
import { plain } from '@/lib/faq';

const strip = (h = '') => h.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();

export const organization = () => ({
  '@context': 'https://schema.org',
  '@type': 'Organization',
  '@id': absUrl('/#organization'),
  name: 'CPSTECH',
  legalName: SITE.company,
  url: absUrl('/'),
  logo: absUrl('/logo-cpstech.png'),
  email: SITE.email,
  telephone: SITE.hotline,
  sameAs: [SITE.facebook, SITE.youtube],
  department: SITE.offices.map((o) => ({
    '@type': 'Store',
    name: `CPSTECH ${o.city}`,
    telephone: o.phone,
    email: o.email,
    address: { '@type': 'PostalAddress', streetAddress: o.address, addressCountry: 'VN' },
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

// Giao hàng và đổi trả theo chính sách đã khai trong Merchant Center (/chinh-sach-doi-tra/).
const shippingDetails = {
  '@type': 'OfferShippingDetails',
  shippingRate: { '@type': 'MonetaryAmount', value: 30000, currency: 'VND' },
  shippingDestination: { '@type': 'DefinedRegion', addressCountry: 'VN' },
  deliveryTime: {
    '@type': 'ShippingDeliveryTime',
    handlingTime: { '@type': 'QuantitativeValue', minValue: 0, maxValue: 1, unitCode: 'DAY' },
    transitTime: { '@type': 'QuantitativeValue', minValue: 1, maxValue: 4, unitCode: 'DAY' },
  },
};
const returnPolicy = {
  '@type': 'MerchantReturnPolicy',
  applicableCountry: 'VN',
  returnPolicyCategory: 'https://schema.org/MerchantReturnFiniteReturnWindow',
  merchantReturnDays: 7,
  returnMethod: 'https://schema.org/ReturnByMail',
  // Chỉ nhận đổi trả hàng lỗi của nhà sản xuất (miễn phí với hàng lỗi)
  itemDefectReturnFees: 'https://schema.org/FreeReturn',
  returnFees: 'https://schema.org/FreeReturn',
  merchantReturnLink: absUrl('/chinh-sach-doi-tra/'),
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
      availability: 'https://schema.org/InStock',
      itemCondition: 'https://schema.org/NewCondition',
      seller: { '@type': 'Organization', '@id': absUrl('/#organization'), name: 'CÔNG TY TNHH CPSTECH' },
      shippingDetails,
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
