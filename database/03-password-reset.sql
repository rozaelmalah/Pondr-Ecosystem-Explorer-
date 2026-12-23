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
