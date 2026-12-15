import Link from 'next/link';
import { SITE, og } from '@/lib/site';

// Trang chính sách giao hàng – đổi trả (Google Merchant Center bắt buộc có link chính sách đổi trả).
// Nội dung theo anh Công duyệt 12/12/2026, cập nhật phí giao 15/12/2026: đơn từ 500.000đ miễn phí, dưới 500.000đ phí 30.000đ; nhận trả/đổi hàng lỗi nhà sản xuất trong 7 ngày.
export const metadata = {
  title: 'Chính sách giao hàng và đổi trả',
  description: 'Chính sách giao hàng, đổi trả và bảo hành tại CPSTECH: miễn phí giao hàng toàn quốc cho đơn từ 500.000đ, đổi trả miễn phí trong 7 ngày nếu sản phẩm lỗi do nhà sản xuất.',
  alternates: { canonical: '/chinh-sach-doi-tra/' },
  openGraph: og('/chinh-sach-doi-tra/'),
};

export default function ReturnPolicy() {
  return (
    <div className="container page">
      <h1>Chính sách giao hàng và đổi trả</h1>
      <p className="lead">Áp dụng cho sản phẩm mua tại {SITE.company} qua website cpstech.vn, hotline hoặc Zalo.</p>

      <div className="card" style={{ marginBottom: 16 }}>
        <h2 className="h3">1. Giao hàng</h2>
        <ul>
          <li>Phí giao hàng toàn quốc: <strong>miễn phí</strong> cho đơn từ 500.000đ; đơn dưới 500.000đ phí <strong>30.000đ</strong>.</li>
          <li>Thời gian: đơn được xử lý trong 0–1 ngày làm việc, giao trong 1–5 ngày tùy khu vực. Nội thành Hà Nội và TP.HCM có thể giao nhanh trong 2 giờ.</li>
          <li>Thanh toán: tiền mặt khi nhận hàng hoặc chuyển khoản ngân hàng.</li>
          <li>Khách cần lắp đặt: kỹ thuật viên CPSTECH lắp đặt tận nơi tại Hà Nội và TP.HCM, chi phí báo trước khi thực hiện.</li>
        </ul>
      </div>

      <div className="card" style={{ marginBottom: 16 }}>
        <h2 className="h3">2. Đổi trả</h2>
        <ul>
          <li>CPSTECH nhận <strong>đổi hoặc trả hàng trong 7 ngày</strong> kể từ ngày nhận hàng nếu sản phẩm <strong>lỗi do nhà sản xuất</strong>.</li>
          <li>Sản phẩm lỗi do nhà sản xuất được đổi mới hoặc hoàn tiền, <strong>miễn phí</strong> (CPSTECH chịu phí vận chuyển đổi trả).</li>
          <li>Điều kiện: sản phẩm còn đủ phụ kiện, hộp và phiếu bảo hành; không bị rơi vỡ, vào nước, cháy nổ hoặc hư hỏng do lắp đặt, sử dụng sai hướng dẫn.</li>
          <li>CPSTECH không nhận trả hàng khi khách đổi ý hoặc sản phẩm không lỗi.</li>
        </ul>
      </div>

      <div className="card" style={{ marginBottom: 16 }}>
        <h2 className="h3">3. Cách yêu cầu đổi trả</h2>
        <ol>
          <li>Gọi hoặc nhắn Zalo <a href={`tel:${SITE.hotlineTel}`}>{SITE.hotline}</a>, hoặc email <a href={`mailto:${SITE.email}`}>{SITE.email}</a>, kèm mã đơn hoặc số điện thoại mua hàng và mô tả lỗi.</li>
          <li>Kỹ thuật CPSTECH kiểm tra, xác nhận lỗi và hướng dẫn gửi hàng về hoặc đến nhận tận nơi.</li>
          <li>Sau khi nhận và kiểm tra sản phẩm, CPSTECH đổi sản phẩm mới hoặc hoàn tiền cho khách.</li>
        </ol>
      </div>

      <div className="card">
        <h2 className="h3">Địa chỉ nhận hàng đổi trả</h2>
        {SITE.offices.map((o) => (
          <p key={o.city}>📍 {o.city}: {o.address} – ĐT <a href={`tel:${o.tel}`}>{o.phone}</a></p>
        ))}
        <p className="muted">{SITE.hours}</p>
        <p>Cần hỗ trợ thêm? Xem trang <Link href="/lien-he/">Liên hệ</Link>.</p>
      </div>
    </div>
  );
}
