-- Pondr · small security hardening (from the Supabase security check, 2026-12-23)
-- Paste into Supabase → SQL Editor → Run. Safe to run more than once. Changes nothing users see.
--   1. my_email() gets a fixed search_path (Supabase lint 0011).
--   2. Helper functions used by the access rules can no longer be called by visitors who are not signed in.
--      Signed-in users keep them (the access rules need them). They only ever answered yes/no about yourself,
--      and claim_owner does nothing once an owner exists, so this is tidying, not closing a hole.
begin;
alter function public.my_email() set search_path = public;
revoke execute on function public.my_email(), public.claim_owner(), public.in_data_team(), public.is_member(),
  public.is_owner(), public.my_team(), public.same_team(text) from public, anon;
grant execute on function public.my_email(), public.claim_owner(), public.in_data_team(), public.is_member(),
  public.is_owner(), public.my_team(), public.same_team(text) to authenticated;
commit;
