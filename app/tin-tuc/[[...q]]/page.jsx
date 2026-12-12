import PostCard from '@/components/PostCard';
import Link from 'next/link';
import Pagination from '@/components/Pagination';
import { getPostsPage } from '@/lib/db';
import { STATIC_SEO, og } from '@/lib/site';
import { parseQ } from '@/lib/qparams';
import { notFound } from 'next/navigation';

export const revalidate = 86400;
export const dynamicParams = true;
export async function generateStaticParams() { return [{ q: [] }]; }
export async function generateMetadata({ params }) {
  const { sp } = parseQ((await params).q);
  const n = Math.max(1, Number(sp.trang) || 1);
  return {
    title: { absolute: STATIC_SEO.news.title + (n > 1 ? ` – Trang ${n}` : '') },
    description: STATIC_SEO.news.description,
    alternates: { canonical: '/tin-tuc/' + (n > 1 ? `?trang=${n}` : '') },
    openGraph: og('/tin-tuc/' + (n > 1 ? `?trang=${n}` : '')),
  };
}

export default async function News({ params }) {
  const { ok, sp } = parseQ((await params).q);
  if (!ok) notFound();
  const { items, hasNext, page, pages } = await getPostsPage(sp.trang);
  return (
    <div className="container page">
      <h1>Tin tức &amp; hướng dẫn</h1>
      {items.length === 0 ? (
        <div className="empty card"><p>Bài viết đang được cập nhật.</p></div>
      ) : (
        <>
          <div className="project-grid">
            {items.map((p) => <PostCard key={p.slug} p={p} excerpt />)}
          </div>
          <Pagination base="/tin-tuc" page={page} hasNext={hasNext} pages={pages} />
        </>
      )}
    </div>
  );
}
