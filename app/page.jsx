import Link from 'next/link';
import Image from 'next/image';
import ProductCard from '@/components/ProductCard';
import ContactForm from '@/components/ContactForm';
import { getFeaturedProducts, getLatestPosts, getCategoryShowcase, getRandomLockers, getPostsPage } from '@/lib/db';
import { SITE, STATIC_SEO, og, href } from '@/lib/site';
import JsonLd from '@/components/JsonLd';
import { organization, website } from '@/lib/schema';
import HomeReveal from '@/components/home/HomeReveal';
import SolutionDiagram from '@/components/home/SolutionDiagram';
import { HERO_SVG, SOL_ICONS, DEV_ART, TECH_ART, CM_ICONS } from '@/components/home/art';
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

const SOLS = [
  ['Văn phòng, tòa nhà', 'Khuôn mặt, thẻ, phân quyền tầng', '/he-thong-thiet-bi-kiem-soat-ra-vao/'],
  ['Nhà trọ, chung cư mini', 'Cửa từ mỗi phòng một thẻ', '/kiem-soat-ra-vao-nha-tro-chung-cu-mini/'],
  ['Gym, spa, bể bơi', 'Khóa tủ locker vòng đeo tay', '/khoa-tu-ca-nhan-locker-thong-minh/'],
  ['Nhà máy, KCN', 'Chấm công ca đông người', '/may-cham-cong-bang-khuon-mat/'],
  ['Khách sạn, homestay', 'Khóa thẻ phòng, thang máy', '/khoa-khach-san/'],
  ['Cửa kính, showroom', 'Khóa cửa kính, thả chốt', '/khoa-cua-kinh/'],
];

const GROUPS = [
  ['Máy chấm công', 'ZKTeco, Ronald Jack, Wise Eye, Suprema', '/may-cham-cong/'],
  ['Kiểm soát ra vào', 'Suprema, ZKTeco, Soyal, Virdi', '/he-thong-thiet-bi-kiem-soat-ra-vao/'],
  ['Khóa thông minh', 'Khóa vân tay, khuôn mặt, cửa kính, khách sạn', '/khoa-dien-tu-thong-minh/'],
  ['Cổng xoay', 'Tripod, flap barrier, swing barrier', '/kiem-soat-an-ninh-cong/'],
  ['Khóa tủ locker', 'Thẻ từ, mã số, vòng đeo tay', '/khoa-tu-ca-nhan-locker-thong-minh/'],
];

const CAMKET = [
  ['Hàng chính hãng 100%', 'Đầy đủ nguồn gốc, bảo hành theo hãng.'],
  ['Lắp đặt, bảo hành tận nơi', 'Kỹ thuật đến tận công trình trên toàn quốc.'],
  ['Báo giá hợp lý, đúng nhu cầu', 'Đề xuất đúng thiết bị cần, không bán thừa.'],
  ['Khảo sát, tư vấn miễn phí', 'Đo đạc thực tế, lên phương án không mất phí.'],
  ['Hỗ trợ miễn phí 24/7', 'Gọi hoặc nhắn Zalo khi cần hỗ trợ kỹ thuật.'],
];

const FAQ = [
  ['Khảo sát và báo giá có mất phí không?', 'Không. Kỹ thuật đến tận nơi khảo sát và gửi báo giá miễn phí.'],
  ['CPSTECH có lắp đặt ở các tỉnh không?', 'Có, khảo sát và lắp đặt toàn quốc, có kỹ thuật tại Hà Nội và TP.HCM.'],
  ['Thiết bị được bảo hành bao lâu?', 'Bảo hành chính hãng theo từng loại thiết bị; thiết bị kiểm soát cửa kính bảo hành 12 tháng.'],
  ['Mất điện thì hệ thống có hoạt động không?', 'Có thể lắp bộ nguồn lưu điện để hệ thống tiếp tục chạy; cách khóa xử lý khi mất điện được chọn theo yêu cầu an toàn của công trình.'],
  ['Khóa tủ locker lắp được cho tủ sắt không?', 'Được, dùng cho cả tủ gỗ và tủ sắt.'],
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
  const [featuredAll, lockers, projects, faceTA, posts] = await Promise.all([
    getFeaturedProducts(8),
    getRandomLockers(4),
    getPostsPage(1, 'cong-trinh-da-thi-cong').then((r) => r.items.slice(0, 3)),
    getCategoryShowcase('may-cham-cong-bang-khuon-mat', 4, ['suprema']),
    getLatestPosts(3, 'cong-trinh-da-thi-cong'),
  ]);
  const lockerSlugs = new Set(lockers.map((p) => p.slug));
  const featured = [...lockers, ...featuredAll.filter((p) => !lockerSlugs.has(p.slug))].slice(0, 8);

  return (
    <div className="nhome">
      <JsonLd data={organization()} />
      <JsonLd data={website()} />
      <HomeReveal />

      {/* 1. Banner lớn có hình động */}
      <section className="nh-hero">
        <div className="wrap">
          <div className="box">
            <div dangerouslySetInnerHTML={{ __html: HERO_SVG }} style={{ display: 'contents' }} />
            <div className="shade" />
            <div className="txt">
              <p className="lead1 serif u1">Giải pháp trọn gói</p>
              <h1 className="u2">Hệ thống kiểm soát ra vào, máy chấm công &amp; khóa cửa điện tử thông minh</h1>
              <p className="rot u3">Thi công cho
                <span className="rot-win"><span className="rot-list">{[...ROT, ROT[0]].map((w, k) => <span key={k}>{w}</span>)}</span></span>
              </p>
              <p className="sub u4">Một khuôn mặt để chấm công và mở cửa, một vòng đeo tay để mở tủ đồ. Khảo sát, thiết kế, lắp đặt và bảo hành tận nơi trên toàn quốc.</p>
              <div className="cta u5">
                <a href="#tu-van" className="pill pill-gold">Đặt lịch khảo sát</a>
                <a href={`tel:${SITE.hotlineTel}`} className="pill pill-line">Hotline {SITE.hotline}</a>
              </div>
            </div>
            <div className="tick" aria-hidden="true">
              <div className="tick-in">{[...TICK, ...TICK].map((t, k) => <span key={k}><b>✓</b>{t}</span>)}</div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Giải pháp: 1 hàng */}
      <section className="nh-sol">
        <div className="wrap rv">
          <p className="eyebrow-c">Giải pháp theo công trình</p>
          <h2 className="big" style={{ textAlign: 'center' }}>Bạn đang cần giải pháp cho công trình nào?</h2>
          <div className="solrow">
            {SOLS.map(([t, d, u], k) => (
              <Link key={t} href={u} className="sol lift">
                {svg(SOL_ICONS[k], 'ici')}<b>{t}</b><span className="sd">{d}</span><span className="sx">Xem giải pháp →</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Sơ đồ hệ thống */}
      <section className="nh-dia" id="so-do">
        <div className="wrap rv">
          <div className="panel">
            <p className="t1 serif">Chọn bài toán</p>
            <h2>Xem ngay sơ đồ hệ thống</h2>
            <SolutionDiagram />
          </div>
        </div>
      </section>

      {/* 4. Nhóm sản phẩm chính hãng */}
      <section className="nh-prod">
        <div className="wrap">
          <div className="head-row rv">
            <div><p className="t1 serif">Thiết bị chính hãng</p><h2 className="big">Nhóm sản phẩm chính</h2></div>
            <span className="sd">ZKTeco · Ronald Jack · Suprema · Soyal · Virdi · Wise Eye</span>
          </div>
          <div className="prow">
            {GROUPS.map(([n, b, u], k) => (
              <Link key={n} href={u} className="pcard lift rv">
                <span dangerouslySetInnerHTML={{ __html: DEV_ART[k] }} style={{ display: 'contents' }} />
                <b>{n}</b><span className="sd">{b}</span><span className="sx">Xem sản phẩm →</span>
              </Link>
            ))}
          </div>
          {featured.length > 0 && (
            <div className="nh-best rv">
              <div className="head-row" style={{ marginBottom: 16 }}><h3 style={{ margin: 0 }}>Sản phẩm bán chạy</h3><Link href="/khoa-tu-ca-nhan-locker-thong-minh/">Xem khóa tủ locker →</Link></div>
              <div className="product-grid">{featured.map((p) => <ProductCard key={p.slug} p={p} />)}</div>
            </div>
          )}
        </div>
      </section>

      {/* 5. Công nghệ nhận dạng */}
      <section className="nh-tech">
        <div className="wrap">
          <div className="panel rv">
            <p className="t1 serif">Công nghệ nhận dạng mới nhất</p>
            <h2>Nhanh, chính xác, khó giả mạo</h2>
            <div className="grid">
              <div className="tech">
                <span dangerouslySetInnerHTML={{ __html: TECH_ART[0] }} style={{ display: 'contents' }} />
                <div>
                  <h3>Nhận diện khuôn mặt</h3>
                  <p>Đi qua là nhận, không cần chạm tay, không cần mang thẻ. Phù hợp văn phòng, nhà máy đông người chấm công cùng giờ.</p>
                  <ul><li>Một lần quét vừa chấm công vừa mở cửa</li><li>Nhiều dòng có chống giả mạo bằng ảnh, video</li><li>Kết hợp thêm thẻ, mã số khi cần</li></ul>
                  <Link href="/may-cham-cong-bang-khuon-mat/">Xem máy chấm công khuôn mặt →</Link>
                </div>
              </div>
              <div className="tech">
                <span dangerouslySetInnerHTML={{ __html: TECH_ART[1] }} style={{ display: 'contents' }} />
                <div>
                  <h3>Nhận dạng vân tay</h3>
                  <p>Công nghệ quen thuộc, chi phí hợp lý, dễ dùng cho mọi lứa tuổi. Dùng cho chấm công, khóa cửa và kiểm soát ra vào.</p>
                  <ul><li>Giá thiết bị tốt, phù hợp văn phòng nhỏ, cửa hàng</li><li>Lưu được nhiều vân tay cho mỗi người</li><li>Có dòng kết hợp vân tay, thẻ và mật mã</li></ul>
                  <Link href="/may-cham-cong-bang-van-tay/">Xem máy chấm công vân tay →</Link>
                </div>
              </div>
            </div>
            <p className="more"><Link href="/video/">Xem video thiết bị thực tế →</Link></p>
          </div>
          {faceTA.length > 0 && (
            <div className="nh-best rv">
              <div className="head-row" style={{ marginBottom: 16 }}><h3 style={{ margin: 0 }}>Máy chấm công khuôn mặt</h3><Link href="/may-cham-cong-bang-khuon-mat/">Xem tất cả →</Link></div>
              <div className="product-grid">{faceTA.map((p) => <ProductCard key={p.slug} p={p} />)}</div>
            </div>
          )}
        </div>
      </section>

      {/* 6. Cam kết */}
      <section className="nh-cm">
        <div className="wrap">
          <h2 className="big rv">Cam kết của CPSTECH</h2>
          <div className="cmrow">
            {CAMKET.map(([t, d], k) => (
              <div key={t} className="cmi rv">{svg(CM_ICONS[k], 'cic')}<b>{t}</b><span className="d">{d}</span></div>
            ))}
          </div>
        </div>
      </section>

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

      {/* 8. Hướng dẫn công nghệ, giải pháp mới */}
      {posts.length > 0 && (
        <section className="nh-guide">
          <div className="wrap">
            <div className="head-row rv"><h2 className="big">Hướng dẫn công nghệ, giải pháp mới</h2><Link href="/tin-tuc/">Xem tất cả bài viết →</Link></div>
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

      {/* 9. Câu hỏi thường gặp */}
      <section className="wrap nh-faq">
        <div className="l rv"><h2 className="big" style={{ marginBottom: 12 }}>Câu hỏi thường gặp</h2><p className="sd" style={{ fontSize: 15 }}>Chưa thấy câu trả lời? Gọi kỹ thuật {SITE.hotline}.</p></div>
        <div className="r">
          {FAQ.map(([q, a]) => <details key={q} className="rv"><summary>{q}</summary><p>{a}</p></details>)}
        </div>
      </section>

      {/* Form khảo sát (form thật, gửi về hệ thống như cũ) */}
      <section className="nh-cta" id="tu-van">
        <div className="wrap">
          <div className="panel rv">
            <div className="l">
              <p className="t1 serif">Sắp triển khai công trình?</p>
              <h2>Nhận khảo sát và báo giá miễn phí</h2>
              <p className="ph">Hà Nội 0944.343.868 · TP.HCM 0931.783.111</p>
            </div>
            <div className="r"><ContactForm compact sourceNote="Trang chủ – form khảo sát" /></div>
          </div>
        </div>
      </section>
    </div>
  );
}
