-- 共通パスワード方式に変更:
--   Supabase のログインは仲間全員で 1 つの共有アカウントを使い、
--   「誰か」はアプリ内のプロフィール（名前・性別）で区別する。
-- データがまだ無い段階で実行したため、テーブルは作り直している。

drop table if exists public.signals, public.push_subscriptions, public.contacts, public.visit_members, public.visits, public.stores, public.profiles, public.app_secrets cascade;
drop function if exists public.join_squad(text, text);
drop function if exists public.is_member();

-- 共有アカウントでログインしているときだけ true
-- （公開キーで勝手に別アカウントを作られても、データには触れない）
create or replace function public.is_squad() returns boolean
language sql stable as $$
  select coalesce(auth.jwt() ->> 'email', '') = 'squad@example.com';
$$;
grant execute on function public.is_squad() to authenticated;

create table public.profiles (
  id uuid primary key default gen_random_uuid(),
  display_name text not null unique check (char_length(display_name) between 1 and 20),
  gender text check (gender in ('男性','女性','その他')),
  created_at timestamptz not null default now()
);

create table public.stores (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  area text,
  lat double precision,
  lng double precision,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

create table public.visits (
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
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

create table public.visit_members (
  visit_id uuid not null references public.visits(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  spent integer not null default 0 check (spent >= 0),
  primary key (visit_id, user_id)
);

create table public.contacts (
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
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

create table public.push_subscriptions (
  endpoint text primary key,
  user_id uuid not null references public.profiles(id) on delete cascade,
  p256dh text not null,
  auth text not null,
  created_at timestamptz not null default now()
);

create table public.signals (
  id uuid primary key default gen_random_uuid(),
  visit_id uuid not null references public.visits(id) on delete cascade,
  sender_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now()
);

create index visits_store_idx on public.visits(store_id);
create index contacts_visit_idx on public.contacts(visit_id);
create index visit_members_user_idx on public.visit_members(user_id);

do $$
declare t text;
begin
  foreach t in array array['profiles','stores','visits','visit_members','contacts','push_subscriptions','signals'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('create policy squad_all on public.%I for all to authenticated using (public.is_squad()) with check (public.is_squad())', t);
    execute format('grant select, insert, update, delete on public.%I to authenticated', t);
  end loop;
  foreach t in array array['profiles','stores','visits','visit_members','contacts','signals'] loop
    execute format('alter publication supabase_realtime add table public.%I', t);
  end loop;
end $$;

-- 共有アカウント（パスワードはここには書かない。作成は別途 SQL で実施）
