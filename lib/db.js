import { MENU_ROOTS, MENU_LABELS, MAIN_MENU } from '@/lib/site';
// Lightweight Supabase REST (PostgREST) client — no extra dependencies.
const URL_ = process.env.NEXT_PUBLIC_SUPABASE_URL;
const KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

// Gắn tag cho từng truy vấn để làm mới đúng dữ liệu khi sửa (xem app/api/revalidate):
//   s:<slug>  – truy vấn 1 dòng theo slug (sản phẩm, bài viết, danh mục, trang)
//   c:<slug>  – danh sách sản phẩm/bài theo danh mục
//   featured  – sản phẩm nổi bật trang chủ
export const asciiTag = (t) => t.replace(/[^\x21-\x7e]|,/gu, (c) => { try { return encodeURIComponent(c); } catch { return '_'; } });
export function tagsFor(path) {
  const tags = [];
  const dec = (v) => { try { return decodeURIComponent(v); } catch { return v; } };
  const m = path.match(/[?&]slug=eq\.([^&]+)/);
  if (m) tags.push(`s:${dec(m[1])}`);
  for (const c of path.matchAll(/category_slugs=(?:cs|ov)\.([^&]+)/g)) {
    for (const x of dec(c[1]).replace(/[{}"]/g, '').split(',')) if (x) tags.push(`c:${x}`);
  }
  if (/is_featured=eq\.true/.test(path)) tags.push('featured');
  // Tag được gửi trong header nên chỉ được chứa ký tự ASCII (địa chỉ có dấu tiếng Việt từng làm trang lỗi 500).
  return tags.slice(0, 60).map((t) => asciiTag(t).slice(0, 250));
}

// Lỗi tạm thời (quá giờ 57014, mất mạng, 5xx, 429): thử lại 2 lần rồi NÉM LỖI, không trả danh sách rỗng.
// Nhờ vậy khi làm mới trang (ISR) mà database lỗi thì Vercel giữ nguyên bản đang có, không lưu đè trang trống/404 (23/12).
// Lỗi do địa chỉ sai (4xx, 416 vượt trang cuối) vẫn coi là không có dữ liệu.
const RETRY_WAIT = [700, 2000];
async function q(path, { revalidate = 86400, count = false } = {}) {
  const empty = (total = 0) => (count ? { rows: [], total } : []);
  if (!URL_ || !KEY) {
    console.warn('Missing Supabase env vars');
    return empty();
  }
  for (let i = 0; ; i++) {
    let err;
    try {
      const res = await fetch(`${URL_}/rest/v1/${path}`, {
        // x-cache-v: đổi số này là bỏ toàn bộ dữ liệu đệm cũ (bản cũ chưa có tag nên không làm mới được)
        headers: { apikey: KEY, Authorization: `Bearer ${KEY}`, 'x-cache-v': '2', ...(count ? { Prefer: 'count=exact' } : {}) },
        next: { revalidate, tags: tagsFor(path) },
        // Lần thử lại phải có signal riêng, nếu không React trả lại đúng kết quả lỗi vừa nhớ.
        ...(i ? { signal: new AbortController().signal } : {}),
      });
      const total = count ? Number((res.headers.get('content-range') || '').split('/')[1]) || 0 : 0;
      if (res.ok) return count ? { rows: await res.json(), total } : await res.json();
      if (res.status === 416) return empty(total);
      const body = (await res.text()).slice(0, 300);
      if (res.status < 500 && res.status !== 429) {
        console.error('Supabase error', res.status, body);
        return empty();
      }
      err = new Error(`Supabase ${res.status}: ${body}`);
    } catch (e) {
      err = e;
    }
    if (i >= RETRY_WAIT.length) {
      console.error('Supabase failed after retries', path.slice(0, 120), err?.message);
      throw err;
    }
    await new Promise((r) => setTimeout(r, RETRY_WAIT[i]));
  }
}

const enc = encodeURIComponent;
const PRODUCT_COLS = 'slug,name,brand,price,sale_price,image_url,category_slug,discontinued';
export const PER_PAGE = 24;

// Fetch one page; returns { items, hasNext }
async function paged(path, page) {
  const p = Math.max(1, Number(page) || 1);
  const { rows, total } = await q(`${path}&limit=${PER_PAGE}&offset=${(p - 1) * PER_PAGE}`, { count: true });
  const pages = Math.max(1, Math.ceil(total / PER_PAGE));
  return { items: rows, hasNext: p < pages, page: p, pages };
}

export const getCategories = () => q('cps_categories?select=slug,name,parent_slug,sort,description&order=sort.asc');

export const getCategory = async (slug) =>
  (await q(`cps_categories?slug=eq.${enc(slug)}&select=*&limit=1`))[0] || null;

export const getFeaturedProducts = (limit = 8) =>
  q(`cps_products?is_featured=eq.true&discontinued=is.false&select=${PRODUCT_COLS}&order=wp_id.desc&limit=${limit}`);

// Sản phẩm theo danh mục cho khối trang chủ, loại trừ theo từ khóa trong tên/slug (vd. hãng không muốn hiện).
export const getCategoryShowcase = (slug, limit = 8, excludeWords = []) =>
  q(`cps_products?category_slugs=cs.${enc('{' + slug + '}')}${excludeWords.map((w) => `&slug=not.ilike.${enc('*' + w + '*')}`).join('')}&select=${PRODUCT_COLS}&order=discontinued.asc,has_price.desc,wp_id.desc.nullslast&limit=${limit}`);

// Tìm kiếm: so khớp theo slug (không dấu) nên gõ có dấu hay không dấu đều ra.
const toSlug = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase();
export const searchTokens = (query) => toSlug(query).split(/[^a-z0-9]+/).filter((t) => t.length >= 1).slice(0, 6);
const tokenAnd = (tokens) => tokens.map((t) => `search_text.ilike."*${/^[a-z0-9]$/.test(t) ? ` ${t} ` : t}*"`).join(',');
// Sản phẩm khớp khi: tên/slug/hãng chứa mọi từ, HOẶC thuộc danh mục mà tên danh mục chứa mọi từ.
async function matchedCategorySlugs(tokens) {
  const cats = await getCategories();
  const norm = (s) => ' ' + toSlug(s).replace(/[^a-z0-9]+/g, ' ') + ' ';
  const all = cats.filter((c) => tokens.every((t) => norm(c.name + ' ' + c.slug).includes(t)));
  const out = new Set(all.map((c) => c.slug));
  let grew = true;
  while (grew) { grew = false; for (const c of cats) if (c.parent_slug && out.has(c.parent_slug) && !out.has(c.slug)) { out.add(c.slug); grew = true; } }
  return [...out];
}
export const searchProducts = async (query, page) => {
  const t = searchTokens(query);
  const p = Math.max(1, Number(page) || 1);
  if (!t.length) return { items: [], hasNext: false, page: 1 };
  const order = 'order=discontinued.asc,has_price.desc,wp_id.desc.nullslast&limit=400';
  const cats = await matchedCategorySlugs(t);
  const [byName, byCat] = await Promise.all([
    q(`cps_products?and=${enc(`(${tokenAnd(t)})`)}&select=${PRODUCT_COLS}&${order}`),
    cats.length ? q(`cps_products?category_slugs=ov.${enc(`{${cats.join(',')}}`)}&select=${PRODUCT_COLS}&${order}`) : [],
  ]);
  // Sản phẩm có từ khóa trong tên đứng trước, sau đó mới tới sản phẩm cùng danh mục.
  const seen = new Set();
  const all = [...byName, ...byCat].filter((x) => !seen.has(x.slug) && seen.add(x.slug));
  return { items: all.slice((p - 1) * PER_PAGE, p * PER_PAGE), hasNext: all.length > p * PER_PAGE, page: p, total: all.length };
};
export const searchPosts = (query, limit = 6) => {
  const t = searchTokens(query);
  if (!t.length) return Promise.resolve([]);
  return q(`cps_posts?and=${enc(`(${tokenAnd(t)})`)}&select=slug,title,excerpt,cover_url,published_at&order=published_at.desc&limit=${limit}`);
};

// Sản phẩm theo danh sách slug, giữ đúng thứ tự (bỏ SP ngừng KD / chưa đăng).
export const getProductsBySlugs = async (slugs) => {
  if (!slugs.length) return [];
  const rows = await q(`cps_products?slug=in.(${slugs.map((x) => `"${x}"`).join(',')})&is_published=eq.true&discontinued=is.false&select=${PRODUCT_COLS}`);
  return slugs.map((x) => rows.find((r) => r.slug === x)).filter(Boolean);
};
// SP có giá dưới maxPrice (tính giá khuyến mãi nếu có) trong 1 danh mục – vd. máy chấm công khuôn mặt dưới 10 triệu cho trang chủ.
export const getCategoryUnderPrice = (slug, maxPrice, limit = 8) =>
  q(`cps_products?category_slugs=cs.${enc('{' + slug + '}')}&is_published=eq.true&discontinued=is.false&has_price=is.true&or=${enc(`(sale_price.lt.${maxPrice},and(sale_price.is.null,price.lt.${maxPrice}))`)}&select=${PRODUCT_COLS}&order=wp_id.desc.nullslast,price.desc&limit=${limit}`);

// Khóa tủ locker ngẫu nhiên (đổi mỗi lần trang được làm mới).
export const getRandomLockers = async (n = 4) => {
  const rows = await q(`cps_products?category_slugs=cs.${enc('{khoa-tu-ca-nhan-locker-thong-minh}')}&name=ilike.${enc('khóa tủ*')}&image_url=not.is.null&select=${PRODUCT_COLS}&limit=200`);
  for (let i = rows.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [rows[i], rows[j]] = [rows[j], rows[i]]; }
  return rows.slice(0, n);
};
export const getPostsBySlugs = async (slugs) => {
  const rows = await q(`cps_posts?slug=in.(${slugs.map((s) => `"${s}"`).join(',')})&select=slug,title,excerpt,cover_url,published_at`);
  return slugs.map((s) => rows.find((r) => r.slug === s)).filter(Boolean);
};

export const getProductsPage = (page) =>
  paged(`cps_products?select=${PRODUCT_COLS}&order=discontinued.asc,has_price.desc,wp_id.desc`, page);

export const getProducts = (limit = 1000) =>
  q(`cps_products?select=slug,created_at,category_slug,category_slugs,image_url,images&limit=${limit}`);

const ov = (slugs) => `category_slugs=ov.${enc('{' + slugs.join(',') + '}')}`;

const nameFilter = (f) => {
  if (!f) return '';
  if (f.loai) return `&loai=cs.${enc('{' + f.loai + '}')}`;
  const conds = [...(f.all || []).map((p) => `name.ilike."${p}"`), ...(f.none || []).map((p) => `name.not.ilike."${p}"`)];
  return `&and=${enc('(' + conds.join(',') + ')')}`;
};
// Sản phẩm trang danh mục: nhóm 1 = SP có danh mục chính (category_slug) đúng danh mục đang xem,
// nhóm 2 = SP chỉ gắn phụ (category_slugs). Trong mỗi nhóm giữ thứ tự cũ; phân trang chạy liên tục qua 2 nhóm.
const CAT_COLS = PRODUCT_COLS + ',images';
// Danh mục phụ kiện: sản phẩm thuộc các nhóm này xếp CUỐI trang danh mục khác (15/12, anh duyệt),
// để trang danh mục luôn mở đầu bằng thiết bị chính. Thêm nhóm phụ kiện mới thì bổ sung vào đây.
export const ACC_CATS = ['phu-kien-khoa-dien-tu', 'phu-kien-may-cham-cong', 'phu-kien-an-ninh-cong', 'phu-kien-kiem-soat-ra-vao'];
const accSet = `{${ACC_CATS.join(',')}}`;

// Phân trang liền qua nhiều nhóm (nhóm trước hết mới sang nhóm sau).
async function pageOverGroups(groups, p) {
  const off = (p - 1) * PER_PAGE;
  const counts = await Promise.all(groups.map((g) => q(`${g}&limit=1`, { count: true }).then((r) => r.total)));
  const total = counts.reduce((a, b) => a + b, 0);
  let items = [], start = off;
  for (let i = 0; i < groups.length && items.length < PER_PAGE; i++) {
    if (start >= counts[i]) { start -= counts[i]; continue; }
    items = items.concat(await q(`${groups[i]}&limit=${PER_PAGE - items.length}&offset=${start}`));
    start = 0;
  }
  const pages = Math.max(1, Math.ceil(total / PER_PAGE));
  return { items, hasNext: p < pages, page: p, pages };
}

export async function getCategoryProductsPage(slugs, page, filter = null, brand = null, primary = null) {
  const p = Math.max(1, Number(page) || 1);
  const base = `cps_products?${ov(slugs)}${nameFilter(filter)}${brand ? `&brand=eq.${enc(brand)}` : ''}&select=${CAT_COLS}&order=${filter?.loai ? 'pk_rank.asc,' : ''}has_price.desc,wp_id.desc,id.desc`;
  // Đang xem chính danh mục phụ kiện thì không đẩy xuống cuối.
  const accLast = !ACC_CATS.includes(slugs[0]);
  const main = accLast ? `&category_slugs=not.ov.${enc(accSet)}` : '';
  // Mẫu ngừng kinh doanh (discontinued) luôn ở nhóm cuối cùng, sau cả phụ kiện.
  const live = '&discontinued=is.false';
  const groups = primary
    ? [`${base}&category_slug=eq.${enc(primary)}${main}${live}`, `${base}&or=${enc(`(category_slug.is.null,category_slug.neq.${primary})`)}${main}${live}`]
    : [`${base}${main}${live}`];
  if (accLast) groups.push(`${base}&category_slugs=ov.${enc(accSet)}${live}`);
  groups.push(`${base}&discontinued=is.true`);
  return pageOverGroups(groups, p);
}

// Số sản phẩm theo nhóm lọc `loai` trong danh mục.
export async function getCategoryLoaiCounts(slugs, brand = null) {
  const rows = await q(`cps_products?${ov(slugs)}${brand ? `&brand=eq.${enc(brand)}` : ''}&select=loai&limit=2000`);
  const count = {};
  for (const r of rows) for (const l of r.loai || []) count[l] = (count[l] || 0) + 1;
  return count;
}

// Số sản phẩm cho từng nút lọc (lọc theo `loai` hoặc theo tên `all`/`none`), khóa = f.key.
const likeOk = (name, p) => name.toLowerCase().includes(p.replace(/\*/g, '').toLowerCase());
export async function getCategoryFilterCounts(slugs, filters, brand = null) {
  const rows = await q(`cps_products?${ov(slugs)}${brand ? `&brand=eq.${enc(brand)}` : ''}&select=name,loai&limit=2000`);
  const out = {};
  for (const f of filters) {
    out[f.key] = rows.filter((r) => (f.loai ? (r.loai || []).includes(f.loai)
      : (f.all || []).every((p) => likeOk(r.name || '', p)) && !(f.none || []).some((p) => likeOk(r.name || '', p)))).length;
  }
  return out;
}

// Danh sách hãng trong danh mục (kèm số sản phẩm) cho bộ lọc theo hãng.
export async function getCategoryBrands(slugs, filter = null) {
  const rows = await q(`cps_products?${ov(slugs)}${nameFilter(filter)}&brand=not.is.null&select=brand,discontinued&limit=2000`);
  const count = {}, live = {};
  for (const r of rows) if (r.brand) { count[r.brand] = (count[r.brand] || 0) + 1; if (!r.discontinued) live[r.brand] = (live[r.brand] || 0) + 1; }
  // Hãng còn bán xếp trước, hãng chỉ còn mẫu ngừng kinh doanh xếp cuối.
  return Object.entries(count).sort((a, b) => (live[b[0]] || 0) - (live[a[0]] || 0) || b[1] - a[1]).map(([name, n]) => ({ name, n, key: brandKey(name) }));
}
export const brandKey = (b) => b.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export const getRelatedProducts = (slug, cat, limit = 4) =>
  cat
    ? q(`cps_products?category_slugs=cs.${enc('{' + cat + '}')}&slug=neq.${enc(slug)}&select=${PRODUCT_COLS}&order=discontinued.asc,has_price.desc,wp_id.desc&limit=${limit}`)
    : Promise.resolve([]);

// Thêm SP cùng nhóm xoay vòng theo id (23/12): khối "liên quan" cũ luôn lấy 4 SP đầu danh mục nên ~550 SP không có link nào dẫn tới.
// Mỗi SP dẫn tới các SP kế tiếp trong nhóm → SP nào cũng có link. deepestOf(sp) = danh mục con sâu nhất của SP.
export const getRotatingProducts = async (p, cat, deepestOf, exclude = [], limit = 4) => {
  if (!cat) return [];
  const rows = await q(`cps_products?category_slugs=cs.${enc('{' + cat + '}')}&discontinued=not.is.true&select=id,category_slugs,${PRODUCT_COLS}&order=id.asc&limit=1000`);
  const skip = new Set([p.slug, ...exclude]);
  const list = rows.filter((x) => !skip.has(x.slug));
  const rotate = (a) => [...a.filter((x) => x.id > p.id), ...a.filter((x) => x.id < p.id)];
  const own = list.filter((x) => deepestOf(x) === cat);
  const other = list.filter((x) => deepestOf(x) !== cat);
  return [...rotate(own), ...rotate(other)].slice(0, limit);
};

export const getPostProducts = (slug, limit = 8) =>
  q(`rpc/cps_post_products_v2?p_slug=${enc(slug)}&p_limit=${limit}`);

export const getRelatedPosts = (slug, limit = 6) =>
  q(`rpc/cps_related_posts_v2?p_slug=${enc(slug)}&p_limit=${limit}`);

export const getProduct = async (slug) =>
  (await q(`cps_products?slug=eq.${enc(slug)}&select=*&limit=1`))[0] || null;

export const getPostsPage = (page, cat = null, topic = null) =>
  paged(`cps_posts?${cat ? `category_slugs=cs.${enc('{' + cat + '}')}&` : ''}${topic ? `topics=cs.${enc('{' + topic + '}')}&` : ''}select=slug,title,excerpt,cover_url,published_at&order=published_at.desc`, page);

export const getPostCategory = async (slug) =>
  (await q(`cps_post_categories?slug=eq.${enc(slug)}&select=*&limit=1`))[0] || null;

export const getPostCategories = () => q('cps_post_categories?select=slug,name&order=id.asc');

// from_slug có dấu được lưu ở dạng mã hóa (vd. nghie%cc%a3p) nên tra cả 2 dạng.
export const getRedirect = async (slug) => {
  const find = async (s) => (await q(`cps_redirects?from_slug=eq.${enc(s)}&select=to_path&limit=1`))[0]?.to_path || null;
  const s = slug.toLowerCase();
  const direct = await find(s);
  if (direct || isPlainSlug(slug)) return direct;
  let coded;
  try { coded = enc(s).toLowerCase(); } catch { return null; }
  return coded === s ? null : find(coded);
};
// Địa chỉ hợp lệ của web chỉ gồm chữ không dấu, số, "-", ".", "_".
export const isPlainSlug = (slug) => /^[A-Za-z0-9._-]+$/.test(slug);

// WordPress-style "guess" for a missing slug: a post/product whose slug starts with it.
export async function guessSlug(slug) {
  if (!slug || slug.length < 6 || /[^a-z0-9-]/.test(slug)) return null;
  const like = enc(`${slug}*`);
  const [post] = await q(`cps_posts?slug=like.${like}&select=slug&order=published_at.desc&limit=1`);
  if (post) return post.slug;
  const [prod] = await q(`cps_products?slug=like.${like}&select=slug&limit=1`);
  return prod ? prod.slug : null;
}

export const getLatestPosts = (limit = 3, excludeCat = null) =>
  q(`cps_posts?${excludeCat ? `category_slugs=not.cs.${enc('{' + excludeCat + '}')}&` : ''}select=slug,title,excerpt,cover_url,published_at&order=published_at.desc&limit=${limit}`);

export const getPostSlugs = () => q('cps_posts?select=slug,published_at,updated_at&limit=2000');

export const getPost = async (slug) =>
  (await q(`cps_posts?slug=eq.${enc(slug)}&select=*&limit=1`))[0] || null;

export const getPage = async (slug) =>
  (await q(`cps_pages?slug=eq.${enc(slug)}&select=*&limit=1`))[0] || null;

// All descendant slugs of a category (including itself)
export function descendants(all, slug) {
  const out = [slug];
  for (let i = 0; i < out.length; i++) {
    all.filter((c) => c.parent_slug === out[i]).forEach((c) => out.push(c.slug));
  }
  return out;
}

// Danh sách slug để dựng sẵn trang khi deploy (ISR), tránh khách/Google gặp trang "nguội" sau mỗi lần deploy.
export async function getAllPageSlugs({ light = false } = {}) {
  if (light) {
    const [cats, pages] = await Promise.all([q('cps_categories?select=slug&limit=500'), q('cps_pages?select=slug&limit=200')]);
    return [...new Set([...cats, ...pages].map((r) => r?.slug).filter(Boolean))];
  }
  const [prods, cats, posts, pages] = await Promise.all([
    q('cps_products?is_published=eq.true&select=slug&limit=2000'),
    q('cps_categories?select=slug&limit=500'),
    q('cps_posts?is_published=eq.true&select=slug&limit=2000'),
    q('cps_pages?select=slug&limit=200'),
  ]);
  const set = new Set();
  for (const r of [...cats, ...prods, ...posts, ...pages]) if (r?.slug) set.add(r.slug);
  return [...set];
}

// Menu chính: danh mục con đọc từ cps_categories (parent_slug), sắp theo sort,
// ẩn danh mục mà cả nó lẫn danh mục con đều chưa có sản phẩm đã đăng.
// Lỗi đọc dữ liệu → trả menu dự phòng MAIN_MENU.
// Slug các danh mục đang có sản phẩm đã đăng (để ẩn danh mục con rỗng).
export async function getUsedCategorySlugs() {
  const prods = await q('cps_products?is_published=eq.true&select=category_slugs&limit=5000');
  const set = new Set();
  for (const p of prods) for (const s of p.category_slugs || []) set.add(s);
  return set;
}

export async function getMainMenu() {
  const [cats, prods] = await Promise.all([
    q('cps_categories?select=slug,name,parent_slug,sort&order=sort.asc.nullslast,name.asc&limit=500'),
    q('cps_products?is_published=eq.true&select=category_slugs&limit=5000'),
  ]);
  if (!cats.length || !prods.length) return MAIN_MENU;
  const direct = new Set();
  for (const p of prods) for (const s of p.category_slugs || []) direct.add(s);
  const kids = (slug) => cats.filter((c) => c.parent_slug === slug);
  const hasProducts = (slug) => descendants(cats, slug).some((s) => direct.has(s));
  const node = (c, depth) => {
    const children = depth < 2 ? kids(c.slug).filter((k) => hasProducts(k.slug)).map((k) => node(k, depth + 1)) : [];
    return { href: `/${c.slug}/`, label: MENU_LABELS[c.slug] || c.name, ...(children.length ? { children } : {}) };
  };
  return MENU_ROOTS.map(({ href, label, cat, children: fixed }) => {
    if (!cat) return { href, label, ...(fixed ? { children: fixed } : {}) };
    const children = kids(cat).filter((k) => hasProducts(k.slug)).map((k) => node(k, 1));
    return { href, label, ...(children.length ? { children } : {}) };
  });
}

// Ô "Vào thẳng nhóm hàng" trang chủ: số SP đã đăng + 1 ảnh SP đại diện cho từng danh mục.
export const getHomeCategoryTiles = (slugs) =>
  Promise.all(slugs.map(async (s) => {
    const { rows, total } = await q(`cps_products?is_published=eq.true&category_slugs=cs.${enc('{' + s + '}')}&select=slug,image_url,discontinued&order=discontinued.asc,has_price.desc,wp_id.desc.nullslast&limit=10`, { count: true });
    // Ảnh đại diện: bỏ qua mẫu ngừng kinh doanh (cột discontinued) và hãng KABA, PHGLock
    const images = rows.filter((r) => !r.discontinued && !/kaba|phglock/i.test(r.slug)).map((r) => r.image_url).filter(Boolean).slice(0, 4);
    return { slug: s, image: images[0] || null, images, total };
  }));
