import Link from 'next/link';
import Image from 'next/image';
import { formatVND, href } from '@/lib/site';

export default function ProductCard({ p }) {
  const hasSale = !p.discontinued && p.sale_price && p.price && p.sale_price < p.price;
  const pct = hasSale ? Math.round((1 - p.sale_price / p.price) * 100) : 0;
  return (
    <Link href={href(p.slug)} className="card product-card">
      <div className="product-img">
        {hasSale && <span className="badge">-{pct}%</span>}
        {p.image_url ? (
          <Image src={p.image_url} alt={p.name} width={400} height={400} sizes="(max-width: 560px) 46vw, (max-width: 1024px) 30vw, 270px" />
        ) : (
          <div className="img-placeholder">CPSTECH</div>
        )}
      </div>
      <div className="product-body">
        {p.brand && <span className="brand">{p.brand}</span>}
        <h3>{p.name}</h3>
        <div className="price">
          {p.discontinued ? (
            <span className="muted" style={{ fontSize: 14 }}>Ngừng kinh doanh</span>
          ) : p.sale_price || p.price ? (
            <>
              <strong>{formatVND(p.sale_price || p.price)}</strong>
              {hasSale && <del>{formatVND(p.price)}</del>}
            </>
          ) : (
            <strong className="contact-price">Liên hệ báo giá</strong>
          )}
        </div>
      </div>
    </Link>
  );
}
