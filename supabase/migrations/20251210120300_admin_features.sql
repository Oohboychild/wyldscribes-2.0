-- WyldScribes: Admin features and AI review scaffolding

alter table public.articles
  add column if not exists ai_review_status text not null default 'pending'
    check (ai_review_status in ('pending', 'clean', 'flagged', 'blocked')),
  add column if not exists ai_review_score int check (ai_review_score between 0 and 100),
  add column if not exists ai_review_flags jsonb default '[]'::jsonb,
  add column if not exists ai_review_reasoning text,
  add column if not exists ai_reviewed_at timestamptz;

create index idx_articles_ai_review_status on public.articles(ai_review_status);

alter table public.article_submissions
  add column if not exists admin_override boolean not null default false;

create or replace function public.set_published_at()
returns trigger
language plpgsql
as $$
begin
  if new.status = 'published' and (old.status is null or old.status != 'published') then
    new.published_at = now();
  end if;
  if new.status != 'published' then
    new.published_at = null;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_articles_set_published_at on public.articles;

create trigger trg_articles_set_published_at
  before update on public.articles
  for each row execute function public.set_published_at();

grant delete on table public.articles to authenticated;
grant select, insert, update, delete on table public.article_submissions to authenticated;
grant select, insert, update, delete on table public.categories to authenticated;
grant select on table public.profiles to authenticated;

create index if not exists idx_articles_status_for_admin
  on public.articles(status, updated_at desc);