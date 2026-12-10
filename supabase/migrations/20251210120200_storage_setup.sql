-- ─────────────────────────────────────────────────────────────
-- WyldScribes: Storage setup for article .docx files
-- ─────────────────────────────────────────────────────────────

-- Create the private bucket
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'article-docs',
  'article-docs',
  false,
  4194304, -- 4MB
  array['application/vnd.openxmlformats-officedocument.wordprocessingml.document']
)
on conflict (id) do nothing;

-- Storage RLS policies
-- Writers can upload to their own article folder: articles/<article-id>/file.docx
create policy "writers can upload their own docs"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'article-docs'
    and (storage.foldername(name))[1] = 'articles'
    and exists (
      select 1 from public.articles
      where articles.id::text = (storage.foldername(name))[2]
      and articles.author_id = auth.uid()
    )
  );

-- Writers can read their own docs
create policy "writers can read their own docs"
  on storage.objects for select
  to authenticated
  using (
    bucket_id = 'article-docs'
    and exists (
      select 1 from public.articles
      where articles.id::text = (storage.foldername(name))[2]
      and articles.author_id = auth.uid()
    )
  );

-- Writers can update (overwrite) their own docs
create policy "writers can update their own docs"
  on storage.objects for update
  to authenticated
  using (
    bucket_id = 'article-docs'
    and exists (
      select 1 from public.articles
      where articles.id::text = (storage.foldername(name))[2]
      and articles.author_id = auth.uid()
    )
  );

-- Writers can delete their own docs
create policy "writers can delete their own docs"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'article-docs'
    and exists (
      select 1 from public.articles
      where articles.id::text = (storage.foldername(name))[2]
      and articles.author_id = auth.uid()
    )
  );

-- Admins can read all docs (for moderation)
create policy "admins can read all docs"
  on storage.objects for select
  to authenticated
  using (
    bucket_id = 'article-docs'
    and public.is_admin()
  );