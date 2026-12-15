'use client';
import { useRouter, usePathname, useSearchParams } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { formatVND, href } from '@/lib/site';

const SB_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SB_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
// Ảnh thu nhỏ qua bộ tối ưu ảnh của Next (ảnh gốc 500–800px quá nặng cho ô 44px)
const thumb = (src) => `/_next/image/?url=${encodeURIComponent(src)}&w=128&q=70`;

// Ô tìm kiếm có gợi ý ngay khi gõ: danh mục, sản phẩm (ảnh + giá), bài viết.
// Không phân biệt dấu, hiểu viết tắt (mcc, kvt, ksrv), gõ sai chính tả vẫn ra gợi ý gần đúng (hàm cps_search_suggest).
export default function SearchBox({ defaultValue = '', autoFocus = false, onDone }) {
  const router = useRouter();
  const pathname = usePathname();
  const sp = useSearchParams();
  const ref = useRef(null);
  const box = useRef(null);
  const seq = useRef(0);
  const [q, setQ] = useState(defaultValue);
  const [items, setItems] = useState([]);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const [loading, setLoading] = useState(false);

  useEffect(() => { if (autoFocus) ref.current?.focus(); }, [autoFocus]);
  useEffect(() => { setOpen(false); }, [pathname]);
  // Trên trang kết quả tìm kiếm: điền sẵn từ khóa khách vừa tìm
  useEffect(() => { if (pathname?.startsWith('/tim-kiem')) setQ(sp?.get('q') || ''); }, [pathname, sp]);

  useEffect(() => {
    const term = q.trim();
    if (term.length < 2 || !SB_URL) { setItems([]); setLoading(false); return; }
    setLoading(true);
    const id = ++seq.current;
    const t = setTimeout(async () => {
      try {
        const r = await fetch(`${SB_URL}/rest/v1/rpc/cps_search_suggest`, {
          method: 'POST',
          headers: { apikey: SB_KEY, Authorization: `Bearer ${SB_KEY}`, 'Content-Type': 'application/json' },
          body: JSON.stringify({ q: term }),
        });
        const data = r.ok ? await r.json() : [];
        if (id === seq.current) { setItems(Array.isArray(data) ? data : []); setActive(-1); setOpen(true); }
      } catch {
        if (id === seq.current) setItems([]);
      } finally {
        if (id === seq.current) setLoading(false);
      }
    }, 220);
    return () => clearTimeout(t);
  }, [q]);

  useEffect(() => {
    const onDoc = (e) => { if (box.current && !box.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', onDoc);
    document.addEventListener('touchstart', onDoc, { passive: true });
    return () => { document.removeEventListener('mousedown', onDoc); document.removeEventListener('touchstart', onDoc); };
  }, []);

  const term = q.trim();
  const allUrl = `/tim-kiem/?q=${encodeURIComponent(term)}`;
  const go = (url) => { setOpen(false); router.push(url); onDone?.(); };
  const cats = items.filter((i) => i.kind === 'category');
  const prods = items.filter((i) => i.kind === 'product');
  const posts = items.filter((i) => i.kind === 'post');
  const ordered = [...cats, ...prods, ...posts];

  const onKey = (e) => {
    if (e.key === 'Escape') { setOpen(false); return; }
    if (!open || !ordered.length) return;
    if (e.key === 'ArrowDown') { e.preventDefault(); setActive((a) => (a + 1) % ordered.length); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActive((a) => (a <= 0 ? ordered.length - 1 : a - 1)); }
    else if (e.key === 'Enter' && active >= 0) { e.preventDefault(); go(href(ordered[active].slug)); }
  };

  const row = (it, i, inner, cls = '') => (
    <a
      key={it.kind + it.slug}
      href={href(it.slug)}
      role="option"
      aria-selected={i === active}
      className={`sg-row ${cls} ${i === active ? 'on' : ''}`}
      onMouseEnter={() => setActive(i)}
      onMouseDown={(e) => { e.preventDefault(); go(href(it.slug)); }}
    >
      {inner}
    </a>
  );

  return (
    <form
      ref={box}
      role="search"
      className="search-box-wrap"
      action="/tim-kiem/"
      onSubmit={(e) => {
        e.preventDefault();
        if (!term) return ref.current.focus();
        go(allUrl);
      }}
    >
      <div className="search-box">
        <input
          ref={ref}
          type="search"
          name="q"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          onFocus={() => items.length && setOpen(true)}
          onKeyDown={onKey}
          placeholder="Tìm sản phẩm: khóa vân tay, máy chấm công, khóa tủ…"
          aria-label="Tìm sản phẩm"
          maxLength={100}
          enterKeyHint="search"
          autoComplete="off"
          role="combobox"
          aria-expanded={open}
          aria-controls="search-suggest"
        />
        <button type="submit" aria-label="Tìm kiếm">
          <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" strokeWidth="2.2" /><path d="M20 20l-4-4" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" /></svg>
        </button>
      </div>
      {open && term.length >= 2 && (
        <div className="suggest" id="search-suggest" role="listbox">
          {loading && !items.length && <div className="sg-empty">Đang tìm…</div>}
          {!loading && !items.length && (
            <div className="sg-empty">Chưa thấy sản phẩm khớp “{term}”. Gọi <a href="tel:0944343868">0944.343.868</a> để được tư vấn.</div>
          )}
          {cats.length > 0 && (
            <div className="sg-group">
              <div className="sg-label">Danh mục</div>
              {cats.map((c) => row(c, ordered.indexOf(c), <><span className="sg-ico" aria-hidden="true">▸</span><span className="sg-name">{c.name}</span></>, 'sg-cat'))}
            </div>
          )}
          {prods.length > 0 && (
            <div className="sg-group">
              <div className="sg-label">Sản phẩm</div>
              {prods.map((p) => row(p, ordered.indexOf(p), <>
                {p.img ? <img src={thumb(p.img)} alt="" width="44" height="44" loading="lazy" /> : <span className="sg-noimg" />}
                <span className="sg-name">{p.name}</span>
                <span className="sg-price">{p.price ? formatVND(p.price) : 'Liên hệ'}</span>
              </>, 'sg-prod'))}
            </div>
          )}
          {posts.length > 0 && (
            <div className="sg-group">
              <div className="sg-label">Bài viết</div>
              {posts.map((p) => row(p, ordered.indexOf(p), <><span className="sg-ico" aria-hidden="true">✎</span><span className="sg-name">{p.name}</span></>, 'sg-post'))}
            </div>
          )}
          {items.length > 0 && (
            <a className="sg-all" href={allUrl} onMouseDown={(e) => { e.preventDefault(); go(allUrl); }}>
              Xem tất cả kết quả cho “{term}” ›
            </a>
          )}
        </div>
      )}
    </form>
  );
}
