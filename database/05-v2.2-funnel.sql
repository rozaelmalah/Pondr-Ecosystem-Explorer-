-- Pondr V2.2 · welcome-screen funnel counts (anonymous: no names, no emails)
-- Paste ALL of this into Supabase → SQL Editor → Run. Safe to run more than once.

begin;

create table if not exists public.pondr_events (
  id         bigint generated always as identity primary key,
  kind       text not null check (kind in ('welcome','demo','start','signup','signin')),
  sid        text not null check (length(sid) between 4 and 64),   -- random id per phone/browser
  created_at timestamptz not null default now()
);
create index if not exists pondr_events_kind_time on public.pondr_events(kind, created_at);

alter table public.pondr_events enable row level security;
drop policy if exists ev_ins on public.pondr_events;
create policy ev_ins on public.pondr_events for insert to anon, authenticated with check (true);
revoke all on public.pondr_events from anon, authenticated;
grant insert on public.pondr_events to anon, authenticated;

-- Owner only: people per step (each phone/browser counted once), today / last 7 days / all time
create or replace function public.admin_funnel()
returns table (kind text, today bigint, week bigint, total bigint)
language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_owner() then raise exception 'Owner only'; end if;
  return query
    select e.kind,
      count(distinct e.sid) filter (where e.created_at >= date_trunc('day', now() at time zone 'Asia/Jerusalem') at time zone 'Asia/Jerusalem'),
      count(distinct e.sid) filter (where e.created_at > now() - interval '7 days'),
      count(distinct e.sid)
    from public.pondr_events e group by e.kind;
end $$;
revoke all on function public.admin_funnel() from public, anon;
grant execute on function public.admin_funnel() to authenticated;

commit;
-- Done. Pondr now counts the welcome-screen funnel (Profile → Admin → Funnel).
