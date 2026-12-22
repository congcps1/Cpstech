import PostCard from '@/components/PostCard';
import Link from 'next/link';
import Pagination from '@/components/Pagination';
import { getPostsPage, getPostCategory } from '@/lib/db';
import { STATIC_SEO, og, tw, isPostTopic } from '@/lib/site';
import PostFilters from '@/components/PostFilters';
import { parseQ } from '@/lib/qparams';
import { notFound } from 'next/navigation';

export const revalidate = 86400;
export const dynamicParams = true;
export async function generateStaticParams() { return [{ q: [] }]; }
export async function generateMetadata({ params }) {
  const { sp } = parseQ((await params).q);
  const n = Math.max(1, Number(sp.trang) || 1);
  if (n > 1 && n > (await getPostsPage(sp.trang, null, sp.loai)).pages) notFound();
  // Lấy từ cps_post_categories (slug tin-tuc); trống thì dùng STATIC_SEO.news như cũ.
  const c = await getPostCategory('tin-tuc');
  const full = (c?.seo_title || STATIC_SEO.news.title) + (n > 1 ? ` – Trang ${n}` : '');
  const description = c?.seo_description || STATIC_SEO.news.description;
  const url = '/tin-tuc/' + (n > 1 ? `?trang=${n}` : '');
  return {
    title: { absolute: full },
    description,
    alternates: { canonical: url },
    openGraph: og(url, { title: full, description }),
    twitter: { ...tw(), title: full, description },
    ...(sp.loai || sp.hang ? { robots: { index: false, follow: true } } : {}),
  };
}

export default async function News({ params }) {
  const { ok, sp } = parseQ((await params).q);
  if (!ok || sp.hang || !isPostTopic(sp.loai)) notFound();
  const { items, hasNext, page, pages } = await getPostsPage(sp.trang, null, sp.loai);
  if (page > pages || page % 1) notFound();
  return (
    <div className="container page">
      <h1>Tin tức &amp; hướng dẫn</h1>
      <PostFilters topic={sp.loai} />
      {items.length === 0 ? (
        <div className="empty card"><p>Chưa có bài viết trong nhóm này.</p></div>
      ) : (
        <>
          <div className="project-grid">
            {items.map((p) => <PostCard key={p.slug} p={p} excerpt />)}
          </div>
          <Pagination base={sp.loai ? `/tin-tuc/?loai=${sp.loai}` : '/tin-tuc'} page={page} hasNext={hasNext} pages={pages} />
        </>
      )}
    </div>
  );
}
