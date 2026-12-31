-- v2482 (12/31/2026): a phone that was signed in to another account could not be registered for push.
-- push_tokens has one row per phone (token = primary key). When the row still belonged to the account that used the phone before (signed out on an old build,
-- app deleted and installed again), the new account's save was refused by row security: no notifications for him, and the old account's pushes kept
-- arriving on a phone that is not his any more. Live log 12/30: 8 refusals in 5 minutes for one new sign-up.
-- The phone's token is only known to the phone itself (nobody can read another account's row), so whoever registers it now has the phone.
-- Works for every build already on people's phones. Undo:  drop trigger a_bg_push_token_moves on public.push_tokens; drop function public.bg_push_token_moves();
create or replace function public.bg_push_token_moves() returns trigger language plpgsql security definer set search_path to 'public', 'pg_temp' as $$
begin
  if new.user_id is not null and new.user_id = (select auth.uid()) then
    delete from public.push_tokens where token = new.token and user_id is distinct from new.user_id;
  end if;
  return new;
end $$;
revoke all on function public.bg_push_token_moves() from public, anon, authenticated;
drop trigger if exists a_bg_push_token_moves on public.push_tokens;
create trigger a_bg_push_token_moves before insert on public.push_tokens for each row execute function public.bg_push_token_moves();
