// Ghi lượt bấm Gọi / Zalo vào bảng contact_clicks (dùng chung với idmart.com.vn, cùng cột, cùng cách ghi).
// Gửi bằng navigator.sendBeacon từ components/Analytics.jsx. Không lưu IP, không lưu thông tin cá nhân.
const SB = process.env.NEXT_PUBLIC_SUPABASE_URL;
const KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const cut = (v, n) => (typeof v === 'string' && v ? v.slice(0, n) : null);

export async function POST(req) {
  let b;
  try {
    b = JSON.parse(await req.text());
  } catch {
    return new Response(null, { status: 400 });
  }
  if (!b || !['call', 'zalo', 'copy'].includes(b.kind) || typeof b.page !== 'string') return new Response(null, { status: 400 });
  const ua = req.headers.get('user-agent') || '';
  if (/bot|crawl|spider|lighthouse|headless/i.test(ua)) return new Response(null, { status: 204 });
  const row = {
    host: cut(req.headers.get('host') || '', 100) || 'unknown',
    kind: b.kind,
    target: cut(b.target, 100),
    page: cut(b.page, 500),
    place: cut(b.place, 40),
    landing: cut(b.landing, 500),
    referrer: cut(b.referrer, 200),
    utm_source: cut(b.utm_source, 100),
    utm_medium: cut(b.utm_medium, 100),
    utm_campaign: cut(b.utm_campaign, 150),
    gclid: !!b.gclid,
    device: /Mobi|Android|iPhone|iPad/i.test(ua) ? 'mobile' : 'desktop',
  };
  try {
    const r = await fetch(`${SB}/rest/v1/contact_clicks`, {
      method: 'POST',
      headers: { apikey: KEY, Authorization: `Bearer ${KEY}`, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
      body: JSON.stringify(row),
      cache: 'no-store',
    });
    return new Response(null, { status: r.ok ? 204 : 500 });
  } catch {
    return new Response(null, { status: 500 });
  }
}
