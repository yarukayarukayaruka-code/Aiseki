-- 「レモンサワーで」プッシュ通知
-- signals に行が入ると、Edge Function "lemon" を呼んで同行メンバーに Web Push を送る。

create extension if not exists pg_net;

-- サーバー側だけが読む設定（VAPID 鍵など）。アプリからは読めない。
create table if not exists public.app_private (
  key text primary key,
  value text not null
);
alter table public.app_private enable row level security;
revoke all on public.app_private from anon, authenticated;

alter table public.signals add column if not exists pushed_at timestamptz;

create or replace function public.notify_signal() returns trigger
language plpgsql security definer set search_path = public, extensions as $$
begin
  perform net.http_post(
    url := 'https://ysnzpwimyvjqvxmbnehh.supabase.co/functions/v1/lemon',
    body := jsonb_build_object('signal_id', new.id),
    headers := '{"Content-Type": "application/json"}'::jsonb
  );
  return new;
end;
$$;

drop trigger if exists signals_push on public.signals;
create trigger signals_push after insert on public.signals
  for each row execute function public.notify_signal();
