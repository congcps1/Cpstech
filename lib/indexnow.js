// Gửi danh sách trang lên IndexNow (Bing, Yandex, Seznam… dùng chung). Chỉ chạy trên web thật.
export const INDEXNOW_KEY = 'ec6409bf664891be7f30a7dd1ff730ac';
export const INDEXNOW_HOST = 'cpstech.vn';

export async function submitIndexNow(urls, label = 'indexnow') {
  const list = [...new Set((urls || []).filter((u) => typeof u === 'string' && u.startsWith(`https://${INDEXNOW_HOST}/`)))].slice(0, 10000);
  if (!list.length) { console.log(label, 'skip', 0); return { status: 0, count: 0 }; }
  if (process.env.VERCEL_ENV !== 'production') { console.log(label, 'preview-skip', list.length); return { status: 0, count: list.length, preview: true }; }
  try {
    const res = await fetch('https://api.indexnow.org/indexnow', {
      method: 'POST',
      headers: { 'content-type': 'application/json; charset=utf-8' },
      body: JSON.stringify({ host: INDEXNOW_HOST, key: INDEXNOW_KEY, keyLocation: `https://${INDEXNOW_HOST}/${INDEXNOW_KEY}.txt`, urlList: list }),
      signal: AbortSignal.timeout(8000),
      cache: 'no-store',
    });
    console.log(label, res.status, list.length, list.slice(0, 5).join(' '));
    return { status: res.status, count: list.length };
  } catch (e) {
    console.error(label, 'error', String(e));
    return { status: -1, count: list.length };
  }
}
