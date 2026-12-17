import Link from 'next/link';
import Image from 'next/image';
import ProductCard from '@/components/ProductCard';
import { getCategoryUnderPrice, getProductsBySlugs, getLatestPosts, getRandomLockers, getPostsPage, getHomeCategoryTiles } from '@/lib/db';
import { SITE, STATIC_SEO, og, href } from '@/lib/site';
import JsonLd from '@/components/JsonLd';
import { organization, website } from '@/lib/schema';
import HomeReveal from '@/components/home/HomeReveal';
import FlowSection from '@/components/home/FlowSection';
import WhyBand from '@/components/home/WhyBand';
import { HERO_SVG, HERO_BG } from '@/components/home/art';
import './home.css';

export const revalidate = 86400;
// Giữ nguyên title, description, canonical như trang chủ cũ (không ảnh hưởng thứ hạng).
export const metadata = {
  title: { absolute: STATIC_SEO.home.title },
  description: STATIC_SEO.home.description,
  alternates: { canonical: '/' },
  openGraph: og('/'),
};

const ROT = ['văn phòng, tòa nhà', 'nhà máy, khu công nghiệp', 'chung cư mini, nhà trọ', 'phòng gym, spa, bể bơi', 'khách sạn, homestay'];
const TICK = ['Hàng chính hãng 100%', 'Lắp đặt, bảo hành tận nơi', 'Khảo sát, tư vấn miễn phí', 'Báo giá đúng nhu cầu', 'Hỗ trợ kỹ thuật 24/7', 'Hơn 10 năm kinh nghiệm', 'Hơn 1.000 khách hàng', 'Thi công toàn quốc'];

const BLOB = 'https://4hahhr1qlrehla11.public.blob.vercel-storage.com/';
// Ảnh nền mờ cho từng ô giải pháp: lấy từ ảnh công trình / bài viết đã có trên web
// Sản phẩm bán chạy trên trang chủ – anh có thể đổi mẫu bằng cách sửa slug ở đây.
const BEST_TA = ['may-cham-cong-van-tay-ronald-jack-x628-c', 'may-cham-cong-van-tay-zkteco-ua300', 'may-cham-cong-van-tay-wise-eye-wse-808', 'ronald-jack-dg-600-may-cham-cong-van-tay'];
const BEST_LOCKS = ['khoa-hut-nam-cham-ym-280nled', 'khoa-tha-chot-yb-600b-led'];

// Dòng tên hãng (khối nhóm hàng) – mỗi hãng link tới danh mục máy chấm công của hãng (17/12 anh yêu cầu)
const BRANDS = [['ZKTeco', 'may-cham-cong-zkteco'], ['Ronald Jack', 'may-cham-cong-ronald-jack'], ['Suprema', 'may-cham-cong-suprema'], ['Soyal', 'may-cham-cong-soyal'], ['Virdi', 'may-cham-cong-virdi'], ['Wise Eye', 'may-cham-cong-wise-eye']];

const SOLS = [
  ['Văn phòng, tòa nhà', 'Chấm công, kiểm soát ra vào bằng vân tay, khuôn mặt. Phân quyền ra vào theo từng cửa, từng máy.', '/giai-phap/van-phong-toa-nha/', BLOB + 'cpstech/wm5/2017/12/keangnam-hanoi-landmark-tower-office-for-lease-in-pham-hung6.webp'],
  ['Nhà trọ, chung cư mini', 'Kiểm soát cổng chung bằng vân tay, thẻ từ. Thêm, xóa người dùng ngay trên điện thoại.', '/giai-phap/nha-tro-chung-cu-mini/', BLOB + 'cpstech/wm5/2025/06/ocean-park-1.webp'],
  ['Phòng gym, spa, bể bơi', 'Khóa tủ locker dùng mã số, thẻ từ sang trọng, hiện đại. Có thể kết hợp cổng xoay kiểm soát ra vào, dùng chung một thẻ.', '/giai-phap/gym-spa-be-boi/', '/cong-trinh/san-golf-song-gia/khoa-tu-do-dung-the-san-golf-song-gia-1.webp'],
  ['Nhà máy, KCN', 'Chấm công vân tay, khuôn mặt dung lượng lớn, cổng cửa tự động, tủ đồ công nhân.', '/giai-phap/nha-may-kcn/', BLOB + 'cpstech/wm5/2017/06/matsuo-slide.webp'],
  ['Khách sạn, nhà nghỉ', 'Khóa phòng khách sạn kết hợp phần mềm lễ tân, kiểm soát thang máy.', '/giai-phap/khach-san-homestay/', BLOB + 'cpstech/wm5/2017/09/khoa-the-tu-2.webp'],
  ['Cửa kính, showroom', 'Khóa cửa kính dùng pin hoặc khóa thả chốt kèm đầu đọc, không khoan đục lên kính.', '/giai-phap/cua-kinh-showroom/', BLOB + 'cpstech/wm5/2025/06/315b5a7c-98e1-47a1-a418-90378128a4f5.webp'],
];


// [danh mục, tên, ảnh đại diện anh chọn (16/12)]
const TILES = [
  ['may-cham-cong-bang-van-tay', 'Máy chấm công vân tay', 'https://4hahhr1qlrehla11.public.blob.vercel-storage.com/cpstech/wm5/sp/v2/may-cham-cong-van-tay-zkteco-ua300-1.webp'],
  ['may-cham-cong-bang-khuon-mat', 'Máy chấm công khuôn mặt', 'https://4hahhr1qlrehla11.public.blob.vercel-storage.com/cpstech/wm5/sp/v3/may-cham-cong-khuon-mat-van-tay-ronald-jack-ai07f-1.webp'],
  ['kiem-soat-thang-may', 'Kiểm soát thang máy', 'https://4hahhr1qlrehla11.public.blob.vercel-storage.com/cpstech/wm5/2017/06/bo-dieu-khien-thang-may-zkteco-ec10_733.webp'],
  ['kiem-soat-cua-ra-vao', 'Kiểm soát cửa ra vào', 'https://4hahhr1qlrehla11.public.blob.vercel-storage.com/cpstech/wm5/sp/v3/bo-kiem-soat-cua-nha-tro-sf200-1.webp'],
  ['kiem-soat-an-ninh-cong', 'Cổng xoay, barrier'],
  ['khoa-cua-bang-van-tay', 'Khóa cửa vân tay', '/san-pham/solity/khoa-dien-tu-solity-gp-6000bk-1.webp'],
  ['khoa-khach-san', 'Khóa khách sạn'],
  ['khoa-tu-ca-nhan-locker-thong-minh', 'Khóa tủ locker', 'https://4hahhr1qlrehla11.public.blob.vercel-storage.com/cpstech/wm5/yorfan/khoa-tu-do-ma-so-the-tu-uni-emp118-1.webp'],
];

const FAQ = [
  ['Khảo sát và báo giá có mất phí không?', 'Không. Kỹ thuật đến tận nơi khảo sát và gửi báo giá miễn phí.'],
  ['CPSTECH có lắp đặt ở các tỉnh không?', 'Có, khảo sát và lắp đặt toàn quốc, có kỹ thuật tại Hà Nội và TP.HCM.'],
  ['Thiết bị được bảo hành bao lâu?', 'Bảo hành chính hãng theo từng loại thiết bị; thiết bị kiểm soát cửa kính bảo hành 12 tháng.'],
  ['Mất điện thì hệ thống có hoạt động không?', 'Có thể lắp bộ nguồn lưu điện để hệ thống tiếp tục chạy; cách khóa xử lý khi mất điện được chọn theo yêu cầu an toàn của công trình.'],
  ['Khóa tủ locker lắp được cho tủ sắt không?', 'Được, dùng cho cả tủ gỗ và tủ sắt.'],
  ['Mua lẻ thiết bị có được giao hàng không?', 'Được. Giá niêm yết trên web, giao toàn quốc, miễn phí giao cho đơn từ 500.000đ.'],
];

const svg = (s, cls) => <span className={cls} dangerouslySetInnerHTML={{ __html: s }} />;

function Proj({ p, main }) {
  return (
    <Link href={href(p.slug)} className={`pj lift${main ? ' main' : ''}`}>
      {p.cover_url && <Image src={p.cover_url} alt={p.title} fill sizes={main ? '(max-width: 760px) 92vw, 760px' : '(max-width: 760px) 92vw, 384px'} style={{ objectFit: 'cover' }} />}
      <div className="cap"><small>Công trình đã thi công</small><span>{p.title}</span></div>
    </Link>
  );
}

export default async function Home() {
  const [bestTop, bestLocks, lockers, projects, guides, latest, tiles, faceTA, more] = await Promise.all([
    getProductsBySlugs(BEST_TA),
    getProductsBySlugs(BEST_LOCKS),
    getRandomLockers(2),
    getPostsPage(1, 'cong-trinh-da-thi-cong').then((r) => r.items.slice(0, 3)),
    getPostsPage(1, 'tu-van-chon-mua').then((r) => r.items.slice(0, 3)),
    getLatestPosts(3, 'cong-trinh-da-thi-cong'),
    getHomeCategoryTiles(TILES.map((t) => t[0])),
    getCategoryUnderPrice('may-cham-cong-bang-khuon-mat', 10000000, 8), // 16/12 anh dặn: chỉ máy dưới 10 triệu
    getPostsPage(1, 'kien-thuc-thiet-bi').then((r) => r.items.slice(0, 6)),
  ]);
  // Giữ đủ bài trang chủ cũ đang trỏ tới (3 bài mới nhất) + bài tư vấn chọn mua; thiếu thì lấp bằng bài kiến thức thiết bị cho đủ 6 ô (2 hàng x 3)
  const seen = new Set();
  const posts = [...guides, ...latest, ...more].filter((p) => !seen.has(p.slug) && seen.add(p.slug)).slice(0, 6);
  // Sản phẩm bán chạy (16/12 anh dặn): hàng trên 4 máy chấm công; hàng dưới khóa hút, khóa thả chốt, 2 khóa tủ locker.
  // Điện thoại chỉ hiện 4 ô: máy chấm công 1–2, khóa hút, khóa locker (ẩn ô 3,4,6,8 bằng CSS .bestg).
  const featured = [...bestTop.slice(0, 4), ...bestLocks.slice(0, 2), ...lockers.slice(0, 2)];

  return (
    <div className="nhome">
      <JsonLd data={organization()} />
      <JsonLd data={website()} />
      <HomeReveal />

      {/* 1. Banner lớn có hình động */}
      <section className="nh-hero">
        <div className="wrap">
          <div className="box">
            <div dangerouslySetInnerHTML={{ __html: HERO_BG }} style={{ display: 'contents' }} />
            <div dangerouslySetInnerHTML={{ __html: HERO_SVG }} style={{ display: 'contents' }} />
            <div className="shade" />
            <div className="txt">
              <p className="lead1 serif u1">Giải pháp theo công trình</p>
              <h1>Hệ thống kiểm soát ra vào, máy chấm công &amp; khóa cửa điện tử thông minh</h1>
              <p className="rot u3">Thi công cho
                <span className="rot-win"><span className="rot-list">{[...ROT, ROT[0]].map((w, k) => <span key={k}>{w}</span>)}</span></span>
              </p>
              <p className="sub u4">Bạn có yêu cầu, chúng tôi sẽ lên phương án nhanh chóng – hiệu quả nhất. Khảo sát, thiết kế, lắp đặt và bảo hành tận nơi trên toàn quốc.</p>
              <div className="cta u5">
                <a href="#tu-van" className="pill pill-gold">Đặt lịch khảo sát</a>
                <a href={`tel:${SITE.hotlineTel}`} className="pill pill-line">Hotline {SITE.hotline}</a>
              </div>
            </div>
            <ul className="hfeat">
              <li><b>Hơn 10 năm kinh nghiệm</b><span>Thi công toàn quốc</span></li>
              <li><b>Khảo sát tận nơi</b><span>Tư vấn miễn phí</span></li>
              <li><b>Chính hãng, đủ CO CQ</b><span>Bảo hành theo hãng</span></li>
              <li><b>Giao hàng miễn phí</b><span>Đơn từ 500.000đ</span></li>
            </ul>
            <div className="tick" aria-hidden="true">
              <div className="tick-in">{[...TICK, ...TICK].map((t, k) => <span key={k}><b>✓</b>{t}</span>)}</div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Giải pháp: 1 hàng */}
      <section className="nh-sol" id="giai-phap">
        <div className="wrap rv">
          <p className="eyebrow-c">Giải pháp theo công trình</p>
          <h2 className="big" style={{ textAlign: 'center' }}>Bạn đang cần giải pháp cho công trình nào?</h2>
          <div className="solrow">
            {SOLS.map(([t, d, u, img]) => (
              <Link key={t} href={u} className="sol sol-ph lift">
                <Image src={img} alt="" fill sizes="(max-width: 760px) 62vw, 384px" className="sbg" />
                <span className="sveil" aria-hidden="true" />
                <b>{t}</b><span className="sd">{d}</span>
                <span className="sgo2">Xem giải pháp <span aria-hidden="true">→</span></span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Từ yêu cầu tới bàn giao + form báo giá */}
      <FlowSection />

      {/* 4. Đã biết cần mua gì: vào thẳng nhóm hàng (thay khối Nhóm sản phẩm chính) + Sản phẩm bán chạy 2 hàng */}
      <section className="nh-tiles">
        <div className="wrap">
          <div className="head-row rv">
            <div><p className="t1 serif">Thiết bị chính hãng</p><h2 className="big">Đã biết cần mua gì? Vào thẳng nhóm hàng</h2></div>
            <span className="sd brands">{BRANDS.map(([n, slug], i) => <span key={slug}>{i > 0 && ' · '}<Link href={`/${slug}/`}>{n}</Link></span>)}</span>
          </div>
          <div className="tgrid">
            {TILES.map(([slug, name, pic], k) => {
              const t = tiles[k] || {};
              return (
                <Link key={slug} href={`/${slug}/`} className="tile rv">
                  <span className="timg">{(pic || t.image) && <Image src={pic || t.image} alt={name} width={256} height={256} sizes="(max-width: 760px) 40vw, 256px" />}</span>
                  <b>{name}</b>
                  {t.total >= 5 && <span className="sd">{t.total} sản phẩm</span>}
                  <span className="sx">Xem nhóm hàng →</span>
                </Link>
              );
            })}
          </div>
          {featured.length > 0 && (
            <div className="nh-best rv">
              <div className="head-row" style={{ marginBottom: 16 }}><h3 style={{ margin: 0 }}>Sản phẩm bán chạy</h3><Link href="/khoa-tu-ca-nhan-locker-thong-minh/">Xem khóa tủ locker →</Link></div>
              <div className="product-grid bestg">{featured.map((p) => <ProductCard key={p.slug} p={p} />)}</div>
            </div>
          )}
          {faceTA.length > 0 && (
            <div className="nh-best rv">
              <div className="head-row" style={{ marginBottom: 16 }}><h2 style={{ margin: 0, fontSize: 20 }}>Máy chấm công khuôn mặt</h2><Link href="/may-cham-cong-bang-khuon-mat/">Xem tất cả →</Link></div>
              <div className="product-grid">{faceTA.map((p) => <ProductCard key={p.slug} p={p} />)}</div>
            </div>
          )}
        </div>
      </section>

      {/* 6. Vì sao chọn CPSTECH */}
      <WhyBand />

      {/* 7. Công trình tiêu biểu */}
      {projects.length > 0 && (
        <section className="nh-proj">
          <div className="wrap">
            <div className="head-row rv"><h2 className="big">Công trình tiêu biểu</h2><Link href="/cong-trinh-da-thi-cong/">Xem tất cả công trình →</Link></div>
            <div className="pj-grid rv">
              <Proj p={projects[0]} main />
              {projects.length > 1 && <div className="pj-side">{projects.slice(1).map((p) => <Proj key={p.slug} p={p} />)}</div>}
            </div>
          </div>
        </section>
      )}

      {/* 8. Kiến thức chọn thiết bị */}
      {posts.length > 0 && (
        <section className="nh-guide">
          <div className="wrap">
            <div className="head-row rv"><h2 className="big">Kiến thức chọn thiết bị</h2><Link href={guides.length >= 3 ? '/tu-van-chon-mua/' : '/tin-tuc/'}>Xem tất cả bài viết →</Link></div>
            <div className="g-grid">
              {posts.map((p) => (
                <Link key={p.slug} href={href(p.slug)} className="gcard lift rv">
                  <div className="gcov">{p.cover_url && <Image src={p.cover_url} alt={p.title} fill sizes="(max-width: 1000px) 92vw, 384px" style={{ objectFit: 'cover' }} />}</div>
                  <b>{p.title}</b><span className="sx">Đọc bài →</span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 9. Câu hỏi thường gặp: tiêu đề giữa, câu hỏi chia 2 cột cân nhau */}
      <section className="nh-faq">
        <div className="wrap">
          <h2 className="big rv" style={{ textAlign: 'center', marginBottom: 8 }}>Câu hỏi thường gặp</h2>
          <p className="sd rv" style={{ textAlign: 'center', fontSize: 15, margin: '0 0 28px' }}>Chưa thấy câu trả lời? Gọi kỹ thuật <a href={`tel:${SITE.hotlineTel}`} style={{ color: '#8A6508', fontWeight: 700 }}>{SITE.hotline}</a>.</p>
          <div className="fgrid">
            {FAQ.map(([q, a]) => <details key={q} className="rv fq"><summary>{q}</summary><p>{a}</p></details>)}
          </div>
        </div>
      </section>
    </div>
  );
}
