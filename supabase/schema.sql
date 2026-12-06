-- ============================================================
-- GALETIC — Supabase schema (project baru)
-- Jalankan SEKALI di: Supabase Dashboard → SQL Editor → New query → Run
-- Admin satu-satunya: amoymimoy55@gmail.com
-- ============================================================

-- 1) Fungsi cek admin ----------------------------------------
-- Hanya akun dengan email ini DAN email sudah terkonfirmasi yang dianggap admin.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public, auth
as $$
  select exists (
    select 1
    from auth.users u
    where u.id = auth.uid()
      and lower(u.email) = 'amoymimoy55@gmail.com'
      and u.email_confirmed_at is not null
  );
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

-- 2) Tabel foto -----------------------------------------------
create table if not exists public.posts (
  id            uuid primary key default gen_random_uuid(),
  image_url     text not null,
  thumb_url     text,
  storage_path  text not null,
  thumb_path    text,
  caption       text not null default '' check (char_length(caption) <= 120),
  width         integer,
  height        integer,
  owner_id      uuid references auth.users(id) on delete set null default auth.uid(),
  created_at    timestamptz not null default now()
);

create index if not exists posts_created_at_idx on public.posts (created_at desc);

alter table public.posts enable row level security;

drop policy if exists "posts_select_public" on public.posts;
drop policy if exists "posts_insert_admin"  on public.posts;
drop policy if exists "posts_update_admin"  on public.posts;
drop policy if exists "posts_delete_admin"  on public.posts;

-- Semua orang boleh LIHAT
create policy "posts_select_public" on public.posts
  for select using (true);

-- Hanya admin yang boleh tambah / ubah / hapus
create policy "posts_insert_admin" on public.posts
  for insert to authenticated with check (public.is_admin());
create policy "posts_update_admin" on public.posts
  for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "posts_delete_admin" on public.posts
  for delete to authenticated using (public.is_admin());

-- 3) Storage bucket "photos" ----------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('photos', 'photos', true, 5242880, array['image/jpeg','image/png','image/webp'])
on conflict (id) do update
  set public = true,
      file_size_limit = 5242880,
      allowed_mime_types = array['image/jpeg','image/png','image/webp'];

drop policy if exists "photos_read_public"  on storage.objects;
drop policy if exists "photos_insert_admin" on storage.objects;
drop policy if exists "photos_update_admin" on storage.objects;
drop policy if exists "photos_delete_admin" on storage.objects;

create policy "photos_read_public" on storage.objects
  for select using (bucket_id = 'photos');

create policy "photos_insert_admin" on storage.objects
  for insert to authenticated with check (bucket_id = 'photos' and public.is_admin());
create policy "photos_update_admin" on storage.objects
  for update to authenticated using (bucket_id = 'photos' and public.is_admin());
create policy "photos_delete_admin" on storage.objects
  for delete to authenticated using (bucket_id = 'photos' and public.is_admin());
