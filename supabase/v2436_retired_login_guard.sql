-- v2436 (Tyler 12/27: "there are two hunter reeves again"): a login that was merged into another one can never be put back on an event, trip, league, invite or friend list.
create or replace function public._bg_live_uid(p uuid) returns uuid language sql stable security definer set search_path to 'public' as $f$
  select coalesce((select merged_into from public.profiles where id = p and merged_into is not null and id is distinct from auth.uid()), p) $f$;

revoke execute on function public._bg_live_uid(uuid) from public, anon, authenticated;
create or replace function public.bg_trg_live_user_id() returns trigger language plpgsql security definer set search_path to 'public' as $f$
begin
  if new.user_id is not null then new.user_id := public._bg_live_uid(new.user_id); end if;
  return new;
exception when others then return new;   -- never blocks a save
end $f$;
create or replace function public.bg_trg_live_friend() returns trigger language plpgsql security definer set search_path to 'public' as $f$
begin new.requester := public._bg_live_uid(new.requester); new.addressee := public._bg_live_uid(new.addressee); return new;
exception when others then return new; end $f$;
create or replace function public.bg_trg_live_invite() returns trigger language plpgsql security definer set search_path to 'public' as $f$
begin new.to_user := public._bg_live_uid(new.to_user); return new;
exception when others then return new; end $f$;

drop trigger if exists a0_live_user on public.tournament_players;
create trigger a0_live_user before insert or update of user_id on public.tournament_players for each row execute function public.bg_trg_live_user_id();
drop trigger if exists a0_live_user on public.trip_members;
create trigger a0_live_user before insert or update of user_id on public.trip_members for each row execute function public.bg_trg_live_user_id();
drop trigger if exists a0_live_user on public.league_members;
create trigger a0_live_user before insert or update of user_id on public.league_members for each row execute function public.bg_trg_live_user_id();
drop trigger if exists a0_live_friend on public.friendships;
create trigger a0_live_friend before insert on public.friendships for each row execute function public.bg_trg_live_friend();
drop trigger if exists a0_live_invite on public.game_invites;
create trigger a0_live_invite before insert on public.game_invites for each row execute function public.bg_trg_live_invite();

-- the account search and league name matching skip a retired login
CREATE OR REPLACE FUNCTION public.bg_find_account(q text)
 RETURNS TABLE(id uuid, name text, email_hint text) LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $function$
  select p.id,
         coalesce(nullif(btrim(p.my_player), ''), nullif(btrim(p.display_name), ''), 'Bad Golf user') as name,
         case when public.is_admin() and position('@' in coalesce(u.email, '')) > 1
              then left(u.email, 1) || '***' || substring(u.email from position('@' in u.email))
              else null end as email_hint
    from public.profiles p
    join auth.users u on u.id = p.id
   where auth.uid() is not null
     and p.merged_into is null
     and length(btrim(coalesce(q, ''))) >= 3
     and p.id <> auth.uid()
     and (public.is_admin()
          or (position('@' in q) = 0
              and exists (select 1 from public.tournaments t where t.commissioner_id = auth.uid())))
     and ((public.is_admin() and lower(coalesce(u.email, '')) = lower(btrim(q)))
          or coalesce(p.my_player, '') ilike '%' || btrim(q) || '%'
          or coalesce(p.display_name, '') ilike '%' || btrim(q) || '%')
   order by (public.is_admin() and lower(coalesce(u.email, '')) = lower(btrim(q))) desc,
            coalesce(nullif(btrim(p.my_player), ''), p.display_name)
   limit 8;
$function$;
CREATE OR REPLACE FUNCTION public.league_uid_for_name(p_name text) RETURNS uuid LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $function$
declare v_key text := public.league_norm_name(p_name); v_ids uuid[];
begin
  if v_key = '' then return null; end if;
  select array_agg(distinct p.id) into v_ids
    from public.profiles p
   where p.merged_into is null
     and (public.league_norm_name(coalesce(p.my_player, '')) = v_key
       or public.league_norm_name(coalesce(p.display_name, '')) = v_key);
  -- Two accounts answering to one name is exactly the ambiguity that must not be
  -- guessed at. Return nothing and let the caller fall through to a name match.
  if v_ids is null or array_length(v_ids, 1) <> 1 then return null; end if;
  return v_ids[1];
end
$function$;
