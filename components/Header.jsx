'use client';
import Link from 'next/link';
import LogoMark from '@/components/LogoMark';
import { usePathname } from 'next/navigation';
import { Suspense, useEffect, useState } from 'react';
import { SITE, MAIN_MENU } from '@/lib/site';
import SearchBox from './SearchBox';

// Chia nhóm danh mục thành 2 cột có số dòng gần bằng nhau, giữ đúng thứ tự (sort).
function splitCols(groups) {
  const lines = (g) => 1 + (g.children?.length || 0);
  const half = Math.ceil(groups.reduce((n, g) => n + lines(g), 0) / 2);
  const left = [];
  let n = 0;
  for (const g of groups) {
    if (left.length && n + lines(g) > half) break;
    left.push(g); n += lines(g);
  }
  return [left, groups.slice(left.length)];
}

export default function Header({ menu = MAIN_MENU }) {
  const [open, setOpen] = useState(false);
  const [sub, setSub] = useState(null); // submenu đang mở (mobile / bàn phím)
  const [find, setFind] = useState(false); // ô tìm kiếm: bấm icon kính lúp mới hiện
  const pathname = usePathname();
  useEffect(() => { setOpen(false); setSub(null); setFind(false); }, [pathname]);
  const isActive = (m) =>
    pathname === m.href || (m.children || []).some((c) => pathname === c.href || (c.children || []).some((g) => pathname === g.href));

  return (
    <header className="header">
      <div className="topbar">
        <div className="container topbar-inner">
          <span>{SITE.hours}</span>
          <span>
            Hotline: <a href={`tel:${SITE.hotlineTel}`}>{SITE.hotline}</a> · <a href={`mailto:${SITE.email}`}>{SITE.email}</a>
          </span>
        </div>
      </div>
      <div className="container nav-row">
        <Link href="/" className="logo" aria-label="CPSTECH – Trang chủ">
          <LogoMark />
          <span className="logo-text">
            <strong><span className="lw-a">CPS</span><span className="lw-b">TECH</span></strong>
            <small>{SITE.tagline}</small>
          </span>
        </Link>
        <button
          type="button"
          className={`search-toggle ${find ? 'on' : ''}`}
          aria-label={find ? 'Đóng tìm kiếm' : 'Tìm kiếm sản phẩm'}
          aria-expanded={find}
          onClick={() => setFind((v) => !v)}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" strokeWidth="2.2" /><path d="M20 20l-4-4" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" /></svg>
        </button>
        <div className="hd-cta">
          <a href={`tel:${SITE.hotlineTel}`} className="hd-phone" aria-label={`Gọi hotline ${SITE.hotline}`}>
            <span className="hd-ic"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z" /></svg></span>
            <span className="hd-txt"><small>Hotline 24/7</small><b>{SITE.hotline}</b></span>
          </a>
          <Link href="/#tu-van" className="hd-quote">Yêu cầu báo giá</Link>
        </div>
        <button
          type="button"
          className="nav-burger"
          aria-label={open ? 'Đóng menu' : 'Mở menu'}
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? '✕' : '☰'}
        </button>
        <nav className={`nav ${open ? 'open' : ''}`}>
          {menu.map((m) =>
            m.children ? (
              <div key={m.href} className={`nav-item has-sub ${sub === m.href ? 'sub-open' : ''}`}>
                <Link href={m.href} className={isActive(m) ? 'active' : ''}>{m.label}</Link>
                <button
                  type="button"
                  className="sub-toggle"
                  aria-label={`Danh mục ${m.label}`}
                  aria-expanded={sub === m.href}
                  onClick={() => setSub((v) => (v === m.href ? null : m.href))}
                >
                  <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true"><path d="M1 3l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.6" /></svg>
                </button>
                <div className={`submenu ${m.children.some((c) => c.children) ? 'submenu-wide' : ''}`}>
                  {(m.children.some((c) => c.children) ? splitCols(m.children) : [m.children]).map((col, i) => (
                    <div key={i} className="submenu-col">
                      {col.map((c) => (
                        <div key={c.href} className="submenu-group">
                          {/* Menu nhiều cột: mọi danh mục cấp 2 in đậm như tiêu đề nhóm, kể cả khi chưa có danh mục con */}
                          <Link href={c.href} className={`submenu-link ${m.children.some((x) => x.children) ? 'submenu-head' : ''} ${pathname === c.href ? 'active' : ''}`}>{c.label}</Link>
                          {c.children?.map((g) => (
                            <Link key={g.href} href={g.href} className={`submenu-link submenu-child ${pathname === g.href ? 'active' : ''}`}>{g.label}</Link>
                          ))}
                        </div>
                      ))}
                    </div>
                  ))}
                  <Link href={m.href} className="submenu-all">Xem tất cả {m.label.toLowerCase()} →</Link>
                </div>
              </div>
            ) : (
              <Link key={m.href} href={m.href} onClick={() => setOpen(false)} className={pathname === m.href ? 'active' : ''}>
                {m.label}
              </Link>
            )
          )}
          <a className="btn btn-sm" href={`tel:${SITE.hotlineTel}`}>Gọi ngay</a>
        </nav>
      </div>
      {/* Ô tìm kiếm: ẩn, bấm icon kính lúp trên menu mới hiện (anh yêu cầu 16/12) */}
      {find && <div className="search-panel">
        <div className="container">
          <Suspense fallback={
            <form role="search" className="search-box-wrap" action="/tim-kiem/">
              <div className="search-box">
                <input type="search" name="q" placeholder="Tìm sản phẩm: khóa vân tay, máy chấm công, khóa tủ…" aria-label="Tìm sản phẩm" />
                <button type="submit" aria-label="Tìm kiếm">
                  <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" strokeWidth="2.2" /><path d="M20 20l-4-4" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" /></svg>
                </button>
              </div>
            </form>
          }>
            <SearchBox />
          </Suspense>
        </div>
      </div>}
    </header>
  );
}
