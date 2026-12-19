import Link from 'next/link';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import ProductCard from '@/components/ProductCard';
import JsonLd from '@/components/JsonLd';
import HomeReveal from '@/components/home/HomeReveal';
import FlowSection from '@/components/home/FlowSection';
import WhyBand from '@/components/home/WhyBand';
import { getCategoryShowcase, getHomeCategoryTiles, getProductsBySlugs } from '@/lib/db';
import { SITE, og } from '@/lib/site';
import { breadcrumb } from '@/lib/schema';
import { SOLUTIONS, solutionBySlug } from '@/lib/solutions';
import '@/app/home.css';

export const revalidate = 86400;
export const dynamicParams = false;
export const generateStaticParams = () => SOLUTIONS.map((s) => ({ slug: s.slug }));

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const s = solutionBySlug(slug);
  if (!s) return {};
  const path = `/giai-phap/${s.slug}/`;
  return {
    title: { absolute: s.seoTitle },
    description: s.desc,
    alternates: { canonical: path },
    openGraph: { ...og(path), title: s.seoTitle, description: s.desc },
  };
}

export default async function SolutionPage({ params }) {
  const { slug } = await params;
  const s = solutionBySlug(slug);
  if (!s) notFound();
  const slugs = s.groups.map((g) => g[0]);
  const catSlugs = [...new Set(s.groups.filter((g) => !g[3]).map((g) => g[0]))];
  const [tiles0, lists, picks] = await Promise.all([
    getHomeCategoryTiles(slugs),
    Promise.all(catSlugs.map((c) => getCategoryShowcase(c, 8, s.exclude || []))),
    s.picks ? getProductsBySlugs(s.picks) : [],
  ]);
  const tiles = s.groups.map((g, k) => (g[3] ? { image: g[3].img, images: [g[3].img] } : tiles0[k] || {}));
  // Sản phẩm liên quan: lấy xen kẽ từng nhóm, tối đa 8, không trùng
  const seen = new Set();
  const products = [];
  for (const p of picks || []) if (p && !p.discontinued && !seen.has(p.slug) && products.length < 8) { seen.add(p.slug); products.push(p); }
  for (let i = 0; i < 8 && products.length < 8; i++)
    for (const l of lists) { const p = l[i]; if (p && !p.discontinued && !seen.has(p.slug) && products.length < 8) { seen.add(p.slug); products.push(p); } }
  const others = SOLUTIONS.filter((x) => x.slug !== s.slug);
  // Mỗi nhóm một ảnh khác nhau (1 SP có thể nằm ở 2 nhóm)
  const used = new Set();
  const imgs = tiles.map((t) => { const i = (t.images || []).find((x) => !used.has(x)) || t.image; if (i) used.add(i); return i; });

  return (
    <div className="nhome">
      <JsonLd data={breadcrumb([{ slug: `giai-phap/${s.slug}`, name: s.name }])} />
      <HomeReveal />

      <section className="sp-hero">
        <div className="wrap">
          <nav className="sp-crumb" aria-label="Breadcrumb"><Link href="/">Trang chủ</Link> › <Link href="/#giai-phap">Giải pháp</Link> › <span>{s.name}</span></nav>
          <h1>{s.title}</h1>
          <p className="sp-intro">{s.intro}</p>
          <div className="sp-cta">
            <a href="#tu-van" className="pill pill-gold">Tư vấn cho công trình của tôi</a>
            <a href={`tel:${SITE.hotlineTel}`} className="pill pill-dark">Gọi {SITE.hotline}</a>
          </div>
        </div>
      </section>

      <section className="sp-groups">
        <div className="wrap">
          <h2 className="big rv">Nhóm thiết bị thường dùng</h2>
          <p className="sd rv" style={{ fontSize: 15, margin: '6px 0 24px' }}>Bấm vào từng nhóm để xem đầy đủ mẫu mã, giá và thông số.</p>
          <div className="tgrid">
            {s.groups.map(([c, name, d, ov], k) => {
              const t = ov ? {} : tiles[k] || {};
              return (
                <Link key={c + k} href={ov?.href || `/${c}/`} className="tile tile-h rv">
                  <span className="timg">{imgs[k] && <Image src={imgs[k]} alt={name} width={256} height={256} sizes="(max-width: 760px) 40vw, 256px" />}</span>
                  <span className="tbody"><b>{name}</b>
                  <span className="sd">{d}</span>
                  {t.total > 0 && <span className="sd" style={{ fontWeight: 600 }}>{t.total} sản phẩm</span>}
                  <span className="sx">Xem nhóm hàng →</span></span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {s.extra && (
        <section className="sp-extra">
          <div className="wrap">
            <h2 className="big rv">{s.extra.title}</h2>
            <p className="sd rv sp-extra-intro">{s.extra.intro}</p>
            <div className="sp-extra-grid">
              {s.extra.cards.map((c) => (
                <div key={c.head} className="sp-extra-card rv">
                  <h3>{c.head}</h3>
                  <p className="sp-extra-lock">{c.lock}</p>
                  <ul>{c.points.map((x) => <li key={x}>{x}</li>)}</ul>
                  <p className="sp-extra-links"><Link href={c.link}>{c.linkText} →</Link>{c.link2 && <> · <Link href={c.link2}>{c.link2Text} →</Link></>}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {products.length > 0 && (
        <section className="sp-prods">
          <div className="wrap">
            <div className="head-row rv"><h2 className="big">Sản phẩm liên quan đang bán</h2><Link href={`/${slugs[0]}/`}>Xem tất cả →</Link></div>
            <div className="product-grid rv">{products.map((p) => <ProductCard key={p.slug} p={p} />)}</div>
          </div>
        </section>
      )}

      <FlowSection defaultType={s.type} />

      <section className="sp-others">
        <div className="wrap">
          <h2 className="big rv" style={{ marginBottom: 20 }}>Giải pháp cho công trình khác</h2>
          <div className="sp-olist">
            {others.map((o) => <Link key={o.slug} href={`/giai-phap/${o.slug}/`} className="sp-o rv">{o.name}<span aria-hidden="true">→</span></Link>)}
          </div>
        </div>
      </section>

      <WhyBand />
    </div>
  );
}
