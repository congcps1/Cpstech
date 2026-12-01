import sharp from 'sharp';
import { put } from '@vercel/blob';
import { L5_W, L5_H, L5_SOFT } from './labels5';

// TẠM: đóng dấu CPSTECH.VN cho ảnh sản phẩm nhập mới, lưu cpstech/wm5/sp/v3/. Chỉ dùng trên preview, xóa nhánh sau khi xong.
export const dynamic = 'force-dynamic';
export const maxDuration = 60;
const SB = process.env.NEXT_PUBLIC_SUPABASE_URL;
const KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const rpc = (fn, body) => fetch(`${SB}/rest/v1/rpc/${fn}`, { method: 'POST', headers: { apikey: KEY, 'Content-Type': 'application/json' }, body: JSON.stringify(body), cache: 'no-store' }).then((r) => r.json());

async function one(it) {
  const res = await fetch(it.url, { cache: 'no-store', headers: { 'User-Agent': 'Mozilla/5.0' } });
  if (!res.ok) return { ...it, status: 'http' + res.status };
  const buf = Buffer.from(await res.arrayBuffer());
  let src = await sharp(buf).rotate().toBuffer();
  const meta = await sharp(src).metadata();
  let w = meta.width, h = meta.height;
  if (it.crop) {
    const [cx, cy, cw, ch] = it.crop.split(',').map(Number);
    const box = { left: Math.round(cx * w), top: Math.round(cy * h), width: Math.round(cw * w), height: Math.round(ch * h) };
    src = await sharp(src).extract(box).toBuffer(); w = box.width; h = box.height;
  }
  if (Math.min(w, h) < 200) return { ...it, status: 'small' };
  // nền trắng cho ảnh trong suốt, giới hạn cạnh dài 1200px
  const scale = Math.min(1, 1200 / Math.max(w, h));
  w = Math.round(w * scale); h = Math.round(h * scale);
  const base = await sharp(src).resize(w, h).flatten({ background: '#ffffff' }).toBuffer();
  const s = Math.max(0.6, Math.min(w, h) / 900);
  const H = Math.round(80 * s), Wn = Math.round(H * L5_W / L5_H), pad = Math.round(12 * s);
  if (Wn > w - 2 * pad) return { ...it, status: 'narrow' };
  const lab = await sharp(Buffer.from(L5_SOFT, 'base64')).resize(Wn, H).png().toBuffer();
  const out = await sharp(base).composite([{ input: lab, left: w - Wn - pad, top: h - H - pad }]).webp({ quality: 84 }).toBuffer();
  const blob = await put(`cpstech/wm5/sp/v3/${it.slug}-${it.i}.webp`, out, { access: 'public', addRandomSuffix: false, allowOverwrite: true, contentType: 'image/webp', cacheControlMaxAge: 31536000 });
  return { ...it, new_url: blob.url, status: 'ok' };
}

export async function GET(req) {
  const sp = new URL(req.url).searchParams;
  const secret = sp.get('k') || '';
  const n = Math.min(30, Math.max(1, Number(sp.get('n')) || 12));
  const list = await rpc('tmp_rj_imglist', { p_secret: secret });
  if (!Array.isArray(list)) return Response.json({ error: 'forbidden' }, { status: 403 });
  const batch = list.slice(0, n); const rows = []; let i = 0;
  await Promise.all(Array.from({ length: 4 }, async () => {
    while (i < batch.length) { const u = batch[i++]; try { rows.push(await one(u)); } catch (e) { rows.push({ ...u, status: 'err:' + String(e.message || e).slice(0, 80) }); } }
  }));
  if (rows.length) await rpc('tmp_rj_imgput', { p_secret: secret, p_rows: rows });
  const c = {}; rows.forEach((r) => { c[r.status] = (c[r.status] || 0) + 1; });
  return Response.json({ done: rows.length, left: list.length - rows.length, counts: c });
}
