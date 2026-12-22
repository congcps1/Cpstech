import Link from 'next/link';
import { notFound, permanentRedirect } from 'next/navigation';
import PostCard from '@/components/PostCard';
import ProductCard from '@/components/ProductCard';
import ContactForm from '@/components/ContactForm';
import Gallery from '@/components/Gallery';
import Pagination from '@/components/Pagination';
import JsonLd from '@/components/JsonLd';
import { extractFaq } from '@/lib/faq';
import {
  getCategories, getCategory, getProduct, getPostProducts, getRelatedPosts, getCategoryFilterCounts, getCategoryProductsPage, getCategoryBrands, getRelatedProducts, getRotatingProducts,
  getPost, getPage, getLatestPosts, getPostCategory, getPostsPage, getRedirect, guessSlug, descendants,
  getAllPageSlugs, getUsedCategorySlugs, isPlainSlug,
} from '@/lib/db';
import { SITE, formatVND, href, CATEGORY_FILTERS, og, absUrl, tw, imgAbs, mainImg, firstImgInHtml, POST_TYPES, isPostTopic } from '@/lib/site';
import PostFilters from '@/components/PostFilters';
import { PER_PAGE } from '@/lib/db';
import { parseQ } from '@/lib/qparams';
import { breadcrumb, product as productLd, article as articleLd , faqPage, itemList } from '@/lib/schema';

export const revalidate = 86400;
export const dynamicParams = true;
// Dựng sẵn mọi trang sản phẩm, danh mục, bài viết khi deploy để trang luôn trả về nhanh (không chờ dựng lần đầu).
// Trang lọc/phân trang (?trang=, ?hang=, ?loai=) vẫn dựng khi có người vào rồi được cache.
// Các đường dẫn đã có trang riêng trong app/ — không để [slug] dựng trùng (trùng /lien-he/ làm Vercel
// mất function của app/lien-he, mỗi lần làm mới cache báo lỗi MODULE_NOT_FOUND).
const RESERVED = new Set(['lien-he', 'tin-tuc', 'video', 'tim-kiem', 'quan-tri', 'api', 'chinh-sach-doi-tra', 'chinh-sach-van-chuyen-doi-tra', 'giai-phap']);

export async function generateStaticParams() {
  // Bản chính: dựng sẵn MỌI trang (danh mục, trang tĩnh, sản phẩm, bài viết – khoảng 870 trang) khi deploy,
  // để cả lần mở đầu tiên sau mỗi lần deploy cũng lấy trang có sẵn (trước 16/12 chỉ dựng sẵn danh mục → SP/bài
  // lần đầu chậm ~3s). Số trang dựng song song bị giới hạn trong next.config (staticGenerationMaxConcurrency)
  // để không dồn tải Supabase. Bản xem trước không dựng sẵn.
  if (process.env.VERCEL_ENV !== 'production') return [];
  const slugs = await getAllPageSlugs();
  return slugs.filter((slug) => !RESERVED.has(slug)).map((slug) => ({ slug, q: [] }));
}

// Icon nét mảnh cho trang sản phẩm / bài viết (thay emoji: mỗi máy vẽ emoji một kiểu).
const ICONS = {
  shield: 'M12 3l7 3v5c0 4.6-3 8.3-7 10-4-1.7-7-5.4-7-10V6l7-3zM9 12l2 2 4-4',
  swap: 'M4 9h13l-3-3M20 15H7l3 3',
  truck: 'M3 6h11v10H3zM14 10h4l3 3v3h-7M7 19a2 2 0 100-4 2 2 0 000 4zM17 19a2 2 0 100-4 2 2 0 000 4z',
  tool: 'M14.5 6.5a4 4 0 015-1l-2.6 2.6 1.9 1.9 2.6-2.6a4 4 0 01-5.3 4.9L9 19.4A2 2 0 116.1 16.5l7.1-7.1a4 4 0 011.3-2.9z',
  cash: 'M3 7h18v10H3zM12 14.5a2.5 2.5 0 100-5 2.5 2.5 0 000 5M6 12h.01M18 12h.01',
  phone: 'M6 3h3l2 5-2.5 1.5a11 11 0 006 6L16 13l5 2v3a3 3 0 01-3 3A15 15 0 013 6a3 3 0 013-3z',
  chat: 'M4 5h16v11H9l-5 4z',
  note: 'M6 3h9l4 4v14H6zM9 11h7M9 15h7',
  tag: 'M3 12V4h8l10 10-8 8L3 12zM7.5 8.5h.01',
};
const Ico = ({ n, s = 20 }) => <svg className="ico" width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={ICONS[n]} /></svg>;

const clean = (s) => { try { return decodeURIComponent(s); } catch { return s; } };
const strip = (h = '') => h.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
const pageNo = (sp) => Math.max(1, Number(sp?.trang) || 1);

const POST_CAT_NAMES = {
  'giai-phap-kiem-soat': 'Giải pháp kiểm soát',
  'khach-hang': 'Khách hàng',
  'tuyen-dung': 'Tuyển dụng',
  'cong-trinh-da-thi-cong': 'Công trình đã thi công',
  'tin-tuc': 'Tin tức',
  'huong-dan-su-dung': 'Hướng dẫn sử dụng',
  'tu-van-chon-mua': 'Tư vấn chọn mua & báo giá',
  'kien-thuc-thiet-bi': 'Kiến thức thiết bị',
};

async function resolve(slug) {
  // Địa chỉ có dấu/ký tự lạ: chỉ tra bảng chuyển hướng, không có thì 404.
  if (!isPlainSlug(slug)) {
    const to = await getRedirect(slug);
    return to ? { type: 'redirect', to } : null;
  }
  // Tra cứu song song thay vì lần lượt (trước đây tới 6 truy vấn nối tiếp cho 1 bài viết).
  const [redirect, cat, product, post, pcat, page] = await Promise.all([
    getRedirect(slug), getCategory(slug), getProduct(slug), getPost(slug), getPostCategory(slug), getPage(slug),
  ]);
  if (redirect) return { type: 'redirect', to: redirect };
  if (cat) return { type: 'category', cat };
  if (product) return { type: 'product', product };
  if (post) return { type: 'post', post };
  if (pcat) return { type: 'postcat', pcat };
  if (page) return { type: 'page', page };
  const guess = await guessSlug(slug);
  if (guess) return { type: 'redirect', to: href(guess) };
  return null;
}

const titleOf = (seo, fallback) => (seo ? { absolute: seo } : fallback);

// Bài viết: ảnh đầu tiên trong bài, không có thì ảnh bìa.
const postImg = (p) => firstImgInHtml(p.content) || imgAbs(p.cover_url);

export async function generateMetadata({ params }) {
  const { slug: raw, q } = await params;
  const { ok, sp } = parseQ(q);
  if (!ok) return { title: 'Không tìm thấy trang', robots: { index: false } };
  const slug = clean(raw);
  const r = await resolve(slug);
  if (!r || r.type === 'redirect') return { title: 'Không tìm thấy trang', robots: { index: false } };
  const n = pageNo(sp);
  const canonical = href(slug) + (n > 1 ? `?trang=${n}` : '');
  const paged = (t) => (n > 1 ? (typeof t === 'object' ? { absolute: `${t.absolute} – Trang ${n}` } : `${t} – Trang ${n}`) : t);

  if (r.type === 'category') {
    const c = r.cat;
    const all = await getCategories();
    const { items, pages } = await getCategoryProductsPage(descendants(all, c.slug), 1, null, null, c.slug);
    if (n > pages) notFound();
    const img = mainImg(items.find((x) => x.image_url || x.images?.length));
    return {
      robots: items.length && !sp?.loai && !sp?.hang ? undefined : { index: false, follow: true },
      title: paged(titleOf(c.seo_title, c.name)),
      description: c.seo_description || c.description || `${c.name} chính hãng tại CPSTECH. Tư vấn, lắp đặt, bảo hành tận nơi. Hotline ${SITE.hotline}.`,
      alternates: { canonical },
      openGraph: og(canonical, { images: img ? [img] : undefined }),
      twitter: tw(img),
    };
  }
  if (r.type === 'product') {
    const p = r.product;
    return {
      title: titleOf(p.seo_title, p.name),
      description: p.seo_description || (p.summary || `${p.name} – chính hãng, đổi mới trong 1 tuần. Liên hệ CPSTECH ${SITE.hotline}.`).slice(0, 300),
      alternates: { canonical },
      openGraph: og(canonical, { images: mainImg(p) ? [mainImg(p)] : undefined }),
      twitter: tw(mainImg(p)),
    };
  }
  if (r.type === 'post') {
    const p = r.post;
    return {
      title: titleOf(p.seo_title, p.title),
      description: p.seo_description || (p.excerpt || '').slice(0, 300),
      alternates: { canonical },
      openGraph: og(canonical, { type: 'article', publishedTime: p.published_at, modifiedTime: p.updated_at || undefined, images: postImg(p) ? [postImg(p)] : undefined }),
      twitter: tw(postImg(p)),
    };
  }
  if (r.type === 'postcat') {
    const c = r.pcat;
    if (n > 1 && n > (await getPostsPage(sp.trang, c.slug, sp.loai)).pages) notFound();
    // Tiêu đề/mô tả lấy từ cps_post_categories.seo_title/seo_description (chat SEO viết); trống thì tạo mặc định.
    const title = paged(titleOf(c.seo_title, c.name));
    const description = c.seo_description || c.description || `${c.name} – bài viết từ CPSTECH, chuyên thiết bị an ninh, máy chấm công, kiểm soát ra vào.`;
    const full = typeof title === 'object' ? title.absolute : `${title} | CPSTECH`;
    return {
      ...(sp?.loai || sp?.hang ? { robots: { index: false, follow: true } } : {}),
      title,
      description,
      alternates: { canonical },
      openGraph: og(canonical, { title: full, description }),
      twitter: { ...tw(), title: full, description },
    };
  }
  const pg = r.page;
  return {
    title: titleOf(pg.seo_title, pg.title),
    description: pg.seo_description || strip(pg.content).slice(0, 300),
    alternates: { canonical },
    openGraph: og(canonical, { images: firstImgInHtml(pg.content) ? [firstImgInHtml(pg.content)] : undefined }),
    twitter: tw(firstImgInHtml(pg.content)),
  };
}

function Breadcrumb({ trail }) {
  return (
    <nav className="breadcrumb" aria-label="Breadcrumb">
      <Link href="/">Trang chủ</Link>
      {trail.map((t) => (
        <span key={t.slug}> / <Link href={href(t.slug)}>{t.name}</Link></span>
      ))}
    </nav>
  );
}

function trailOf(all, slug) {
  const out = [];
  let cur = all.find((c) => c.slug === slug);
  while (cur) { out.unshift(cur); cur = all.find((c) => c.slug === cur.parent_slug); }
  return out;
}

export default async function SlugPage({ params }) {
  const { slug: raw, q } = await params;
  const { ok, sp } = parseQ(q);
  if (!ok) {
    // Link cũ WordPress dạng /bai-viet/ten-anh-dinh-kem/ hoặc /bai-viet/amp/ → chuyển về trang gốc nếu trang gốc tồn tại
    const base = await resolve(clean(raw));
    if (base) permanentRedirect(base.type === 'redirect' ? base.to : href(clean(raw)));
    notFound();
  }
  const slug = clean(raw);
  const r = await resolve(slug);
  if (!r) notFound();
  if (r.type === 'redirect') permanentRedirect(r.to);
  // SP, bài viết, trang tĩnh không có phân trang: ?trang=2 trở lên → về địa chỉ gốc.
  if (pageNo(sp) > 1 && ['product', 'post', 'page'].includes(r.type)) permanentRedirect(href(slug));

  if (r.type === 'category') {
    const [all, used] = await Promise.all([getCategories(), getUsedCategorySlugs()]);
    const { cat } = r;
    // Chỉ hiện danh mục con có sản phẩm (danh mục rỗng bấm vào ra trang trống)
    const children = all.filter((c) => c.parent_slug === cat.slug && (!used.size || descendants(all, c.slug).some((s) => used.has(s))));
    const filters = CATEGORY_FILTERS[cat.slug] || [];
    const filter = filters.find((f) => f.key === sp.loai) || null;
    const catSlugs = descendants(all, cat.slug);
    const base = href(cat.slug);
    // Lọc kết hợp loại + hãng: số đếm của mỗi thanh tính theo lựa chọn ở thanh kia.
    const [brands, brandsIn] = await Promise.all([getCategoryBrands(catSlugs), filter ? getCategoryBrands(catSlugs, filter) : null]);
    const brand = brands.find((b) => b.key === sp.hang) || null;
    const loaiCount = filters.length ? await getCategoryFilterCounts(catSlugs, filters, brand?.name || null) : {};
    const brandN = Object.fromEntries((brandsIn || brands).map((b) => [b.key, b.n]));
    const shownBrands = brands.filter((b) => brandN[b.key] || b.key === brand?.key);
    const qs = (loai, hang) => {
      const p = [loai && `loai=${loai}`, hang && `hang=${hang}`].filter(Boolean).join('&');
      return p ? `${base}?${p}` : base;
    };
    const { items, hasNext, page, pages } = await getCategoryProductsPage(catSlugs, sp.trang, filter, brand?.name || null, cat.slug);
    if (page > pages || page % 1) notFound();
    const trail = trailOf(all, cat.slug);
    const filtered = filter || brand;
    return (
      <div className="container page">
        <JsonLd data={breadcrumb(trail)} />
        {!filtered && <JsonLd data={itemList(cat.name, absUrl(base + (page > 1 ? `?trang=${page}` : '')), items, (page - 1) * PER_PAGE)} />}
        <Breadcrumb trail={trail} />
        <h1>{cat.name}</h1>
        {cat.description && <p className="lead">{cat.description}</p>}
        {children.length > 0 && (
          <div className="chips">
            {children.map((c) => <Link key={c.slug} href={href(c.slug)} className="chip">{c.name}</Link>)}
          </div>
        )}
        {filters.length > 0 && (
          <nav className="filter-bar filter-wrap" aria-label="Lọc sản phẩm">
            <span className="filter-label">Lọc theo loại:</span>
            <Link href={qs(null, brand?.key)} className={`chip ${!filter ? 'chip-on' : ''}`} scroll={false} rel={brand ? 'nofollow' : undefined}>Tất cả</Link>
            {filters.filter((f) => loaiCount[f.key] || filter?.key === f.key).map((f) => (
              <Link key={f.key} href={qs(f.key, brand?.key)} className={`chip ${filter?.key === f.key ? 'chip-on' : ''}`} scroll={false} rel="nofollow">{f.label} <span className="chip-n">{loaiCount[f.key] || 0}</span></Link>
            ))}
          </nav>
        )}
        {brands.length > 1 && (
          <nav className="filter-bar" aria-label="Lọc theo hãng">
            <span className="filter-label">Lọc theo hãng:</span>
            <Link href={qs(filter?.key, null)} className={`chip ${!brand ? 'chip-on' : ''}`} scroll={false} rel={filter ? 'nofollow' : undefined}>Tất cả</Link>
            {shownBrands.map((b) => (
              <Link key={b.key} href={qs(filter?.key, b.key)} className={`chip ${brand?.key === b.key ? 'chip-on' : ''}`} scroll={false} rel="nofollow">
                {b.name} <span className="chip-n">{brandN[b.key] || 0}</span>
              </Link>
            ))}
          </nav>
        )}
        {items.length ? (
          <>
            <h2 className="sr-only">Sản phẩm {[filter?.label || cat.name, brand?.name].filter(Boolean).join(' ')}</h2>
            <div className="product-grid">{items.map((p) => <ProductCard key={p.slug} p={p} />)}</div>
            <Pagination base={qs(filter?.key, brand?.key)} page={page} hasNext={hasNext} pages={pages} />
          </>
        ) : (
          <div className="empty card">
            <p>Danh mục đang được cập nhật sản phẩm. Vui lòng liên hệ để được tư vấn và báo giá.</p>
            <a className="btn" href={`tel:${SITE.hotlineTel}`}>Gọi {SITE.hotline}</a>
          </div>
        )}
        {page === 1 && !filtered && cat.content_html && (
          <section className="card prose cat-content" dangerouslySetInnerHTML={{ __html: cat.content_html }} />
        )}
        {page === 1 && !filtered && Array.isArray(cat.faq) && cat.faq.length > 0 && (
          <section className="card cat-faq">
            <JsonLd data={faqPage(cat.faq)} />
            <h2>Câu hỏi thường gặp về {cat.name.toLowerCase()}</h2>
            {cat.faq.map((f) => (
              <details key={f.q}>
                <summary>{f.q}</summary>
                <div className="prose" dangerouslySetInnerHTML={{ __html: f.a_html || f.a }} />
              </details>
            ))}
          </section>
        )}
      </div>
    );
  }

  if (r.type === 'product') {
    const all = await getCategories();
    const p = r.product;
    const hasSale = p.sale_price && p.price && p.sale_price < p.price;
    // SP liên quan: chỉ lấy trong danh mục con SÂU NHẤT của SP (19/12, anh yêu cầu), vd UNI 607 → khoa-tu-locker-the-tu.
    const depth = (slug) => { let d = 0, c = all.find((x) => x.slug === slug); while (c && c.parent_slug && d < 10) { d++; c = all.find((x) => x.slug === c.parent_slug); } return c ? d : -1; };
    const deepestOf = (x) => [...(x.category_slugs || []), x.category_slug].filter(Boolean).sort((a, b) => depth(b) - depth(a))[0] || x.category_slug;
    const deepest = deepestOf(p);
    let related = await getRelatedProducts(p.slug, deepest);
    let relCat = deepest;
    if (!related.length && deepest !== p.category_slug) { relCat = p.category_slug; related = await getRelatedProducts(p.slug, relCat); }
    related = [...related, ...await getRotatingProducts(p, relCat, deepestOf, related.map((x) => x.slug))];
    const images = p.images?.length ? p.images : p.image_url ? [p.image_url] : [];
    const trail = [...trailOf(all, p.category_slug), { slug: p.slug, name: p.name }];
    return (
      <div className="container page">
        <JsonLd data={productLd(p)} />
        <JsonLd data={{ '@context': 'https://schema.org', '@type': 'WebPage', '@id': absUrl(href(p.slug)) + '#webpage', url: absUrl(href(p.slug)), name: p.name, inLanguage: 'vi', isPartOf: { '@id': absUrl('/#website') }, ...(p.image_url ? { primaryImageOfPage: { '@type': 'ImageObject', url: imgAbs(p.image_url) } } : {}) }} />
        <JsonLd data={breadcrumb(trail)} />
        <JsonLd data={faqPage(extractFaq(p.content))} />
        <Breadcrumb trail={trail} />
        <div className="product-detail">
          <div className="pd-gallery"><Gallery images={images} alt={p.name} /></div>
          <div className="pd-info">
            {p.brand && <span className="brand">{p.brand}</span>}
            <h1>{p.name}</h1>
            <div className="price price-lg">
              {p.discontinued ? <span className="muted">Ngừng kinh doanh</span> : p.sale_price || p.price ? (
                <>
                  <strong>{formatVND(p.sale_price || p.price)}</strong>
                  {hasSale && <del>{formatVND(p.price)}</del>}
                </>
              ) : <strong className="contact-price">Liên hệ báo giá</strong>}
            </div>
            {p.discontinued && (
              <p className="pd-offer"><Ico n="note" s={18} /> <span>Mẫu này đã ngừng kinh doanh. Xem các mẫu đang bán tại{' '}
                <Link href={href(p.category_slug)}>{trail.length > 1 ? trail[trail.length - 2].name : 'danh mục'}</Link> hoặc gọi {SITE.hotline} để được tư vấn mẫu thay thế.</span></p>
            )}
            {!p.discontinued && <p className="pd-offer"><Ico n="tag" s={18} /> <span>Ưu đãi: <strong>Giảm 30% phí lắp đặt</strong> khi mua kèm lắp đặt</span></p>}
            {p.short_html ? <div className="prose short" dangerouslySetInnerHTML={{ __html: p.short_html }} /> : null}
            <div className="hero-cta">
              <a className="btn" href={`tel:${SITE.hotlineTel}`}>Gọi đặt hàng {SITE.hotline}</a>
              <a className="btn btn-zalo" href={SITE.zalo} target="_blank" rel="noopener">Chat Zalo</a>
            </div>
            <div className="card pd-quote">
              <h2 className="h3">Yêu cầu báo giá sản phẩm này</h2>
              <ContactForm productSlug={p.slug} compact />
            </div>
          </div>
          <div className="pd-perks">
            {[
              ['shield', 'Chính hãng 100%', 'Đầy đủ hóa đơn VAT, CO/CQ'],
              ['swap', 'Đổi mới trong 1 tuần', 'Nếu có lỗi của nhà sản xuất'],
              ['truck', 'Giao nhanh 2 giờ', 'Nội thành Hà Nội, TP.HCM; ship toàn quốc'],
              ['tool', 'Lắp đặt tận nơi', 'Kỹ thuật hỗ trợ 24/24'],
              ['cash', 'Kiểm tra rồi thanh toán', 'Xem hàng trước khi trả tiền'],
              ['phone', 'Tư vấn miễn phí', `Hotline/Zalo ${SITE.hotline}`],
            ].map(([i, t, d]) => (
              <div key={t} className="pd-perk">
                <span className="pd-perk-ico" aria-hidden="true"><Ico n={i} /></span>
                <span><strong>{t}</strong><small>{d}</small></span>
              </div>
            ))}
          </div>
        </div>
        {p.content && (
          <section className="card prose">
            <h2>Thông tin chi tiết</h2>
            <div dangerouslySetInnerHTML={{ __html: p.content }} />
          </section>
        )}
        {related.length > 0 && (
          <section className="section-tight">
            <h2 className="section-title">Sản phẩm liên quan</h2>
            <div className="product-grid">{related.map((x) => <ProductCard key={x.slug} p={x} />)}</div>
          </section>
        )}
      </div>
    );
  }

  if (r.type === 'postcat') {
    const c = r.pcat;
    const isType = POST_TYPES.some((t) => t.slug === c.slug);
    if (sp.hang || !isPostTopic(sp.loai) || (sp.loai && !isType)) notFound();
    const { items, hasNext, page, pages } = await getPostsPage(sp.trang, c.slug, sp.loai);
    if (page > pages || page % 1) notFound();
    return (
      <div className="container page">
        <JsonLd data={breadcrumb([{ slug: c.slug, name: c.name }])} />
        <Breadcrumb trail={[{ slug: c.slug, name: c.name }]} />
        <h1>{c.name}</h1>
        {isType && <PostFilters type={c.slug} topic={sp.loai} />}
        {items.length === 0 ? (
          <div className="empty card"><p>{sp.loai ? 'Chưa có bài viết trong nhóm này.' : 'Chuyên mục đang được cập nhật.'}</p></div>
        ) : (
          <>
            <div className="project-grid">{items.map((p) => <PostCard key={p.slug} p={p} excerpt />)}</div>
            <Pagination base={sp.loai ? `${href(c.slug)}?loai=${sp.loai}` : href(c.slug)} page={page} hasNext={hasNext} pages={pages} />
          </>
        )}
      </div>
    );
  }

  if (r.type === 'page') {
    const pg = r.page;
    const hasH1 = /<h1[\s>]/i.test(pg.content || '');
    return (
      <article className="container page narrow">
        <JsonLd data={breadcrumb([{ slug: pg.slug, name: pg.title }])} />
        <Breadcrumb trail={[]} />
        {!hasH1 && <h1>{pg.title}</h1>}
        <div className="prose" dangerouslySetInnerHTML={{ __html: pg.content || '' }} />
        <div className="card" style={{ marginTop: 32 }}>
          <h2 className="h3">Cần tư vấn?</h2>
          <ContactForm compact />
        </div>
      </article>
    );
  }

  const post = r.post;
  const [recsAll, relPosts] = await Promise.all([getPostProducts(post.slug, 4), getRelatedPosts(post.slug, 5)]);
  const recCat = recsAll.find((x) => x.cat_slug);
  const catSlug = post.category_slugs?.[0] || 'tin-tuc';
  const trail = [{ slug: catSlug, name: POST_CAT_NAMES[catSlug] || 'Tin tức' }];
  const fmt = (d) => new Date(d).toLocaleDateString('vi-VN');
  const updated = post.updated_at && fmt(post.updated_at) !== fmt(post.published_at) ? fmt(post.updated_at) : null;
  return (
    <div className="post-bg"><div className="container page">
      <JsonLd data={articleLd(post)} />
      <JsonLd data={breadcrumb([...trail, { slug: post.slug, name: post.title }])} />
      <JsonLd data={faqPage(extractFaq(post.content))} />
      <Breadcrumb trail={trail} />
      <div className="post-layout">
        <article className="card post-main">
          <h1>{post.title}</h1>
          <p className="muted post-meta">
            Đăng ngày <time dateTime={post.published_at}>{fmt(post.published_at)}</time>
            {updated && <> · Cập nhật <time dateTime={post.updated_at}>{updated}</time></>}
          </p>
          <div className="prose" dangerouslySetInnerHTML={{ __html: post.content || '' }} />
          {recsAll.length > 0 && (
            <section className="post-recs" aria-labelledby="sp-lien-quan">
              <div className="post-recs-head">
                <h2 id="sp-lien-quan">Sản phẩm liên quan</h2>
                {recCat && <Link className="post-recs-all" href={href(recCat.cat_slug)}>Xem tất cả {recCat.cat_name.toLowerCase()} ›</Link>}
              </div>
              <div className="product-grid">{recsAll.map((x) => <ProductCard key={x.slug} p={x} />)}</div>
            </section>
          )}
          <div className="post-cta-row">
            <a className="btn" href={`tel:${SITE.hotlineTel}`}><Ico n="phone" s={18} /> Gọi {SITE.hotline}</a>
            <a className="btn btn-zalo" href={SITE.zalo} target="_blank" rel="noopener"><Ico n="chat" s={18} /> Chat Zalo</a>
            <a className="btn btn-ghost-dark" href="#bao-gia"><Ico n="note" s={18} /> Yêu cầu báo giá</a>
          </div>
        </article>
        <aside className="post-side" aria-label="Tư vấn và bài viết liên quan">
          <div className="card side-box side-quote" id="bao-gia">
            <h2 className="side-title">Cần tư vấn giải pháp?</h2>
            <p className="muted">Để lại thông tin, kỹ thuật viên CPSTECH sẽ gọi lại tư vấn và gửi báo giá miễn phí.</p>
            <ContactForm compact sourceNote={`Từ bài viết: ${SITE.url}/${post.slug}/`} />
          </div>
          {relPosts.length > 0 && (
            <nav className="card side-box side-related" aria-label="Bài viết liên quan">
              <h2 className="side-title">Bài viết liên quan</h2>
              <ul>{relPosts.map((x) => <li key={x.slug}><Link href={href(x.slug)}>{x.title.replace(/&#8230;/g, '…').replace(/&#8211;/g, '–')}</Link></li>)}</ul>
            </nav>
          )}
        </aside>
      </div>
    </div></div>
  );
}


