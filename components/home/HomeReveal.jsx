'use client';
import { useEffect } from 'react';

// Hiện dần các khối .rv khi cuộn tới. Chỉ ẩn sau khi JS chạy, nên Google và máy không JS vẫn thấy đủ nội dung.
export default function HomeReveal() {
  useEffect(() => {
    const root = document.querySelector('.nhome');
    if (!root || !('IntersectionObserver' in window)) return;
    const els = root.querySelectorAll('.rv');
    const io = new IntersectionObserver((es) => {
      es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: 0.12 });
    els.forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.top < window.innerHeight) el.classList.add('in'); // khối đang trong màn hình: hiện luôn
      else io.observe(el);
    });
    root.classList.add('ready');
    return () => io.disconnect();
  }, []);
  return null;
}
