// Dải "Vì sao chọn CPSTECH" – dùng ở trang chủ và các trang giải pháp.
const WHY = [
  ['Hơn 10 năm kinh nghiệm', 'Thi công cho doanh nghiệp, công trình trên toàn quốc.', '<path d="M4 21V5l8-2v18M12 9h8v12M7 8h2M7 12h2M7 16h2M15 13h2M15 17h2"/>'],
  ['Khảo sát, lắp đặt tận nơi', 'Kỹ thuật đến tận công trình ở Hà Nội, TP.HCM và các tỉnh.', '<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.4-.6-.6-2.4z"/>'],
  ['Chính hãng, đủ CO, CQ', 'Đúng mã hàng của hãng.', '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M8.5 12l2.5 2.5 4.5-5"/>'],
  ['Miễn phí giao hàng', 'Đơn từ 500.000đ, giao toàn quốc.', '<path d="M3 6h11v10H3zM14 10h4l3 3v3h-7"/><circle cx="7" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/>'],
  ['Đổi trả trong 7 ngày', 'Hàng lỗi đổi miễn phí; không vừa ý trả lại, hoàn 85%.', '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>'],
];

const ico = (p) => `<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="#E8B931" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
const svg = (s, cls) => <span className={cls} dangerouslySetInnerHTML={{ __html: s }} />;

export default function WhyBand() {
  return (
      <section className="nh-why">
        <div className="wrap">
          <div className="band rv">
            <h2>Vì sao chọn CPSTECH</h2>
            <div className="wgrid">
              {WHY.map(([t, d, p]) => <div key={t} className="wi">{svg(ico(p), 'wic')}<b>{t}</b><span>{d}</span></div>)}
            </div>
          </div>
        </div>
      </section>
  );
}
