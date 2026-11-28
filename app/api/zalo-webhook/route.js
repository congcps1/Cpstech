// Nhận sự kiện từ Zalo Bot. Kiểm tra header bí mật ở phía database (RPC cps_zalo_incoming).
export const dynamic = 'force-dynamic';

export async function POST(req) {
  const secret = req.headers.get('x-bot-api-secret-token') || '';
  let body = {};
  try { body = await req.json(); } catch { /* ignore */ }
  const m = body?.result?.message || body?.message || {};
  const chatId = m?.chat?.id || m?.from?.id;
  if (!secret || !chatId) return Response.json({ ok: true });
  await fetch(`${process.env.NEXT_PUBLIC_SUPABASE_URL}/rest/v1/rpc/cps_zalo_incoming`, {
    method: 'POST',
    headers: { apikey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY, 'Content-Type': 'application/json' },
    body: JSON.stringify({ p_secret: secret, p_chat_id: String(chatId), p_name: m?.from?.display_name || m?.from?.name || null, p_text: m?.text || m?.caption || '', p_raw: body }),
    cache: 'no-store',
  }).catch(() => {});
  return Response.json({ ok: true });
}
