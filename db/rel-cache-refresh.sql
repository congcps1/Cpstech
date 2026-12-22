-- Tính lại đệm "bài liên quan" + "SP trong bài" (cron cps-rel-cache-refresh, 5 phút/lần, chỉ chạy khi SP/bài đổi).
-- Bản cũ gọi hàm cho TỪNG bài → ~48 giây/lần, chiếm máy chủ làm trang khác quá giờ (57014).
-- Bản này tính một lượt; đã so với đệm cũ 23/12/2026: 835 + 643 dòng, 0 lệch.
CREATE OR REPLACE FUNCTION public.cps_rel_cache_refresh(force boolean DEFAULT false)
 RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public', 'extensions'
AS $function$
declare v bigint; b bigint;
begin
  select src_version, built_version into v, b from cps_rel_cache_state where id = 1;
  if v = b and not force then return 'fresh'; end if;
  delete from cps_rel_cache_keys;
  delete from cps_related_posts_cache;
  delete from cps_post_products_cache;
  insert into cps_rel_cache_keys (kind, post_slug, lim)
    select k.kind, p.slug, k.lim from cps_posts p
    cross join (values ('related', 5), ('products', 4)) k(kind, lim)
    where p.is_published;

  insert into cps_related_posts_cache (post_slug, lim, rn, slug, title)
  with po as materialized (
    select p.slug, p.title, p.published_at, coalesce(nullif(p.product_category,''), cps_post_category(p.title)) cat, cps_unaccent(p.title) ut
    from cps_posts p where p.is_published)
  select ps, 5, rn, slug, title from (
    select me.slug ps, o.slug, o.title, row_number() over (partition by me.slug
      order by (o.cat is not distinct from me.cat) desc, similarity(o.ut, me.ut) desc, o.published_at desc) rn
    from po me join po o on o.slug <> me.slug) r
  where rn <= 5;

  insert into cps_post_products_cache (post_slug, lim, rn, slug, name, brand, price, sale_price, image_url, category_slug, cat_slug, cat_name)
  with post as materialized (
    select p.slug ps, coalesce(p.content,'') content, coalesce(nullif(p.product_category,''), cps_post_category(p.title)) cat
    from cps_posts p where p.is_published),
  prod as materialized (
    select p.slug, p.name, p.brand, p.price, p.sale_price, p.image_url, p.category_slug, p.category_slugs, p.is_featured, p.wp_id
    from cps_products p where p.is_published and p.image_url is not null),
  links as materialized (
    select distinct post.ps, m[1] s from post, regexp_matches(post.content, '/([^/"]+)(?=/?")', 'g') m),
  u as (
    select l.ps, p.slug, 0 ord from links l join prod p on p.slug = l.s
    union all
    select t.ps, p.slug, 1 from post t join cps_categories c on c.slug = t.cat join prod p on c.slug = any(p.category_slugs)),
  pick as (select ps, slug, min(ord) ord from u group by 1, 2)
  select ps, 4, rn, slug, name, brand, price, sale_price, image_url, category_slug, cat_slug, cat_name from (
    select k.ps, p.slug, p.name, p.brand, p.price, p.sale_price, p.image_url, p.category_slug, c.slug cat_slug, c.name cat_name,
      row_number() over (partition by k.ps order by k.ord,
        coalesce(coalesce(p.sale_price, p.price) between 2000000 and 7000000, false) desc, (p.price is not null) desc,
        p.is_featured desc, abs(coalesce(p.sale_price, p.price, 0) - 4000000), p.wp_id desc nulls last) rn
    from pick k join prod p on p.slug = k.slug join post t on t.ps = k.ps left join cps_categories c on c.slug = t.cat) r
  where rn <= 4;

  update cps_rel_cache_state set built_version = v, built_at = now() where id = 1;
  return 'rebuilt v' || v;
end $function$;
