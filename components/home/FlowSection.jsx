import QuoteForm from '@/components/home/QuoteForm';

const STEPS = [
  ['Gửi nhu cầu', 'Điền mẫu bên cạnh, hoặc gửi ảnh mặt bằng, danh sách thiết bị qua Zalo, email.'],
  ['Khảo sát, tư vấn miễn phí', 'Kỹ thuật khảo sát tận nơi, đề xuất thiết bị theo ngân sách, kèm phương án tương đương nếu cần.'],
  ['Nhận báo giá', 'Báo giá ghi rõ mã hàng, hãng, số lượng từng thiết bị.'],
  ['Lắp đặt, bàn giao tận nơi', 'Thi công, cài đặt, hướng dẫn sử dụng; bảo hành chính hãng.'],
];

// Khối "Từ yêu cầu tới bàn giao" + form báo giá – dùng ở trang chủ và các trang giải pháp.
export default function FlowSection({ defaultType }) {
  return (
    <section className="nh-flow" id="tu-van">
      <div className="wrap flow-in">
        <div className="steps rv">
          <h2 className="big">Từ yêu cầu tới bàn giao</h2>
          <p className="sd" style={{ fontSize: 16, margin: '6px 0 28px' }}>Bốn bước để có hệ thống chạy ổn định cho công trình.</p>
          <ol>
            {STEPS.map(([t, d], k) => <li key={t}><span className="no">{k + 1}</span><div><b>{t}</b><p>{d}</p></div></li>)}
          </ol>
        </div>
        <div className="qcard rv">
          <h3>Gửi yêu cầu báo giá công trình</h3>
          <p className="sd" style={{ fontSize: 15, margin: '0 0 18px' }}>Kỹ thuật sẽ liên hệ lại qua số điện thoại anh/chị để lại.</p>
          <QuoteForm defaultType={defaultType} />
        </div>
      </div>
    </section>
  );
}
