import { revalidatePath } from 'next/cache';

const SB = process.env.NEXT_PUBLIC_SUPABASE_URL;
const KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

// Làm mới toàn bộ trang đã lưu sẵn (ISR). Cho phép 2 cách:
// 1) Admin đăng nhập (RPC cps_is_admin với token của người gọi) – từ trang quản trị.
// 2) Khóa bí mật nội bộ (header x-revalidate-secret, kiểm tra bằng RPC check_revalidate_secret)
//    – database tự gọi ngay sau khi dữ liệu sản phẩm/bài viết/danh mục thay đổi.
export async function POST(req) {
  const secret = req.headers.get('x-revalidate-secret');
  let allowed = false;
  if (secret) {
    const r = await fetch(`${SB}/rest/v1/rpc/check_revalidate_secret`, {
      method: 'POST',
      headers: { apikey: KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify({ p_secret: secret }),
      cache: 'no-store',
    }).catch(() => null);
    allowed = !!r && r.ok && (await r.json()) === true;
  } else {
    const auth = req.headers.get('authorization') || '';
    if (!auth.startsWith('Bearer ')) return Response.json({ ok: false }, { status: 401 });
    const r = await fetch(`${SB}/rest/v1/rpc/cps_is_admin`, {
      method: 'POST',
      headers: { apikey: KEY, Authorization: auth, 'Content-Type': 'application/json' },
      body: '{}',
      cache: 'no-store',
    });
    allowed = r.ok && (await r.json()) === true;
  }
  if (!allowed) return Response.json({ ok: false }, { status: 403 });
  // Database gửi danh sách đường dẫn vừa đổi ({ paths: [...] }) → chỉ làm mới đúng các trang đó.
  // Không có danh sách, hoặc { all: true } (sửa danh mục/menu, trang quản trị) → làm mới toàn web như cũ.
  let body = {};
  try { body = await req.json(); } catch {}
  const paths = Array.isArray(body?.paths) ? body.paths.filter((p) => typeof p === 'string' && p.startsWith('/')).slice(0, 300) : [];
  if (body?.all || !paths.length) {
    revalidatePath('/', 'layout');
    return Response.json({ ok: true, all: true });
  }
  for (const p of paths) revalidatePath(p);
  return Response.json({ ok: true, paths: paths.length });
}
