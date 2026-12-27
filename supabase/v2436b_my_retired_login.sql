-- v2436b (applied live 2026-12-27): signed in with a merged login -> which login to use instead (sign-in method + masked email). Only ever about the caller himself.
create or replace function public.bg_my_retired_login() returns jsonb language plpgsql stable security definer set search_path to 'public' as $f$
declare k uuid; nx uuid; i int := 0;
begin
  if auth.uid() is null then return null; end if;
  select merged_into into k from profiles where id = auth.uid();
  if k is null then return null; end if;
  loop
    select merged_into into nx from profiles where id = k;
    exit when nx is null or nx = auth.uid() or i > 4; k := nx; i := i + 1;
  end loop;
  if not exists (select 1 from auth.users where id = k) then return null; end if;
  return jsonb_build_object(
    'name', (select coalesce(nullif(btrim(my_player),''), nullif(btrim(display_name),'')) from profiles where id = k),
    'ways', coalesce((select jsonb_agg(jsonb_build_object('p', x.provider, 'hint', x.hint) order by x.last_sign_in_at desc nulls last) from (
      select id.provider, id.last_sign_in_at,
             case when position('@' in coalesce(id.identity_data->>'email','')) > 1 and id.identity_data->>'email' not ilike '%privaterelay.appleid.com'
                  then left(split_part(id.identity_data->>'email','@',1), 2) || '***@' || split_part(id.identity_data->>'email','@',2) end hint
        from auth.identities id where id.user_id = k and id.provider in ('google','apple','email')) x), '[]'::jsonb));
end $f$;
revoke execute on function public.bg_my_retired_login() from public, anon;
grant execute on function public.bg_my_retired_login() to authenticated;
-- also: bg_resolve_player_uids (a name on a round -> an account) skips merged logins: "and pr.merged_into is null" in its join.
