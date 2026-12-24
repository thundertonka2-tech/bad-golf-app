-- v2371 (Tyler 12/23): a friend of somebody on the card sees the whole event behind it. Applied live 12/23. Signed-in users only; answers only an accepted friend.
create or replace function public.bg_friend_event(p_code text) returns jsonb
language plpgsql stable security definer set search_path to 'public', 'pg_temp' as $$
declare me uuid := auth.uid(); g record; v_tid uuid; v uuid[]; r jsonb;
begin
  if me is null or p_code is null then return null; end if;
  select code, data, owner_uid, participants into g from public.games where code = upper(trim(p_code)) and type = 'game';
  if g.code is null or coalesce(g.data->>'private', '') = 'true' then return null; end if;
  v_tid := public.bg_round_tid(g.data);
  if v_tid is null then return null; end if;
  select array_agg(distinct x) into v from (
    select unnest(coalesce(g.participants, '{}'::uuid[]) || g.owner_uid) x
    union all select (p->>'uid')::uuid from jsonb_array_elements(case when jsonb_typeof(g.data->'players') = 'array' then g.data->'players' else '[]'::jsonb end) p
      where coalesce(p->>'uid', '') ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$') s where x is not null;
  if v is null or not exists (select 1 from public.friendships f where f.status = 'accepted'
      and ((f.requester = me and f.addressee = any (v)) or (f.addressee = me and f.requester = any (v)))) then return null; end if;
  select jsonb_build_object(
    't', jsonb_build_object('id', t.id, 'name', t.name, 'num_days', t.num_days, 'team_a_name', t.team_a_name, 'team_b_name', t.team_b_name, 'status', t.status,
          'settings', coalesce(t.settings, '{}'::jsonb) - array['pageKey','tvKey','admins','adminNames','paid','joinMode']::text[], 'created_at', t.created_at, 'updated_at', t.updated_at),
    'players', coalesce((select jsonb_agg(jsonb_build_object('id', p.id, 'tournament_id', p.tournament_id, 'display_name', p.display_name, 'team', p.team, 'handicap', p.handicap, 'claimed', p.claimed, 'created_at', p.created_at) order by p.created_at)
          from public.tournament_players p where p.tournament_id = t.id), '[]'::jsonb),
    'days', coalesce((select jsonb_agg(to_jsonb(d) order by d.day_number) from public.tournament_days d where d.tournament_id = t.id), '[]'::jsonb),
    'groups', coalesce((select jsonb_agg(to_jsonb(gr) order by gr.group_number) from public.tournament_groups gr join public.tournament_days d on d.id = gr.day_id where d.tournament_id = t.id), '[]'::jsonb),
    'members', coalesce((select jsonb_agg(to_jsonb(m)) from public.tournament_group_members m join public.tournament_groups gr on gr.id = m.group_id join public.tournament_days d on d.id = gr.day_id where d.tournament_id = t.id), '[]'::jsonb),
    'matches', coalesce((select jsonb_agg(to_jsonb(x)) from public.tournament_matches x where x.tournament_id = t.id), '[]'::jsonb),
    'rounds', coalesce((select jsonb_agg(jsonb_build_object('updated_at', x.updated_at, 'data',
            (x.data - array['chat','messages','shots','shotTrack','photos','feed','gpsTrack','lbKey','paidFlags']::text[])
            || jsonb_build_object('players', coalesce((select jsonb_agg(p - array['email','phone','uid','userId','user_id','inviteTok','tokUsedBy']::text[])
                 from jsonb_array_elements(case when jsonb_typeof(x.data->'players') = 'array' then x.data->'players' else '[]'::jsonb end) p), '[]'::jsonb))) order by x.code)
          from public.games x where (x.data->>'tourneyId' = v_tid::text or x.data->'t2'->>'tournamentId' = v_tid::text) and public.bg_round_tid(x.data) = v_tid), '[]'::jsonb))
    into r from public.tournaments t where t.id = v_tid;
  return r;
end $$;
revoke all on function public.bg_friend_event(text) from public, anon;
grant execute on function public.bg_friend_event(text) to authenticated, service_role;
