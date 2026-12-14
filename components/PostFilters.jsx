import Link from 'next/link';
import ChipScroll from './ChipScroll';
import { POST_TYPES, POST_TOPICS, href } from '@/lib/site';

// Bộ lọc Tin tức: hàng 1 chuyển chuyên mục (URL thật), hàng 2 lọc nhóm sản phẩm trong chuyên mục đang xem (?loai=).
export default function PostFilters({ type = null, topic = null }) {
  const base = type ? href(type) : '/tin-tuc/';
  return (
    <>
      <nav className="filter-bar" aria-label="Loại bài viết">
        {POST_TYPES.map((t) => (
          <Link key={t.name} href={t.slug ? href(t.slug) : t.path} className={`chip ${t.slug === type ? 'chip-on' : ''}`}
            aria-current={t.slug === type ? 'page' : undefined}>{t.name}</Link>
        ))}
      </nav>
      <nav className="filter-bar post-topics" aria-label="Lọc theo sản phẩm">
        <span className="filter-label">Sản phẩm:</span>
        <Link href={base} className={`chip ${!topic ? 'chip-on' : ''}`} rel="nofollow">Tất cả</Link>
        {POST_TOPICS.map((t) => (
          <Link key={t.slug} href={`${base}?loai=${t.slug}`} rel="nofollow" className={`chip ${t.slug === topic ? 'chip-on' : ''}`}>{t.name}</Link>
        ))}
      </nav>
      <ChipScroll />
    </>
  );
}
