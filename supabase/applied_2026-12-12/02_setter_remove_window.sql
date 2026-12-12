-- v2265 (Tyler 12/12 15:35): "whoever set a cross bet can remove it for a short window even if he is not in it."
-- NOT APPLIED. For the lead to review and apply to project ojclesuwxhtzvrymqrwg, ON TOP OF 01_crossbets_open_to_all.sql
-- (live since 12/12). Rollback: 02_setter_remove_window_ROLLBACK.sql
--
-- Live today (read-only check 12/12): bg_t2_crossbets_add already stamps the setter's account on every bet it writes
-- (byUid) and the time it was set by the SERVER's clock (savedAt = now() in ms). So no new identity field is needed.
-- What changes:
--   1. bg_t2_crossbets_add also stamps setterUntil = savedAt + 15 min on each new bet. The server never reads it; it is
--      there so the app knows this server has the window (a bet without it shows no setter Remove: older bets, and
--      every bet until this migration is applied) and can show the time left.
--   2. bg_t2_crossbets_remove: a caller who is NOT a manager and NOT a player in the bet is now allowed when he is the
--      account that set it (byUid) and now() <= savedAt + 15 minutes. Past that: reason 'window_passed'.
--      No other condition (not the round-finished rule, not scores). Remove only -- bg_t2_crossbets_change is untouched.
--   The organizer's and the bet's players' rights are exactly as before.
-- A bet written by the organizer's offline fallback (no byUid) has no window.

-- 1. ADD: stamp setterUntil (exact-text, exactly-once, in place)
do $mig$
declare v_def text; v_n int; v_old text := '''byUid'', v_uid) || (case when v_kind = ''nassau'''; v_new text := '''byUid'', v_uid, ''setterUntil'', v_now_ms + v_i + 900000) || (case when v_kind = ''nassau''';
begin
  select pg_get_functiondef(p.oid) into v_def from pg_proc p join pg_namespace n on n.oid = p.pronamespace
   where n.nspname = 'public' and p.proname = 'bg_t2_crossbets_add';
  if v_def is null then raise exception 'bg_t2_crossbets_add not found'; end if;
  v_n := (length(v_def) - length(replace(v_def, v_old, ''))) / length(v_old);
  if v_n <> 1 then raise exception 'expected exactly one byUid stamp without setterUntil, found %', v_n; end if;
  execute replace(v_def, v_old, v_new);
end
$mig$;

-- 2. REMOVE
create or replace function public.bg_t2_crossbets_remove(p_tid uuid, p_day int, p_id text)
returns jsonb
language plpgsql security definer set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_mgr boolean; v_settings jsonb; v_bet jsonb; v_code text; v_fin text; v_in boolean;
begin
  if v_uid is null then return jsonb_build_object('ok', false, 'reason', 'not_signed_in'); end if;
  if p_tid is null or p_day is null or p_id is null or length(p_id) > 40 then return jsonb_build_object('ok', false, 'reason', 'bad_input'); end if;
  v_mgr := public.tourney_is_commissioner(p_tid) or public.bg_is_app_admin();
  if not (v_mgr or public.tourney_is_member(p_tid)) then return jsonb_build_object('ok', false, 'reason', 'not_allowed'); end if;
  select coalesce(t.settings, '{}'::jsonb) into v_settings from public.tournaments t where t.id = p_tid for update;
  if v_settings is null then return jsonb_build_object('ok', false, 'reason', 'no_event'); end if;
  v_bet := v_settings->'crossBets'->(p_day::text)->p_id;
  if v_bet is null or jsonb_typeof(v_bet) <> 'object' then return jsonb_build_object('ok', false, 'reason', 'no_bet'); end if;
  if coalesce((v_bet->>'off')::boolean, false) then return jsonb_build_object('ok', true, 'already', true); end if;
  if not v_mgr then
    -- v2263: a player IN the bet (one of my roster names is one of its names)
    select exists (
      select 1 from public.tournament_players tp
       where tp.tournament_id = p_tid and tp.user_id = v_uid
         and public._bg_xb_name_key(tp.display_name) in (
           select public._bg_xb_name_key(x) from jsonb_array_elements_text(case when jsonb_typeof(v_bet->'names') = 'array' then v_bet->'names' else '[]'::jsonb end) x)
    ) into v_in;
    if not coalesce(v_in, false) then
      -- v2265 (Tyler 12/12 15:35): whoever SET the bet may remove it for 15 minutes from when it was set, by the
      -- server's clock (savedAt is written by bg_t2_crossbets_add from now()). No other condition. Remove only.
      if v_bet->>'byUid' is distinct from v_uid::text or jsonb_typeof(v_bet->'savedAt') <> 'number' then
        return jsonb_build_object('ok', false, 'reason', 'not_yours');
      end if;
      if (extract(epoch from now()) * 1000)::bigint > (v_bet->>'savedAt')::numeric + 900000 then
        return jsonb_build_object('ok', false, 'reason', 'window_passed');
      end if;
    else
      -- a player in the bet: his group's round that day must not be finished
      select g.game_code into v_code
        from public.tournament_days d join public.tournament_groups g on g.day_id = d.id
        join public.tournament_group_members m on m.group_id = g.id
        join public.tournament_players tp on tp.id = m.tournament_player_id
       where d.tournament_id = p_tid and d.day_number = p_day and tp.user_id = v_uid limit 1;
      if v_code is not null then
        select gm.data->>'finishedAt' into v_fin from public.games gm where gm.code = v_code;
        if coalesce(v_fin, '') not in ('', 'null') then return jsonb_build_object('ok', false, 'reason', 'round_finished'); end if;
      end if;
    end if;
  end if;
  v_settings := jsonb_set(v_settings, array['crossBets', p_day::text, p_id],
                          v_bet || jsonb_build_object('off', true, 'offAt', (extract(epoch from now()) * 1000)::bigint, 'offBy', v_uid), true);
  update public.tournaments t set settings = v_settings where t.id = p_tid;
  return jsonb_build_object('ok', true);
end $$;
