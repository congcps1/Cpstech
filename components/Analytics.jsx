import Script from 'next/script';

// Google Analytics 4 – property "CPSTECH - cpstech.vn"
export const GA_ID = 'G-XEJ5T3M8F3';

// Chỉ đo trên tên miền chính (không đo bản preview Vercel, localhost, trang quản trị).
// Đo thêm 3 hành động ra khách: bấm gọi hotline, bấm Zalo; form báo giá gửi sự kiện trong ContactForm.
const boot = `
(function(){
  var h = location.hostname;
  if (h !== 'cpstech.vn' && h !== 'www.cpstech.vn') return;
  if (location.pathname.indexOf('/quan-tri') === 0) return;
  window.dataLayer = window.dataLayer || [];
  function gtag(){ dataLayer.push(arguments); }
  window.gtag = gtag;
  gtag('js', new Date());
  gtag('config', '${GA_ID}');
  var s = document.createElement('script');
  s.async = true;
  s.src = 'https://www.googletagmanager.com/gtag/js?id=${GA_ID}';
  document.head.appendChild(s);
  document.addEventListener('click', function(e){
    var a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
    if (!a) return;
    var href = a.getAttribute('href') || '';
    if (href.indexOf('tel:') === 0) {
      gtag('event', 'click_call', { phone: href.slice(4), page_path: location.pathname });
    } else if (/zalo\\.me|zalo\\.vn/i.test(href)) {
      gtag('event', 'click_zalo', { link_url: href, page_path: location.pathname });
    }
  }, true);
})();`;

export default function Analytics() {
  return <Script id="ga4" strategy="afterInteractive">{boot}</Script>;
}
