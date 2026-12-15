import { getCategories, getProducts, getPostSlugs, getPostCategories } from '@/lib/db';
import { SITE, href, imgAbs } from '@/lib/site';
import { SOLUTIONS } from '@/lib/solutions';

export const revalidate = 86400;

export default async function sitemap() {
  const [cats, products, posts, postCats] = await Promise.all([getCategories(), getProducts(2000), getPostSlugs(), getPostCategories()]);
  const base = SITE.url.replace(/\/$/, '');
  const u = (slug) => base + href(slug);
  const statics = ['', 'gioi-thieu-cpstech', 'dich-vu', 'tin-tuc', 'video', 'lien-he', 'chinh-sach-van-chuyen-doi-tra'];
  // Ảnh gốc Blob: ảnh chính + tối đa 4 ảnh phụ (Next.js tự thêm xmlns:image và <image:image>).
  const imgsOf = (p) => {
    const list = [p.image_url, ...(p.images || [])].map(imgAbs).filter(Boolean);
    return [...new Set(list)].slice(0, 5);
  };
  // Ảnh danh mục: ưu tiên SP có danh mục chính là danh mục đó (cùng thứ tự với trang danh mục).
  const catImgs = (tree, slug) => {
    const out = [];
    const list = [...products.filter((p) => p.category_slug === slug), ...products.filter((p) => p.category_slug !== slug)];
    for (const p of list) if ((p.category_slugs || []).some((s) => tree.has(s))) { const i = imgsOf(p)[0]; if (i && !out.includes(i)) out.push(i); if (out.length >= 5) break; }
    return out;
  };
  const latestPost = posts.reduce((m, p) => (p.published_at > m ? p.published_at : m), '');
  return [
    ...statics.map((s) => ({ url: u(s), lastModified: s === '' || s === 'tin-tuc' ? latestPost || undefined : undefined })),
    ...cats
      .map((c) => {
        const tree = new Set([c.slug]);
        for (let grew = true; grew; ) { grew = false; for (const x of cats) if (x.parent_slug && tree.has(x.parent_slug) && !tree.has(x.slug)) { tree.add(x.slug); grew = true; } }
        return { c, tree };
      })
      .filter(({ tree }) => products.some((p) => (p.category_slugs || []).some((s) => tree.has(s))))
      .map(({ c, tree }) => ({ url: u(c.slug), images: catImgs(tree, c.slug) })),
    ...SOLUTIONS.map((x) => ({ url: u(`giai-phap/${x.slug}`) })),
    ...postCats.filter((c) => c.slug !== 'tin-tuc').map((c) => ({ url: u(c.slug) })),
    ...products.map((p) => ({ url: u(p.slug), lastModified: p.created_at, images: imgsOf(p) })),
    ...posts.map((p) => ({ url: u(p.slug), lastModified: p.updated_at || p.published_at })),
  ];
}
