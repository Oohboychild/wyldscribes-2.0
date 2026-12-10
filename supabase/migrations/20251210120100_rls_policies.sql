-- WyldScribes: Row Level Security Policies

create or replace function public.user_role()
returns text language sql security definer stable set search_path = public as $$
  select role from public.profiles where id = auth.uid();
$$;

create or replace function public.is_admin()
returns boolean language sql security definer stable set search_path = public as $$
  select coalesce((select role = 'admin' from public.profiles where id = auth.uid()), false);
$$;

create or replace function public.is_writer()
returns boolean language sql security definer stable set search_path = public as $$
  select coalesce((select role in ('writer', 'admin') from public.profiles where id = auth.uid()), false);
$$;

alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.tags enable row level security;
alter table public.articles enable row level security;
alter table public.article_tags enable row level security;
alter table public.article_submissions enable row level security;
alter table public.payments enable row level security;
alter table public.article_purchases enable row level security;
alter table public.reading_history enable row level security;
alter table public.bookmarks enable row level security;
alter table public.article_reviews enable row level security;
alter table public.reports enable row level security;
alter table public.platform_settings enable row level security;

create policy "profiles_public_read" on public.profiles for select to anon, authenticated
  using (id in (select author_id from public.articles where status = 'published') or id = auth.uid() or public.is_admin());

create policy "profiles_self_update" on public.profiles for update to authenticated
  using (id = auth.uid())
  with check (id = auth.uid() and role = (select role from public.profiles where id = auth.uid()));

create policy "profiles_admin_update" on public.profiles for update to authenticated
  using (public.is_admin()) with check (public.is_admin());

create policy "profiles_admin_delete" on public.profiles for delete to authenticated
  using (public.is_admin());

create policy "categories_public_read" on public.categories for select to anon, authenticated
  using (is_active = true or public.is_admin());

create policy "categories_admin_write" on public.categories for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

create policy "tags_public_read" on public.tags for select to anon, authenticated using (true);

create policy "tags_admin_write" on public.tags for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

create policy "articles_public_read_published" on public.articles for select to anon, authenticated
  using (status = 'published');

create policy "articles_author_read_own" on public.articles for select to authenticated
  using (author_id = auth.uid());

create policy "articles_admin_read_all" on public.articles for select to authenticated
  using (public.is_admin());

create policy "articles_writer_insert" on public.articles for insert to authenticated
  with check (public.is_writer() and author_id = auth.uid() and status = 'draft');

create policy "articles_author_update" on public.articles for update to authenticated
  using (author_id = auth.uid())
  with check (author_id = auth.uid() and status <> 'published');

create policy "articles_admin_update" on public.articles for update to authenticated
  using (public.is_admin()) with check (public.is_admin());

create policy "articles_admin_delete" on public.articles for delete to authenticated
  using (public.is_admin());

create policy "article_tags_public_read" on public.article_tags for select to anon, authenticated
  using (article_id in (select id from public.articles where status = 'published') or public.is_admin());

create policy "article_tags_author_write" on public.article_tags for all to authenticated
  using (article_id in (select id from public.articles where author_id = auth.uid()) or public.is_admin())
  with check (article_id in (select id from public.articles where author_id = auth.uid()) or public.is_admin());

create policy "submissions_author_read" on public.article_submissions for select to authenticated
  using (submitted_by = auth.uid() or public.is_admin());

create policy "submissions_author_insert" on public.article_submissions for insert to authenticated
  with check (submitted_by = auth.uid() and action = 'submitted');

create policy "submissions_admin_write" on public.article_submissions for insert to authenticated
  with check (public.is_admin());

create policy "payments_user_read_own" on public.payments for select to authenticated
  using (user_id = auth.uid() or public.is_admin());

create policy "purchases_user_read_own" on public.article_purchases for select to authenticated
  using (user_id = auth.uid() or public.is_admin());

create policy "reading_history_user_read" on public.reading_history for select to authenticated
  using (user_id = auth.uid() or public.is_admin());

create policy "reading_history_user_upsert" on public.reading_history for insert to authenticated
  with check (user_id = auth.uid());

create policy "reading_history_user_update" on public.reading_history for update to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy "reading_history_user_delete" on public.reading_history for delete to authenticated
  using (user_id = auth.uid());

create policy "bookmarks_user_all" on public.bookmarks for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy "reviews_public_read" on public.article_reviews for select to anon, authenticated
  using (is_visible = true or user_id = auth.uid() or public.is_admin());

create policy "reviews_user_insert" on public.article_reviews for insert to authenticated
  with check (user_id = auth.uid() and article_id in (select id from public.articles where status = 'published'));

create policy "reviews_user_update" on public.article_reviews for update to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy "reviews_user_delete" on public.article_reviews for delete to authenticated
  using (user_id = auth.uid());

create policy "reviews_admin_update" on public.article_reviews for update to authenticated
  using (public.is_admin()) with check (public.is_admin());

create policy "reports_user_insert" on public.reports for insert to authenticated
  with check (reporter_id = auth.uid());

create policy "reports_user_read_own" on public.reports for select to authenticated
  using (reporter_id = auth.uid() or public.is_admin());

create policy "reports_admin_update" on public.reports for update to authenticated
  using (public.is_admin()) with check (public.is_admin());

create policy "platform_settings_public_read" on public.platform_settings for select to anon, authenticated
  using (true);

create policy "platform_settings_admin_write" on public.platform_settings for all to authenticated
  using (public.is_admin()) with check (public.is_admin());
