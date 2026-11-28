import { put } from '@vercel/blob';

// Quản trị viên tải ảnh lên Vercel Blob (thư mục cpstech/uploads/...).
// Chỉ admin (RPC cps_is_admin với token của người gọi) mới được tải.
export const dynamic = 'force-dynamic';

const ALLOWED = /^image\/(jpeg|png|webp|gif|svg\+xml|avif)$/;

export async function POST(req) {
  const auth = req.headers.get('authorization') || '';
  if (!auth.startsWith('Bearer ')) return Response.json({ error: 'unauthorized' }, { status: 401 });
  const r = await fetch(`${process.env.NEXT_PUBLIC_SUPABASE_URL}/rest/v1/rpc/cps_is_admin`, {
    method: 'POST',
    headers: { apikey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY, Authorization: auth, 'Content-Type': 'application/json' },
    body: '{}',
    cache: 'no-store',
  });
  if (!r.ok || (await r.json()) !== true) return Response.json({ error: 'forbidden' }, { status: 403 });

  const path = new URL(req.url).searchParams.get('path') || '';
  if (!/^uploads\/\d{4}-\d{2}\/[a-z0-9\-]+\.[a-z0-9]+$/.test(path)) return Response.json({ error: 'bad path' }, { status: 400 });
  const type = req.headers.get('content-type') || '';
  if (!ALLOWED.test(type)) return Response.json({ error: 'bad type' }, { status: 400 });

  const body = Buffer.from(await req.arrayBuffer());
  if (!body.length || body.length > 4 * 1024 * 1024) return Response.json({ error: 'too large' }, { status: 413 });

  const blob = await put(`cpstech/${path}`, body, { access: 'public', addRandomSuffix: false, contentType: type, cacheControlMaxAge: 31536000 });
  return Response.json({ url: blob.url });
}
