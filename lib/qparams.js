// Tham số ?trang=&hang=&loai= được middleware viết lại thành đoạn đường dẫn ẩn
// /<slug>/_/<trang>/<hang>/<loai>/ để trang render tĩnh (ISR) và cache được trên CDN.
// URL công khai không đổi: khách và Google vẫn thấy ?trang=2&hang=zkteco.
export const Q_KEYS = ['trang', 'hang', 'loai'];
export function parseQ(q) {
  if (!q || q.length === 0) return { ok: true, sp: {} };
  if (q[0] !== '_' || q.length !== 1 + Q_KEYS.length) return { ok: false, sp: {} };
  const sp = {};
  Q_KEYS.forEach((k, i) => { const v = decodeURIComponent(q[i + 1] || '-'); if (v && v !== '-') sp[k] = v; });
  return { ok: true, sp };
}
