'use client';
import { useState } from 'react';
import { SITE } from '@/lib/site';

const TYPES = ['Văn phòng, tòa nhà', 'Nhà trọ, chung cư mini', 'Gym, spa, bể bơi', 'Nhà máy, khu công nghiệp', 'Khách sạn, homestay', 'Cửa hàng, showroom', 'Khác'];

// Form báo giá công trình ở trang chủ: gửi vào cps_contact_requests như form liên hệ cũ.
export default function QuoteForm({ defaultType = TYPES[0] }) {
  const [state, setState] = useState('idle');
  const [error, setError] = useState('');

  async function onSubmit(e) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const need = String(f.get('need') || '').trim();
    const body = {
      name: String(f.get('name') || '').trim(),
      phone: String(f.get('phone') || '').replace(/[^\d+]/g, ''),
      email: String(f.get('email') || '').trim() || null,
      message: [`Loại công trình: ${f.get('type')}`, need, 'Trang chủ – form báo giá công trình'].filter(Boolean).join('\n'),
      product_slug: null,
    };
    if (!body.name || body.phone.length < 8 || !need) {
      setError('Vui lòng nhập họ tên, số điện thoại hợp lệ và nhu cầu.');
      setState('error');
      return;
    }
    setState('sending');
    try {
      const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
      const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
      const res = await fetch(`${url}/rest/v1/cps_contact_requests`, {
        method: 'POST',
        headers: { apikey: key, Authorization: `Bearer ${key}`, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
        body: JSON.stringify(body),
      });
      if (!res.ok) throw new Error(await res.text());
      setState('ok');
      try { let land = {}; try { land = JSON.parse(sessionStorage.getItem('cps_landing') || '{}') || {}; } catch {} window.gtag?.('event', 'generate_lead', { form: 'trang-chu-bao-gia', page_path: location.pathname, landing_page: land.page, landing_source: land.src }); } catch {}
      e.target.reset();
    } catch (err) {
      console.error(err);
      setError(`Gửi không thành công, vui lòng gọi hotline ${SITE.hotline}.`);
      setState('error');
    }
  }

  if (state === 'ok')
    return <div className="qf-ok">Cảm ơn anh/chị! Kỹ thuật CPSTECH sẽ gọi lại sớm để tư vấn và báo giá.</div>;

  return (
    <form className="qf" onSubmit={onSubmit}>
      <div className="qf-grid">
        <label><span>Họ và tên <i>*</i></span><input name="name" required maxLength={120} autoComplete="name" /></label>
        <label><span>Số điện thoại <i>*</i></span><input name="phone" required inputMode="tel" maxLength={20} autoComplete="tel" /></label>
        <label><span>Loại công trình</span><select name="type" defaultValue={TYPES.includes(defaultType) ? defaultType : TYPES[0]}>{TYPES.map((t) => <option key={t}>{t}</option>)}</select></label>
        <label><span>Email (không bắt buộc)</span><input name="email" type="email" maxLength={200} autoComplete="email" /></label>
      </div>
      <label><span>Nhu cầu <i>*</i></span><textarea name="need" rows={3} required maxLength={3000} placeholder="Ví dụ: văn phòng 2 tầng, 5 cửa, khoảng 60 nhân viên cần chấm công khuôn mặt" /></label>
      <div className="qf-file">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M12 16V4M7 9l5-5 5 5M4 20h16" /></svg>
        <div><b>Có ảnh mặt bằng hoặc danh sách thiết bị?</b><br />Gửi qua <a href={SITE.zalo} target="_blank" rel="noopener">Zalo {SITE.hotline}</a> hoặc <a href={`mailto:${SITE.email}`}>{SITE.email}</a></div>
      </div>
      {state === 'error' && <div className="qf-err">{error}</div>}
      <button className="qf-btn" disabled={state === 'sending'}>{state === 'sending' ? 'Đang gửi…' : 'Gửi yêu cầu'}</button>
      <p className="qf-note">Thông tin chỉ dùng để liên hệ tư vấn, báo giá.</p>
    </form>
  );
}
