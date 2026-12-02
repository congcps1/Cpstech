import sharp from 'sharp';
import { put } from '@vercel/blob';
import { L5_W, L5_H, L5_SOFT } from './labels5';

// TẠM: đóng dấu CPSTECH.VN cho ảnh barrier nhập mới, lưu cpstech/wm5/sp/v3/. Chỉ chạy trên preview, gỡ sau khi xong.
export const dynamic = 'force-dynamic';
export const maxDuration = 60;
const KEY = 'b7e41c9a2f6d0835';

async function one(it) {
  const res = await fetch(it.url, { cache: 'no-store', headers: { 'User-Agent': 'Mozilla/5.0' } });
  if (!res.ok) return { ...it, status: 'http' + res.status };
  const buf = Buffer.from(await res.arrayBuffer());
  const meta = await sharp(buf).rotate().metadata();
  let w = meta.width, h = meta.height;
  if (Math.min(w, h) < 200) return { ...it, status: 'small' };
  const scale = Math.min(1, 1200 / Math.max(w, h));
  w = Math.round(w * scale); h = Math.round(h * scale);
  const base = await sharp(buf).rotate().resize(w, h).flatten({ background: '#ffffff' }).toBuffer();
  const s = Math.max(0.6, Math.min(w, h) / 900);
  const H = Math.round(80 * s), Wn = Math.round(H * L5_W / L5_H), pad = Math.round(12 * s);
  if (Wn > w - 2 * pad) return { ...it, status: 'narrow' };
  const lab = await sharp(Buffer.from(L5_SOFT, 'base64')).resize(Wn, H).png().toBuffer();
  const out = await sharp(base).composite([{ input: lab, left: w - Wn - pad, top: h - H - pad }]).webp({ quality: 84 }).toBuffer();
  const blob = await put(`cpstech/wm5/sp/v3/${it.slug}-${it.i}.webp`, out, { access: 'public', addRandomSuffix: false, allowOverwrite: true, contentType: 'image/webp', cacheControlMaxAge: 31536000 });
  return { ...it, new_url: blob.url, status: 'ok' };
}

export async function POST(req) {
  const b = await req.json().catch(() => null);
  if (!b || b.k !== KEY || !Array.isArray(b.items)) return Response.json({ error: 'forbidden' }, { status: 403 });
  const items = b.items.slice(0, 12); const rows = []; let i = 0;
  await Promise.all(Array.from({ length: 4 }, async () => {
    while (i < items.length) { const u = items[i++]; try { rows.push(await one(u)); } catch (e) { rows.push({ ...u, status: 'err:' + String(e.message || e).slice(0, 80) }); } }
  }));
  return Response.json({ rows });
}

import ROWS from './rows.json';
export async function PUT(req) {
  const b = await req.json().catch(() => null);
  if (!b || b.k !== KEY) return Response.json({ error: 'forbidden' }, { status: 403 });
  const r = await fetch(`${process.env.NEXT_PUBLIC_SUPABASE_URL}/rest/v1/rpc/tmp_bar_put`, {
    method: 'POST',
    headers: { apikey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY, 'Content-Type': 'application/json' },
    body: JSON.stringify({ p_secret: KEY + 'x', p_rows: ROWS }), cache: 'no-store',
  });
  return Response.json({ status: r.status, body: await r.text() });
}
