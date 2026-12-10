// IndexNow: báo Bing (và các máy tìm kiếm dùng chung IndexNow) ngay khi có trang mới/sửa,
// để trang vào chỉ mục Bing nhanh hơn. Kết quả tìm kiếm của ChatGPT và Copilot dựa nhiều vào chỉ mục Bing.
// Không ảnh hưởng Google, không đổi trang nào.
// Vercel Cron gọi mỗi ngày (vercel.json); gửi các trang có ngày sửa/đăng trong 26 giờ qua.
//   ?all=1  gửi toàn bộ sitemap (dùng 1 lần sau khi lên web thật)
//   ?dry=1  chỉ liệt kê, không gửi (để kiểm tra trên bản xem trước)
import sitemap from '@/app/sitemap';

export const dynamic = 'force-dynamic';

const KEY = 'ec6409bf664891be7f30a7dd1ff730ac';
const HOST = 'cpstech.vn';

function allowed(req) {
  const secret = process.env.CRON_SECRET;
  if (secret) return req.headers.get('authorization') === `Bearer ${secret}`;
  return (req.headers.get('user-agent') || '').includes('vercel-cron');
}

export async function GET(req) {
  const sp = new URL(req.url).searchParams;
  const dry = sp.get('dry') === '1';
  if (!dry && !allowed(req)) return Response.json({ error: 'forbidden' }, { status: 403 });

  const all = sp.get('all') === '1';
  const cutoff = Date.now() - 26 * 3600 * 1000;
  const entries = await sitemap();
  const urls = [
    ...new Set(
      entries
        .filter((e) => all || (e.lastModified && new Date(e.lastModified).getTime() >= cutoff))
        .map((e) => e.url)
        .filter((u) => u.startsWith(`https://${HOST}/`))
    ),
  ].slice(0, 10000);

  if (dry || !urls.length) return Response.json({ dry, count: urls.length, urls: urls.slice(0, 50) });

  const res = await fetch('https://api.indexnow.org/indexnow', {
    method: 'POST',
    headers: { 'content-type': 'application/json; charset=utf-8' },
    body: JSON.stringify({ host: HOST, key: KEY, keyLocation: `https://${HOST}/${KEY}.txt`, urlList: urls }),
  });
  console.log('indexnow', res.status, urls.length);
  return Response.json({ status: res.status, count: urls.length });
}
