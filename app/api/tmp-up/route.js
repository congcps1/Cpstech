import { put } from '@vercel/blob';
import { IMGS } from './imgs';
// TẠM: tải ảnh vòng đeo tay (đã đóng dấu) lên Blob. Chỉ dùng trên preview, xóa sau khi xong.
export const dynamic = 'force-dynamic';
export async function GET(req) {
  if (new URL(req.url).searchParams.get('k') !== 'f06c6dffab3b7822c24caa81') return Response.json({ error: 'forbidden' }, { status: 403 });
  const out = {};
  for (const [name, b64] of Object.entries(IMGS)) {
    const blob = await put(`cpstech/wm5/sp/v3/${name}.webp`, Buffer.from(b64, 'base64'), { access: 'public', addRandomSuffix: false, allowOverwrite: true, contentType: 'image/webp', cacheControlMaxAge: 31536000 });
    out[name] = blob.url;
  }
  return Response.json(out);
}
