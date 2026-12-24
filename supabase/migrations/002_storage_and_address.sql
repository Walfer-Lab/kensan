-- Add structured address columns & create private Supabase Storage bucket for task uploads

alter table public.profiles
  add column if not exists country text default 'India',
  add column if not exists address_line text,
  add column if not exists postal_code text;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'submissions',
  'submissions',
  false,
  52428800,
  array[
    'image/jpeg',
    'image/png',
    'image/webp',
    'image/heic',
    'video/mp4',
    'video/quicktime',
    'video/webm',
    'audio/wav',
    'audio/mpeg',
    'audio/mp4',
    'audio/m4a',
    'audio/ogg',
    'application/pdf',
    'application/zip'
  ]
)
on conflict (id) do nothing;

drop policy if exists "Users upload own submission files" on storage.objects;
create policy "Users upload own submission files"
  on storage.objects
  for insert
  to authenticated
  with check (
    bucket_id = 'submissions'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "Users read own submission files" on storage.objects;
create policy "Users read own submission files"
  on storage.objects
  for select
  to authenticated
  using (
    bucket_id = 'submissions'
    and (storage.foldername(name))[1] = auth.uid()::text
  );
