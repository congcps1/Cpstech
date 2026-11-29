import sharp from 'sharp';
import { put } from '@vercel/blob';
import { L5_W, L5_H, L5_SOFT, L5_SOLID } from '../labels5';

// TẠM THỜI (v5): đóng dấu CPSTECH.VN cỡ lớn cho mọi ảnh từ ảnh gốc, lưu cpstech/wm5/. Trước đó: đóng dấu logo khiên mới cho ảnh sản phẩm chưa có dấu (lưu cpstech/wm4/). Trước đó: thay dấu "CPS cpstech.vn" cũ bằng dấu logo khiên mới cho ảnh trên Blob.
// Mỗi lần gọi xử lý một đợt ảnh chưa làm (danh sách ở database), lưu ảnh mới vào cpstech/wm3/.
// Ảnh cũ giữ nguyên. Gỡ ngay sau khi dùng xong.
export const dynamic = 'force-dynamic';
export const maxDuration = 60;

const SB = process.env.NEXT_PUBLIC_SUPABASE_URL;
const KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const rpc = (fn, body) => fetch(`${SB}/rest/v1/rpc/${fn}`, { method: 'POST', headers: { apikey: KEY, 'Content-Type': 'application/json' }, body: JSON.stringify(body), cache: 'no-store' }).then((r) => r.json());

function findOld(px, w, h, reg = null, strict = false) {
  const y0 = reg ? reg.y0 : Math.floor(h * 0.8), x0 = reg ? reg.x0 : Math.floor(w * 0.45);
  const rw = (reg ? reg.x1 : w) - x0, rh = (reg ? reg.y1 : h) - y0;
  const m = new Uint8Array(rw * rh);
  for (let y = 0; y < rh; y++) for (let x = 0; x < rw; x++) {
    const i = ((y0 + y) * w + x0 + x) * 3, R = px[i], G = px[i + 1], B = px[i + 2];
    if (R > 165 && G < 130 && B < 110 && R - G > 80 && R - B > 90) m[y * rw + x] = 1;
  }
  const seen = new Uint8Array(rw * rh); const cands = [];
  for (let s = 0; s < m.length; s++) {
    if (!m[s] || seen[s]) continue;
    const st = [s]; seen[s] = 1; let n = 0, minx = 1e9, miny = 1e9, maxx = -1, maxy = -1;
    while (st.length) {
      const p = st.pop(); n++; const x = p % rw, y = (p / rw) | 0;
      if (x < minx) minx = x; if (x > maxx) maxx = x; if (y < miny) miny = y; if (y > maxy) maxy = y;
      for (const q of [p - 1, p + 1, p - rw, p + rw]) if (q >= 0 && q < m.length && m[q] && !seen[q] && Math.abs((q % rw) - x) <= 1) { seen[q] = 1; st.push(q); }
    }
    const bw = maxx - minx + 1, bh = maxy - miny + 1;
    if (bh < 14 || bh > 90 || Math.abs(bh - bw) > (strict ? 1 : Math.max(3, bh * 0.12))) continue;
    if (n / (bw * bh) < 0.42) continue;
    cands.push({ bx: x0 + minx, by: y0 + miny, bw, bh });
  }
  cands.sort((a, b) => (b.bx + b.bw + b.by + b.bh) - (a.bx + a.bw + a.by + a.bh));
  for (const c of cands) { const r = textEnd(px, w, h, c); if (r) return r; }
  return null;
}
function textEnd(px, w, h, best) {
  const { bx, by, bw, bh } = best; const s = bh / 34;
  const yc = by + (bh >> 1); let last = -1;
  for (let x = bx + bw; x < Math.min(w, bx + bw + 9 * bh); x++) {
    for (let y = Math.max(0, yc - Math.round(4 * s)); y <= Math.min(h - 1, yc + Math.round(4 * s)); y++) {
      const i = (y * w + x) * 3; if (px[i] + px[i + 1] + px[i + 2] < 330) { last = x; break; }
    }
  }
  if (last < 0) return null;
  return { x0: Math.round(bx - 4 * s), y0: Math.round(by - 4 * s), x1: Math.round(last + 14 * s), y1: Math.round(by + bh + 4 * s), s };
}
function whiteRing(px, w, h, g, pad = 6) {
  let n = 0, sum = 0, sq = 0;
  const X0 = Math.max(0, g.x0 - pad), Y0 = Math.max(0, g.y0 - pad), X1 = Math.min(w, g.x1 + pad), Y1 = Math.min(h, g.y1 + pad);
  for (let y = Y0; y < Y1; y++) for (let x = X0; x < X1; x++) {
    if (x >= g.x0 && x < g.x1 && y >= g.y0 && y < g.y1) continue;
    const i = (y * w + x) * 3; for (let c = 0; c < 3; c++) { const v = px[i + c]; sum += v; sq += v * v; n++; }
  }
  if (!n) return false; const mean = sum / n, sd = Math.sqrt(sq / n - mean * mean);
  return mean > 240 && sd < 14;
}
const clampBox = (l, t, wd, ht, w, h) => { const L = Math.max(0, Math.round(l)), T = Math.max(0, Math.round(t)); return { left: L, top: T, width: Math.max(1, Math.min(Math.round(wd), w - L)), height: Math.max(1, Math.min(Math.round(ht), h - T)) }; };

async function one(item, debug = false) {
  const [kind, url] = [item.slice(0, item.indexOf('|')), item.slice(item.indexOf('|') + 1)];
  const res = await fetch(url, { cache: 'no-store' });
  if (!res.ok) return { url, status: 'http' + res.status };
  const buf = Buffer.from(await res.arrayBuffer());
  const { data, info } = await sharp(buf).rotate().removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const w = info.width, h = info.height;
  if (Math.min(w, h) < 240) return { url, status: 'small' };
  const comps = []; let solid = false;
  if (kind === 'sp') {
    const g = findOld(data, w, h);
    if (g) {
      if (whiteRing(data, w, h, g)) {
        const b = clampBox(g.x0 - 3, g.y0 - 3, g.x1 - g.x0 + 6, g.y1 - g.y0 + 6, w, h);
        comps.push({ input: { create: { width: b.width, height: b.height, channels: 4, background: '#ffffff' } }, left: b.left, top: b.top });
      } else solid = true;
    }
  }
  const s = Math.max(0.6, Math.min(w, h) / 900);
  const H = Math.round(80 * s), Wn = Math.round(H * L5_W / L5_H), pad = Math.round(12 * s);
  if (Wn > w - 2 * pad) return { url, status: 'narrow' };
  const lab = await sharp(Buffer.from(solid ? L5_SOLID : L5_SOFT, 'base64')).resize(Wn, H).png().toBuffer();
  comps.push({ input: lab, left: w - Wn - pad, top: h - H - pad });
  const out = await sharp(buf).rotate().composite(comps).webp({ quality: 84 }).toBuffer();
  if (kind === 'sp') { const chk = await sharp(out).removeAlpha().raw().toBuffer({ resolveWithObject: true }); if (findOld(chk.data, w, h, null, true)) return { url, status: 'verify_fail' }; }
  const rel = new URL(url).pathname.replace(/^\/cpstech\//, '').toLowerCase().replace(/\.[a-z0-9]+$/, '').replace(/[^a-z0-9\-_.\/]+/g, '-');
  const blob = await put(`cpstech/wm5/${rel}.webp`, out, { access: 'public', addRandomSuffix: false, allowOverwrite: true, contentType: 'image/webp', cacheControlMaxAge: 31536000 });
  return { url, new_url: blob.url, status: solid ? 'solid' : 'stamped' };
}

export async function GET(req) {
  const sp = new URL(req.url).searchParams;
  const secret = sp.get('k') || '';
  const n = Math.min(40, Math.max(1, Number(sp.get('n')) || 15));
  const list = await rpc('tmp_wm5_list', { p_secret: secret });
  if (!Array.isArray(list)) return Response.json({ error: 'forbidden' }, { status: 403 });
  const batch = list.slice(0, n);
  const rows = [];
  let i = 0;
  await Promise.all(Array.from({ length: 4 }, async () => {
    while (i < batch.length) {
      const u = batch[i++];
      try { rows.push(await one(u)); } catch (e) { rows.push({ url: u.slice(u.indexOf('|') + 1), status: 'err:' + String(e.message || e).slice(0, 80) }); }
    }
  }));
  if (rows.length) await rpc('tmp_wm5_put', { p_secret: secret, p_rows: rows });
  const c = {}; rows.forEach((r) => { c[r.status] = (c[r.status] || 0) + 1; });
  return Response.json({ done: rows.length, left: list.length - rows.length, counts: c });
}
