'use client';
import { useState } from 'react';
import Link from 'next/link';

const DATA = [
  { label: 'Văn phòng, tòa nhà', title: 'Kiểm soát ra vào văn phòng, tòa nhà', desc: 'Nhân viên ra vào bằng khuôn mặt hoặc thẻ, phân quyền theo phòng và khung giờ, dữ liệu dùng luôn cho chấm công.', fit: 'văn phòng 20–500 người, tòa nhà nhiều tầng', url: '/he-thong-thiet-bi-kiem-soat-ra-vao/', flow: ['Đầu đọc khuôn mặt / thẻ', 'Bộ điều khiển trung tâm', 'Khóa nam châm, nút exit', 'Phần mềm quản lý'] },
  { label: 'Nhà trọ, chung cư mini', title: 'Cửa từ cho nhà trọ, chung cư mini', desc: 'Mỗi phòng một thẻ, mất thẻ khóa ngay. Lắp cho cửa sắt, cửa cổng, có lưu điện khi mất điện.', fit: 'nhà trọ 10–60 phòng, chung cư mini', url: '/kiem-soat-ra-vao-nha-tro-chung-cu-mini/', flow: ['Đầu đọc wifi', 'Khóa hút nam châm 280kg', 'Nút exit, giá đỡ', 'Bộ nguồn lưu điện'] },
  { label: 'Gym, spa, bể bơi', title: 'Khóa tủ locker cho khu thay đồ', desc: 'Khách dùng vòng đeo tay thẻ từ hoặc mã số, lễ tân không phải giữ chìa. Lắp được cho tủ gỗ và tủ sắt.', fit: 'phòng gym, spa, bể bơi, sân golf', url: '/khoa-tu-ca-nhan-locker-thong-minh/', flow: ['Vòng đeo tay / mã số', 'Khóa tủ điện tử', 'Thẻ quản lý mở khẩn'] },
  { label: 'Nhà máy, KCN', title: 'Chấm công và tủ đồ cho nhà máy', desc: 'Chấm công khuôn mặt cho ca đông người, cổng kiểm soát, tủ đồ cá nhân cho công nhân số lượng lớn.', fit: 'nhà máy từ 100 công nhân', url: '/may-cham-cong-bang-khuon-mat/', flow: ['Máy chấm công khuôn mặt', 'Cổng tripod / flap barrier', 'Phần mềm chấm công', 'Báo cáo lương'] },
  { label: 'Khách sạn, homestay', title: 'Khóa thẻ phòng khách sạn', desc: 'Lễ tân cấp thẻ theo ngày ở, thẻ hết hạn tự khóa, có thể dùng chung thẻ cho thang máy.', fit: 'khách sạn, homestay, căn hộ dịch vụ', url: '/khoa-khach-san/', flow: ['Đầu ghi thẻ lễ tân', 'Thẻ phòng', 'Khóa khách sạn', 'Kiểm soát thang máy'] },
  { label: 'Cửa kính', title: 'Khóa và kiểm soát cửa kính cường lực', desc: 'Khóa điện tử cửa kính dùng pin, hoặc khóa thả chốt kèm đầu đọc vân tay, thẻ cho cửa kính văn phòng.', fit: 'văn phòng, showroom, cửa hàng', url: '/khoa-cua-kinh/', flow: ['Đầu đọc vân tay / thẻ', 'Khóa thả chốt', 'Nguồn và nút exit'] },
];

export default function SolutionDiagram() {
  const [i, setI] = useState(0);
  const d = DATA[i];
  return (
    <>
      <div className="tabs" role="tablist">
        {DATA.map((x, k) => (
          <button key={x.label} type="button" role="tab" aria-selected={k === i} className={k === i ? 'on' : ''} onClick={() => setI(k)}>{x.label}</button>
        ))}
      </div>
      <div className="card2">
        <div className="left">
          <h3>{d.title}</h3>
          <p>{d.desc}</p>
          <p style={{ color: '#0F1B2D', fontSize: 15 }}><b>Phù hợp:</b> {d.fit}</p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginTop: 8 }}>
            <a href="#tu-van" className="pill pill-navy">Báo giá giải pháp này</a>
            <Link href={d.url} style={{ fontWeight: 700, padding: '13px 4px', color: '#8A6508' }}>Xem thiết bị →</Link>
          </div>
        </div>
        <div className="right">
          <p className="lab">SƠ ĐỒ HỆ THỐNG</p>
          <div className="flow">
            {d.flow.map((n, k) => (
              <div className="step" key={n}>
                <div className="node"><small>BƯỚC {k + 1}</small><span>{n}</span></div>
                {k < d.flow.length - 1 && <span className="arr" aria-hidden="true">→</span>}
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
