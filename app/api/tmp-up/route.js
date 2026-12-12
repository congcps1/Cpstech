import { put } from '@vercel/blob';
// TẠM: nhận ảnh (base64) dựng trong trình duyệt và lưu lên Blob. Gỡ ngay sau khi dùng.
export const dynamic = 'force-dynamic';
export async function POST(req) {
  const { k, name, b64 } = await req.json();
  if (k !== '44e9dce4e87af2c4f7860055' || !/^[a-z0-9-]+\.(webp|jpg|png)$/.test(name || '')) return Response.json({ error: 'forbidden' }, { status: 403 });
  const buf = Buffer.from(b64, 'base64');
  const ct = name.endsWith('.webp') ? 'image/webp' : name.endsWith('.png') ? 'image/png' : 'image/jpeg';
  const b = await put('cpstech/wm5/sp/v3/' + name, buf, { access: 'public', addRandomSuffix: false, allowOverwrite: true, contentType: ct, cacheControlMaxAge: 31536000 });
  return Response.json({ url: b.url, bytes: buf.length });
}
