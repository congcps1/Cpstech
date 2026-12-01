import Image from 'next/image';
import Link from 'next/link';
import { notFound, permanentRedirect } from 'next/navigation';
import PostCard from '@/components/PostCard';
import ProductCard from '@/components/ProductCard';
import ContactForm from '@/components/ContactForm';
import Gallery from '@/components/Gallery';
import Pagination from '@/components/Pagination';
import JsonLd from '@/components/JsonLd';
import {
  getCategories, getCategory, getProduct, getPostProducts, getCategoryProductsPage, getCategoryBrands, getRelatedProducts,
  getPost, getPage, getLatestPosts, getPostCategory, getPostsPage, getRedirect, guessSlug, descendants,
  getAllPageSlugs,
} from '@/lib/db';
import { SITE, formatVND, href, CATEGORY_FILTERS, og, absUrl } from '@/lib/site';
import { PER_PAGE } from '@/lib/db';
import { parseQ } from '@/lib/qparams';
import { breadcrumb, product as productLd, article as articleLd , faqPage, itemList } from '@/lib/schema';

export const revalidate = 3600;
export const dynamicParams = true;
// Dựng sẵn mọi trang sản phẩm, danh mục, bài viết khi deploy để trang luôn trả về nhanh (không chờ dựng lần đầu).
// Trang lọc/phân trang (?trang=, ?hang=, ?loai=) vẫn dựng khi có người vào rồi được cache.
export async function generateStaticParams() {
  const slugs = await getAllPageSlugs();
  return slugs.map((slug) => ({ slug, q: [] }));
}

const clean = (s) => { try { return decodeURIComponent(s); } catch { return s; } };
const strip = (h = '') => h.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
const pageNo = (sp) => Math.max(1, Number(sp?.trang) || 1);

const POST_CAT_NAMES = {
  'giai-phap-kiem-soat': 'Giải pháp kiểm soát',
  'khach-hang': 'Khách hàng',
  'tuyen-dung': 'Tuyển dụng',
  'cong-trinh-da-thi-cong': 'Công trình đã thi công',
  'tin-tuc': 'Tin tức',
};

async function resolve(slug) {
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
    const { items } = await getCategoryProductsPage(descendants(all, c.slug), 1);
    return {
      robots: items.length && !sp?.loai && !sp?.hang ? undefined : { index: false, follow: true },
      title: paged(titleOf(c.seo_title, c.name)),
      description: c.seo_description || c.description || `${c.name} chính hãng tại CPSTECH. Tư vấn, lắp đặt, bảo hành tận nơi. Hotline ${SITE.hotline}.`,
      alternates: { canonical },
      openGraph: og(canonical),
    };
  }
  if (r.type === 'product') {
    const p = r.product;
    return {
      title: titleOf(p.seo_title, p.name),
      description: p.seo_description || (p.summary || `${p.name} – chính hãng, đổi mới trong 1 tuần. Liên hệ CPSTECH ${SITE.hotline}.`).slice(0, 300),
      alternates: { canonical },
      openGraph: og(canonical, { images: p.image_url ? [p.image_url] : undefined }),
    };
  }
  if (r.type === 'post') {
    const p = r.post;
    return {
      title: titleOf(p.seo_title, p.title),
      description: p.seo_description || (p.excerpt || '').slice(0, 300),
      alternates: { canonical },
      openGraph: og(canonical, { type: 'article', publishedTime: p.published_at, modifiedTime: p.updated_at || undefined, images: p.cover_url ? [p.cover_url] : undefined }),
    };
  }
  if (r.type === 'postcat') {
    const c = r.pcat;
    return {
      title: paged(titleOf(c.seo_title, c.name)),
      description: c.seo_description || c.description || `${c.name} – bài viết từ CPSTECH, chuyên thiết bị an ninh, máy chấm công, kiểm soát ra vào.`,
      alternates: { canonical },
      openGraph: og(canonical),
    };
  }
  const pg = r.page;
  return {
    title: titleOf(pg.seo_title, pg.title),
    description: pg.seo_description || strip(pg.content).slice(0, 300),
    alternates: { canonical },
    openGraph: og(canonical),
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

  if (r.type === 'category') {
    const all = await getCategories();
    const { cat } = r;
    const children = all.filter((c) => c.parent_slug === cat.slug);
    const filters = CATEGORY_FILTERS[cat.slug] || [];
    const filter = filters.find((f) => f.key === sp.loai) || null;
    const catSlugs = descendants(all, cat.slug);
    const brands = await getCategoryBrands(catSlugs);
    const brand = brands.find((b) => b.key === sp.hang) || null;
    const { items, hasNext, page, pages } = await getCategoryProductsPage(catSlugs, sp.trang, filter, brand?.name || null);
    const trail = trailOf(all, cat.slug);
    const base = href(cat.slug);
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
          <nav className="filter-bar" aria-label="Lọc sản phẩm">
            <span className="filter-label">Lọc theo loại:</span>
            <Link href={base} className={`chip ${!filter ? 'chip-on' : ''}`} scroll={false}>Tất cả</Link>
            {filters.map((f) => (
              <Link key={f.key} href={`${base}?loai=${f.key}`} className={`chip ${filter?.key === f.key ? 'chip-on' : ''}`} scroll={false} rel="nofollow">{f.label}</Link>
            ))}
          </nav>
        )}
        {brands.length > 1 && (
          <nav className="filter-bar" aria-label="Lọc theo hãng">
            <span className="filter-label">Lọc theo hãng:</span>
            <Link href={base} className={`chip ${!brand ? 'chip-on' : ''}`} scroll={false}>Tất cả</Link>
            {brands.map((b) => (
              <Link key={b.key} href={`${base}?hang=${b.key}`} className={`chip ${brand?.key === b.key ? 'chip-on' : ''}`} scroll={false} rel="nofollow">
                {b.name} <span className="chip-n">{b.n}</span>
              </Link>
            ))}
          </nav>
        )}
        {items.length ? (
          <>
            <h2 className="sr-only">Sản phẩm {brand ? `${cat.name} ${brand.name}` : filter ? filter.label : cat.name}</h2>
            <div className="product-grid">{items.map((p) => <ProductCard key={p.slug} p={p} />)}</div>
            <Pagination base={brand ? `${base}?hang=${brand.key}` : filter ? `${base}?loai=${filter.key}` : base} page={page} hasNext={hasNext} pages={pages} />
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
    const related = await getRelatedProducts(p.slug, p.category_slug);
    const images = p.images?.length ? p.images : p.image_url ? [p.image_url] : [];
    const trail = [...trailOf(all, p.category_slug), { slug: p.slug, name: p.name }];
    return (
      <div className="container page">
        <JsonLd data={productLd(p)} />
        <JsonLd data={breadcrumb(trail)} />
        <Breadcrumb trail={trail} />
        <div className="product-detail">
          <div className="pd-gallery"><Gallery images={images} alt={p.name} /></div>
          <div className="pd-info">
            {p.brand && <span className="brand">{p.brand}</span>}
            <h1>{p.name}</h1>
            <div className="price price-lg">
              {p.sale_price || p.price ? (
                <>
                  <strong>{formatVND(p.sale_price || p.price)}</strong>
                  {hasSale && <del>{formatVND(p.price)}</del>}
                </>
              ) : <strong className="contact-price">Liên hệ báo giá</strong>}
            </div>
            {p.short_html ? <div className="prose short" dangerouslySetInnerHTML={{ __html: p.short_html }} /> : null}
            <div className="hero-cta">
              <a className="btn" href={`tel:${SITE.hotlineTel}`}>Gọi đặt hàng {SITE.hotline}</a>
              <a className="btn btn-ghost-dark" href={SITE.zalo} target="_blank" rel="noopener">Chat Zalo</a>
            </div>
            <div className="card pd-quote">
              <h2 className="h3">Yêu cầu báo giá sản phẩm này</h2>
              <ContactForm productSlug={p.slug} compact />
            </div>
          </div>
          <div className="pd-perks">
            {[
              ['🛡️', 'Chính hãng 100%', 'Đầy đủ hóa đơn VAT, CO/CQ'],
              ['🔄', 'Đổi mới trong 1 tuần', 'Nếu có lỗi của nhà sản xuất'],
              ['🚚', 'Giao nhanh 2 giờ', 'Nội thành Hà Nội, TP.HCM; ship toàn quốc'],
              ['🔧', 'Lắp đặt tận nơi', 'Kỹ thuật hỗ trợ 24/24'],
              ['💵', 'Kiểm tra rồi thanh toán', 'Xem hàng trước khi trả tiền'],
              ['📞', 'Tư vấn miễn phí', `Hotline/Zalo ${SITE.hotline}`],
            ].map(([i, t, d]) => (
              <div key={t} className="pd-perk">
                <span className="pd-perk-ico" aria-hidden="true">{i}</span>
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
    const { items, hasNext, page, pages } = await getPostsPage(sp.trang, c.slug);
    return (
      <div className="container page">
        <JsonLd data={breadcrumb([{ slug: c.slug, name: c.name }])} />
        <Breadcrumb trail={[{ slug: c.slug, name: c.name }]} />
        <h1>{c.name}</h1>
        {items.length === 0 ? (
          <div className="empty card"><p>Chuyên mục đang được cập nhật.</p></div>
        ) : (
          <>
            <div className="project-grid">{items.map((p) => <PostCard key={p.slug} p={p} excerpt />)}</div>
            <Pagination base={href(c.slug)} page={page} hasNext={hasNext} pages={pages} />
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
  const [latestAll, recsAll] = await Promise.all([getLatestPosts(4), getPostProducts(post.slug, 10)]);
  const latest = latestAll.filter((x) => x.slug !== post.slug).slice(0, 3);
  const recCat = recsAll.find((x) => x.cat_slug);
  const sideRecs = recsAll.slice(0, 4);
  const recs = recsAll.length > 6 ? recsAll.slice(4, 10) : recsAll.slice(0, 6);
  const catSlug = post.category_slugs?.[0] || 'tin-tuc';
  const trail = [{ slug: catSlug, name: POST_CAT_NAMES[catSlug] || 'Tin tức' }];
  const { html: bodyHtml, toc } = withHeadingIds(post.content || '');
  return (
    <article className="container page post-layout">
      <JsonLd data={articleLd(post)} />
      <JsonLd data={breadcrumb([...trail, { slug: post.slug, name: post.title }])} />
      <div className="post-main">
        <Breadcrumb trail={trail} />
        <h1>{post.title}</h1>
        <p className="muted"><time dateTime={post.published_at}>{new Date(post.published_at).toLocaleDateString('vi-VN')}</time></p>
        <div className="prose" dangerouslySetInnerHTML={{ __html: bodyHtml }} />
        {recs.length > 0 && (
          <section className="section-tight post-recs" aria-labelledby="sp-goi-y">
            <div className="post-recs-head">
              <h2 className="section-title" id="sp-goi-y">Sản phẩm gợi ý cho bạn</h2>
              {recCat && <Link className="post-recs-all" href={href(recCat.cat_slug)}>Xem tất cả {recCat.cat_name.toLowerCase()} →</Link>}
            </div>
            <div className="product-grid">{recs.map((x) => <ProductCard key={x.slug} p={x} />)}</div>
          </section>
        )}
        <section className="card post-quote" id="bao-gia">
          <h2 className="h3">Nhận tư vấn &amp; báo giá miễn phí</h2>
          <p className="muted">Để lại số điện thoại, kỹ thuật viên CPSTECH gọi lại tư vấn giải pháp và báo giá phù hợp với công trình của bạn.</p>
          <ContactForm sourceNote={`Từ bài viết: ${SITE.url}/${post.slug}/`} />
          <div className="hero-cta" style={{ marginTop: 12 }}>
            <a className="btn btn-ghost-dark" href={`tel:${SITE.hotlineTel}`}>Gọi {SITE.hotline}</a>
            <a className="btn btn-ghost-dark" href={SITE.zalo} target="_blank" rel="noopener">Chat Zalo</a>
          </div>
        </section>
        {latest.length > 0 && (
          <section className="section-tight">
            <h2 className="section-title">Bài viết mới</h2>
            <div className="project-grid">{latest.map((x) => <PostCard key={x.slug} p={x} />)}</div>
          </section>
        )}
      </div>
      <aside className="post-side" aria-label="Thông tin thêm">
        <div className="post-side-in">
          {toc.length >= 2 && (
            <nav className="card side-box side-toc" aria-label="Mục lục">
              <div className="side-title">Mục lục</div>
              <ol>{toc.map((t) => <li key={t.id}><a href={`#${t.id}`}>{t.text}</a></li>)}</ol>
            </nav>
          )}
          <div className="card side-box side-cta">
            <div className="side-title">Cần tư vấn, báo giá?</div>
            <p className="muted">Tư vấn miễn phí, khảo sát và lắp đặt tận nơi.</p>
            <a className="btn" href={`tel:${SITE.hotlineTel}`}>Gọi {SITE.hotline}</a>
            <a className="btn btn-ghost-dark" href={SITE.zalo} target="_blank" rel="noopener">Chat Zalo</a>
            <a className="side-link" href="#bao-gia">Gửi yêu cầu báo giá →</a>
          </div>
          {sideRecs.length > 0 && (
            <div className="card side-box side-prods">
              <div className="side-title">{recCat ? recCat.cat_name : 'Sản phẩm nổi bật'}</div>
              {sideRecs.map((x) => (
                <Link key={x.slug} href={href(x.slug)} className="side-prod">
                  {x.image_url && <Image src={x.image_url} alt={x.name} width={64} height={64} sizes="64px" />}
                  <span><span className="side-prod-name">{x.name}</span><strong>{x.sale_price || x.price ? formatVND(x.sale_price || x.price) : 'Liên hệ'}</strong></span>
                </Link>
              ))}
              {recCat && <Link className="side-link" href={href(recCat.cat_slug)}>Xem tất cả →</Link>}
            </div>
          )}
        </div>
      </aside>
    </article>
  );
}

function headingId(text, used) {
  let base = text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D')
    .toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60) || 'muc';
  let id = base, i = 2;
  while (used.has(id)) id = `${base}-${i++}`;
  used.add(id);
  return id;
}

function withHeadingIds(html) {
  const used = new Set(['bao-gia', 'sp-goi-y']);
  const toc = [];
  const out = html.replace(/<h2([^>]*)>([\s\S]*?)<\/h2>/gi, (m, attrs, inner) => {
    const text = inner.replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&#8211;/g, '–').replace(/\s+/g, ' ').trim();
    if (!text) return m;
    const has = attrs.match(/\sid=["']([^"']+)["']/i);
    const id = has ? has[1] : headingId(text, used);
    toc.push({ id, text });
    return has ? m : `<h2${attrs} id="${id}">${inner}</h2>`;
  });
  return { html: out, toc };
}
