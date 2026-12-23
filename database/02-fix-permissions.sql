-- Pondr · permission fix. Paste into Supabase → SQL Editor → Run.
grant usage on schema public to authenticated;
grant select, insert, update, delete on public.swipes        to authenticated;
grant select, insert, update, delete on public.company_edits to authenticated;
grant execute on function public.my_email(), public.is_member(), public.is_owner(), public.claim_owner() to authenticated;
