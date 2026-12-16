import LogoMark from '@/components/LogoMark';
import Link from 'next/link';
import { SITE } from '@/lib/site';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-grid">
        <div>
          <div className="logo logo-light">
            <LogoMark inverse size={40} />
            <span className="logo-text"><strong><span className="lw-a">CPS</span><span className="lw-b">TECH</span></strong><small>{SITE.tagline}</small></span>
          </div>
          <p className="muted-light">{SITE.description}</p>
          <p className="muted-light">Giờ làm việc: {SITE.hours}</p>
          <p className="footer-social">
            <a href={SITE.facebook} target="_blank" rel="noopener">Facebook</a> ·{' '}
            <a href={SITE.youtube} target="_blank" rel="noopener">YouTube</a> ·{' '}
            <a href={SITE.zalo} target="_blank" rel="noopener">Zalo</a>
          </p>
        </div>
        {SITE.offices.map((o) => (
          <div key={o.city}>
            <p className="footer-title">CPSTECH {o.city}</p>
            <p>{o.address}</p>
            <p>ĐT: <a href={`tel:${o.tel}`}>{o.phone}</a></p>
            <p>Email: <a href={`mailto:${o.email}`}>{o.email}</a></p>
          </div>
        ))}
        <div>
          <p className="footer-title">Liên kết</p>
          <ul className="footer-links">
            <li><Link href="/">Trang chủ</Link></li>
            <li><Link href="/gioi-thieu-cpstech/">Giới thiệu</Link></li>
            <li><Link href="/dich-vu/">Dịch vụ</Link></li>
            <li><Link href="/tin-tuc/">Tin tức</Link></li>
            <li><Link href="/video/">Video</Link></li>
            <li><Link href="/phan-mem/">Phần mềm chấm công</Link></li>
            <li><Link href="/lien-he/">Liên hệ – Gửi yêu cầu</Link></li>
            <li><Link href="/chinh-sach-van-chuyen-doi-tra/">Chính sách vận chuyển – đổi trả</Link></li>
          </ul>
        </div>
      </div>
      <div className="container footer-bottom">
        <span>© {new Date().getFullYear()} CPSTECH – {SITE.company}</span>
        <span>{SITE.payment}</span>
      </div>
      {/* Thanh liên hệ cố định cuối màn hình điện thoại (16/12, kiểu ecobamboo); thay nút tròn Zalo/Gọi trên điện thoại */}
      <nav className="mbar" aria-label="Liên hệ nhanh">
        <Link href="/#giai-phap" className="mbar-i"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="7" rx="1.5" /><rect x="3" y="14" width="7" height="7" rx="1.5" /><rect x="14" y="14" width="7" height="7" rx="1.5" /></svg>Giải pháp</Link>
        <a href={SITE.zalo} target="_blank" rel="noopener" className="mbar-i mbar-zalo float-bar"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1.1-4.6A8 8 0 1 1 21 12z" /></svg>Zalo</a>
        <Link href="/#tu-van" className="mbar-i"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="5" y="3" width="14" height="18" rx="2" /><path d="M9 8h6M9 12h6M9 16h3" /></svg>Báo giá</Link>
        <a href={`tel:${SITE.hotlineTel}`} className="mbar-i mbar-hot float-bar"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z" /></svg>Gọi tư vấn</a>
      </nav>
      <div className="float-contact">
        <a href={SITE.zalo} target="_blank" rel="noopener" className="float-btn zalo">Zalo</a>
        <a href={`tel:${SITE.hotlineTel}`} className="float-btn call">Gọi</a>
      </div>
    </footer>
  );
}
