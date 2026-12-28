'use strict';
/* mobile_surfaces_v2443.js -- the screens / sheets / pop-ups that the v2260 list (mobile_surfaces.js) does not open,
   added for the overnight full test (v2443): everything built since v2260 (trips, pictures, logos, group pages, spectate),
   the commissioner / admin tools and the one-off pop-ups. Same shape as mobile_surfaces.js: `open` runs IN the page with
   the helpers from PRE (W, T1, T2, live, gps, tap, newRound) plus the ones below (T, DAY2, G1, TRIP).
   Every opener is "soft": if the seeded account cannot reach it, that is a note, not a failure. */
const S = [], OUT = [], SPEC = [];
const add = (name, tier, open, o) => S.push(Object.assign({ name, tier, open, soft: true }, o || {}));
let W, T1, T2, live, gps, tap, newRound, T, DAY2, G1, TRIP;   // (lint only; the real ones come from PRE inside the page)
const PRE = ' const DAY2 = "dddddddd-0000-4000-8000-000000000002", G1 = "eeeeeeee-0000-4000-8000-000000000001";'
  + ' const T = async (id) => { const t = await t2Get(id || T1); try { _t2Current = t; } catch (e) {} return t; };'
  + ' const TRIP = async () => { if (!(window.__fakeDB.trips || []).length) { await window.__qaSeedTrips(); } else { try { await bgTxLoad(); } catch (e) {} } };';

/* ---- on the course ---- */
add('x score: closest-to-pin sheet', 1, async () => { await live(); bgCtpSheetOpen(8, {}); await W(700); }, { sheet: true });
add('x score: one hole score edit', 1, async () => { await live(); bgOpenHoleScoreEdit(state.game.players[1].id, 3); await W(600); }, { sheet: true });
add('x score: stroke index fix', 1, async () => { await live(); bgOpenSiFix(1); await W(600); }, { sheet: true });
add('x score: hole picker', 1, async () => { await live(); tap('#panel-score [onclick*="olePicker"], #panel-score .hole-title, #panel-score #hole-label, #panel-score .hole-nav [role=button]'); await W(600); }, { sheet: true });
add('x score: running total breakdown', 1, async () => { await live(); showRunningTotalBreakdown(state.game.players[0].id); await W(600); }, { sheet: true });
add('x score: cross-group match sheet', 1, async () => { await live('EVT1QA'); bgXbetOpen(state.game); await W(900); }, { sheet: true });
add('x score: edit round (players / tees)', 1, async () => { await live('EVT1QA'); Promise.resolve(bgRoundEditOpen(state.game, () => {}, {})).catch(() => {}); await W(1200); }, { sheet: true });
add('x score: sips pop-up', 1, async () => { await live(); openSipChipPopup(state.game.players[0].id); await W(500); }, { sheet: true });
add('x score: celebration', 1, async () => { await live(); showScoreCelebration('Kevin Wells', 'Birdie', 'Hole 7', ''); await W(500); }, { sheet: true });
add('x score: leave round question', 1, async () => { await live(); tap('#panel-score button', /end round early|leave|exit/i); await W(700); }, { sheet: true });
add('x score: unit pill pop-up', 1, async () => { await live(); tap('#panel-score .rt-pill, #panel-score [onclick*="showRunningTotalBreakdown"], #panel-score .bg-rt-pill'); await W(600); });
add('x gps: weather', 1, async () => { await gps(); tap('#gps-temp'); await W(900); }, { sheet: true });
add('x gps: wind', 1, async () => { await gps(); tap('#gps-wind-main'); await W(900); }, { sheet: true });
add('x gps: save a shot', 1, async () => { await gps(); openSaveShotModal(245, {}); await W(600); }, { sheet: true });
add('x gps: drive shot', 1, async () => { await gps(); tap('#gps-pill-drive'); await W(800); });
add('x gps: my shots', 1, async () => { await live(); bgOpenMyShots(); await W(800); });
add('x gps: play GPS without a round', 1, async () => { await openPlayGps(); await W(1500); });
add('x gps: location denied prompt', 1, async () => { await live(); showGpsDeniedPrompt(); await W(500); }, { sheet: true });
add('x board: live games sheet', 1, async () => { await live(); switchTab('board'); await W(900); tap('#panel-board button, #panel-board [role=button]', /games|all games|view games/i); await W(700); });
add('x board: leaderboard link (public)', 1, async () => { await live(); await bgLbOpen({ code: 'MOB5QA' }); await W(1200); });
add('x board: TV view', 1, async () => { const t = await T(); await bgTvOpen({ tid: t.id, key: 'qakey' }); await W(1500); });

/* ---- rounds / history ---- */
add('x rounds: past round sheet', 2, async () => { switchTab('rounds'); await W(600); await bgOpenPastRound('FIN1QA', 'Buffalo Creek Golf Club', {}); await W(1200); }, { sheet: true });
add('x rounds: round card', 2, async () => { switchTab('stats'); await W(1200); try { await openStatRounds('IDrive Bombs', 'rounds'); } catch (e) {} await W(900); tap('#stat-rounds-ov [onclick], #stat-rounds-ov button, #stat-rounds-ov [role=button]', /buffalo|tribute|heritage|stevens|cowboys/i); await W(900); }, { sheet: true });
add('x rounds: highlight round', 2, async () => { switchTab('home'); await openHighlightRound('FIN1QA', true, 'Buffalo Creek Golf Club'); await W(1200); }, { sheet: true });
add('x rounds: a friend\'s round', 2, async () => { switchTab('crew'); await openCrewRound('FIN2QA'); await W(1200); }, { sheet: true });
add('x rounds: actions for a round', 2, async () => { switchTab('rounds'); await W(900); tap('#panel-rounds button, #panel-rounds [role=button]', /more|actions|⋯|\.\.\./i); await W(700); });
add('x rounds: scheduled round tile', 2, async () => { switchTab('rounds'); await W(1200); const e = [...document.querySelectorAll('#panel-rounds *')].find(x => /scheduled|tomorrow/i.test(x.innerText || '') && x.children.length < 3); if (e) e.scrollIntoView({ block: 'center' }); await W(300); });
add('x stats: best round', 2, async () => { switchTab('stats'); await W(900); await openBestRound('IDrive Bombs', 'gross'); await W(900); }, { sheet: true });
add('x stats: year in review', 2, async () => { switchTab('home'); await bgYirOpen(); await W(1500); }, { sheet: true });
add('x stats: simulator', 2, async () => { switchTab('stats'); await W(600); bgSimOpen(); await W(900); });
add('x friends: unit history with a friend', 2, async () => { switchTab('crew'); await W(700); await openBetHistory('Kevin Wells', 'Kevin Wells'); await W(900); }, { sheet: true });
add('x friends: find a friend', 2, async () => { switchTab('crew'); await W(600); tap('#panel-crew button, #panel-crew [role=button]', /find a friend|find|search/i); await W(900); }, { sheet: true });
add('x friends: roster clean-up', 2, async () => { switchTab('crew'); await W(600); await openRosterCleanup(); await W(900); }, { sheet: true });
add('x friends: compare (friend profile, everything open)', 2, async () => { switchTab('crew'); await W(600); await openCrewProfile('Kevin Wells'); await W(1100); document.querySelectorAll('#crew-profile-modal details:not([open]) > summary').forEach(s => s.click()); await W(500); }, { sheet: true });
add('x profile: avatar picker', 2, async () => { switchTab('profile'); await W(500); await bgOpenAvatarPicker(); await W(1100); }, { sheet: true });
add('x profile: avatar zoom', 2, async () => { switchTab('profile'); await W(500); openAvatarZoom('avatars/mob-boss.webp'); await W(500); }, { sheet: true });
add('x profile: album', 2, async () => { switchTab('profile'); await W(500); openBgAlbum({ kind: 't2', eid: T1, days: 2, canManage: true }); await W(1200); }, { sheet: true });
add('x profile: language / look / colour-blind rows', 2, async () => { switchTab('profile'); await W(900); const e = document.querySelector('#bg-lang-select, #profile-lang, [id*="lang"]'); if (e) e.scrollIntoView({ block: 'center' }); await W(300); });
add('x profile: bottom', 2, async () => { switchTab('profile'); await W(900); document.querySelectorAll('#panel-profile details:not([open]) > summary').forEach(s => s.click()); await W(400); window.scrollTo(0, document.scrollingElement.scrollHeight); await W(300); });
add('x info: game video', 2, async () => { switchTab('bets'); await W(700); bgOpenGameVideo('skins'); await W(700); }, { sheet: true });
add('x info: a game\'s rules', 2, async () => { switchTab('bets'); await W(900); tap('#panel-bets .bg-gt-row, #panel-bets details > summary, #panel-bets [onclick], #panel-bets button'); await W(700); });
add('x info: info modal', 2, async () => { bgOpenInfoModal('How handicaps work', '<p>Your handicap index is worked out from your best 8 of your last 20 rounds.</p>'); await W(500); }, { sheet: true });
add('x info: privacy doc', 2, async () => { bgOpenDoc('privacy'); await W(900); });
add('x pop-up: get started', 2, async () => { showGetStarted(); await W(600); }, { sheet: true });
add('x pop-up: home course', 2, async () => { showHomeCourseOnboard(); await W(700); }, { sheet: true });
add('x pop-up: add a photo', 2, async () => { showPhotoOnboard(); await W(600); }, { sheet: true });
add('x pop-up: what brings you here', 2, async () => { bgShowIntent(); await W(600); }, { sheet: true });
add('x pop-up: fun pop-up', 2, async () => { showFunPopup({ title: 'Snowman', sub: 'An 8 on hole 4', img: 'stroke_popup.JPG' }); await W(600); });
add('x pop-up: update bar', 2, async () => { try { bgShowBuildInfo(); } catch (e) {} await W(600); });
add('x pop-up: old login warning', 2, async () => { bgRetiredSheet({ ways: [{ p: 'google' }, { p: 'email', hint: 'i***@test.dev' }] }); await W(600); }, { sheet: true });
add('x pop-up: event was deleted', 2, async () => { await bgShowEventDeletedSheet({ name: 'Rockwall Invitational', by: 'Kevin Wells' }); await W(600); }, { sheet: true });
add('x pop-up: guest invite sheet', 2, async () => { await TRIP(); Promise.resolve(bgGuestSheet('trip', 'T0', {})).catch(() => {}); await W(1500); }, { sheet: true });
add('x tee times: a day', 2, async () => { switchTab('times'); await W(900); await timesOpenDay(new Date().toISOString().slice(0, 10)); await W(800); });
add('x tee times: course picker', 2, async () => { switchTab('times'); await W(900); timesOpenAdd(); await W(600); timesOpenPicker(); await W(700); });
add('x open round: manage', 2, async () => { switchTab('home'); await openPostOpenRound(); await W(800); });
add('x courses: search typed', 2, async () => { switchTab('courses'); await W(1100); const i = document.querySelector('#panel-courses input[type=search], #panel-courses input[type=text], #panel-courses input'); if (i) { i.value = 'buffalo'; i.dispatchEvent(new Event('input', { bubbles: true })); } await W(1100); });
add('x courses: scorecard picture', 2, async () => { switchTab('courses'); await W(700); Promise.resolve(showScorecardImageFor('buffalo-creek', 'Buffalo Creek Golf Club')).catch(() => {}); await W(1500); });
add('x courses: nine picker', 2, async () => { switchTab('courses'); await W(600); openNinePicker('buffalo-creek'); await W(600); }, { sheet: true });
add('x courses: routing picker', 2, async () => { switchTab('courses'); await W(600); openRoutingPicker('buffalo-creek'); await W(600); }, { sheet: true });
add('x courses: facility picker', 2, async () => { switchTab('courses'); await W(600); openFacilityPicker('buffalo-creek'); await W(600); });

/* ---- tournaments (commissioner tools) ---- */
add('x tourney: tile actions', 2, async () => { switchTab('tourneys'); await W(900); openTourneyActions(await T()); await W(700); }, { sheet: true });
add('x tourney: open event from a link', 2, async () => { switchTab('tourneys'); await bgOpenT2Event(T1); await W(1800); });
add('x tourney: check-in / paid', 2, async () => { switchTab('tourneys'); await openT2PaidSheet(await T()); await W(1000); }, { sheet: true });
add('x tourney: sponsors', 2, async () => { switchTab('tourneys'); await openT2Sponsors(await T()); await W(900); }, { sheet: true });
add('x tourney: flights', 2, async () => { switchTab('tourneys'); await openT2FlightsEditor(await T()); await W(900); }, { sheet: true });
add('x tourney: flight standings', 2, async () => { switchTab('tourneys'); await openT2FlightStandings(await T()); await W(900); });
add('x tourney: name / logo', 2, async () => { switchTab('tourneys'); await openT2IdentityEditor(await T()); await W(900); }, { sheet: true });
add('x tourney: join requests', 2, async () => { switchTab('tourneys'); await openT2JoinRequests(await T()); await W(900); }, { sheet: true });
add('x tourney: handicap rules', 2, async () => { switchTab('tourneys'); await openT2HcpRulesModal(await T()); await W(900); }, { sheet: true });
add('x tourney: teams', 2, async () => { switchTab('tourneys'); await openT2TeamsSheet(await T()); await W(900); }, { sheet: true });
add('x tourney: team names', 2, async () => { switchTab('tourneys'); await openT2Home(T1, { edit: true }); await W(900); await T(); openT2TeamNamesEditor(); await W(700); });
add('x tourney: team logo picker', 2, async () => { switchTab('tourneys'); await T(); t2OpenLogoPicker('A'); await W(900); });
add('x tourney: trip card', 2, async () => { switchTab('tourneys'); await openT2Trip(await T()); await W(900); }, { sheet: true });
add('x tourney: trip editor', 2, async () => { switchTab('tourneys'); Promise.resolve(openT2TripEditor(await T())).catch(() => {}); await W(1500); }, { sheet: true });
add('x tourney: group page (stats link)', 2, async () => { switchTab('tourneys'); await openT2GroupPage(await T()); await W(900); });
add('x tourney: AI commissioner', 2, async () => { switchTab('tourneys'); await openT2AiCommissioner(await T()); await W(900); });
add('x tourney: buy-in', 2, async () => { switchTab('tourneys'); openT2BuyinEditor(await T()); await W(800); });
add('x tourney: pots menu', 2, async () => { switchTab('tourneys'); await openEventPotsMenu(await T()); await W(900); });
add('x tourney: cross-group matches editor', 2, async () => { switchTab('tourneys'); await openT2CrossBetsEditor(await T(), 1); await W(1000); }, { sheet: true });
add('x tourney: group games picker', 2, async () => { switchTab('tourneys'); await openT2GroupBetsPicker(await T(), 1); await W(1000); }, { sheet: true });
add('x tourney: group games config', 2, async () => { switchTab('tourneys'); await T(); await openT2GroupGamesConfig(T1, G1, 1); await W(1000); });
add('x tourney: day holes', 2, async () => { switchTab('tourneys'); await openT2DayHoles(await T(), 2, DAY2); await W(900); });
add('x tourney: shotgun', 2, async () => { switchTab('tourneys'); await openT2Shotgun(await T(), 2, DAY2); await W(900); }, { sheet: true });
add('x tourney: side games in / out', 2, async () => { switchTab('tourneys'); await openT2SideGamesInOut(await T(), 1); await W(900); });
add('x tourney: matches sheet', 2, async () => { switchTab('tourneys'); const t = await T(); await openT2MatchesSheet(t, { day_number: 2, id: DAY2 }, DAY2); await W(900); });
add('x tourney: match type', 2, async () => { switchTab('tourneys'); const t = await T(); await openT2MatchTypeSheet(t, { day_number: 2, id: DAY2 }); await W(900); });
add('x tourney: group board (read only)', 2, async () => { switchTab('tourneys'); await T(); await openT2GroupBoardReadOnly('EVT2QA'); await W(1500); });
add('x tourney: group side games', 2, async () => { switchTab('tourneys'); await T(); await openT2GroupSideBets('EVT1QA'); await W(1200); });
add('x tourney: claim your spot', 2, async () => { await openT2ClaimScreen(T1); await W(1200); });
add('x tourney: ask to join', 2, async () => { await openT2RequestScreen(T2); await W(1200); });
add('x tourney: roster picker', 2, async () => { switchTab('tourneys'); await T(); await openT2RosterPicker(T1); await W(900); });
add('x tourney: add player picker', 2, async () => { switchTab('tourneys'); await T(); await openT2AddPlayerPicker(T1); await W(900); });
add('x tourney: scorekeepers', 2, async () => { switchTab('tourneys'); await openT2Home(T1, { edit: true }); await W(900); await openT2ScorekeepersEditor(1); await W(900); });
add('x tourney: settings editor', 2, async () => { switchTab('tourneys'); await openTourneySettingsEditor(await T()); await W(1000); });
add('x tourney: bracket settings', 2, async () => { switchTab('tourneys'); await openBracketSettings(await T()); await W(1000); });
add('x tourney: course picker', 2, async () => { switchTab('tourneys'); await T(); await t2OpenCoursePicker({}); await W(900); });
add('x tourney: classic create', 2, async () => { switchTab('tourneys'); openT2CreateClassic(); await W(900); });
add('x tourney: details from a round row', 2, async () => { switchTab('rounds'); await W(900); tap('#panel-rounds button, #panel-rounds [role=button]', /event|tourney|leaderboard/i); await W(900); });
add('x tourney: event page, signed in (public link)', 2, async () => { await bgEventPageOpen({ tid: T1, key: 'qakey', inApp: true }); await W(1800); });
add('x tourney: hub scrolled to the bottom', 2, async () => { switchTab('tourneys'); await openT2Home(T1); await W(1800); const b = document.querySelector('#t2-home-body'); if (b) { let p = b; while (p && p.scrollHeight <= p.clientHeight + 2) p = p.parentElement; if (p) p.scrollTop = p.scrollHeight; } await W(400); }, { sheet: true });
add('x tourney: setup wizard, every day step', 2, async () => { switchTab('tourneys'); await openT2Home(T1, { edit: true }); await W(1500); tap('#t2-home-modal button', /next/i); await W(900); }, { sheet: true });

/* ---- leagues (commissioner tools) ---- */
add('x league: add player picker', 2, async () => { switchTab('league'); await W(700); await lgOpenAddPlayerPicker('ls1'); await W(900); });
add('x league: message board', 2, async () => { switchTab('league'); await W(700); await lgOpenBoardModal('ls1'); await W(900); }, { sheet: true });
add('x league: carts', 2, async () => { switchTab('league'); await W(700); await lgOpenCarts('ls1', 'lw2', {}); await W(900); }, { sheet: true });
add('x league: course', 2, async () => { switchTab('league'); await W(700); await lgOpenCourse('ls1'); await W(900); });
add('x league: game', 2, async () => { switchTab('league'); await W(700); await lgOpenGame('ls1'); await W(900); });
add('x league: handicaps', 2, async () => { switchTab('league'); await W(700); await lgOpenHandicaps('ls1', 2); await W(900); });
add('x league: handicap rules', 2, async () => { switchTab('league'); await W(700); await lgOpenHcpRules('ls1'); await W(900); });
add('x league: money setup', 2, async () => { switchTab('league'); await W(700); await lgOpenMoneySetup('ls1'); await W(900); });
add('x league: shape', 2, async () => { switchTab('league'); await W(700); await lgOpenShape('ls1'); await W(900); });
add('x league: side games', 2, async () => { switchTab('league'); await W(700); await lgOpenSideGames('ls1', 'lw2'); await W(900); });
add('x league: season summary', 2, async () => { switchTab('league'); await W(700); await lgOpenSummary('ls1'); await W(900); }, { sheet: true });
add('x league: teams', 2, async () => { switchTab('league'); await W(700); await lgOpenTeams('ls1'); await W(900); });

/* ---- trips ---- */
const TS = { 'money': "bgTxOpen('T0','exp')", 'plan': "bgTxPlan('T0')", 'summary': "bgTxSummary('T0')", 'expense list': "bgTxExpList('T0','')", 'who owes': "bgTxWho('T0','all')", 'paid list': "bgTxByStatus('T0','paid')", 'part-paid list': "bgTxByStatus('T0','part')", 'not-paid list': "bgTxByStatus('T0','not')",
  'one player': "bgTxPlayer('T0','m4')", 'player who fronted': "bgTxPlayer('T0','m8')", 'lodging': "bgTxLodging('T0')", 'a stay': "bgTxStayOpen('T0','s1')", 'an expense': "bgTxExpView('T0','e2')", 'edit trip': 'bgTxEdit(BG_TRIPS.list[0])', 'new trip': 'bgTxEdit(null)', 'add expense': "bgTxExpEdit('T0',null,{})",
  'log a payment': "bgTxLogPay('T0','m4')", 'who paid who': "bgTxWhoPaidWho('T0','m8')", 'player dropped out': "bgTxDropout('T0','m5')", 'open spot': "bgSpotSheet({trip:'T0',mid:'m5'})", 'text the group': "bgTxText('T0')", 'categories': "bgTxCatEdit('T0')", 'vehicles': "bgTxFleet('T0')", 'rides to golf': "bgTxRides('T0','2','golf')",
  'airport rides': "bgTxRides('T0','1','airport')", 'edit plan item': "bgTxItemEdit('T0',__fakeDB.trip_plan_items[0])", 'new tee time item': "bgTxItemEdit('T0',null,'tee')", 'new stay': "bgTxStayEdit('T0',null,'lodging')", 'pay handles': "bgTxHdlSheet('T0')", 'trip logo': "bgTripLogoSheet('T0')", 'trip video': "bgTripVideoSheet('T0')",
  'cancel trip': "bgTxCancel('T0')", 'refunds': "bgTxRefunds('T0')", 'itinerary': "bgTxItinerary('T0')", 'people': "bgTxPeople('T0')", 'deadbeats text': "bgTxDeadbeats('T0')", 'link to a tourney': "bgTxLinkSheet('T0')", 'what I owe': "bgTxOweSheet('T0','m0')" };
add('x trips: tab', 2, async () => { await TRIP(); switchTab('trips'); await W(1300); });
add('x trips: home tile', 2, async () => { await TRIP(); switchTab('home'); await W(1300); const e = document.querySelector('.bgtx-home, [class*="bgtx-tile"], #home-trip'); if (e) e.scrollIntoView({ block: 'center' }); await W(300); });
Object.keys(TS).forEach(k => add('x trips: ' + k, 2, new Function('return async () => { await TRIP(); switchTab("trips"); await W(500); const r = ' + TS[k] + '; if (r && r.then) await Promise.race([r, W(1500)]); await W(900); }')()));
add('x trips: album', 2, async () => { await TRIP(); switchTab('trips'); await W(500); tap('.bgph-b'); await W(1000); });

/* ---- admin (Tyler / Kevin only) ---- */
add('x admin: dashboard', 2, async () => { switchTab('admin'); await W(900); openAdminDashboard(); await W(1200); }, { adminTool: true });
add('x admin: code review queue', 2, async () => { switchTab('admin'); await W(700); await openCodeReviewQueue(); await W(1000); }, { adminTool: true });
add('x admin: course requests', 2, async () => { switchTab('admin'); await W(700); await openCourseRequestQueue(); await W(1000); }, { adminTool: true });
add('x admin: green mapping queue', 2, async () => { switchTab('admin'); await W(700); await openGreenMappingQueue(); await W(1000); }, { adminTool: true });
add('x admin: slope queue', 2, async () => { switchTab('admin'); await W(700); await openGreenSlopeQueue(); await W(1000); }, { adminTool: true });
add('x admin: merge players', 2, async () => { switchTab('admin'); await W(700); await openManualMerge(); await W(1000); }, { adminTool: true });
add('x admin: missing-state audit', 2, async () => { switchTab('admin'); await W(700); await openMissingStateAudit(); await W(1000); }, { adminTool: true });
add('x admin: plays panel', 2, async () => { switchTab('admin'); await W(700); openPlaysPanel('all'); await W(1000); }, { adminTool: true });
add('x admin: feedback thread', 2, async () => { switchTab('admin'); await W(700); await bgFbAdminOpen(window.__fakeDB.feedback[0]); await W(1000); }, { adminTool: true });
add('x admin: bottom of the page', 2, async () => { switchTab('admin'); await W(1100); document.querySelectorAll('#panel-admin details:not([open]) > summary').forEach(s => s.click()); await W(500); window.scrollTo(0, document.scrollingElement.scrollHeight); await W(300); }, { adminTool: true });
add('x admin: report a problem (code review)', 2, async () => { openCodeReviewModal({ where: 'qa' }); await W(700); }, { adminTool: true });

/* ---- signed out: the launch gate, sign in, create account, the demo round ---- */
const addOut = (name, open, o) => OUT.push(Object.assign({ name, tier: 2, open, soft: true }, o || {}));
addOut('out: launch gate', async () => { await W(600); }, { fresh: true, sheet: true });
addOut('out: sign-in form', async () => { tap('#auth-modal button, #auth-modal a, #auth-modal [role=button]', /sign in|log in|have an account/i); await W(700); }, { fresh: true, sheet: true });
addOut('out: create account form', async () => { tap('#auth-modal button, #auth-modal a, #auth-modal [role=button]', /create|sign up|new account/i); await W(700); }, { fresh: true, sheet: true });
addOut('out: forgot password', async () => { tap('#auth-modal button, #auth-modal a, #auth-modal [role=button]', /sign in|log in|have an account/i); await W(500); tap('#auth-modal button, #auth-modal a, #auth-modal [role=button]', /forgot/i); await W(700); }, { fresh: true, sheet: true });
addOut('demo: where it lands', async () => { await W(900); }, { fresh: true });
addOut('demo: home', async () => { switchTab('home'); await W(1200); });
addOut('demo: score', async () => { switchTab('score'); await W(1200); });
addOut('demo: leaderboard', async () => { switchTab('board'); await W(1200); });
addOut('demo: map', async () => { try { await gpsView.open({}); } catch (e) {} await W(2200); });
addOut('demo: rounds', async () => { switchTab('rounds'); await W(1200); });
addOut('demo: friends', async () => { switchTab('crew'); await W(1200); });
addOut('demo: stats', async () => { switchTab('stats'); await W(1200); });
addOut('demo: more menu', async () => { bnavOpenMore(); await W(500); });
addOut('demo: profile', async () => { switchTab('profile'); await W(1000); });

/* ---- spectator: a friend's live round I am not in (map + scorecards only; Score does nothing) ---- */
const addSp = (name, open, o) => SPEC.push(Object.assign({ name, tier: 1, open, soft: true }, o || {}));
const spec = async () => { if (!(state.game && state.game.code === 'SPEC1QA')) { await openSpectateGps('SPEC1QA'); for (let i = 0; i < 30; i++) { await new Promise(r => setTimeout(r, 150)); if (document.body.classList.contains('gps-open')) break; } await new Promise(r => setTimeout(r, 900)); } };
const PRE_SPEC = ' const spec = ' + spec.toString() + ';';
addSp('spectate: home (Live now)', async () => { switchTab('home'); await W(1300); });
addSp('spectate: map', async () => { await spec(); await W(500); }, { sheet: true });
addSp('spectate: scorecard', async () => { await spec(); tap('#gps-scorecard'); await W(900); }, { sheet: true });
addSp('spectate: Score button', async () => { await spec(); tap('#gps-score'); await W(900); });
addSp('spectate: leaderboard tab', async () => { await spec(); try { gpsView.close(); } catch (e) {} await W(400); switchTab('board'); await W(1200); });
addSp('spectate: score tab (must not open)', async () => { await spec(); try { gpsView.close(); } catch (e) {} await W(400); switchTab('score'); await W(900); });
addSp('spectate: more menu', async () => { await spec(); try { gpsView.close(); } catch (e) {} await W(400); bnavOpenMore(); await W(500); });

module.exports = { SURFACES: S, SIGNED_OUT: OUT, SPECTATOR: SPEC, PRE: PRE + PRE_SPEC, AFTER_BOOT: null };
