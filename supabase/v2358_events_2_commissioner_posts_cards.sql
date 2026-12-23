-- v2358_events_2_commissioner_posts_cards.sql   (written 12/23, NOT applied: the lead applies it)
-- WHY: league cards are posted by the phone that taps "Save & return home" after Finish. When that phone is closed first, the round is finished
--   but the week shows "No card yet". From v2358 the app posts them when somebody opens the week, but the server only lets a person who was in
--   that round (or owns it) do it: the commissioner gets LEAGUE_ROUND_NOT_YOURS, and cannot close the week.
-- CHANGE: one condition in league_card_place. The league's commissioner may post cards from a round the league itself launched
--   (p_trusted, only passed by league_post_round_cards, which first checks that the code belongs to a week of that league). Nothing else changes:
--   scores still come only from the stored round, and league_post_card (hand-picked rounds) keeps the old rule.
-- UNDO: run the same block with v_new and v_old swapped.
-- CHECKED: on a local copy of the live league functions: qa/qa_v2352_events_league_flow.js, week 3 (0 cards before, 4 after; a stranger still refused).
do $mig$
declare
  v_def text; v_oid oid; v_n int;
  v_old text := 'if coalesce(array_length(v_gu, 1), 0) > 0 and not (v_uid = any(v_gu)) then';
  v_new text := 'if coalesce(array_length(v_gu, 1), 0) > 0 and not (v_uid = any(v_gu)) and not (v_trust and coalesce(v_iscom, false)) then';
begin
  select count(*), min(p.oid::text)::oid into v_n, v_oid from pg_proc p where p.pronamespace = 'public'::regnamespace and p.proname = 'league_card_place';
  if v_n <> 1 then raise exception 'league_card_place: expected 1 function, found %', v_n; end if;
  v_def := pg_get_functiondef(v_oid);
  if position(v_new in v_def) > 0 then return; end if;                     -- already applied
  if (length(v_def) - length(replace(v_def, v_old, ''))) / length(v_old) <> 1 then raise exception 'league_card_place changed: the line was not found once'; end if;
  execute replace(v_def, v_old, v_new);
end $mig$;
