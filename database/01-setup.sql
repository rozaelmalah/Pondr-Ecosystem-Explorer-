-- Pondr · Supabase setup. Paste all of this into Supabase → SQL Editor → Run.
-- Safe to run more than once.

-- 1. Tables ---------------------------------------------------------------
create table if not exists public.members (
  email      text primary key,
  name       text,
  role       text not null default 'reviewer' check (role in ('owner','reviewer')),
  koi        int  not null default 0,
  prefs      jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.swipes (
  email      text not null references public.members(email) on delete cascade,
  company_id int  not null,
  decision   text check (decision in ('c','k','r')),   -- c = catch, k = maybe, r = release
  note       text,
  ms         int,                                      -- seconds-to-decide metric (ms)
  updated_at timestamptz not null default now(),
  primary key (email, company_id)
);

create table if not exists public.company_edits (     -- team-shared fixes to company data
  company_id int primary key,
  t          text,   -- category
  a          text,   -- clinical area
  d          text,   -- description
  v          text[], -- serves
  edited_by  text,
  updated_at timestamptz not null default now()
);

-- 2. Helpers --------------------------------------------------------------
create or replace function public.my_email() returns text
language sql stable as $$ select lower(coalesce(auth.jwt() ->> 'email', '')) $$;

create or replace function public.is_member() returns boolean
language sql stable security definer set search_path = public as
$$ select exists (select 1 from public.members where email = public.my_email()) $$;

create or replace function public.is_owner() returns boolean
language sql stable security definer set search_path = public as
$$ select exists (select 1 from public.members where email = public.my_email() and role = 'owner') $$;

-- The very first person to sign in becomes the owner (that's you, Roza).
create or replace function public.claim_owner() returns text
language plpgsql security definer set search_path = public as $$
begin
  if public.my_email() = '' then return null; end if;
  if not exists (select 1 from public.members where role = 'owner') then
    insert into public.members(email, role) values (public.my_email(), 'owner')
    on conflict (email) do update set role = 'owner';
  end if;
  return (select role from public.members where email = public.my_email());
end $$;
grant execute on function public.claim_owner() to authenticated;

-- 3. Access rules (row level security) -------------------------------------
alter table public.members       enable row level security;
alter table public.swipes        enable row level security;
alter table public.company_edits enable row level security;

drop policy if exists m_read  on public.members;
drop policy if exists m_self  on public.members;
drop policy if exists m_owner on public.members;
create policy m_read  on public.members for select to authenticated using (public.is_member());
create policy m_self  on public.members for update to authenticated using (email = public.my_email()) with check (email = public.my_email());
create policy m_owner on public.members for all    to authenticated using (public.is_owner()) with check (public.is_owner());
-- members may only change their own name, koi and prefs (not their role)
revoke update on public.members from authenticated;
grant  update (name, koi, prefs) on public.members to authenticated;
grant  select, insert, delete on public.members to authenticated;

drop policy if exists s_read on public.swipes;
drop policy if exists s_ins  on public.swipes;
drop policy if exists s_upd  on public.swipes;
drop policy if exists s_del  on public.swipes;
create policy s_read on public.swipes for select to authenticated using (public.is_member());
create policy s_ins  on public.swipes for insert to authenticated with check (email = public.my_email() and public.is_member());
create policy s_upd  on public.swipes for update to authenticated using (email = public.my_email()) with check (email = public.my_email());
create policy s_del  on public.swipes for delete to authenticated using (email = public.my_email());

drop policy if exists e_read on public.company_edits;
drop policy if exists e_ins  on public.company_edits;
drop policy if exists e_upd  on public.company_edits;
drop policy if exists e_del  on public.company_edits;
create policy e_read on public.company_edits for select to authenticated using (public.is_member());
create policy e_ins  on public.company_edits for insert to authenticated with check (public.is_member());
create policy e_upd  on public.company_edits for update to authenticated using (public.is_member()) with check (public.is_member());
create policy e_del  on public.company_edits for delete to authenticated using (public.is_member());

grant usage on schema public to authenticated;
grant select, insert, update, delete on public.swipes        to authenticated;
grant select, insert, update, delete on public.company_edits to authenticated;
grant execute on function public.my_email(), public.is_member(), public.is_owner(), public.claim_owner() to authenticated;

-- Done. Nobody outside the members list can read or write anything.
-- Pondr · owner can set a temporary password for a teammate.
-- Paste into Supabase → SQL Editor → Run.
create extension if not exists pgcrypto with schema extensions;

create or replace function public.owner_set_password(target_email text, new_password text) returns void
language plpgsql security definer set search_path = public, extensions, auth as $$
begin
  if not public.is_owner() then raise exception 'Only the owner can set passwords'; end if;
  if length(coalesce(new_password,'')) < 6 then raise exception 'Password needs at least 6 characters'; end if;
  if not exists (select 1 from public.members where email = lower(target_email)) then raise exception 'Not on the team'; end if;
  update auth.users
     set encrypted_password = extensions.crypt(new_password, extensions.gen_salt('bf')), updated_at = now()
   where lower(email) = lower(target_email);
  if not found then raise exception 'They hasn''t created an account yet'; end if;
end $$;

revoke all on function public.owner_set_password(text, text) from public, anon;
grant execute on function public.owner_set_password(text, text) to authenticated;
