# CHAT CODE CPSTECH (cpstech.vn) – bàn giao, cập nhật 16/12/2026 03h50 (chat mới mở từ đây)

## Quy tắc
- Gọi "anh", xưng "em", trả lời tiếng Việt, ngắn, thẳng. Thấy vấn đề tự báo kèm cách sửa.
- Chỉ sửa code và cấu trúc dữ liệu. Không ghi đè seo_title, seo_description, nội dung chat SEO đã sửa (cps_posts, cps_products, cps_categories, cps_pages). Mọi thay đổi ghi vào bảng `seo_work_log` (cột week, kind='code', url, title, note).
- Sửa web thật: làm bản xem trước (đẩy nhánh), anh duyệt mới đưa lên main; sau đó kiểm tra cả máy tính và điện thoại (trình duyệt tích hợp, resize mobile/desktop).
- Trang đang có hạng: không đổi title, URL, link nội bộ. Việc ảnh hưởng thứ hạng phải báo anh trước.
- Không đụng firewall Vercel, cài đặt đăng nhập Supabase, cấu hình bảo mật. idmart: chỉ đọc.
- Lấy nội dung web công ty khác: báo anh trước, chỉ lấy thông số rồi viết lại, loại ảnh có logo công ty khác.
- Giá: có giá thì giữ; từ bảng giá NPP thì giá hãng ± ngẫu nhiên 20/40/60/80/100k; không có thì giá trung bình thị trường hoặc "Liên hệ". Thiếu thông số/ảnh thì không đăng. Mẫu ngừng bán vẫn giữ trang.
- Trước khi đề xuất việc SEO/web: xem seo_work_log để khỏi trùng chat khác.
- Chat dài khoảng 80 lượt thì nhắc anh "tóm tắt để mở chat mới" và cập nhật file này.

- Ảnh sản phẩm (anh dặn 26/12): ảnh HÃNG đặt đầu, sau đó chỉ ảnh công trình của CPSTECH. KHÔNG lấy ảnh công trình của đại lý/công ty khác, kể cả link anh gửi (chỉ lấy ảnh sản phẩm của hãng).

## Kỹ thuật
- Next.js 15 trên Vercel: project prj_uw1E1bdb4CmsaYNlQFDfg24OGfLX, team team_AZi639Ql2FUCA53YIH9uOaEN. Đẩy nhánh → bản xem trước cpstech-git-<nhánh>-cps-edc7.vercel.app (mở bằng link từ mcp__Vercel__get_access_to_vercel_url); đẩy main → web chính; build khoảng 3,5 phút. Đẩy code: `git -c push.negotiate=true push`.
- Bash không ra mạng, chỉ git được. Proxy chặn XÓA nhánh (git push --delete, gh api 403) → xóa qua trình duyệt tích hợp (xem mục Việc còn treo).
- Supabase grrgzgncwzvidwuyycdv (gói miễn phí, dùng chung idmart). has_price, search_text là cột tự sinh. Ép làm mới: `update cps_products set name=name where false`. Không xóa cache toàn web rồi quét nhiều trang một lúc (từng quá tải 1/12).
- Ảnh SP: Blob .../cpstech/wm5/sp/v3/<slug>-<n>.webp, nhãn CPSTECH.VN góc dưới phải; đổi ảnh thì đặt tên file mới. Ảnh từ web ngoài: route tạm trên nhánh xem trước (sharp + put Blob + labels5.js từ commit 7a2a024), xong gỡ route.
- Nhập dữ liệu lớn: hàm Supabase tạm (security definer) + route tạm, xong xóa.
- Trình duyệt tích hợp đã đăng nhập Google congpv.cps@gmail.com (Merchant Center, Search Console) và Ahrefs (project 10785678). Chưa đăng nhập tawk.to.

## Cấu trúc đáng nhớ
- Menu "Giải pháp" (16/12, log 761, thay "Phần mềm"): lib/site.js SOLUTION_MENU từ lib/solutions.js → 6 trang /giai-phap/; mục gốc href /#giai-phap. /phan-mem/ (1 SP) chỉ còn link ở chân trang "Phần mềm chấm công".
- Menu: lib/db.js `getMainMenu()` đọc cps_categories (parent_slug, sort, ẩn danh mục chưa có SP đã đăng); cấp 1 ở `MENU_ROOTS`, nhãn ngắn ở `MENU_LABELS` (lib/site.js); `MAIN_MENU` là dự phòng.
- Menu nhiều cột: Header.jsx `splitCols` chia nhóm thành 2 cột cân dòng theo sort. Trang danh mục chỉ hiện nút danh mục con có SP.
- Kiểm soát thang máy chỉ còn 1 danh mục (4 danh mục con đã xóa, 301 qua cps_redirects).
- Route riêng phải thêm vào `RESERVED` trong app/[slug]/[[...q]]/page.jsx.
- tawk.to (components/TawkChat.jsx): property riêng cpstech 5a1ce637198bd56b8c03db50/1j4rs5p55 (idmart dùng 68c2817d0b3548192e853f75). Nút nổi Zalo → Gọi → tawk; máy tính bottom 160px, điện thoại 82px.
- FAQPage: lib/faq.js tách mục H2 "Câu hỏi thường gặp" của bài viết/SP; danh mục lấy cps_categories.faq. Google đã bỏ hiện FAQ trên kết quả tìm kiếm từ 5/2026.
- Merchant Center "Cpstech" ID 5931057505: nguồn /merchant-feed.xml (tự lấy 24h), chính sách đổi trả (16/12, log 670): lỗi NSX/giao sai đổi miễn phí 7 ngày; trả không lý do 7 ngày hoàn 85% (phí 15%), khách chịu phí gửi; bảo hành 12 tháng; trang /chinh-sach-van-chuyen-doi-tra/ (URL cũ /chinh-sach-doi-tra/ 301 qua next.config). MC đã sửa: URL mới, nhận trả cả hàng không lỗi, 7 ngày (trước để 0), qua bưu điện, khách lo nhãn, phí 15%. Phí giao (15/12, log 653): SP >=500k miễn phí, <500k 30k, xử lý 0–1, giao 1–5 ngày — hằng số FREE_SHIP_FROM/SHIP_FEE/SHIP_DAYS trong lib/schema.js dùng chung cho JSON-LD + feed (g:shipping từng SP, ghi đè cài đặt MC). SP không giá: không khai Product (Google bắt buộc offers). ~60 SP có giá thiếu brand — chờ anh/chat SEO điền.
- IndexNow (lib/indexnow.js): gửi ngay qua /api/revalidate khi DB đổi (log "indexnow-edit"); cron /api/indexnow/ hằng ngày làm dự phòng. Microsoft Clarity zsu5nwpp11 (components/Clarity.jsx). Lên 14/12, commit befaca0.
- Trang danh mục (14/12, log 593): `getCategoryProductsPage(slugs, page, filter, brand, primary)` – nhóm 1 SP có category_slug = danh mục đang xem, nhóm 2 SP gắn phụ; thứ tự has_price, wp_id, id desc; phân trang liền 2 nhóm. ItemList có image ảnh gốc Blob. og/twitter image: lib/site.js `mainImg`, `firstImgInHtml`, `tw` (danh mục = ảnh SP đầu, bài = ảnh đầu trong bài/ảnh bìa, không có → og-default). Sitemap có <image:image> (ảnh chính + 4 ảnh phụ).
- Trang chủ khối số liệu (14/12, log 607): 10+ năm, 1.000+ KH, Toàn quốc lắp tận nơi, 100% chính hãng — số thật anh duyệt. KHÔNG đưa lại số phóng đại (80+ nhân sự, 100K+ KH): công ty 5–10 người.
- Title trang chủ (15/12, anh duyệt A): "Khóa cửa thông minh, khóa tủ locker, kiểm soát ra vào | CPSTECH" (lib/site.js STATIC_SEO.home). Không đổi nữa nếu anh không yêu cầu.
- Tin tức có bộ lọc (15/12): POST_TYPES/POST_TOPICS trong lib/site.js, components/PostFilters.jsx (+ChipScroll). Loại bài = chuyên mục cps_post_categories (cong-trinh-da-thi-cong, huong-dan-su-dung, tu-van-chon-mua, kien-thuc-thiet-bi; index). Nhóm SP = cột cps_posts.topics, lọc ?loai= (noindex). Bài mới: thêm 1 chuyên mục loại + topics. Nhãn loại luôn thêm vào CUỐI category_slugs (phần tử đầu = breadcrumb). Cập nhật hàng loạt: `set local session_replication_role = replica` để khỏi bắn IndexNow từng bài, xong tự đẩy path vào cps_revalidate_queue.
- SEO chuyên mục bài viết (15/12, log 628/629): title, description, og, twitter của /tin-tuc/ và mọi trang chuyên mục lấy từ cps_post_categories.seo_title/seo_description (trống → mặc định). Chat SEO sửa xong mà chưa hiện: đẩy '/<slug>/' vào cps_revalidate_queue.
- Phụ kiện xếp cuối danh mục (15/12, log 639/642): lib/db.js ACC_CATS (phu-kien-khoa-dien-tu, phu-kien-may-cham-cong, phu-kien-an-ninh-cong, phu-kien-kiem-soat-ra-vao); getCategoryProductsPage phân trang 3 nhóm: chính → phụ → phụ kiện. Thêm danh mục phụ kiện mới thì bổ sung ACC_CATS. Danh mục /phu-kien-khoa-dien-tu/ (3 SP Solity).
- Kiểm tra SEO tự động (15/12, log 640–643): seo/check-pages.json (23 trang, sửa được), scripts/seo-check.mjs (chỉ đọc), .github/workflows/seo-check.yml chạy khi Vercel gắn status ✔ cho nhánh ≠ main; lệch → GitHub báo đỏ + bình luận commit. Dùng secret VERCEL_AUTOMATION_BYPASS_SECRET (Vercel Protection Bypass, ghi chú "GitHub Action kiem tra SEO"). Xem kết quả: gh api repos/congcps1/cpstech/actions/runs (log tải được qua /runs/<id>/logs). Chạy tay: Vercel sandbox + VERCEL_SHARE.
- Anh không rành kỹ thuật (15/12): báo kết quả bằng lời dễ hiểu; việc an toàn, tốt cho SEO/web thì cứ làm; có rủi ro mới hỏi.
- Ảnh qua /_next/image chỉ dùng cỡ w trong imageSizes [64,128,256] hoặc deviceSizes [384..1200]; cỡ khác lỗi 400 (gợi ý tìm kiếm từng mất ảnh vì w=96, sửa 15/12 log 660).
- Ngừng kinh doanh (16/12, log 680): cột cps_products.discontinued (đang bật cho 10 SP KABA). Giữ trang; xếp cuối danh mục/tìm kiếm/liên quan/gợi ý (hàm cps_search_suggest), bỏ khỏi SP nổi bật + feed, nhãn "Ngừng kinh doanh", schema Discontinued. Mẫu ngừng bán mới: chỉ cần set discontinued=true. Danh mục khoa-khach-san: chưa có mẫu khóa khách sạn ADEL thật (5 ADEL là khóa cửa nhà) — chờ anh gửi.
- Bản xem trước dùng bộ đệm dữ liệu riêng: sửa DB rồi xem preview có thể thấy dữ liệu cũ; kiểm tra trang SP chưa mở lần nào hoặc kiểm tra trên web thật sau khi lên.
- Đo lượt bấm Gọi/Zalo: bảng contact_clicks + GA4 G-XEJ5T3M8F3. Vercel Analytics và tawk.to đếm lẫn bot (20–50 lượt/ngày nước ngoài); số đáng tin là Search Console và contact_clicks.

## Trang chủ hướng giải pháp (lên 16/12, anh duyệt)
- app/page.jsx + app/home.css (mọi lớp trong .nhome). Banner: components/home/art.js HERO_SVG (cảnh động CSS) + HERO_BG (nền sóng #0A0840). Khối: giải pháp (6 thẻ ảnh) → FlowSection (#tu-van, form báo giá → cps_contact_requests) → nhóm hàng TILES (ảnh anh chọn) + SP bán chạy + Máy chấm công khuôn mặt (giữ link nội bộ cũ) → WhyBand → công trình → Kiến thức (tư vấn chọn mua + 3 bài mới nhất) → FAQ.
- 6 trang /giai-phap/<slug>/ từ lib/solutions.js (title dạng "Giải pháp [x] cho [công trình]"; KHÔNG dùng chữ "trọn gói", KHÔNG đặt title trùng từ khóa danh mục đang có hạng).
- Header: bỏ thanh trên cùng, tìm kiếm thành icon, nút hotline + "Yêu cầu báo giá" (/#tu-van); menu bỏ Dịch vụ, Giới thiệu (còn ở chân trang). Điện thoại: thanh .mbar dưới cùng (Giải pháp, Zalo, Báo giá, Gọi). Chân trang + khối tối trang chủ màu #0A0840.
- Trước khi lên: rà 868 URL sitemap cũ đều còn, trang chủ giữ đủ link nội bộ cũ; trang chủ GSC chỉ có từ khóa thương hiệu. Sau khi lên: 874/874 URL trả 200.
- Banner vẽ chi tiết (lên 16/12 12h36, log 763, anh duyệt): HERO_SVG sinh bằng script (người vest + thẻ NV, máy quét mặt trên trụ, cửa kính khung nhôm, tủ gỗ + khóa thẻ từ thu nhỏ 0,65, camera, cây, sàn bóng). Người đứng sát tủ x 424, tay ngang khóa 04. Dáng đi mềm: .la/.lb (đùi) chứa .ka/.kb (cẳng chân, gập gối), .pb nhún, .sw bọc .ar vung tay trước, .aa tay sau – keyframes wLA/wLB/wKA/wKB/wAF/wAB/wBob cuối app/home.css. KHÔNG dùng transform scale/rotate trong thuộc tính SVG (vì .hsc * transform-box: fill-box làm lệch) – tính sẵn tọa độ.
- Bộ lọc deploy: nếu đẩy CLAUDE.md khi bản code trước CHƯA dựng xong, Vercel so với mốc cũ → vẫn deploy (an toàn, chỉ tốn 1 lần build). Đẩy ghi chú sau khi deploy code xong.
- Banner: KHÔNG dùng filter blur (feGaussianBlur) trong SVG động – làm điện thoại giật (sửa 16/12, commit e1d6f82: vầng sáng = radialGradient #hglow; .hsc/.hbg translateZ(0); tắt nhấp nháy nền trên mobile).
- Người trong cảnh: quét mặt → cửa mở → quẹt tủ 04 (cánh tủ có số 04) → đi thẳng qua trước tủ ra khỏi khung. Máy tính: .hsc right 82px (mép tủ cách nút Zalo ~15px). Chữ trên H1: "Giải pháp theo công trình" (đứng thẳng).
- Ô nhóm hàng (TILES, app/page.jsx): [danh mục, tên, ảnh anh chọn]: UA300 ZKTeco, AI07F, Kiểm soát thang máy (EC10) thay Máy chấm công thẻ từ, bộ SF200, cổng xoay, Solity GP-6000BK, khóa khách sạn, EMP118. Ẩn số SP khi <5. Máy tính 8 ô 1 hàng, điện thoại 2 cột.
- Ảnh nền mờ khối "Từ yêu cầu tới bàn giao" (lên 16/12 18h10, log 764; hiện ở trang chủ + 6 trang giải pháp): ảnh kỹ thuật viên cầm sổ khảo sát (anh gửi, tạo bằng AI, em in chữ CPSTECH lên mũ). .nh-flow::before opacity .2. Máy tính ≥1100: public/tu-van-bg-wide.webp (ảnh nối dài 2 bên mờ về màu nền #F6F5F1, cao 860, vị trí calc(50vw - 2206px) để người nằm sau cột 4 bước, không bị form che, màn rộng không thấy cạnh cắt); 761–1099: tu-van-bg-1344.webp cover; điện thoại: tu-van-bg-800.webp cao 460, mép dưới mờ dần. Anh chê tranh vẽ kỹ thuật viên; KHÔNG dùng ảnh mẫu có logo Smartech/SmartLife (ảnh công ty khác).
- Trang chủ (16/12 18h46, log 765, anh duyệt): chữ 6 thẻ giải pháp theo anh (mảng SOLS trong app/page.jsx, riêng trang chủ; thẻ khách sạn ghi "Khách sạn, nhà nghỉ"). SP bán chạy: BEST_TA (X628-C, ZKTeco UA300, Wise Eye WSE 808, Ronald Jack DG600) hàng trên + BEST_LOCKS (khóa hút YM-280N, thả chốt YB-600B) + 2 khóa locker ngẫu nhiên; điện thoại 4 ô (.bestg ẩn ô 3,4,6,8). Máy chấm công khuôn mặt: chỉ máy <10 triệu (getCategoryUnderPrice), tiêu đề khối GIỮ "Máy chấm công khuôn mặt". Kiến thức đủ 6 ô (lấp bằng kien-thuc-thiet-bi). FAQ có hiệu ứng (details.fq).
- Tên hãng khối nhóm hàng (17/12, log 770): mảng BRANDS app/page.jsx → link /may-cham-cong-<hãng>/ (zkteco, ronald-jack, suprema, soyal, virdi, wise-eye); CSS .brands.
- BÀI HỌC 16/12: chỉ sửa đúng chữ anh yêu cầu, KHÔNG tự đổi tiêu đề/chữ khác (em từng tự đổi tiêu đề khối máy chấm công khuôn mặt, anh nhắc).
- WhyBand Đổi trả: chỉ ghi "Hàng lỗi hoặc giao nhầm mẫu được đổi miễn phí." (anh bỏ câu hoàn 85% ở trang chủ; trang chính sách + Merchant Center vẫn giữ 85%).
- Theo dõi GSC 2 tuần sau 16/12 (nhóm khóa tủ locker, trang chủ thương hiệu, 6 trang /giai-phap/ đã được lập chỉ mục chưa).

## Chi phí Vercel (giảm 13/12, anh duyệt)
- Cache trang + fetch Supabase 1 ngày (86400). Làm mới khi sửa: trigger DB theo dòng → bảng cps_revalidate_queue → pg_cron `cps-flush-revalidate` mỗi phút POST /api/revalidate/ {paths} (sửa danh mục/redirect/thêm-ẩn SP → {all:true}). KHÔNG đổi lại thành revalidatePath('/', 'layout') mỗi lần sửa.
- (16/12, log 760) Deploy web chính dựng sẵn MỌI trang (~883: danh mục, SP, bài, cps_pages) để lần mở đầu cũng nhanh; next.config staticGenerationMaxConcurrency 4 (đỡ tải Supabase). Preview không dựng sẵn. vercel.json ignoreCommand scripts/vercel-ignore.sh: commit chỉ sửa CLAUDE.md/README.md/seo/*.md thì Vercel BỎ QUA deploy (trước đây mỗi lần sửa ghi chú là xóa cache SP/bài). Ảnh chỉ WebP, deviceSizes 384–1200.
- Bot: middleware trả 403 cho baiduspider/dataforseobot/petalbot/mj12bot/dotbot; robots crawl-delay 3 cho Ahrefs/Semrush; firewall rule UA chứa "meta-" 10 lượt/phút/IP (API firewall báo 403, sửa qua dashboard trong trình duyệt tích hợp). Giữ Google, Bing, Cốc Cốc, Facebook, Zalo.
- **GOM BUILD (anh duyệt 18/12, áp dụng cả idmart + cpstech):** mỗi lần đẩy code = 1 lần build tính tiền; cpstech còn dựng sẵn ~883 trang mỗi lần lên main nên càng tốn. Tài khoản Vercel (chung 3 web) đã hết hạn mức 20 USD từ 13/12, 13–17/12 tính thêm ≈7,8 USD, build ≈0,8 USD/ngày (gấp đôi trước); dự báo tháng 12 ≈38–45 USD. Quy tắc: nhập ảnh/dữ liệu theo đợt lớn, route tạm đẩy 1 lần, chạy hết rồi gỡ 1 lần; gộp nhiều sửa nhỏ vào 1 commit; hạn chế đẩy main (mỗi lần = dựng lại toàn bộ trang); không commit rỗng trừ khi build lỗi.
- Mốc trước sửa: ~$0,65/ngày, ISR writes ~6.700/ngày, ảnh ~1.150 lượt/ngày. Đã hẹn báo lại 16/12.

## Bộ SP nhà trọ (anh dặn 13/12)
- Mỗi SP danh mục nhà trọ là 1 "bộ", ảnh ghép kiểu idmart SF200: ô lớn trái = đầu đọc; 4 ô phải CỐ ĐỊNH: "Khóa hút nam châm 280kg", "Giá đỡ cho cửa sắt" (ảnh anh gửi), "Nút nhấn exit" (ảnh anh gửi), "Bộ nguồn lưu điện 12V" (ảnh ZKTeco P1205 nền trắng). Chỉ thay đầu đọc. Chữ ghi chung chung, không ghi mã phụ kiện. Mục khóa luôn ghi: 1 khóa cho cửa 1 cánh; cửa 2 cánh chốt 1 cánh, hoặc thêm 1 khóa + 1 giá đỡ = +1.200.000đ để 2 cánh cùng mở. Đã đăng: CP-HF3 (692) 4.999.000đ, CP-HF1 (696) 4.990.000đ, CP-TF1 (697) 4.990.000đ, CP-SF200 (698) 5.500.000đ, CP-F18 (699) 6.500.000đ; các bộ link chéo nhau + link máy đơn. Đã xin lập chỉ mục GSC cả 5.
- Ảnh dựng bằng canvas trong trình duyệt trên trang nhánh xem trước + route tạm POST /api/tmp-up (lưu Blob), ảnh gá/exit để ở public/tmp-combo/ của nhánh tmp-combo. Xong gỡ.

## Đếm lượt bấm Gọi/Zalo (19/12, commit 0ba9ac6, yêu cầu chat SEO, anh duyệt)
- components/Analytics.jsx → /api/track → bảng contact_clicks (dùng chung idmart, cột host). Vị trí: thanh-duoi-dt (.mbar), nut-noi, dau-trang, chan-trang, trang-san-pham… Ghi cả lượt CHÉP số (kind copy, place sao-chep-so; kind_check đã cho phép). Bỏ qua ?test=1 (cả phiên, ?test=0 bật lại), /quan-tri, /admin, UA bot. Bản xem trước cũng ghi (host khác).
- Báo cáo: view contact_clicks_report (web idmart/cpstech/xem-truoc, trang, trang_vao_dau, nut goi_hn/goi_hcm/zalo/chep_so, vi_tri, nguon, thiet_bi). Thử xong nhớ xóa dòng thử.

## Lọc loại trên trang hãng (18/12, log 807, anh duyệt lên thẳng)
- 6 trang /may-cham-cong-<hãng>/ có nút lọc Khuôn mặt / Vân tay / Thẻ cảm ứng / Thẻ giấy / Kiểm soát cửa: lib/site.js TA_TYPES (lọc theo TÊN SP, all/none) trong CATEGORY_FILTERS; số đếm lib/db.js getCategoryFilterCounts (thay getCategoryLoaiCounts, dùng được cả loai lẫn tên). Nút 0 máy tự ẩn. ?loai= noindex. Cột category_slugs của máy chấm công gắn sai nhiều (89/89 RJ nằm ở "vân tay") nên KHÔNG lọc theo danh mục.
- Anh (18/12): dùng chữ "báo giá trọn gói" cũng được (chỉ tránh gọi sản phẩm/giải pháp là trọn gói).

## Ảnh hãng thay ảnh mờ (18/12, log 805)
- 162 SP có ảnh sp/v3 gốc <500px (phóng lên 640px → mờ; đo bằng cách thu nhỏ rồi phóng lại, so lệch). Đã thay 141 SP: YLI 126 (yli.cn 1000px), Algatec 13 (algateclocks.com 500px), ZKTeco FBL4200 Pro + FBL6000 Pro (zkteco.com 500px). Ảnh mới: Blob .../cpstech/wm5/sp/v5/<slug>-<n>.webp, dấu CPSTECH.VN (labels5), không phóng ảnh nhỏ. Chỉ đổi image_url + images (bỏ v3, giữ bản vẽ v4). Sao lưu bk_img_hang_20261218.
- Cách làm: yli.cn chặn máy chủ Vercel → trình duyệt tích hợp mở yli.cn, fetch ảnh (cùng nguồn) → RPC tạm có khóa bí mật lưu vào bảng tạm → route tạm trên nhánh preview đóng dấu + put Blob; ảnh zkteco (CDN s3.zktecoip.com) route tự tải. Bảng/hàm tạm đã DROP, nhánh tmp-anh-hang đã xóa.
- yli.cn: gallery là nền CSS `.p_roll .swiper-slide`; mã cũ ↔ mã mới cùng dạng: MBK-280ZL→280NZL, YM-70→YM-70N, YM-280D(LED)→YM-280ND(LED), YM-350D→YM-350ND, YM-750(LED)→YM-750N(LED), YS-130NC→YS-130NO/NC, BBK-500N→BBK-500, PBK-812D→PBK-812, DLK-404→DLK-404-WH, YAD-121DT→YAD-121DTL.
- Còn chưa có ảnh hãng (đã báo anh): YLI CPK-860D, MBK-280UL, MBK-70UL, YM-180-S, YM-180D-S, YD-608, BBK-500U, ABK-703B-ID-RC, WBK-400A, WBK-400B, CPK-860C; Algatec LS-275 (hãng chỉ 400px), ZLC-275; Guardian GDS-EB17-1/EB17-2/EB19; ZKTeco FBL500/520 (không còn trên zkteco.com); MR300, P05, CP02 (không hãng); AI08T ảnh chính 492px.

## Lên 22/12 (commit 355cf5e, anh duyệt)
- /giai-phap/cua-kinh-showroom/: khối "Khóa cửa kính dùng điện" (lib/solutions.js `extra`, app/giai-phap/[slug]/page.jsx .sp-extra), nhóm có override href/img, `picks` đưa SP lên đầu. 2 bộ SP id 713 (1 cánh CP-GF18, 8.150.000đ) và 714 (2 cánh CP-GF18-2, 10.550.000đ): F18 + YB-500A + BBK-700N + BBK-600 + PBK-810A + YP-902-12-3.
- Trang SP: SP liên quan lấy danh mục con SÂU NHẤT (fallback category_slug); JSON-LD WebPage có primaryImageOfPage.
- Schema: organizationBrief() in ở app/layout.jsx (mọi trang, có alternateName); bản đầy đủ 2 Store vẫn ở trang chủ + liên hệ; Product.offers.seller chỉ {"@id":"/#organization"}. Log 933.

## Link nội bộ cho SP Google chưa đọc (lên 23/12, commit 7a3de76, anh duyệt, log 978/979)
- GSC 18/12: 713 trang lập chỉ mục (1/12: 415), 214 "đã phát hiện – chưa lập chỉ mục", 398 "đã thu thập – chưa" (rác WP cũ). Khối SP liên quan trước đây luôn lấy 4 SP đầu danh mục → 551 SP không được dẫn tới. Nay: 4 SP cũ + 4 SP cùng nhóm xoay vòng theo id (lib/db.js getRotatingProducts, bỏ SP ngừng KD). KHÔNG đổi lại thành danh sách cố định.
- Hàng chờ 20 URL xin lập chỉ mục: log 979 (chat SEO gửi). Xem lại số 214 khoảng 6–13/1/2027.

## Thiết kế v2 + chống lỗi 500 (lên 23/12 trưa, anh duyệt, log 987/990/993/997)
- Chữ Inter qua next/font (--font-ui), icon SVG thay emoji (ICONS/Ico trong app/[slug]/page.jsx), mục "THIẾT KẾ V2" cuối app/globals.css + app/home.css. H1/H2, link, title giữ nguyên.
- lib/db.js q(): thử 3 lần, lỗi 5xx/429/mạng thì NÉM LỖI để ISR giữ trang cũ (không trả trang rỗng). URL có dấu không có trang → 404 (trước là 500). ?trang vượt quá → 404; SP/bài/trang tĩnh có ?trang>1 → về URL gốc.
- cps_rel_cache_refresh bản nhanh 1,5 giây (trước ~48 giây), bản cũ giữ tên cps_rel_cache_refresh_old; SQL ở db/rel-cache-refresh.sql.
- Quy tắc 23/12: mỗi ngày chỉ đưa lên web chính 1 lần, trừ khi anh bảo làm luôn.
- UPS mini (23/12, log 1000/1001): 5V + 12V trên cả 2 web, 780k, bảo hành 6 tháng, chỉ danh mục phụ kiện máy chấm công. Pin lưu điện 1.000.000đ (idmart 308) không bán nữa.

## Việc còn treo
- (18/12) Nhánh tmp-anh-hang đã xóa (anh đồng ý). Ảnh trong mô tả 67 SP cũng đã đổi sang ảnh hãng v5 (log 806, sao lưu bk_content_hang_20261218).
- Nhánh loc-loai đã gộp + xóa (18/12). 23/12 đã xóa do-luot-goi, cua-kinh-sp, sp-lien-quan và bảng/hàm tạm tmp_img_* (anh đồng ý).
- Nhánh: chỉ còn main + tmp-combo (17/12 đã xóa link-hang; 16/12 tối đã xóa nen-mo-tu-van, chu-the-giai-phap, anh đồng ý). 16/12 đã xóa trang-chu-giai-phap, trang-chu-giai-phap-v2, banner-muot, banner-anh-that, cache-dung-san, banner-ve-dep. Xóa bằng JS trên trang branches (bấm nút có aria-labelledby 'Delete branch' trong hàng) vì khung trình duyệt hẹp không bấm được. Xóa nhánh: git/gh bị proxy chặn → dùng trình duyệt tích hợp (đã đăng nhập GitHub congcps1) tại github.com/congcps1/cpstech/branches/all, nút "Delete branch"; chỉ xóa nhánh đã gộp (gh api compare main...<nhánh> ahead_by=0) và phải được anh đồng ý (auto mode chặn nếu chưa hỏi).
- Mỗi lần đẩy nhánh preview: xem kết quả kiểm tra SEO tự động (gh api .../actions/runs) trước khi xin anh duyệt merge.
- 16/12 9h13: báo anh chi phí Vercel/ngày trước–sau (đã hẹn lịch nhắc).
- Bing Webmaster: vài ngày sau 14/12 xem cảnh báo "trang không gửi qua IndexNow" đã hết chưa (đã gửi bù 115 trang, trả 200).
- Clarity zsu5nwpp11: anh xem tại clarity.microsoft.com.
- Adel US3-6 (adel-us3-6-khoa-dien-tu-mau-vang-bong) chưa có ảnh → không có schema Product; nhắc chat SEO/anh bổ sung ảnh.
- YouTube: chờ anh gửi video để up + chèn link.
- Khi xong hết bộ nhà trọ: xóa nhánh tmp-combo (route /api/tmp-up + public/tmp-combo).
- Khoảng 15–17/12: kiểm tra Merchant Center (số SP được duyệt; nếu bị hạn chế vì nhãn trên ảnh thì đề xuất bật "tự động cải thiện hình ảnh").

## Đã bỏ (13/12) – không đề xuất lại
- 16/12: anh KHÔNG duyệt banner ảnh công trình thật (3 ảnh chuyển + hiệu ứng, nhánh banner-anh-that) – chê xấu. Giữ banner hoạt hình. 3 nhánh banner-anh-that, cache-dung-san, banner-ve-dep đã xóa 16/12 (anh đồng ý).
- Anh không gửi nữa: ảnh X-88, catalogue 8 mẫu máy chấm công, số vân tay D800G, ảnh lớn Kaadas 5011, nhân viên tawk property "C".
- Anh không duyệt: khối "Khách hàng tiêu biểu" trang chủ; thêm link bài công trình vào trang giải pháp.
