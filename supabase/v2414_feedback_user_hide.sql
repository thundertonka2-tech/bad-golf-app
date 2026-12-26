-- v2414: a player deletes a "From the Bad Golf team" conversation from his own Messages. The team keeps its copy; a later team reply brings it back.
alter table public.feedback add column if not exists user_hidden_to bigint;
create or replace function public.bg_feedback_user_hide(p_id bigint, p_through bigint) returns boolean
language plpgsql security definer set search_path to 'public' as $$
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  update public.feedback set user_hidden_to = greatest(coalesce(user_hidden_to,0), least(coalesce(p_through,0), (extract(epoch from clock_timestamp())*1000)::bigint + 300000))
   where id = p_id and user_id = auth.uid();
  if not found then raise exception 'not your message'; end if;
  return true;
end $$;
revoke all on function public.bg_feedback_user_hide(bigint,bigint) from public, anon;
grant execute on function public.bg_feedback_user_hide(bigint,bigint) to authenticated, service_role;
