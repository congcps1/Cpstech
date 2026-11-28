import { put } from '@vercel/blob';

// TẠM THỜI: chép ảnh sản phẩm (ảnh hãng) vào Vercel Blob khi nhập hàng loạt.
// Gọi nội bộ từ database (pg_net) với khóa bí mật; chỉ nhận nguồn ảnh từ danh sách host cho phép.
export const dynamic = 'force-dynamic';
const HOSTS = ['idmart.vn', 'www.idmart.vn'];

export async function POST(req) {
  const secret = req.headers.get('x-revalidate-secret') || '';
  const ok = await fetch(`${process.env.NEXT_PUBLIC_SUPABASE_URL}/rest/v1/rpc/check_revalidate_secret`, {
    method: 'POST',
    headers: { apikey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY, 'Content-Type': 'application/json' },
    body: JSON.stringify({ p_secret: secret }),
    cache: 'no-store',
  }).then((r) => r.json()).catch(() => false);
  if (ok !== true) return Response.json({ error: 'forbidden' }, { status: 403 });

  const { src, path } = await req.json().catch(() => ({}));
  let u;
  try { u = new URL(src); } catch { return Response.json({ error: 'bad src' }, { status: 400 }); }
  if (!HOSTS.includes(u.hostname)) return Response.json({ error: 'host' }, { status: 400 });
  if (!/^sp\/[a-z0-9\-]+\.(jpg|jpeg|png|webp)$/.test(path || '')) return Response.json({ error: 'bad path' }, { status: 400 });

  const r = await fetch(u, { headers: { 'User-Agent': 'Mozilla/5.0' } });
  const type = r.headers.get('content-type') || '';
  if (!r.ok || !type.startsWith('image/')) return Response.json({ error: `src ${r.status}` }, { status: 502 });
  const body = Buffer.from(await r.arrayBuffer());
  if (body.length > 6 * 1024 * 1024) return Response.json({ error: 'too large' }, { status: 413 });
  const blob = await put(`cpstech/${path}`, body, { access: 'public', addRandomSuffix: false, allowOverwrite: true, contentType: type, cacheControlMaxAge: 31536000 });
  return Response.json({ url: blob.url });
}
