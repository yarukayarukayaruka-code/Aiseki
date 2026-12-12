-- 来店記録なしでも、送る相手を選んで「レモンサワーで」を送れるようにする
alter table public.signals alter column visit_id drop not null;
alter table public.signals add column if not exists recipients uuid[];

-- 通知の送り先を返す（Edge Function から呼ぶ）。
-- recipients があればその人たち、なければ来店記録の同行メンバー。送った本人は除く。
create or replace function public.signal_push_targets(p_signal uuid)
returns table (sender_name text, endpoint text, p256dh text, auth text)
language sql stable security definer set search_path = public as $$
  with s as (select * from public.signals where id = p_signal),
  targets as (
    select unnest(coalesce(s.recipients, array(select m.user_id from public.visit_members m where m.visit_id = s.visit_id))) as uid, s.sender_id
    from s
  )
  select (select display_name from public.profiles where id = t.sender_id), ps.endpoint, ps.p256dh, ps.auth
  from targets t join public.push_subscriptions ps on ps.user_id = t.uid
  where t.uid <> t.sender_id;
$$;
revoke all on function public.signal_push_targets(uuid) from public, anon, authenticated;
