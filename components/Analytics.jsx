import Script from 'next/script';

// Google Analytics 4 – property "CPSTECH - cpstech.vn"
export const GA_ID = 'G-XEJ5T3M8F3';

// Chỉ đo trên tên miền chính (không đo bản preview Vercel, localhost, trang quản trị).
// Đo thêm 3 hành động ra khách: bấm gọi hotline, bấm Zalo; form báo giá gửi sự kiện trong ContactForm.
// Mỗi lượt bấm gọi/Zalo ghi: trang đang xem, trang vào đầu tiên (landing_page), nguồn (landing_source), vị trí nút.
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
  // Trang đầu tiên khách vào trong phiên + nguồn (Google, Facebook, gõ thẳng...) để ghép với từ khóa trong Search Console.
  var LK = 'cps_landing';
  var land = null;
  try { land = JSON.parse(sessionStorage.getItem(LK) || 'null'); } catch(e) {}
  if (!land) {
    var ref = document.referrer || '';
    var src = 'truc_tiep';
    if (ref) {
      try {
        var rh = new URL(ref).hostname;
        if (rh.indexOf('cpstech.vn') >= 0) src = 'noi_bo';
        else if (/google\./.test(rh)) src = 'google';
        else if (/bing\.|coccoc\.|yahoo\./.test(rh)) src = 'tim_kiem_khac';
        else if (/facebook\.|fb\.|zalo\.|tiktok\.|youtube\./.test(rh)) src = 'mang_xa_hoi';
        else src = rh;
      } catch(e) { src = 'khac'; }
    }
    if (/[?&]gclid=/.test(location.search)) src = 'google_ads';
    land = { page: location.pathname, src: src };
    try { sessionStorage.setItem(LK, JSON.stringify(land)); } catch(e) {}
  }
  // Vị trí nút: đầu trang / nút nổi / chân trang / nội dung trang.
  function where(a) {
    if (a.closest('.float-btn') || /float/.test(a.className || '')) return 'nut_noi';
    if (a.closest('header')) return 'dau_trang';
    if (a.closest('footer')) return 'chan_trang';
    return 'noi_dung';
  }
  document.addEventListener('click', function(e){
    var a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
    if (!a) return;
    var href = a.getAttribute('href') || '';
    var base = {
      page_path: location.pathname,
      landing_page: land.page,
      landing_source: land.src,
      button_location: where(a),
      transport_type: 'beacon'
    };
    if (href.indexOf('tel:') === 0) {
      base.phone = href.slice(4);
      gtag('event', 'click_call', base);
    } else if (/zalo\.me|zalo\.vn/i.test(href)) {
      base.link_url = href;
      gtag('event', 'click_zalo', base);
    }
  }, true);
})();`;

export default function Analytics() {
  return <Script id="ga4" strategy="afterInteractive">{boot}</Script>;
}
