-- WyldScribes: Initial Schema

create extension if not exists "pgcrypto";

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role text not null default 'reader' check (role in ('reader', 'writer', 'admin')),
  display_name text not null,
  bio text,
  avatar_url text,
  is_verified_professional boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index idx_profiles_role on public.profiles(role);

create table public.categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  description text,
  is_active boolean not null default true,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);
create index idx_categories_is_active on public.categories(is_active);

create table public.tags (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  created_at timestamptz not null default now()
);

create table public.articles (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references public.profiles(id) on delete cascade,
  category_id uuid not null references public.categories(id) on delete restrict,
  title text not null,
  slug text not null unique,
  description text not null,
  content_html text,
  preview_html text,
  cover_image_url text,
  docx_storage_path text,
  word_count int not null default 0,
  reading_time_minutes int not null default 0,
  status text not null default 'draft' check (status in ('draft', 'submitted', 'under_review', 'revision_requested', 'approved', 'published', 'rejected', 'archived')),
  price_kes numeric(10, 2) not null default 0 check (price_kes >= 0),
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index idx_articles_status_published on public.articles(status, published_at desc);
create index idx_articles_category_status on public.articles(category_id, status, published_at desc);
create index idx_articles_author on public.articles(author_id);

create table public.article_tags (
  article_id uuid not null references public.articles(id) on delete cascade,
  tag_id uuid not null references public.tags(id) on delete cascade,
  primary key (article_id, tag_id)
);
create index idx_article_tags_tag on public.article_tags(tag_id);

create table public.article_submissions (
  id uuid primary key default gen_random_uuid(),
  article_id uuid not null references public.articles(id) on delete cascade,
  submitted_by uuid not null references public.profiles(id),
  reviewed_by uuid references public.profiles(id),
  action text not null check (action in ('submitted', 'approved', 'rejected', 'revision_requested', 'published')),
  feedback text,
  created_at timestamptz not null default now()
);
create index idx_submissions_article on public.article_submissions(article_id, created_at desc);
create index idx_submissions_submitted_by on public.article_submissions(submitted_by);

create table public.payments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id),
  article_id uuid references public.articles(id),
  provider text not null default 'mpesa' check (provider in ('mpesa', 'card')),
  amount_kes numeric(10, 2) not null check (amount_kes >= 0),
  phone_number text,
  checkout_request_id text unique,
  merchant_request_id text,
  mpesa_receipt_number text,
  status text not null default 'pending' check (status in ('pending', 'success', 'failed', 'cancelled', 'timeout')),
  failure_reason text,
  raw_callback jsonb,
  created_at timestamptz not null default now(),
  completed_at timestamptz
);
create index idx_payments_user on public.payments(user_id, created_at desc);
create index idx_payments_status on public.payments(status, created_at);

create table public.article_purchases (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  article_id uuid not null references public.articles(id) on delete cascade,
  payment_id uuid references public.payments(id),
  price_paid_kes numeric(10, 2) not null check (price_paid_kes >= 0),
  purchased_at timestamptz not null default now(),
  unique (user_id, article_id)
);
create index idx_purchases_user on public.article_purchases(user_id, purchased_at desc);
create index idx_purchases_article on public.article_purchases(article_id);

create table public.reading_history (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  article_id uuid not null references public.articles(id) on delete cascade,
  last_read_at timestamptz not null default now(),
  progress_pct int check (progress_pct between 0 and 100),
  unique (user_id, article_id)
);
create index idx_reading_history_user on public.reading_history(user_id, last_read_at desc);

create table public.bookmarks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  article_id uuid not null references public.articles(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (user_id, article_id)
);
create index idx_bookmarks_user on public.bookmarks(user_id, created_at desc);

create table public.article_reviews (
  id uuid primary key default gen_random_uuid(),
  article_id uuid not null references public.articles(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  rating int not null check (rating between 1 and 5),
  review_text text,
  is_visible boolean not null default true,
  created_at timestamptz not null default now(),
  unique (article_id, user_id)
);
create index idx_reviews_article on public.article_reviews(article_id, created_at desc);

create table public.reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references public.profiles(id),
  target_type text not null check (target_type in ('article', 'review', 'user')),
  target_id uuid not null,
  reason text not null check (reason in ('misinformation', 'self_harm', 'harassment', 'spam', 'other')),
  details text,
  status text not null default 'open' check (status in ('open', 'reviewing', 'resolved', 'dismissed')),
  reviewed_by uuid references public.profiles(id),
  resolution_notes text,
  created_at timestamptz not null default now()
);
create index idx_reports_status on public.reports(status, created_at);

create table public.platform_settings (
  key text primary key,
  value jsonb not null,
  description text,
  updated_at timestamptz not null default now(),
  updated_by uuid references public.profiles(id)
);

create or replace function public.handle_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger trg_profiles_updated_at before update on public.profiles for each row execute function public.handle_updated_at();
create trigger trg_articles_updated_at before update on public.articles for each row execute function public.handle_updated_at();

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, display_name, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'display_name', split_part(new.email, '@', 1)),
    coalesce(new.raw_user_meta_data->>'role', 'reader')
  );
  return new;
end;
$$;

create trigger trg_on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();
