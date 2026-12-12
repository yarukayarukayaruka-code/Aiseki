-- 僕たちの相席: initial schema

-- ===== members (招待制) =====
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null unique check (char_length(display_name) between 1 and 20),
  created_at timestamptz not null default now()
);

-- 招待コード（クライアントからは読めない）
create table if not exists public.app_secrets (
  key text primary key,
  value text not null
);
alter table public.app_secrets enable row level security;
revoke all on public.app_secrets from anon, authenticated;

create or replace function public.is_member() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid());
$$;

-- 招待コードを入力して仲間になる
create or replace function public.join_squad(invite_code text, name text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  if not exists (select 1 from app_secrets where key = 'invite_code' and value = invite_code) then
    raise exception 'invalid invite code';
  end if;
  insert into profiles (id, display_name) values (auth.uid(), name)
  on conflict (id) do update set display_name = excluded.display_name;
end;
$$;
revoke all on function public.join_squad(text, text) from public, anon;
grant execute on function public.join_squad(text, text) to authenticated;

-- ===== stores =====
create table if not exists public.stores (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  area text,
  lat double precision,
  lng double precision,
  created_by uuid references public.profiles(id) on delete set null default auth.uid(),
  created_at timestamptz not null default now()
);

-- ===== visits (来店記録) =====
create table if not exists public.visits (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores(id) on delete restrict,
  entered_at timestamptz not null,
  left_at timestamptz,
  crowd text check (crowd in ('空いていた','普通','待ちがあった')),
  plan text,
  memo text,
  rate_clean smallint check (rate_clean between 1 and 5),
  rate_quality smallint check (rate_quality between 1 and 5),
  rate_staff smallint check (rate_staff between 1 and 5),
  rate_value smallint check (rate_value between 1 and 5),
  created_by uuid references public.profiles(id) on delete set null default auth.uid(),
  created_at timestamptz not null default now()
);

-- 参加メンバーと各自の支出
create table if not exists public.visit_members (
  visit_id uuid not null references public.visits(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  spent integer not null default 0 check (spent >= 0),
  primary key (visit_id, user_id)
);

-- ===== contacts (相席相手) =====
create table if not exists public.contacts (
  id uuid primary key default gen_random_uuid(),
  visit_id uuid not null references public.visits(id) on delete cascade,
  name text,
  age smallint,
  height smallint,
  features text,
  area text,
  job text,
  hobby text,
  sns text[] not null default '{}',
  extraction text not null default 'none' check (extraction in ('success','fail','none')),
  rating smallint check (rating between 1 and 5),
  impression text,
  group_order smallint,
  group_size smallint,
  topics text,
  followup text check (followup in ('連絡中','デートした','音信不通')),
  created_by uuid references public.profiles(id) on delete set null default auth.uid(),
  created_at timestamptz not null default now()
);

-- ===== push & signals (レモンサワーで) =====
create table if not exists public.push_subscriptions (
  endpoint text primary key,
  user_id uuid not null references public.profiles(id) on delete cascade default auth.uid(),
  p256dh text not null,
  auth text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.signals (
  id uuid primary key default gen_random_uuid(),
  visit_id uuid not null references public.visits(id) on delete cascade,
  sender_id uuid not null references public.profiles(id) on delete cascade default auth.uid(),
  created_at timestamptz not null default now()
);

create index if not exists visits_store_idx on public.visits(store_id);
create index if not exists contacts_visit_idx on public.contacts(visit_id);
create index if not exists visit_members_user_idx on public.visit_members(user_id);

-- ===== RLS =====
alter table public.profiles enable row level security;
alter table public.stores enable row level security;
alter table public.visits enable row level security;
alter table public.visit_members enable row level security;
alter table public.contacts enable row level security;
alter table public.push_subscriptions enable row level security;
alter table public.signals enable row level security;

do $$
declare t text;
begin
  -- 仲間なら全員の記録を読み書きできる（10人の内輪アプリ）
  foreach t in array array['stores','visits','visit_members','contacts'] loop
    execute format('drop policy if exists squad_all on public.%I', t);
    execute format('create policy squad_all on public.%I for all to authenticated using (public.is_member()) with check (public.is_member())', t);
  end loop;
end $$;

drop policy if exists profiles_read on public.profiles;
create policy profiles_read on public.profiles for select to authenticated using (public.is_member() or id = auth.uid());
drop policy if exists profiles_update on public.profiles;
create policy profiles_update on public.profiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid());

drop policy if exists push_own on public.push_subscriptions;
create policy push_own on public.push_subscriptions for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid() and public.is_member());

drop policy if exists signals_read on public.signals;
create policy signals_read on public.signals for select to authenticated using (public.is_member());
drop policy if exists signals_send on public.signals;
create policy signals_send on public.signals for insert to authenticated
  with check (sender_id = auth.uid() and exists (
    select 1 from public.visit_members m where m.visit_id = signals.visit_id and m.user_id = auth.uid()));

grant usage on schema public to authenticated;
grant select, insert, update, delete on public.stores, public.visits, public.visit_members, public.contacts, public.push_subscriptions to authenticated;
grant select, update on public.profiles to authenticated;
grant select, insert on public.signals to authenticated;
grant execute on function public.is_member() to authenticated;

-- ===== realtime =====
do $$
declare t text;
begin
  foreach t in array array['stores','visits','visit_members','contacts','signals','profiles'] loop
    if not exists (select 1 from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename=t) then
      execute format('alter publication supabase_realtime add table public.%I', t);
    end if;
  end loop;
end $$;
