# Server code: what is live vs what is in the repo (2026-12-12)

Compared by checksum: the body of every live public function (`md5(prosrc)`) against every function body found anywhere in the repo (`supabase/`, `scripts/`, hand-off notes — 238 bodies, 205 names).

| | functions | size |
|---|---|---|
| Live in the database | 377 | 809 KB |
| Identical copy in the repo | 36 | 48 KB |
| In the repo by name, but the live body is different (repo copy is stale) | 121 | 433 KB |
| Not in the repo at all | 220 | 307 KB |

Also live and not in the repo as files: 49 triggers (`triggers.sql`, exported in full), 11 scheduled jobs (`cron_jobs.sql`, exported in full), 165 policies (the 18 on games / player_stats / friendships / profiles exported in `policies_core_tables.sql`; the rest counted below), 8 views, 1 event trigger.

**Exported in full in this folder** (checked byte-for-byte against the live checksum): `bg__purge_round_codes`, `bg_friend_round`, `bg_guard_bulk_write`, `bg_is_admin`, `bg_is_app_admin`, `bg_locked_codes`, `bg_roster_slim`, `bg_round_delete_everywhere`, `bg_round_lock_guard`, `bg_set_row_type`, `bg_trg_games_write_guard`, `bg_trg_roster_slim`, `bg_trg_round_finish_push`, `is_admin`, `league_block_delete_of_card_round`.

**Not copied out in full:** the remaining functions. `functions_manifest.psv` lists every one with its checksum; `EXPORT_ALL.sql` has the one-command dump and the copy-paste queries that produce the complete files.

## Not in the repo at all

**accounts / admin / limits** (17): `_bg_account_name`, `admin_delete_user`, `admin_list_users`, `admin_set_linked_player`, `bg_find_account`, `bg_force_rls_on_new_tables`, `bg_is_admin` *(exported)*, `bg_is_app_admin` *(exported)*, `bg_list_claimable_slots`, `bg_list_claimable_slots_k`, `bg_rate_limit_feedback`, `bg_rate_limit_invites`, `bg_rate_limit_tournaments`, `bg_scrub_player_identity`, `handle_new_user`, `profiles_pin_privileged`, `profiles_sync_display_name`

**courses / GPS / greens** (23): `bg_card_flag_trusted`, `bg_card_no_downgrade`, `bg_clean_course_names`, `bg_course_card_drift`, `bg_course_center`, `bg_course_dist`, `bg_course_geo_sync`, `bg_course_request_emails`, `bg_course_shard`, `bg_course_shard_stamps`, `bg_course_stars_summary`, `bg_courses_near`, `bg_gps_slim`, `bg_hole_yards_rpc`, `bg_prune_orphan_card_rows`, `bg_rate_limit_course_requests`, `bg_rebuild_course_shards`, `bg_trg_card_row_to_shard`, `bg_trg_course_data_lock`, `bg_trg_course_data_lock_bak_20261113`, `bg_trg_guard_course_cards`, `bg_trg_shard_to_card_rows`, `bg_vector_fill_catchup`

**league** (89): `_league_card_auto_close`, `_league_card_detail`, `_league_payout_keys`, `_league_push`, `_league_round_pid_for`, `league_absence_can_manage`, `league_any_course`, `league_approve_card`, `league_approve_member`, `league_attach_round`, `league_attach_round_for`, `league_auto_close_self_submit_week`, `league_auto_close_sweep`, `league_block_delete_of_card_round` *(exported)*, `league_bracket_order`, `league_cancel_sub_invite`, `league_card_sid`, `league_claim_my_seat`, `league_claim_seat`, `league_claim_week_round`, `league_clear_sub`, `league_current_week`, `league_declare_absence`, `league_delete_season`, `league_delete_team`, `league_detach_round`, `league_differential`, `league_field_slot_ensure`, `league_field_slots_fill`, `league_hours_to_tee`, `league_is_league_commissioner`, `league_is_league_member`, `league_matchup_sid`, `league_money_ledger`, `league_money_mark_paid`, `league_money_payer_has_account`, `league_my_invites`, `league_my_open_weeks`, `league_my_seat_offers`, `league_my_sub_invites`, `league_names_match`, `league_open_sub_seats`, `league_play_diff`, `league_position_pair_week`, `league_post_card`, `league_preview`, `league_release_sub_seat`, `league_request_join`, `league_resend_invite`, `league_resolve_week_absences`, `league_ringer_card`, `league_roster`, `league_rotate_join_code`, `league_round_format_block`, `league_round_gross`, `league_round_gross_for`, `league_round_uids`, `league_self_submit_reminders`, `league_set_any_course`, `league_set_card_detail`, `league_set_course`, `league_set_flights`, `league_set_house_rules`, `league_set_member_tees`, `league_set_pool_participants`, `league_set_public_standings`, `league_set_self_scheduled`, `league_set_side_games`, `league_set_week_side_games`, `league_shuffle_week`, `league_sign_off_week`, `league_stableford_points`, `league_strokes_on_hole`, `league_sub_pool`, `league_sub_queue`, `league_sweep_expired`, `league_teams_block_orphaning_delete`, `league_teams_get`, `league_to_par`, `league_token`, `league_touch_updated_at`, `league_uid_for_name`, `league_undeclare_absence`, `league_week_course_handicap`, `league_week_default_course`, `league_week_max_score`, `league_week_sid`, `league_week_tee_at`, `league_weeks_due`

**other** (40): `_bg_event_push`, `_bg_event_tz`, `_bg_jsonb_rename`, `_bg_lev`, `_bg_name_key`, `bg_alias_canon`, `bg_alias_norm`, `bg_arr_drop`, `bg_badges_compute`, `bg_bracket_build_day`, `bg_canon_json`, `bg_canon_key`, `bg_canon_str`, `bg_codes_taken`, `bg_count_event`, `bg_event_counts_recent`, `bg_event_page`, `bg_event_reminders`, `bg_events_alive`, `bg_feedback_user_reply`, `bg_fix_scoreline`, `bg_guard_bulk_write` *(exported)*, `bg_guard_commissioner_handover`, `bg_iso_ms`, `bg_keep_old_fill`, `bg_name_key`, `bg_norm_name`, `bg_photo_add`, `bg_photo_remove`, `bg_sh_key`, `bg_strip_uid_emails`, `bg_teetime_seat`, `bg_trg_dead_events_guard`, `bg_trg_event_id_remap`, `bg_trg_league_hcp_rules_mirror`, `bg_trg_profile_sync_spots`, `bg_trg_strip_player_emails`, `bg_user_storage_paths`, `trg_tournaments_complete_expire_invites`, `wager_take`

**rounds / player lists / stats** (30): `bg__purge_badge_state`, `bg_autoclose_empty_rounds`, `bg_field_rounds`, `bg_friend_round` *(exported)*, `bg_guard_live_round_scores`, `bg_home_feed`, `bg_home_feed_v2`, `bg_lock_keep_entries`, `bg_locked_codes` *(exported)*, `bg_merge_roster`, `bg_publish_round_stats`, `bg_publish_sim_stats`, `bg_purge_stale_guests`, `bg_purge_stale_guests_impl`, `bg_roster_slim` *(exported)*, `bg_round_add_me`, `bg_round_board`, `bg_round_lock_guard` *(exported)*, `bg_round_lock_stats_guard`, `bg_round_rating_archive`, `bg_round_tid`, `bg_rounds_by_tourney`, `bg_row_exists`, `bg_save_game`, `bg_trg_event_id_remap_stats`, `bg_trg_roster_slim` *(exported)*, `bg_trg_round_finish_push` *(exported)*, `game_invites_expire_for_round`, `trg_games_finished_expire_invites`, `wager_settle_round`

**tournaments** (21): `_bg_home_feed_t2`, `_bg_home_feed_t2_mine`, `_bg_t2_alias_uid`, `_bg_t2_rename_spot`, `_bg_t2_req_approve`, `_bg_t2_spot_launched`, `_bg_t2_sync_spots_for`, `_t2_name_close`, `_t2_name_key`, `bg_t2_invite_peek`, `bg_t2_req_near_spots`, `bg_t2_req_submit_claim`, `bg_t2_sync_event_status`, `bg_t2_sync_my_spots`, `bg_t2chat_tid`, `t2_create_tournament`, `tourney_day_tid`, `tourney_group_tid`, `tourney_is_commissioner`, `tourney_is_member`, `tourney_token`

## In the repo, but the live body differs (repo is stale)

**accounts / admin / limits** (4): `admin_set_my_player`, `bg_claim_player`, `bg_create_player_claim`, `is_admin` *(exported)*

**courses / GPS / greens** (4): `bg_apply_hole_yards`, `bg_card_guard_merge`, `bg_trg_course_card_guard`, `greens_bulk_upsert`

**league** (88): `_league_card_is_standin`, `_league_group_default_start`, `_league_hole_label`, `_league_holes_compatible`, `_league_holes_compatible`, `_league_holes_label`, `_league_holes_mode_of`, `_league_holes_phys`, `_league_name_key`, `_league_nine_of`, `_league_notify_members`, `_league_payout_fracs`, `_league_playoff_placings`, `_league_playoff_seed`, `_league_playoff_winner`, `_league_pot_kinds`, `_league_reserve_amount`, `_league_round_holes_mode`, `_league_seat_conflict`, `_league_seed_hcp`, `_league_split_weighted`, `_league_week_final_notify`, `_league_week_holes_mirror`, `_league_week_play_order`, `_league_week_start_holes`, `league_add_member`, `league_add_sub`, `league_adjusted_gross`, `league_advance_playoffs`, `league_assign_flights`, `league_assign_sub`, `league_build_playoffs`, `league_card_holes_played`, `league_card_place`, `league_cardoff`, `league_claim_group_round`, `league_claim_matchup_round`, `league_claim_member`, `league_claim_sub`, `league_create_season`, `league_dispute_card`, `league_draw_groups`, `league_eligible_rounds`, `league_eligible_rounds_for`, `league_finalize_week`, `league_generate_schedule`, `league_hole_strokes`, `league_invite_subs`, `league_is_commissioner`, `league_is_member`, `league_matchup_points`, `league_matchup_points`, `league_money_assert`, `league_money_recompute`, `league_money_settle`, `league_norm_name`, `league_open_week`, `league_post_round_cards`, `league_public_standings`, `league_rebuild_standings`, `league_remove_member`, `league_reopen_week`, `league_resolve_absence`, `league_respond_sub_invite`, `league_rollover_season`, `league_save_team`, `league_season_maybe_complete`, `league_seed_handicaps`, `league_set_carts`, `league_set_format`, `league_set_handicaps`, `league_set_hcp_rules`, `league_set_money_settings`, `league_set_pool_winner`, `league_set_pool_winner_tie`, `league_set_week`, `league_split_evenly`, `league_standings_get`, `league_suggest_handicaps`, `league_sync_pool_winners`, `league_team_cards`, `league_team_net`, `league_team_net`, `league_team_stableford`, `league_teams_autocreate`, `league_validate_settings`, `league_week_min_effective`, `league_week_rules_handicap`

**other** (3): `bg_push_audit_prune`, `bg_teetime_preview_reminders`, `bg_tv_board`

**rounds / player lists / stats** (10): `bg__purge_round_codes` *(exported)*, `bg_lg_purge_rounds`, `bg_purge_old_backups`, `bg_round_delete_everywhere` *(exported)*, `bg_round_rating_detail`, `bg_round_rating_summary`, `bg_set_row_type` *(exported)*, `bg_settled_round_to_stats`, `bg_trg_event_photos_purge`, `bg_trg_games_write_guard` *(exported)*

**tournaments** (12): `_bg_t2_stamp_round_uid`, `bg_t2_crossbets_add`, `bg_t2_delete_everywhere`, `bg_t2_my_spot_offers`, `bg_t2_publish_settled`, `bg_t2_req_decide`, `bg_t2_req_info`, `bg_t2_req_list`, `bg_t2_req_submit`, `bg_t2_save_cross_results`, `bg_t2_save_round`, `claim_tournament_slot`

## Policies per table (165)

public.audit_log=2, course_card_audit=1, course_card_integrity_daily=1, course_contact=3, course_geo=1, course_gps=3, course_gps_counts=1, course_greens=4, course_hole_yards_queue=1, course_requests=5, course_stars=4, course_vector=2, course_vector_queue=1, event_photos=1, feedback=4, friendships=4, game_invites=5, **games=8**, handicap_snapshots=1, identity_backfill_review=1, league_absences=2, league_audit=1, league_cards=4, league_drafts=1, league_flight_history=4, league_handicaps=4, league_matchups=4, league_members=4, league_money=4, league_pool_optouts=2, league_pool_winners=2, league_preview_attempts=1, league_seasons=3, league_standings=2, league_sub_invites=2, league_teams=4, league_weeks=4, leagues=3, notif_prefs=1, outbound_invites=2, player_claims=1, **player_stats=3**, **profiles=3**, push_tokens=4, reactions=3, round_rating_reviews=2, round_ratings=4, sim_sessions=2, tournament_days=3, tournament_group_members=4, tournament_groups=4, tournament_matches=7, tournament_players=5, tournament_standings=3, tournaments=6, storage.objects=4.

## Migrations the database recorded after the repo's newest server file (v2099b, 2026-11-28)

| applied (UTC) | name | in repo? |
|---|---|---|
| 2026-12-04 00:35 | v2208_roster_slim_trigger | no — `functions_since_v2100.sql` §1 |
| 2026-12-04 00:36 | v2208_roster_slim_history_only | no — §1 |
| 2026-12-06 16:50 | pin_search_path_nine_helpers | no — §2 |
| 2026-12-06 17:08 | bg_friend_round_read | no — §3 |
| 2026-12-07 16:54 | course_requests_details | no — §4 |
| 2026-12-12 01:14 | bg_round_finish_push | no — §5 |

The database has 436 recorded migrations (1.96 MB of SQL, 2026-07-25 → 2026-12-12). The gap is much older and wider than "since v2100": most league, tournament-request, home-feed, rate-limit and course-pipeline functions were applied straight to the database and never saved as files.

## Repo copies that are wrong in a way that matters

- `supabase/bg_delete_everywhere_rpcs_v1677.sql` — `bg_round_delete_everywhere`: the repo says a round with no owner can be deleted by anyone; the live function already requires the caller to be in the round. See `functions_round_delete.sql` and `migrations/01_delete_round_guard.sql`.
- `is_admin`, `bg_set_row_type`, `bg_trg_games_write_guard`, `bg__purge_round_codes`, `bg_t2_delete_everywhere`, `bg_settled_round_to_stats`: live bodies differ from the newest repo copies.
