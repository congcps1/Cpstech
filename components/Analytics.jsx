import Script from 'next/script';

// Google Analytics 4 – property "CPSTECH - cpstech.vn"
export const GA_ID = 'G-XEJ5T3M8F3';

// Chỉ đo trên tên miền chính (không đo bản preview Vercel, localhost, trang quản trị).
// Đo thêm 3 hành động ra khách: bấm gọi hotline, bấm Zalo; form báo giá gửi sự kiện trong ContactForm.
// Mỗi lượt bấm gọi/Zalo ghi: trang đang xem, trang vào đầu tiên (landing_page), nguồn (landing_source), vị trí nút.
const boot = `
(function(){
  if (location.pathname.indexOf('/quan-tri') === 0 || location.pathname.indexOf('/admin') === 0) return;
  // Lượt thử của mình: mở trang với ?test=1 thì cả phiên không ghi (bỏ bằng ?test=0).
  try {
    var tq = new URLSearchParams(location.search).get('test');
    if (tq === '1') sessionStorage.setItem('cps_test', '1');
    if (tq === '0') sessionStorage.removeItem('cps_test');
    if (sessionStorage.getItem('cps_test') === '1') return;
  } catch(e) {}
  var h = location.hostname;
  // GA4 chỉ đo trên tên miền chính; bảng contact_clicks ghi cả bản preview (cột host phân biệt) để thử nghiệm.
  var ga = (h === 'cpstech.vn' || h === 'www.cpstech.vn');
  if (ga) {
    window.dataLayer = window.dataLayer || [];
    window.gtag = function(){ dataLayer.push(arguments); };
    gtag('js', new Date());
    gtag('config', '${GA_ID}');
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=${GA_ID}';
    document.head.appendChild(s);
  }
  // Trang đầu tiên khách vào trong phiên + nguồn + utm, để ghép với từ khóa trong Search Console.
  var LK = 'cps_land2';
  var land = null;
  try { land = JSON.parse(sessionStorage.getItem(LK) || 'null'); } catch(e) {}
  if (!land) {
    var ref = document.referrer || '', rh = '', src = 'truc_tiep';
    if (ref) {
      try {
        rh = new URL(ref).hostname;
        if (rh === h) { rh = ''; src = 'noi_bo'; }
        else if (/google\\./.test(rh)) src = 'google';
        else if (/bing\\.|coccoc\\.|yahoo\\./.test(rh)) src = 'tim_kiem_khac';
        else if (/facebook\\.|fb\\.|zalo\\.|tiktok\\.|youtube\\./.test(rh)) src = 'mang_xa_hoi';
        else src = rh;
      } catch(e) { src = 'khac'; }
    }
    var q = new URLSearchParams(location.search);
    if (q.has('gclid')) src = 'google_ads';
    land = {
      page: location.pathname, src: src, referrer: rh,
      utm_source: q.get('utm_source') || '', utm_medium: q.get('utm_medium') || '', utm_campaign: q.get('utm_campaign') || '',
      gclid: q.has('gclid')
    };
    try { sessionStorage.setItem(LK, JSON.stringify(land)); sessionStorage.setItem('cps_landing', JSON.stringify({ page: land.page, src: src })); } catch(e) {}
  }
  // Vị trí nút (cùng cách gọi tên với idmart.com.vn).
  function where(a) {
    if (a.closest('.mbar')) return 'thanh-duoi-dt';
    if (a.closest('.float-btn') || /float/.test(a.className || '')) return 'nut-noi';
    if (a.closest('.topbar')) return 'dai-tren-cung';
    if (a.closest('header')) return 'dau-trang';
    if (a.closest('footer')) return 'chan-trang';
    if (a.closest('.pd-info, .pd-quote')) return 'trang-san-pham';
    if (a.closest('.post-cta-row, .post-main')) return 'bai-viet';
    if (/\\bbtn\\b/.test(a.className || '')) return 'nut-lien-he';
    return 'trong-noi-dung';
  }
  function send(o) {
    var body = JSON.stringify(Object.assign({ page: location.pathname, landing: land.page,
      referrer: land.referrer || '', utm_source: land.utm_source || '', utm_medium: land.utm_medium || '', utm_campaign: land.utm_campaign || '', gclid: !!land.gclid }, o));
    try {
      if (!(navigator.sendBeacon && navigator.sendBeacon('/api/track', new Blob([body], { type: 'text/plain' })))) {
        fetch('/api/track', { method: 'POST', body: body, keepalive: true });
      }
    } catch(e) {}
  }
  // Khách bôi đen/sao chép số điện thoại (số ghi dạng chữ trong bài, không bấm được) cũng ghi lại: kind 'copy'.
  document.addEventListener('copy', function(){
    try {
      var t = String(window.getSelection() || '').replace(/[^0-9]/g, '');
      var m = t.match(/0(944343868|931783111)/);
      if (m) send({ kind: 'copy', target: m[0], place: 'sao-chep-so' });
    } catch(e) {}
  }, true);
  document.addEventListener('click', function(e){
    var a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
    if (!a) return;
    var href = a.getAttribute('href') || '';
    var kind = href.indexOf('tel:') === 0 ? 'call' : (/zalo\\.me|zalo\\.vn/i.test(href) ? 'zalo' : null);
    if (!kind) return;
    var target = kind === 'call' ? href.slice(4) : href.replace(/^https?:\\/\\/zalo\\.(me|vn)\\//i, '');
    var place = where(a);
    if (ga && window.gtag) {
      var ev = { page_path: location.pathname, landing_page: land.page, landing_source: land.src, button_location: place, transport_type: 'beacon' };
      if (kind === 'call') { ev.phone = target; gtag('event', 'click_call', ev); }
      else { ev.link_url = href; gtag('event', 'click_zalo', ev); }
    }
    send({ kind: kind, target: target, place: place });
  }, true);
})();`;

export default function Analytics() {
  return <Script id="ga4" strategy="afterInteractive">{boot}</Script>;
}
