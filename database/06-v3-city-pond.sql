-- Pondr V3 · second pond: Smart City, Energy & Infrastructure (backlog #15)
-- Paste ALL of this into Supabase → SQL Editor → Run. Safe to run more than once.
-- It also includes the V2.2 funnel (pondr_events), so it doesn't matter whether pondr-v2.2.sql was run.
--
-- What it does:
--   • every person, team, suggestion and added company now belongs to a pond: 'health' (today's Pondr) or 'city'
--   • everyone who exists today stays in 'health'; nothing about them changes
--   • new accounts made from the /#city link belong to 'city'
--   • teams can only hold people from their own pond, so the two ponds never see each other

begin;

-- 1. A pond on every row (default = today's healthtech pond) ---------------------
alter table public.members         add column if not exists domain text not null default 'health';
alter table public.teams           add column if not exists domain text not null default 'health';
alter table public.suggestions     add column if not exists domain text not null default 'health';
alter table public.companies_extra add column if not exists domain text not null default 'health';
alter table public.members         drop constraint if exists members_domain_check;
alter table public.members         add  constraint members_domain_check         check (domain in ('health','city'));
alter table public.teams           drop constraint if exists teams_domain_check;
alter table public.teams           add  constraint teams_domain_check           check (domain in ('health','city'));
alter table public.suggestions     drop constraint if exists suggestions_domain_check;
alter table public.suggestions     add  constraint suggestions_domain_check     check (domain in ('health','city'));
alter table public.companies_extra drop constraint if exists companies_extra_domain_check;
alter table public.companies_extra add  constraint companies_extra_domain_check check (domain in ('health','city'));

-- 2. Funnel counts (same as V2.2) + which pond the visitor was in ----------------
create table if not exists public.pondr_events (
  id         bigint generated always as identity primary key,
  kind       text not null check (kind in ('welcome','demo','start','signup','signin')),
  sid        text not null check (length(sid) between 4 and 64),
  created_at timestamptz not null default now()
);
alter table public.pondr_events add column if not exists domain text not null default 'health';
alter table public.pondr_events drop constraint if exists pondr_events_domain_check;
alter table public.pondr_events add  constraint pondr_events_domain_check check (domain in ('health','city'));
create index if not exists pondr_events_kind_time on public.pondr_events(kind, created_at);
alter table public.pondr_events enable row level security;
drop policy if exists ev_ins on public.pondr_events;
create policy ev_ins on public.pondr_events for insert to anon, authenticated with check (true);
revoke all on public.pondr_events from anon, authenticated;
grant insert on public.pondr_events to anon, authenticated;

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

create or replace function public.admin_funnel_pond(p_domain text)
returns table (kind text, today bigint, week bigint, total bigint)
language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_owner() then raise exception 'Owner only'; end if;
  return query
    select e.kind,
      count(distinct e.sid) filter (where e.created_at >= date_trunc('day', now() at time zone 'Asia/Jerusalem') at time zone 'Asia/Jerusalem'),
      count(distinct e.sid) filter (where e.created_at > now() - interval '7 days'),
      count(distinct e.sid)
    from public.pondr_events e where e.domain = p_domain group by e.kind;
end $$;

-- 3. Sign-up from a pond's link: the account belongs to that pond -----------------
--    (the old join_pondr() stays, so the current app keeps working until the new one is live)
create or replace function public.join_pondr(p_domain text) returns text
language plpgsql security definer set search_path = public as $$
declare d text := case when p_domain = 'city' then 'city' else 'health' end;
begin
  if public.my_email() = '' then return null; end if;
  if not exists (select 1 from public.members where role = 'owner') then
    insert into public.members(email, role, domain) values (public.my_email(), 'owner', d) on conflict (email) do update set role = 'owner';
  else
    insert into public.members(email, role, domain) values (public.my_email(), 'user', d) on conflict (email) do nothing;
  end if;
  return (select case when blocked then 'blocked' else role end from public.members where email = public.my_email());
end $$;

-- 4. Teams live in their creator's pond ----------------------------------------------
create or replace function public.create_team(p_name text) returns uuid
language plpgsql security definer set search_path = public as $$
declare tid uuid; d text;
begin
  if not public.is_member() then raise exception 'Not allowed'; end if;
  if public.my_team() is not null then raise exception 'You are already in a team'; end if;
  if length(trim(coalesce(p_name,''))) < 2 then raise exception 'Give the team a name'; end if;
  select domain into d from public.members where email = public.my_email();
  insert into public.teams(name, creator, domain) values (trim(p_name), public.my_email(), coalesce(d,'health')) returning id into tid;
  update public.members set team_id = tid, team_joined_at = now() where email = public.my_email();
  return tid;
end $$;

-- Inviting someone who already uses the other pond: refused with 'other_domain'.
create or replace function public.invite_member(p_email text) returns text
language plpgsql security definer set search_path = public as $$
declare e text := lower(trim(coalesce(p_email,''))); tid uuid := public.my_team(); them public.members; is_user boolean; td text;
begin
  if tid is null or not public.is_member() then raise exception 'Join or create a team first'; end if;
  if e !~ '^\S+@\S+\.\S+$' then raise exception 'Enter a valid email'; end if;
  if e = public.my_email() then raise exception 'That''s you'; end if;
  select domain into td from public.teams where id = tid;
  select * into them from public.members where email = e;
  is_user := found;
  if is_user and them.team_id = tid then return 'already_member'; end if;
  if is_user and them.domain <> td and not exists (select 1 from public.swipes s where s.email = e) and them.team_id is null then
    null;  -- a brand-new account with no picks can still join; it moves to this pond when they accept
  elsif is_user and them.domain <> td then
    return 'other_domain';
  end if;
  if exists (select 1 from public.invites where team_id = tid and email = e and status = 'pending') then return 'already_invited'; end if;
  insert into public.invites(team_id, email, invited_by) values (tid, e, public.my_email());
  if not is_user then return 'not_user'; end if;
  if them.team_id is not null then return 'in_other_team'; end if;
  return 'invited';
end $$;

-- Accepting an invite from the other pond: allowed only for a brand-new account with no picks
-- (for example someone who signed up from the wrong link); the account then moves to the team's pond.
create or replace function public.respond_invite(p_id uuid, p_accept boolean) returns void
language plpgsql security definer set search_path = public as $$
declare inv public.invites; td text; md text;
begin
  select * into inv from public.invites where id = p_id and email = public.my_email() and status = 'pending';
  if not found then raise exception 'This invite is no longer open'; end if;
  if p_accept then
    if public.my_team() is not null then raise exception 'already_in_team'; end if;
    select domain into td from public.teams where id = inv.team_id;
    select domain into md from public.members where email = public.my_email();
    if md <> td then
      if exists (select 1 from public.swipes where email = public.my_email()) then raise exception 'other_domain'; end if;
      update public.members set domain = td where email = public.my_email();
    end if;
    update public.members set team_id = inv.team_id, team_joined_at = now() where email = public.my_email();
    update public.invites set status = 'accepted', responded_at = now() where id = p_id;
  else
    update public.invites set status = 'declined', responded_at = now() where id = p_id;
  end if;
end $$;

-- 5. Shortlist link tells the page which pond to open --------------------------------
create or replace function public.get_shortlist(p_token text) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare t public.teams;
begin
  if coalesce(p_token,'') = '' then return null; end if;
  select * into t from public.teams where share_token = p_token;
  if not found then return null; end if;
  return jsonb_build_object(
    'team', t.name,
    'domain', t.domain,
    'notes', t.share_notes,
    'members', (select count(*) from public.members where team_id = t.id and not blocked),
    'items', coalesce((select jsonb_agg(jsonb_build_object(
        'id', s.company_id, 'd', s.decision, 'by', coalesce(m.name, split_part(m.email,'@',1)),
        'note', case when t.share_notes then s.note else null end))
      from public.swipes s join public.members m on m.email = s.email
      where m.team_id = t.id and not m.blocked and s.decision in ('c','k')), '[]'::jsonb),
    'edits', coalesce((select jsonb_object_agg(e.company_id, to_jsonb(e) - 'edited_by' - 'updated_at')
      from public.company_edits e where e.company_id in (select s.company_id from public.swipes s join public.members m on m.email = s.email
        where m.team_id = t.id and s.decision in ('c','k'))), '{}'::jsonb),
    'extra', coalesce((select jsonb_agg(to_jsonb(x) - 'added_by') from public.companies_extra x where x.company_id in
      (select s.company_id from public.swipes s join public.members m on m.email = s.email where m.team_id = t.id)), '[]'::jsonb));
end $$;

-- 6. An approved "Suggest a company" joins the pond it was suggested in --------------
create or replace function public.review_suggestion(p_id bigint, p_action text, p_data jsonb, p_reply text) returns text
language plpgsql security definer set search_path = public as $$
declare g public.suggestions; d jsonb; cid text;
begin
  if not public.is_owner() then raise exception 'Only the owner reviews suggestions'; end if;
  select * into g from public.suggestions where id = p_id;
  if not found then raise exception 'Suggestion not found'; end if;
  if p_action not in ('accept','edit','decline') then raise exception 'Unknown action'; end if;
  d := case when p_action = 'edit' and p_data is not null then p_data else g.data end;
  if p_action <> 'decline' then
    if g.kind = 'fix' then
      cid := g.company_id;
      insert into public.company_edits as ce (company_id, t, a, d, v, edited_by, updated_at)
      values (cid, d->>'t', d->>'a', d->>'d',
              case when d ? 'v' then array(select jsonb_array_elements_text(d->'v')) end, g.email, now())
      on conflict (company_id) do update set
        t = coalesce(excluded.t, ce.t), a = coalesce(excluded.a, ce.a), d = coalesce(excluded.d, ce.d),
        v = coalesce(excluded.v, ce.v), edited_by = excluded.edited_by, updated_at = now();
    else
      cid := 'u' || g.id;   -- temporary ID until the company's registration number (ח.פ) is found
      insert into public.companies_extra (company_id, n, t, a, d, v, w, l, c, s, ai, added_by, domain)
      values (cid, d->>'n', d->>'t', d->>'a', d->>'d',
              case when d ? 'v' then array(select jsonb_array_elements_text(d->'v')) end,
              d->>'w', d->>'l', d->>'c', d->>'s', coalesce((d->>'ai')::boolean, false), g.email, g.domain)
      on conflict (company_id) do update set n = excluded.n, t = excluded.t, a = excluded.a, d = excluded.d, v = excluded.v,
        w = excluded.w, l = excluded.l, c = excluded.c, s = excluded.s, ai = excluded.ai, domain = excluded.domain;
    end if;
  end if;
  update public.suggestions set status = case p_action when 'accept' then 'accepted' when 'edit' then 'edited' else 'declined' end,
         data = d, reply = nullif(trim(coalesce(p_reply,'')), ''), reviewed_by = public.my_email(), reviewed_at = now(), seen_reply = false
   where id = p_id;
  return cid;
end $$;

-- 7. Admin lists show each person's and team's pond ----------------------------------
drop function if exists public.admin_users();
create function public.admin_users() returns table (email text, name text, role text, team text, blocked boolean, joined timestamptz, picks bigint, last_active timestamptz, domain text)
language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_owner() then raise exception 'Owner only'; end if;
  return query select m.email, m.name, m.role, t.name, m.blocked, m.created_at,
    (select count(*) from public.swipes s where s.email = m.email and s.decision is not null),
    (select max(s.updated_at) from public.swipes s where s.email = m.email),
    m.domain
  from public.members m left join public.teams t on t.id = m.team_id order by m.created_at desc;
end $$;

drop function if exists public.admin_teams();
create function public.admin_teams() returns table (id uuid, name text, creator text, data_owner boolean, people bigint, created timestamptz, domain text)
language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_owner() then raise exception 'Owner only'; end if;
  return query select t.id, t.name, t.creator, t.is_data_owner, (select count(*) from public.members m where m.team_id = t.id), t.created_at, t.domain
  from public.teams t order by t.created_at;
end $$;

-- 8. Who may call what ------------------------------------------------------------------
revoke all on function public.join_pondr(text), public.create_team(text), public.invite_member(text), public.respond_invite(uuid, boolean),
  public.review_suggestion(bigint, text, jsonb, text), public.admin_users(), public.admin_teams(),
  public.admin_funnel(), public.admin_funnel_pond(text) from public, anon;
grant execute on function public.join_pondr(text), public.create_team(text), public.invite_member(text), public.respond_invite(uuid, boolean),
  public.review_suggestion(bigint, text, jsonb, text), public.admin_users(), public.admin_teams(),
  public.admin_funnel(), public.admin_funnel_pond(text) to authenticated;
grant execute on function public.get_shortlist(text) to anon, authenticated;

commit;
-- Done. Pondr now has two ponds: healthtech at pondr-koi.vercel.app and smart city at pondr-koi.vercel.app/#city
