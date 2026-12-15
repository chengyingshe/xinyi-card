-- 心意贺卡 cards 表：短链接存卡。匿名只能插入和按 id 读取，不能改/删/枚举全表以外的数据。
create table if not exists public.cards (
  id text primary key check (id ~ '^[a-z0-9]{4,32}$'),
  data jsonb not null check (pg_column_size(data) <= 4096),
  created_at timestamptz not null default now()
);

alter table public.cards enable row level security;

drop policy if exists "anon insert cards" on public.cards;
create policy "anon insert cards" on public.cards
  for insert to anon with check (true);

drop policy if exists "anon select cards" on public.cards;
create policy "anon select cards" on public.cards
  for select to anon using (true);
