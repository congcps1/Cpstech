import Link from 'next/link';
import { SITE, og } from '@/lib/site';

// Trang chính sách vận chuyển – đổi trả (link ở footer, merchantReturnLink trong JSON-LD, Merchant Center).
// Theo yêu cầu chat SEO 16/12/2026: miễn phí giao đơn từ 500.000đ, dưới 500.000đ phí 30.000đ; lỗi NSX/giao sai model đổi miễn phí 7 ngày;
// trả không lý do 7 ngày hoàn 85% (phí 15%), khách chịu phí gửi trả; bảo hành 12 tháng.
// URL cũ /chinh-sach-doi-tra/ chuyển hướng 301 về đây (next.config.mjs).
const PATH = '/chinh-sach-van-chuyen-doi-tra/';
export const metadata = {
  title: 'Chính sách vận chuyển và đổi trả',
  description: 'Chính sách vận chuyển, đổi trả và bảo hành tại CPSTECH: miễn phí giao hàng toàn quốc cho đơn từ 500.000đ, đổi miễn phí 7 ngày nếu lỗi nhà sản xuất, bảo hành 12 tháng.',
  alternates: { canonical: PATH },
  openGraph: og(PATH),
};

export default function ShippingReturnPolicy() {
  return (
    <div className="container page">
      <h1>Chính sách vận chuyển và đổi trả</h1>
      <p className="lead">Áp dụng cho sản phẩm mua tại {SITE.company} qua website cpstech.vn, hotline hoặc Zalo.</p>

      <div className="card" style={{ marginBottom: 16 }}>
        <h2 className="h3">1. Vận chuyển</h2>
        <ul>
          <li>Giao hàng toàn quốc. Đơn từ <strong>500.000đ</strong> được <strong>miễn phí giao hàng</strong>; đơn dưới 500.000đ phí <strong>30.000đ/đơn</strong>.</li>
          <li>Đơn được xử lý trong 0–1 ngày làm việc, thời gian giao 1–5 ngày tùy khu vực. Nội thành Hà Nội và TP.HCM có thể giao nhanh trong 2 giờ.</li>
          <li>Thanh toán: tiền mặt khi nhận hàng hoặc chuyển khoản ngân hàng.</li>
          <li>Cần lắp đặt: kỹ thuật viên CPSTECH lắp tận nơi tại Hà Nội và TP.HCM, chi phí báo trước khi thực hiện.</li>
        </ul>
      </div>

      <div className="card" style={{ marginBottom: 16 }}>
        <h2 className="h3">2. Đổi hàng lỗi hoặc giao sai model</h2>
        <ul>
          <li>Sản phẩm <strong>lỗi do nhà sản xuất</strong> hoặc <strong>giao sai model</strong> được <strong>đổi miễn phí trong 7 ngày</strong> kể từ ngày nhận hàng. CPSTECH chịu toàn bộ phí vận chuyển đổi hàng.</li>
          <li>Không áp dụng khi sản phẩm bị rơi vỡ, vào nước, cháy nổ hoặc hư hỏng do lắp đặt, sử dụng sai hướng dẫn.</li>
        </ul>
      </div>

      <div className="card" style={{ marginBottom: 16 }}>
        <h2 className="h3">3. Trả hàng không cần lý do</h2>
        <ul>
          <li>Khách được trả hàng trong <strong>7 ngày</strong> kể từ ngày nhận, kể cả khi đổi ý.</li>
          <li>Điều kiện: hàng chưa qua sử dụng, còn đủ tem mác, phụ kiện và hộp.</li>
          <li>CPSTECH hoàn <strong>85% giá trị sản phẩm</strong> (phí nhập lại kho 15%). Khách chịu phí gửi hàng trả về.</li>
        </ul>
      </div>

      <div className="card" style={{ marginBottom: 16 }}>
        <h2 className="h3">4. Bảo hành</h2>
        <ul>
          <li>Sản phẩm được <strong>bảo hành 12 tháng</strong> theo phiếu bảo hành hoặc tem của CPSTECH.</li>
        </ul>
      </div>

      <div className="card" style={{ marginBottom: 16 }}>
        <h2 className="h3">5. Cách yêu cầu đổi trả, bảo hành</h2>
        <ol>
          <li>Gọi hoặc nhắn Zalo cho CPSTECH theo số bên dưới, kèm mã đơn hoặc số điện thoại mua hàng và mô tả tình trạng sản phẩm.</li>
          <li>Kỹ thuật CPSTECH kiểm tra, xác nhận và hướng dẫn gửi hàng về hoặc đến nhận tận nơi.</li>
          <li>Sau khi nhận và kiểm tra sản phẩm, CPSTECH đổi sản phẩm hoặc hoàn tiền cho khách.</li>
        </ol>
      </div>

      <div className="card">
        <h2 className="h3">Liên hệ</h2>
        {SITE.offices.map((o) => (
          <p key={o.city}>📍 {o.city}: {o.address} – ĐT <a href={`tel:${o.tel}`}>{o.phone}</a></p>
        ))}
        <p className="muted">{SITE.hours}</p>
        <p>Cần hỗ trợ thêm? Xem trang <Link href="/lien-he/">Liên hệ</Link>.</p>
      </div>
    </div>
  );
}
