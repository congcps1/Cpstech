import Link from 'next/link';

// Phân trang có số: ← 1 … 4 5 [6] 7 8 … 15 →
export default function Pagination({ base, page, hasNext, pages }) {
  const last = pages || (hasNext ? page + 1 : page);
  if (last <= 1) return null;
  const href = (p) => (p <= 1 ? base : `${base}${base.includes('?') ? '&' : '?'}trang=${p}`);
  const nums = [];
  for (let i = 1; i <= last; i++) {
    if (i === 1 || i === last || Math.abs(i - page) <= 2) nums.push(i);
    else if (nums[nums.length - 1] !== '…') nums.push('…');
  }
  return (
    <nav className="pagination" aria-label="Phân trang">
      {page > 1 && <Link href={href(page - 1)} className="chip" aria-label="Trang trước">←</Link>}
      {nums.map((n, i) =>
        n === '…' ? <span key={`e${i}`} className="pg-gap">…</span>
          : n === page ? <span key={n} className="chip chip-on" aria-current="page">{n}</span>
            : <Link key={n} href={href(n)} className={`chip ${Math.abs(n - page) === 2 && n !== 1 && n !== last ? 'pg-far' : ''}`}>{n}</Link>
      )}
      {page < last && <Link href={href(page + 1)} className="chip" aria-label="Trang sau">→</Link>}
    </nav>
  );
}
