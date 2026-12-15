import ContactForm from '@/components/ContactForm';
import JsonLd from '@/components/JsonLd';
import { organization } from '@/lib/schema';
import { SITE, STATIC_SEO, og } from '@/lib/site';

export const metadata = {
  title: { absolute: STATIC_SEO.contact.title },
  description: STATIC_SEO.contact.description,
  alternates: { canonical: '/lien-he/' },
  openGraph: og('/lien-he/'),
};

export default function Contact() {
  return (
    <div className="container page">
      <JsonLd data={organization()} />
      <h1>Liên hệ CPSTECH</h1>
      <p className="lead">{SITE.company}</p>
      <div className="contact-grid">
        <div>
          {SITE.offices.map((o) => (
            <div key={o.city} className="card" style={{ marginBottom: 16 }}>
              <h2 className="h3">Văn phòng {o.city}</h2>
              <p>📍 {o.address}</p>
              <p>📞 <a href={`tel:${o.tel}`}>{o.phone}</a></p>
              <p>✉️ <a href={`mailto:${o.email}`}>{o.email}</a></p>
              {o.map && (
                <>
                  <div style={{ position: 'relative', width: '100%', paddingTop: '62%', borderRadius: 10, overflow: 'hidden', margin: '12px 0 8px', background: '#eef1f5' }}>
                    <iframe
                      src={o.map.embed}
                      title={`Bản đồ CPSTECH ${o.city}`}
                      loading="lazy"
                      referrerPolicy="no-referrer-when-downgrade"
                      style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', border: 0 }}
                      allowFullScreen
                    />
                  </div>
                  <p>
                    <a href={o.map.dir} target="_blank" rel="noopener">🧭 Chỉ đường</a>
                    {' · '}
                    <a href={o.map.url} target="_blank" rel="noopener">Xem trên Google Maps</a>
                  </p>
                </>
              )}
            </div>
          ))}
          <div className="card">
            <p>Hotline/Zalo: <a href={SITE.zalo} target="_blank" rel="noopener">{SITE.zaloLabel}</a></p>
            <p>Facebook: <a href={SITE.facebook} target="_blank" rel="noopener">facebook.com/congnghecps</a></p>
            <p>YouTube: <a href={SITE.youtube} target="_blank" rel="noopener">Kênh CPSTECH</a></p>
            <p className="muted">{SITE.payment}</p>
            <p className="muted">{SITE.hours}</p>
          </div>
        </div>
        <div className="card">
          <h2 className="h3">Gửi yêu cầu tư vấn</h2>
          <ContactForm />
        </div>
      </div>
    </div>
  );
}
