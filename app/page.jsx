import Link from 'next/link';
import Image from 'next/image';
import ProductCard from '@/components/ProductCard';
import { getFeaturedProducts, getLatestPosts, getCategoryShowcase, getRandomLockers, getPostsPage, getHomeCategoryTiles } from '@/lib/db';
import { SITE, STATIC_SEO, og, href } from '@/lib/site';
import JsonLd from '@/components/JsonLd';
import { organization, website } from '@/lib/schema';
import HomeReveal from '@/components/home/HomeReveal';
import QuoteForm from '@/components/home/QuoteForm';
import { HERO_SVG, SOL_ICONS, DEV_ART } from '@/components/home/art';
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

const STEPS = [
  ['Gửi nhu cầu', 'Điền mẫu bên cạnh, hoặc gửi ảnh mặt bằng, danh sách thiết bị qua Zalo, email.'],
  ['Khảo sát, tư vấn miễn phí', 'Kỹ thuật khảo sát tận nơi, đề xuất thiết bị theo ngân sách, kèm phương án tương đương nếu cần.'],
  ['Nhận báo giá', 'Báo giá ghi rõ mã hàng, hãng, số lượng từng thiết bị.'],
  ['Lắp đặt, bàn giao tận nơi', 'Thi công, cài đặt, hướng dẫn sử dụng; bảo hành chính hãng.'],
];

const WHY = [
  ['Hơn 10 năm kinh nghiệm', 'Thi công cho doanh nghiệp, công trình trên toàn quốc.', '<path d="M4 21V5l8-2v18M12 9h8v12M7 8h2M7 12h2M7 16h2M15 13h2M15 17h2"/>'],
  ['Khảo sát, lắp đặt tận nơi', 'Kỹ thuật đến tận công trình ở Hà Nội, TP.HCM và các tỉnh.', '<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.4-.6-.6-2.4z"/>'],
  ['Chính hãng, đủ CO, CQ', 'Đúng mã hàng của hãng.', '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M8.5 12l2.5 2.5 4.5-5"/>'],
  ['Miễn phí giao hàng', 'Đơn từ 500.000đ, giao toàn quốc.', '<path d="M3 6h11v10H3zM14 10h4l3 3v3h-7"/><circle cx="7" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/>'],
  ['Đổi trả trong 7 ngày', 'Với hàng lỗi nhà sản xuất hoặc giao sai mẫu.', '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>'],
];

const TILES = [
  ['may-cham-cong-bang-van-tay', 'Máy chấm công vân tay'],
  ['may-cham-cong-bang-khuon-mat', 'Máy chấm công khuôn mặt'],
  ['may-cham-cong-bang-the', 'Máy chấm công thẻ từ'],
  ['kiem-soat-cua-ra-vao', 'Kiểm soát cửa ra vào'],
  ['kiem-soat-an-ninh-cong', 'Cổng xoay, barrier'],
  ['khoa-cua-bang-van-tay', 'Khóa cửa vân tay'],
  ['khoa-khach-san', 'Khóa khách sạn'],
  ['khoa-tu-ca-nhan-locker-thong-minh', 'Khóa tủ locker'],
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
const ico = (p) => `<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="#E8B931" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;

function Proj({ p, main }) {
  return (
    <Link href={href(p.slug)} className={`pj lift${main ? ' main' : ''}`}>
      {p.cover_url && <Image src={p.cover_url} alt={p.title} fill sizes={main ? '(max-width: 760px) 92vw, 760px' : '(max-width: 760px) 92vw, 384px'} style={{ objectFit: 'cover' }} />}
      <div className="cap"><small>Công trình đã thi công</small><span>{p.title}</span></div>
    </Link>
  );
}

export default async function Home() {
  const [featuredAll, lockers, projects, faceTA, guides, latest, tiles] = await Promise.all([
    getFeaturedProducts(8),
    getRandomLockers(4),
    getPostsPage(1, 'cong-trinh-da-thi-cong').then((r) => r.items.slice(0, 3)),
    getCategoryShowcase('may-cham-cong-bang-khuon-mat', 4, ['suprema']),
    getPostsPage(1, 'tu-van-chon-mua').then((r) => r.items.slice(0, 3)),
    getLatestPosts(3, 'cong-trinh-da-thi-cong'),
    getHomeCategoryTiles(TILES.map((t) => t[0])),
  ]);
  const posts = guides.length >= 3 ? guides : latest;
  const lockerSlugs = new Set(lockers.map((p) => p.slug));
  const featured = [...lockers, ...featuredAll.filter((p) => !lockerSlugs.has(p.slug))].slice(0, 8);
  const seen = new Set(featured.map((p) => p.slug));
  const best = [...featured, ...faceTA.filter((p) => !seen.has(p.slug))];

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
              <h1>Hệ thống kiểm soát ra vào, máy chấm công &amp; khóa cửa điện tử thông minh</h1>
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

      {/* 3. Từ yêu cầu tới bàn giao + form báo giá */}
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
            <QuoteForm />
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
              <div className="product-grid">{best.map((p) => <ProductCard key={p.slug} p={p} />)}</div>
            </div>
          )}
        </div>
      </section>

      {/* 5. Đã biết cần mua gì: vào thẳng nhóm hàng */}
      <section className="nh-tiles">
        <div className="wrap">
          <h2 className="big rv" style={{ marginBottom: 24 }}>Đã biết cần mua gì? Vào thẳng nhóm hàng</h2>
          <div className="tgrid">
            {TILES.map(([slug, name], k) => {
              const t = tiles[k] || {};
              return (
                <Link key={slug} href={`/${slug}/`} className="tile rv">
                  <span className="timg">{t.image && <Image src={t.image} alt={name} width={128} height={128} sizes="64px" />}</span>
                  <span><b>{name}</b>{t.total > 0 && <span className="sd" style={{ display: 'block', fontSize: 14 }}>{t.total} sản phẩm</span>}</span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* 6. Vì sao chọn CPSTECH */}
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
            {FAQ.map(([q, a]) => <details key={q} className="rv"><summary>{q}</summary><p>{a}</p></details>)}
          </div>
        </div>
      </section>
    </div>
  );
}
