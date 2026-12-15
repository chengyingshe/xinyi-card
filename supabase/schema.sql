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