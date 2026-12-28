-- v2448 (Tyler 12/28/2026): "who can see this round" on the rounds table -- the SAME rounds for everybody, worked out more cheaply.
--  * "is my id inside the round's player list" is gone: the server keeps every seated account in games.participants on every save
--    (bg_sync_round_participants), and that column is already checked first
--  * "am I an admin" and "which tourneys am I in" are asked once per read, not once per round
--  * the age of a round is looked at before opening it to see whether it is finished
-- Proved before applying: old rule = new rule for every account on every row (qa/qa_v2448_rounds_visibility_same.js holds it on made-up data).
-- Undo: supabase/UNDO_v2448_rounds_visibility_simpler.sql
create or replace function public.bg_rls_my_tourneys() returns uuid[] language sql stable security definer set search_path to 'public', 'pg_temp' as $f$
  -- every tourney tourney_is_member(id) says yes to, for the caller. Keep the two in step.
  select coalesce(array_agg(distinct x), '{}'::uuid[]) from (
    select t.id x from public.tournaments t where t.commissioner_id = auth.uid() or coalesce(t.settings->'admins', '[]'::jsonb) ? (auth.uid())::text
    union all select p.tournament_id from public.tournament_players p where p.user_id = auth.uid()
    union all select d.tournament_id from public.games g join public.tournament_groups tg on tg.game_code = g.code join public.tournament_days d on d.id = tg.day_id
      where g.type = 'game' and g.participants @> array[auth.uid()] and (g.data->'t2'->>'tournamentId') = d.tournament_id::text) s
$f$;
revoke all on function public.bg_rls_my_tourneys() from public, anon;
grant execute on function public.bg_rls_my_tourneys() to authenticated, service_role;
alter policy games_select_auth on public.games using (
  (select public.is_admin())
  or code = any (array['shared:tourneys','shared:crew-board','shared:game-videos','shared:round-templates','shared:code-review-queue','shared:crq-attachments','shared:state-import-progress','shared:state-locks','shared:roster-tombstones'])
  or owner_uid = (select auth.uid())
  or code = ('roster:' || (select auth.uid())::text) or code = ('recent:' || (select auth.uid())::text) or code = ('mytomb:' || (select auth.uid())::text)
  or (position(':' in code) = 0 and (
       (select auth.uid()) = any (coalesce(participants, '{}'::uuid[]))
    or public.bg_t2chat_tid(code) = any ((select public.bg_rls_my_tourneys())::uuid[])
    or public.bg_round_tid(data) = any ((select public.bg_rls_my_tourneys())::uuid[])
    or (data ? 'lg' and jsonb_path_exists(data, '$."lg"."members"[*]."uid"?(@ == $"u")'::jsonpath, jsonb_build_object('u', (select auth.uid())::text)))
    or (updated_at > now() - interval '24 hours' and code !~~ 't2chat-%' and (data->>'finishedAt') is null
        and ((coalesce(data->>'private', '') <> 'true' and public.bg_live_round_visible(code, owner_uid, participants, data))
             or exists (select 1 from public.game_invites i where i.game_code = games.code and i.to_user = (select auth.uid()))))))
);
