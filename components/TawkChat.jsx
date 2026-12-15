'use client';
import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
// Property tawk.to riêng của cpstech.vn (tách khỏi idmart ngày 10/12/2026; property cũ dùng chung: 68c2817d0b3548192e853f75/1j4rsjkt4)
const TAWK_SRC = 'https://embed.tawk.to/5a1ce637198bd56b8c03db50/1j4rs5p55';

// Khung chat tawk.to: xem khách đang online, đang xem trang nào (mục Monitoring) và chat với khách.
// Tải khi khách tương tác (chạm, cuộn, bấm phím) hoặc sau 4 giây để không làm chậm trang / không ảnh hưởng SEO.
// Nút chat ở góc phải, dưới cùng, bên dưới nút Zalo / Gọi (.float-contact trong globals.css đã chừa chỗ).
// Không tải ở trang quản trị /quan-tri/.

export default function TawkChat() {
  const pathname = usePathname() || '';
  const isAdmin = pathname.startsWith('/quan-tri');

  useEffect(() => {
    if (isAdmin || !TAWK_SRC || window.__tawkLoaded) return;
    let done = false;
    const ev = ['pointerdown', 'keydown', 'touchstart', 'scroll'];
    const load = () => {
      if (done) return;
      done = true;
      ev.forEach((e) => removeEventListener(e, load, true));
      clearTimeout(timer);
      window.__tawkLoaded = true;
      window.Tawk_API = window.Tawk_API || {};
      window.Tawk_API.customStyle = {
        visibility: {
          desktop: { position: 'br', xOffset: 11, yOffset: 12 },
          mobile: { position: 'br', xOffset: 3, yOffset: 78 }, // nằm trên thanh liên hệ cuối màn hình điện thoại
        },
      };
      window.Tawk_LoadStart = new Date();
      const s = document.createElement('script');
      s.async = true;
      s.src = TAWK_SRC;
      s.charset = 'UTF-8';
      document.body.appendChild(s);
    };
    ev.forEach((e) => addEventListener(e, load, { capture: true, passive: true, once: true }));
    const timer = setTimeout(load, 4000);
    return () => {
      ev.forEach((e) => removeEventListener(e, load, true));
      clearTimeout(timer);
    };
  }, [isAdmin]);

  return null;
}
