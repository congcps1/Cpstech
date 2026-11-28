import { put } from '@vercel/blob';

// TẠM THỜI: nhận ảnh đã xử lý (xóa logo cũ, nền trắng, đóng dấu CPS) và lưu vào Vercel Blob.
// Bảo vệ bằng khóa bí mật lưu trong database; gỡ ngay sau khi dùng xong.
export const dynamic = 'force-dynamic';

export async function POST(req) {
  const secret = req.headers.get('x-revalidate-secret') || '';
  const ok = await fetch(`${process.env.NEXT_PUBLIC_SUPABASE_URL}/rest/v1/rpc/check_revalidate_secret`, {
    method: 'POST',
    headers: { apikey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY, 'Content-Type': 'application/json' },
    body: JSON.stringify({ p_secret: secret }),
    cache: 'no-store',
  }).then((r) => r.json()).catch(() => false);
  if (ok !== true) return Response.json({ error: 'forbidden' }, { status: 403 });

  const path = new URL(req.url).searchParams.get('path') || '';
  if (!/^sp\/v2\/[a-z0-9\-]+\.(webp|jpg)$/.test(path)) return Response.json({ error: 'bad path' }, { status: 400 });
  const type = req.headers.get('content-type') || '';
  if (!/^image\/(webp|jpeg)$/.test(type)) return Response.json({ error: 'bad type' }, { status: 400 });
  const body = Buffer.from(await req.arrayBuffer());
  if (!body.length || body.length > 3 * 1024 * 1024) return Response.json({ error: 'size' }, { status: 413 });
  const blob = await put(`cpstech/${path}`, body, { access: 'public', addRandomSuffix: false, allowOverwrite: true, contentType: type, cacheControlMaxAge: 31536000 });
  return Response.json({ url: blob.url });
}
