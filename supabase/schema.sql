-- 心意贺卡 Supabase schema（短链接 + 匿名统计）
-- 在 Supabase 控制台 SQL Editor 运行。anon key 配合 RLS 仅允许匿名插入/读取。

-- 短链接：code -> 卡片 payload（与 #c= 相同的 base64url 编码）
create table if not exists public.cards (
  code text primary key check (char_length(code) between 4 and 16),
  payload text not null check (char_length(payload) <= 2000),
  template text check (char_length(template) <= 20),
  created_at timestamptz not null default now()
);

alter table public.cards enable row level security;
revoke all on public.cards from anon, authenticated;
grant select, insert on public.cards to anon, authenticated;

drop policy if exists "anon read cards" on public.cards;
create policy "anon read cards" on public.cards
  for select to anon, authenticated using (true);

drop policy if exists "anon insert cards" on public.cards;
create policy "anon insert cards" on public.cards
  for insert to anon, authenticated with check (true);

-- 匿名统计：记录每次打开（创建次数 = cards 行数）
create table if not exists public.events (
  id bigint generated always as identity primary key,
  kind text not null default 'open' check (char_length(kind) <= 12),
  template text check (char_length(template) <= 20),
  code text check (char_length(code) <= 16),
  created_at timestamptz not null default now()
);

alter table public.events enable row level security;
revoke all on public.events from anon, authenticated;
grant select, insert on public.events to anon, authenticated;

drop policy if exists "anon read events" on public.events;
create policy "anon read events" on public.events
  for select to anon, authenticated using (true);

drop policy if exists "anon insert events" on public.events;
create policy "anon insert events" on public.events
  for insert to anon, authenticated with check (true);

-- 拍立得照片：公开读取，匿名只可上传图片（<=300KB），不可改删。
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('card-photos', 'card-photos', true, 307200, array['image/jpeg','image/png','image/webp','image/heic']::text[])
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "public read card photos" on storage.objects;
create policy "public read card photos" on storage.objects
  for select to public using (bucket_id = 'card-photos');

drop policy if exists "anon insert card photos" on storage.objects;
create policy "anon insert card photos" on storage.objects
  for insert to anon, authenticated
  with check (
    bucket_id = 'card-photos'
    and lower(storage.extension(name)) = 'jpg'
    and (storage.foldername(name))[1] = 'photos'
  );

create table if not exists public.my_cards (
  id uuid primary key default gen_random_uuid(), device_id text not null check (char_length(device_id) between 20 and 80),
  code text not null, url text not null, template text not null, recipient text not null default '', created_at timestamptz not null default now()
);
alter table public.my_cards enable row level security;
revoke all on public.my_cards from anon, authenticated;
grant select, insert, delete on public.my_cards to anon, authenticated;
drop policy if exists "device read own cards" on public.my_cards;
create policy "device read own cards" on public.my_cards for select to anon, authenticated using (device_id = current_setting('request.headers', true)::json->>'x-device-id');
drop policy if exists "device insert own cards" on public.my_cards;
create policy "device insert own cards" on public.my_cards for insert to anon, authenticated with check (device_id = current_setting('request.headers', true)::json->>'x-device-id');
drop policy if exists "device delete own cards" on public.my_cards;
create policy "device delete own cards" on public.my_cards for delete to anon, authenticated using (device_id = current_setting('request.headers', true)::json->>'x-device-id');
