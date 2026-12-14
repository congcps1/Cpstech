'use client';
import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

// Microsoft Clarity: bản đồ nhiệt + ghi lại phiên xem của khách (miễn phí).
// Tải khi khách tương tác (chạm, cuộn, bấm phím) hoặc sau 3 giây để không làm chậm trang / không ảnh hưởng PageSpeed.
// Chỉ chạy trên web thật cpstech.vn, không chạy ở bản xem trước và trang quản trị /quan-tri/.
const CLARITY_ID = 'CLARITY_ID_PLACEHOLDER';

export default function Clarity() {
  const pathname = usePathname() || '';
  useEffect(() => {
    if (!CLARITY_ID || CLARITY_ID.includes('PLACEHOLDER') || window.__clarityLoaded) return;
    if (pathname.startsWith('/quan-tri')) return;
    if (!/(^|\.)cpstech\.vn$/.test(location.hostname) && !location.search.includes('clarity_test=1')) return;
    let done = false;
    const ev = ['pointerdown', 'keydown', 'touchstart', 'scroll'];
    const load = () => {
      if (done) return;
      done = true;
      ev.forEach((e) => removeEventListener(e, load, true));
      clearTimeout(timer);
      window.__clarityLoaded = true;
      window.clarity = window.clarity || function () { (window.clarity.q = window.clarity.q || []).push(arguments); };
      const s = document.createElement('script');
      s.async = true;
      s.src = `https://www.clarity.ms/tag/${CLARITY_ID}`;
      document.head.appendChild(s);
    };
    ev.forEach((e) => addEventListener(e, load, { capture: true, passive: true, once: true }));
    const timer = setTimeout(load, 3000);
    return () => { ev.forEach((e) => removeEventListener(e, load, true)); clearTimeout(timer); };
  }, [pathname]);
  return null;
}
