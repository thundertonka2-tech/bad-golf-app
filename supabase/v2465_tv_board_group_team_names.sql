-- v2465 (applied live 12/29 as bg_tv_board_group_team_names_v2465): the TV board also gets settings.groupTeam and settings.teamSize. Nothing else changes.
do $x$ declare d text; a text := $q$'canceledDays', t.settings->'canceledDays'),$q$; b text := $q$'canceledDays', t.settings->'canceledDays', 'groupTeam', t.settings->'groupTeam', 'teamSize', t.settings->'teamSize'),$q$;
begin d := pg_get_functiondef('public.bg_tv_board(uuid,text)'::regprocedure); if position('''groupTeam''' in d) > 0 then return; end if; execute replace(d,a,b); end $x$;
