-- Bad Golf — live triggers, exported read-only 2026-12-12 from project ojclesuwxhtzvrymqrwg
-- Source: pg_get_triggerdef() over pg_trigger (non-internal) on public tables, plus any
-- auth/storage trigger that calls a public function. All 49 are enabled (tgenabled = 'O').
-- Triggers on one table fire in NAME order within the same timing (BEFORE row, AFTER row ...),
-- which is why the games triggers carry a0 / a1 / a2 / a3 / aa prefixes.
-- REFERENCE ONLY — do not run this file against the live database (every trigger already exists).

-- ============ auth.users ============
CREATE TRIGGER on_auth_user_created AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- ============ public.course_gps ============
CREATE TRIGGER course_geo_sync AFTER INSERT OR DELETE OR UPDATE ON public.course_gps FOR EACH ROW EXECUTE FUNCTION bg_course_geo_sync();
CREATE TRIGGER trg_bg_course_gps_counts AFTER INSERT OR UPDATE OF holes ON public.course_gps FOR EACH ROW EXECUTE FUNCTION bg_trg_course_gps_counts();

-- ============ public.course_requests / feedback / game_invites ============
CREATE TRIGGER trg_bg_rate_limit_course_requests BEFORE INSERT ON public.course_requests FOR EACH ROW EXECUTE FUNCTION bg_rate_limit_course_requests();
CREATE TRIGGER trg_bg_rate_limit_feedback BEFORE INSERT ON public.feedback FOR EACH ROW EXECUTE FUNCTION bg_rate_limit_feedback();
CREATE TRIGGER bg_rate_limit_invites_trg BEFORE INSERT ON public.game_invites FOR EACH ROW EXECUTE FUNCTION bg_rate_limit_invites();

-- ============ public.games (the one table that holds rounds, rosters, the message board, tee times, course cards) ============
CREATE TRIGGER bg_a0_event_id_remap BEFORE INSERT OR UPDATE ON public.games FOR EACH ROW WHEN (((new.code ~~ 'roster:%'::text) OR (new.code ~~ 'recent:%'::text) OR (new.code !~~ '%:%'::text))) EXECUTE FUNCTION bg_trg_event_id_remap();
CREATE TRIGGER bg_a1_course_data_lock BEFORE INSERT OR UPDATE ON public.games FOR EACH ROW WHEN (((new.code ~~ 'scorecard:%'::text) OR (new.code ~~ 'shared:courses:%'::text) OR (new.code = 'shared:multinine-configs'::text) OR (new.code = 'shared:course-library-additions'::text))) EXECUTE FUNCTION bg_trg_course_data_lock();
CREATE TRIGGER bg_a2_strip_player_emails BEFORE INSERT OR UPDATE OF data ON public.games FOR EACH ROW WHEN (((POSITION((':'::text) IN (new.code)) = 0) OR (new.code = 'shared:tourneys'::text))) EXECUTE FUNCTION bg_trg_strip_player_emails();
CREATE TRIGGER bg_a3_roster_slim BEFORE INSERT OR UPDATE OF data ON public.games FOR EACH ROW WHEN ((new.code ~~ 'roster:%'::text)) EXECUTE FUNCTION bg_trg_roster_slim();
CREATE TRIGGER bg_aa_round_lock BEFORE DELETE OR UPDATE ON public.games FOR EACH ROW EXECUTE FUNCTION bg_round_lock_guard();
CREATE TRIGGER bg_games_write_guard BEFORE INSERT OR UPDATE OF data, code ON public.games FOR EACH ROW EXECUTE FUNCTION bg_trg_games_write_guard();
CREATE TRIGGER bg_guard_bulk_insert AFTER INSERT ON public.games REFERENCING NEW TABLE AS changed FOR EACH STATEMENT EXECUTE FUNCTION bg_guard_bulk_write();
CREATE TRIGGER bg_guard_bulk_update AFTER UPDATE ON public.games REFERENCING NEW TABLE AS changed FOR EACH STATEMENT EXECUTE FUNCTION bg_guard_bulk_write();
CREATE TRIGGER bg_guard_games_write_s BEFORE UPDATE ON public.games FOR EACH ROW WHEN ((new.type = 'game'::text)) EXECUTE FUNCTION bg_guard_live_round_scores();
CREATE TRIGGER bg_guard_games_write_t BEFORE UPDATE ON public.games FOR EACH ROW EXECUTE FUNCTION bg_guard_games_write();
CREATE TRIGGER trg_bg_card_row_del_shard AFTER DELETE ON public.games FOR EACH ROW WHEN ((old.code ~~ 'scorecard:%'::text)) EXECUTE FUNCTION bg_trg_card_row_to_shard();
CREATE TRIGGER trg_bg_card_row_to_shard AFTER INSERT OR UPDATE ON public.games FOR EACH ROW WHEN ((new.code ~~ 'scorecard:%'::text)) EXECUTE FUNCTION bg_trg_card_row_to_shard();
CREATE TRIGGER trg_bg_course_card_guard BEFORE UPDATE OF data ON public.games FOR EACH ROW WHEN (((new.code ~~ 'shared:courses:%'::text) OR (new.code ~~ 'scorecard:%'::text))) EXECUTE FUNCTION bg_trg_course_card_guard();
CREATE TRIGGER trg_bg_dead_events_guard BEFORE INSERT OR UPDATE ON public.games FOR EACH ROW WHEN ((new.code = 'shared:dead-events'::text)) EXECUTE FUNCTION bg_trg_dead_events_guard();
CREATE TRIGGER trg_bg_guard_course_cards BEFORE UPDATE ON public.games FOR EACH ROW WHEN (((new.code ~~ 'scorecard:%'::text) OR (new.code ~~ 'shared:courses:%'::text))) EXECUTE FUNCTION bg_trg_guard_course_cards();
CREATE TRIGGER trg_bg_round_finish_push AFTER INSERT OR UPDATE OF data ON public.games FOR EACH ROW WHEN (((new.type = 'game'::text) AND ((new.data ->> 'finishedAt'::text) IS NOT NULL))) EXECUTE FUNCTION bg_trg_round_finish_push();
CREATE TRIGGER trg_bg_set_row_type BEFORE INSERT OR UPDATE ON public.games FOR EACH ROW EXECUTE FUNCTION bg_set_row_type();
CREATE TRIGGER trg_bg_settled_round_to_stats AFTER INSERT OR UPDATE OF data ON public.games FOR EACH ROW WHEN (((new.type = 'game'::text) AND ((new.data ->> 'finishedAt'::text) IS NOT NULL) AND ((new.data -> 'settledMoney'::text) IS NOT NULL))) EXECUTE FUNCTION bg_trg_settled_round_to_stats();
CREATE TRIGGER trg_bg_shard_to_card_rows AFTER INSERT OR UPDATE ON public.games FOR EACH ROW WHEN (((new.code = 'shared:courses'::text) OR (new.code ~~ 'shared:courses:%'::text))) EXECUTE FUNCTION bg_trg_shard_to_card_rows();
CREATE TRIGGER trg_bg_sync_round_participants BEFORE INSERT OR UPDATE ON public.games FOR EACH ROW EXECUTE FUNCTION bg_sync_round_participants();
CREATE TRIGGER trg_games_finished_expire_invites AFTER INSERT OR DELETE OR UPDATE OF data ON public.games FOR EACH ROW EXECUTE FUNCTION trg_games_finished_expire_invites();
CREATE TRIGGER trg_league_protect_card_round BEFORE DELETE ON public.games FOR EACH ROW EXECUTE FUNCTION league_block_delete_of_card_round();

-- ============ league tables ============
CREATE TRIGGER trg_league_card_auto_close AFTER INSERT OR UPDATE OF approved_at, disputed_by ON public.league_cards FOR EACH ROW EXECUTE FUNCTION _league_card_auto_close();
CREATE TRIGGER league_drafts_touch_trg BEFORE UPDATE ON public.league_drafts FOR EACH ROW EXECUTE FUNCTION league_touch_updated_at();
CREATE TRIGGER league_validate_settings_trg BEFORE INSERT OR UPDATE ON public.league_seasons FOR EACH ROW EXECUTE FUNCTION league_validate_settings();
CREATE TRIGGER trg_bg_event_photos_purge_lg AFTER DELETE ON public.league_seasons FOR EACH ROW EXECUTE FUNCTION bg_trg_event_photos_purge();
CREATE TRIGGER trg_bg_league_hcp_rules_mirror BEFORE INSERT OR UPDATE OF settings ON public.league_seasons FOR EACH ROW EXECUTE FUNCTION bg_trg_league_hcp_rules_mirror();
CREATE TRIGGER league_teams_block_orphaning_delete_trg BEFORE DELETE ON public.league_teams FOR EACH ROW EXECUTE FUNCTION league_teams_block_orphaning_delete();
CREATE TRIGGER league_week_default_course_trg BEFORE INSERT ON public.league_weeks FOR EACH ROW EXECUTE FUNCTION league_week_default_course();
CREATE TRIGGER league_week_holes_mirror_trg BEFORE INSERT OR UPDATE OF nine, holes_mode, start_hole ON public.league_weeks FOR EACH ROW EXECUTE FUNCTION _league_week_holes_mirror();
CREATE TRIGGER trg_league_week_final_notify AFTER UPDATE OF status ON public.league_weeks FOR EACH ROW EXECUTE FUNCTION _league_week_final_notify();

-- ============ public.player_stats ============
CREATE TRIGGER bg_a0_event_id_remap_stats BEFORE INSERT OR UPDATE ON public.player_stats FOR EACH ROW EXECUTE FUNCTION bg_trg_event_id_remap_stats();
CREATE TRIGGER bg_aa_round_lock_stats BEFORE UPDATE ON public.player_stats FOR EACH ROW EXECUTE FUNCTION bg_round_lock_stats_guard();

-- ============ public.profiles ============
CREATE TRIGGER profiles_pin_privileged_trg BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION profiles_pin_privileged();
CREATE TRIGGER profiles_sync_display_name_trg BEFORE INSERT OR UPDATE OF my_player ON public.profiles FOR EACH ROW EXECUTE FUNCTION profiles_sync_display_name();
CREATE TRIGGER trg_bg_profile_stamp_rounds AFTER INSERT OR UPDATE OF my_player ON public.profiles FOR EACH ROW EXECUTE FUNCTION bg_trg_profile_stamp_rounds();
CREATE TRIGGER trg_bg_profile_sync_spots AFTER INSERT OR UPDATE OF my_player ON public.profiles FOR EACH ROW EXECUTE FUNCTION bg_trg_profile_sync_spots();

-- ============ public.round_ratings ============
CREATE TRIGGER round_ratings_archive AFTER INSERT OR UPDATE ON public.round_ratings FOR EACH ROW EXECUTE FUNCTION bg_round_rating_archive();

-- ============ tournaments ============
CREATE TRIGGER bg_t2_days_sync_event_status AFTER INSERT OR UPDATE OF status ON public.tournament_days FOR EACH ROW EXECUTE FUNCTION bg_t2_sync_event_status();
CREATE TRIGGER bg_rate_limit_tournaments_trg BEFORE INSERT ON public.tournaments FOR EACH ROW EXECUTE FUNCTION bg_rate_limit_tournaments();
CREATE TRIGGER bg_tournaments_guard_handover BEFORE UPDATE ON public.tournaments FOR EACH ROW EXECUTE FUNCTION bg_guard_commissioner_handover();
CREATE TRIGGER trg_bg_event_photos_purge AFTER DELETE ON public.tournaments FOR EACH ROW EXECUTE FUNCTION bg_trg_event_photos_purge();
CREATE TRIGGER trg_tournaments_complete_expire_invites AFTER DELETE OR UPDATE OF status ON public.tournaments FOR EACH ROW EXECUTE FUNCTION trg_tournaments_complete_expire_invites();
