-- v2443 (overnight speed test, 2026-12-27): a tiny "has this shared list changed?" answer, so a phone that already
-- holds the big course list does not download it again on every launch. Read-only and additive: no older build calls it.
-- SECURITY INVOKER on purpose: the caller's own row rules on public.games decide what it may see.
-- APPLIED to the live database on 2026-12-27 as migration v2443_speed_bg_shared_stamps.
-- Undo: drop function public.bg_shared_stamps(text[]);
create or replace function public.bg_shared_stamps(p_codes text[])
returns jsonb
language sql
stable
security invoker
set search_path to 'public'
as $$
  select coalesce(jsonb_object_agg(g.code, jsonb_hash_extended(g.data, 0)::text), '{}'::jsonb)
    from public.games g
   where g.code = any ((coalesce(p_codes, '{}'::text[]))[1:20])
     and g.code like 'shared:%';
$$;
revoke all on function public.bg_shared_stamps(text[]) from public;
grant execute on function public.bg_shared_stamps(text[]) to anon, authenticated, service_role;

-- ---------------------------------------------------------------------------------------------------------------
-- v2443: one short stamp of the player directory exactly as THIS caller sees it (bg_profiles_public still decides
-- what a caller may see). The app re-read the whole 510 KB directory about once a minute while Home was open; with
-- this it re-reads only when the stamp moved. Read-only, additive: no older build calls it.
-- APPLIED to the live database on 2026-12-27 as migration v2443_speed_bg_profiles_stamp.
-- Undo: drop function public.bg_profiles_stamp();
create or replace function public.bg_profiles_stamp()
returns text
language sql
stable
security invoker
set search_path to 'public'
as $$
  select count(*)::text || ':' || md5(coalesce(string_agg(md5(t::text), '' order by t.id), ''))
    from public.bg_profiles_public() t;
$$;
revoke all on function public.bg_profiles_stamp() from public;
grant execute on function public.bg_profiles_stamp() to authenticated, service_role;
