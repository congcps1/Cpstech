'use client';
import { useEffect } from 'react';

// Điện thoại: hàng nút lọc vuốt ngang – tự cuộn để nút đang chọn hiện trong màn hình.
export default function ChipScroll() {
  useEffect(() => {
    document.querySelectorAll('.filter-bar').forEach((bar) => {
      const on = bar.querySelector('.chip-on');
      if (on && bar.scrollWidth > bar.clientWidth) bar.scrollLeft = on.offsetLeft - bar.offsetLeft - 16;
    });
  }, []);
  return null;
}
