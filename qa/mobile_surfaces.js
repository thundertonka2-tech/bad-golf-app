'use strict';
/* Every screen / sheet / modal / picker the mobile audit visits. `open` runs IN the page (helpers from PRE).
   tier 1 = on-the-course screens (Score, GPS, scorecard, game tiles) -> also audited in landscape.
   sheet:true = an overlay is expected on top (rule 6 applies and its absence is reported).
   soft:true  = the opener depends on data that may not be there; "did not open" is a note, not a failure. */
const T1 = 'aaaaaaaa-0000-4000-8000-000000000001', T2 = 'aaaaaaaa-0000-4000-8000-000000000002';
const live = async (code) => { code = code || 'MOB5QA'; if (!(state.game && state.game.code === code && !state.viewOnlyMode)) { await openRecent({ code }); await new Promise(r => setTimeout(r, 1300)); } try { switchTab('score'); } catch (e) {} await new Promise(r => setTimeout(r, 500)); };
const gps = async (code) => { await live(code); try { await gpsView.open({}); } catch (e) {} for (let i = 0; i < 40; i++) { await new Promise(r => setTimeout(r, 150)); const l = document.getElementById('gps-loading'); if (l && !l.classList.contains('show') && document.body.classList.contains('gps-open')) break; } await new Promise(r => setTimeout(r, 700)); };
const tap = (sel, re) => { const list = [...document.querySelectorAll(sel)].filter(e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; }); const b = re ? list.find(x => re.test((x.innerText || '') + ' ' + (x.getAttribute('aria-label') || '') + ' ' + (x.getAttribute('onclick') || '') + ' ' + (x.id || ''))) : list[0]; if (b) { b.scrollIntoView({ block: 'center' }); b.click(); return true; } return false; };
const newRound = async (noCourse) => { switchTab('home'); document.getElementById('btn-new-game').click(); await new Promise(r => setTimeout(r, 1500)); if (!noCourse) { try { selectCourseById('buffalo-creek'); } catch (e) {} try { setupHideCoursePicker(); } catch (e) {} } await new Promise(r => setTimeout(r, 1000)); };
const S = [];
const add = (name, tier, open, o) => S.push(Object.assign({ name, tier, open }, o || {}));
const PRE = 'const W = ms => new Promise(r => setTimeout(r, ms)); const T1 = "' + T1 + '", T2 = "' + T2 + '"; const live = ' + live.toString() + '; const gps = ' + gps.toString() + '; const tap = ' + tap.toString() + '; const newRound = ' + newRound.toString() + ';';
let W; // (declared so the functions below lint; the real W comes from PRE inside the page)

/* ---- on the course: Score ---- */
add('score: live round, 5 players', 1, async () => { await live(); window.scrollTo(0, 0); });
add('score: score-entry area', 1, async () => { await live(); const e = document.querySelector('#panel-score .score-grid, #panel-score .bg-ss-card, #score-entry, #panel-score .score-stepper'); if (e) e.scrollIntoView({ block: 'center' }); await W(200); });
add('score: game tiles all open', 1, async () => { await live(); document.querySelectorAll('#score-game-tiles .bg-gt-card:not(.bg-gt-open) .bg-gt-row').forEach(r => r.click()); await W(600); const t = document.getElementById('score-game-tiles'); if (t) t.scrollIntoView(); });
add('score: bottom of the page', 1, async () => { await live(); window.scrollTo(0, document.scrollingElement.scrollHeight); await W(300); });
add('score: hole 1, nothing entered', 1, async () => { await live('SCHD1QA'); });
add('score: edit scores card', 1, async () => { await live(); try { await openScoreEditCard(); } catch (e) {} await W(600); }, { sheet: true });
add('score: closest to the pin', 1, async () => { await live(); state.currentHole = 8; try { renderScoreEntry(); } catch (e) {} await W(500); tap('#panel-score button, #panel-score [role=button], #panel-score [onclick]', /closest|ctp|who.s closest/i); await W(700); }, { soft: true });
add('score: wolf pick sheet', 1, async () => { await live('LIVE1QA'); state.currentHole = 8; try { renderScoreEntry(); } catch (e) {} await W(400); try { openWolfPickModal(state.game.players[0].id, 8); } catch (e) {} await W(500); }, { sheet: true });
add('score: huckle sheet', 1, async () => { await live(); try { openHuckleModal(state.game.players.slice(1, 3).map(p => p.id)); } catch (e) {} await W(500); }, { sheet: true, soft: true });
add('score: banker hole', 1, async () => { await live(); state.currentHole = 12; try { renderScoreEntry(); } catch (e) {} await W(500); const b = document.getElementById('banker-player-bets'); if (b) b.scrollIntoView({ block: 'start' }); await W(300); });
add('score: finish round question', 1, async () => { await live(); try { bgFinishRoundFlow(); } catch (e) {} await W(900); }, { sheet: true });
add('score: game help popover', 1, async () => { await live(); try { openGameHelpPopover('skins', document.querySelector('#score-game-tiles .bg-gt-card')); } catch (e) {} await W(400); }, { soft: true });
add('score: tournament group round', 1, async () => { await live('EVT1QA'); window.scrollTo(0, 0); });
add('score: tournament round, tiles open', 1, async () => { await live('EVT1QA'); document.querySelectorAll('#score-game-tiles .bg-gt-card:not(.bg-gt-open) .bg-gt-row').forEach(r => r.click()); await W(600); const t = document.getElementById('score-game-tiles'); if (t) t.scrollIntoView(); });
/* ---- on the course: GPS ---- */
add('gps: map', 1, async () => { await gps(); }, { sheet: true });
add('gps: scorecard', 1, async () => { await gps(); tap('#gps-scorecard'); await W(900); }, { sheet: true });
add('gps: Score button (back to score entry)', 1, async () => { await gps(); tap('#gps-score'); await W(900); });
add('gps: hole picker', 1, async () => { await gps(); tap('#gps-hole-flank'); await W(700); }, { sheet: true });
add('gps: game settings', 1, async () => { await gps(); tap('#gps-settings'); await W(900); });
add('gps: my clubs', 1, async () => { await gps(); tap('#gps-clubs'); await W(900); });
add('gps: track shot', 1, async () => { await gps(); tap('#gps-track'); await W(700); }, { sheet: true });
add('gps: location turned off', 1, async () => { window.__qaGeoDeny = true; await gps(); await W(600); }, { sheet: true, fresh: true });
add('gps: tournament round', 1, async () => { await gps('EVT1QA'); }, { sheet: true });
add('gps: tournament scorecard', 1, async () => { await gps('EVT1QA'); tap('#gps-scorecard'); await W(900); }, { sheet: true });
/* ---- on the course: leaderboard / results ---- */
add('board: live leaderboard', 1, async () => { await live(); switchTab('board'); await W(1200); window.scrollTo(0, 0); });
add('board: live, game tiles open', 1, async () => { await live(); switchTab('board'); await W(1000); document.querySelectorAll('#panel-board .bg-gt-card:not(.bg-gt-open) .bg-gt-row').forEach(r => r.click()); await W(500); const t = document.getElementById('game-tiles-list'); if (t) t.scrollIntoView(); });
add('board: live, bottom', 1, async () => { await live(); switchTab('board'); await W(1000); window.scrollTo(0, document.scrollingElement.scrollHeight); await W(300); });
add('board: finished round results', 1, async () => { await openRecent({ code: 'FIN1QA' }); await W(1800); window.scrollTo(0, 0); });
add('board: finished, scorecards open', 1, async () => { await openRecent({ code: 'FIN1QA' }); await W(1500); document.querySelectorAll('#panel-board .bg-ss-card:not(.bg-ss-open) .bg-ss-hd, #panel-board details:not([open]) > summary').forEach(r => r.click()); await W(500); });
add('board: unit totals breakdown', 1, async () => { await openRecent({ code: 'FIN1QA' }); await W(1300); try { await openBetsBreakdownScreen(state.game, 'total'); } catch (e) {} await W(800); }, { sheet: true });
add('board: tournament round', 1, async () => { await live('EVT1QA'); switchTab('board'); await W(1500); });

/* ---- everyday ---- */
add('home', 2, async () => { switchTab('home'); await W(1300); window.scrollTo(0, 0); });
add('home: middle', 2, async () => { switchTab('home'); await W(1000); window.scrollTo(0, document.scrollingElement.scrollHeight / 2); await W(300); });
add('home: bottom', 2, async () => { switchTab('home'); await W(1000); window.scrollTo(0, document.scrollingElement.scrollHeight); await W(300); });
add('home: message board', 2, async () => { switchTab('home'); await W(1000); const b = document.getElementById('home-board'); if (b) b.scrollIntoView({ block: 'center' }); await W(300); });
add('home: message board reply box', 2, async () => { switchTab('home'); await W(1000); const b = document.getElementById('home-board'); if (b) b.scrollIntoView({ block: 'center' }); tap('#home-board .bd-reply'); await W(400); });
add('home: round invite', 2, async () => { switchTab('home'); const m = document.getElementById('incoming-invite-modal'); if (m) m.classList.add('show'); await W(300); }, { sheet: true });
add('home: friend request', 2, async () => { switchTab('home'); const m = document.getElementById('friend-request-modal'); if (m) m.classList.add('show'); await W(300); }, { sheet: true });
add('more menu', 2, async () => { bnavOpenMore(); await W(500); }, { sheet: true });
add('inbox', 2, async () => { await bgOpenInbox(); await W(1000); }, { sheet: true });
add('rounds', 2, async () => { switchTab('rounds'); await W(1500); window.scrollTo(0, 0); });
add('rounds: bottom of list', 2, async () => { switchTab('rounds'); await W(1500); window.scrollTo(0, document.scrollingElement.scrollHeight); await W(400); });
add('rounds: enter a past round', 2, async () => { switchTab('rounds'); await W(500); await openPastRoundModal(); await W(800); }, { sheet: true });
add('rounds: round details', 2, async () => { switchTab('rounds'); await W(1300); tap('#panel-rounds button, #panel-rounds [role=button]', /^\s*details/i); await W(700); }, { sheet: true, soft: true });
add('rounds: round card (past round)', 2, async () => { switchTab('rounds'); await W(1300); try { await openRoundBetsSheet('FIN1QA', 'Buffalo Creek Golf Club'); } catch (e) {} await W(1200); }, { sheet: true, soft: true });
add('new round: setup', 2, async () => { await newRound(); window.scrollTo(0, 0); }, { nolive: true });
add('new round: games list', 2, async () => { await newRound(); const g = document.querySelector('#panel-setup .bet-section, #games-section, #panel-setup .game-toggle'); if (g) g.scrollIntoView({ block: 'start' }); await W(300); }, { nolive: true });
add('new round: bottom', 2, async () => { await newRound(); window.scrollTo(0, document.scrollingElement.scrollHeight); await W(300); }, { nolive: true });
add('new round: add players from friends', 2, async () => { await newRound(); try { await openRosterPicker(); } catch (e) {} await W(900); }, { sheet: true, nolive: true });
add('new round: course picker', 2, async () => { await newRound(true); }, { nolive: true });
add('active round question', 2, async () => { await live(); switchTab('home'); document.getElementById('btn-new-game').click(); await W(800); }, { sheet: true });
add('setup: edit live round', 2, async () => { await live(); switchTab('setup'); await W(1200); window.scrollTo(0, 0); });
add('post an open round', 2, async () => { switchTab('home'); try { await openPostOpenRound(); } catch (e) {} await W(700); }, { sheet: true, soft: true });
add('profile', 2, async () => { switchTab('profile'); await W(1300); window.scrollTo(0, 0); });
add('profile: settings opened', 2, async () => { switchTab('profile'); await W(1000); document.querySelectorAll('#panel-profile details:not([open]) > summary').forEach(s => s.click()); await W(500); const d = document.getElementById('crew-prefs-card'); if (d) d.scrollIntoView(); });
add('profile: my clubs', 2, async () => { switchTab('profile'); await W(1000); const d = document.getElementById('clubs-details'); if (d) { d.open = true; d.scrollIntoView(); } await W(400); });
add('profile: edit', 2, async () => { switchTab('profile'); openEditProfile(); await W(1300); }, { sheet: true });
add('profile: edit my name', 2, async () => { try { await openEditMyName(); } catch (e) { document.getElementById('edit-name-modal').classList.add('show'); } await W(500); }, { sheet: true });
add('profile: picture picker', 2, async () => { switchTab('profile'); openEditProfile(); await W(1000); tap('#edit-profile-modal button, #edit-profile-modal [role=button], #edit-profile-modal [onclick]', /avatar|character|choose a picture|pick/i); await W(900); }, { sheet: true });
add('profile: home course picker', 2, async () => { switchTab('profile'); await W(600); try { await openHomeCoursePicker({}); } catch (e) {} await W(900); }, { sheet: true, soft: true });
add('friends', 2, async () => { switchTab('crew'); await W(1500); window.scrollTo(0, 0); });
add('friends: bottom of list', 2, async () => { switchTab('crew'); await W(1500); window.scrollTo(0, document.scrollingElement.scrollHeight); await W(300); });
add('friends: a friend\'s profile', 2, async () => { switchTab('crew'); await W(700); await openCrewProfile('Kevin Wells'); await W(1200); }, { sheet: true });
add('friends: add a friend', 2, async () => { switchTab('crew'); await W(500); try { await openAddFriend(); } catch (e) {} await W(800); }, { sheet: true });
add('friends: invite friends', 2, async () => { switchTab('crew'); await W(500); try { await openInviteFriends(); } catch (e) {} await W(800); }, { sheet: true });
add('stats', 2, async () => { switchTab('stats'); await W(1500); window.scrollTo(0, 0); });
add('stats: everything opened', 2, async () => { switchTab('stats'); await W(1300); document.querySelectorAll('#panel-stats details:not([open]) > summary').forEach(s => s.click()); await W(600); const d = document.getElementById('stats-hcphist-card'); if (d) d.scrollIntoView(); });
add('stats: bottom', 2, async () => { switchTab('stats'); await W(1300); window.scrollTo(0, document.scrollingElement.scrollHeight); await W(300); });
add('stats: rounds behind a number', 2, async () => { switchTab('stats'); await W(1000); try { await openStatRounds('IDrive Bombs', 'rounds'); } catch (e) {} await W(900); }, { sheet: true, soft: true });
add('badges', 2, async () => { switchTab('badges'); await W(1300); });
add('badges: one badge', 2, async () => { switchTab('badges'); await W(1000); tap('#badges-body .bdg-coin, #badges-body [onclick*="bgOpenBadge"], #badges-body button'); await W(700); }, { sheet: true, soft: true });
add('tee times', 2, async () => { switchTab('times'); await W(1300); });
add('tee times: add', 2, async () => { switchTab('times'); await W(900); try { timesOpenAdd(); } catch (e) {} await W(700); }, { sheet: true, soft: true });
add('courses', 2, async () => { switchTab('courses'); await W(1500); });
add('courses: course page', 2, async () => { switchTab('courses'); await W(900); try { await openCourseDetail('buffalo-creek'); } catch (e) {} await W(1200); }, { soft: true, adminTool: true });   // Tyler / Kevin's course work sheet: the tap-size rule is not enforced on admin tools
add('courses: add a course', 2, async () => { switchTab('courses'); await W(600); try { openAddCourseModal(); } catch (e) {} await W(600); }, { sheet: true });
add('courses: request a course', 2, async () => { switchTab('courses'); await W(600); try { openCourseRequestModal('missing', 'Rockwall Golf & Athletic Club'); } catch (e) {} await W(600); }, { sheet: true, soft: true });
add('games guide', 2, async () => { switchTab('bets'); await W(1300); });
add('admin', 2, async () => { switchTab('admin'); await W(1300); });
add('about', 2, async () => { const m = document.getElementById('about-modal'); if (m) m.classList.add('show'); await W(400); }, { sheet: true });
add('send feedback', 2, async () => { try { openImproveModal(); } catch (e) {} await W(500); }, { sheet: true });
add('contact', 2, async () => { try { openContactModal(); } catch (e) {} await W(500); }, { sheet: true });
add('pro info', 2, async () => { try { openProInfo(true); } catch (e) {} await W(500); }, { sheet: true, soft: true });
add('switch kit', 2, async () => { try { await openSwitchKitModal(); } catch (e) {} await W(600); }, { sheet: true, soft: true });
add('confirm dialog', 2, async () => { uiConfirm('Delete this round? This cannot be undone and every player in the group loses it from their phone too.', { okText: 'Delete round', cancelText: 'Keep it', title: 'Delete round' }); await W(400); }, { sheet: true });
add('type-in dialog (guest name)', 2, async () => { uiPrompt('Guest name', { placeholder: 'First and last name' }); await W(400); }, { sheet: true });
add('sign-in screen', 2, async () => { const m = document.getElementById('auth-modal'); if (m) m.classList.add('show'); await W(400); }, { sheet: true });

/* ---- tournaments ---- */
add('tourneys', 2, async () => { switchTab('tourneys'); await W(1500); });
add('tourney: create', 2, async () => { switchTab('tourneys'); openT2Create(); await W(1300); }, { sheet: true });
add('tourney: hub (live, 3 groups)', 2, async () => { switchTab('tourneys'); await openT2Home(T1); await W(2000); }, { sheet: true });
add('tourney: setup wizard', 2, async () => { switchTab('tourneys'); await openT2Home(T1, { edit: true }); await W(2000); }, { sheet: true });
add('tourney: configure a day', 2, async () => { switchTab('tourneys'); await openT2Home(T1, { edit: true }); await W(1300); await openT2DayConfig(2); await W(1300); });
add('tourney: leaderboard', 2, async () => { switchTab('tourneys'); const t = await t2Get(T1); await openEventLeaderboard(t, {}); await W(2000); }, { sheet: true });
add('tourney: carts', 2, async () => { switchTab('tourneys'); await openT2Home(T1, { edit: true }); await W(1000); await openT2Carts(2, 'dddddddd-0000-4000-8000-000000000002'); await W(1000); }, { sheet: true });
add('tourney: tee times', 2, async () => { switchTab('tourneys'); await openT2Home(T1, { edit: true }); await W(1000); try { await openT2TeeTimes(2, 'dddddddd-0000-4000-8000-000000000002'); } catch (e) {} await W(1000); }, { sheet: true, soft: true });
add('tourney: invite sheet', 2, async () => { switchTab('tourneys'); await openT2Home(T1, { edit: true }); await W(1000); try { await openT2InviteSheet(); } catch (e) {} await W(900); }, { sheet: true, soft: true });
add('tourney: add a player', 2, async () => { switchTab('tourneys'); await openT2Home(T1, { edit: true }); await W(1000); try { openT2AddPlayer(T1); } catch (e) {} await W(900); }, { sheet: true, soft: true });
add('tourney: handicaps', 2, async () => { switchTab('tourneys'); const t = await t2Get(T1); try { await openT2HcpEditor(t); } catch (e) {} await W(1000); }, { sheet: true, soft: true });
add('tourney: admin hub', 2, async () => { switchTab('tourneys'); await openT2Home(T1, { edit: true }); await W(1000); try { await openT2AdminHub(); } catch (e) {} await W(900); }, { sheet: true, soft: true });
add('tourney: event page', 2, async () => { const t = await t2Get(T1); await openT2EventPage(t); await W(1800); }, { sheet: true });
add('tourney: summary', 2, async () => { const t = await t2Get(T1); await openT2Summary(t); await W(1800); }, { sheet: true });
add('tourney: printables', 2, async () => { const t = await t2Get(T1); try { await openT2Printables(t); } catch (e) {} await W(1000); }, { sheet: true, soft: true });
add('tourney: one-day (someone else\'s)', 2, async () => { switchTab('tourneys'); await openT2Home(T2); await W(2000); }, { sheet: true });
add('tourney: group round view', 2, async () => { switchTab('tourneys'); try { await openT2Round('EVT2QA'); } catch (e) {} await W(1800); }, { soft: true });

/* ---- leagues ---- */
add('league', 2, async () => { switchTab('league'); await W(1500); });
add('league: create', 2, async () => { switchTab('league'); lgOpenCreate(); await W(1300); });
add('league: season', 2, async () => { switchTab('league'); await W(800); await lgOpenSeason('ls1'); await W(1500); });
add('league: week', 2, async () => { switchTab('league'); await W(800); await lgOpenWeek('ls1', 'lw2'); await W(1500); });
add('league: standings', 2, async () => { switchTab('league'); await W(800); await lgOpenStandings('ls1'); await W(1500); });
add('league: settings', 2, async () => { switchTab('league'); await W(800); await lgOpenSettings('ls1'); await W(1500); });
add('league: schedule', 2, async () => { switchTab('league'); await W(800); await lgOpenSchedule('ls1'); await W(1500); });
add('league: money', 2, async () => { switchTab('league'); await W(800); await lgOpenMoney('ls1'); await W(1500); });

/* Put everything back to a clean Home between surfaces (no reload). */
const RESET = async () => {
  try { if (document.body.classList.contains('gps-open')) gpsView.close(); } catch (e) {}
  for (let i = 0; i < 10; i++) { let d = false; try { d = bgDismissTop(); } catch (e) {} if (!d) break; await new Promise(r => setTimeout(r, 60)); }
  try { document.querySelectorAll('.modal-overlay.show').forEach(m => m.classList.remove('show')); } catch (e) {}
  try { bnavCloseMore(); } catch (e) {}
  try { [...document.body.children].forEach(el => { if (!el.hasAttribute('data-qa-boot') && (el.tagName === 'DIV') && getComputedStyle(el).position === 'fixed' && el.id !== 'toast' && !/toast|bnav|bottom-nav|gps-overlay/.test(el.id + ' ' + el.className)) el.remove(); }); } catch (e) {}
  try { document.documentElement.classList.remove('bg-modal-lock'); document.body.classList.remove('bg-modal-lock'); } catch (e) {}
  try { if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); } catch (e) {}
  try { switchTab('home'); } catch (e) {}
  window.scrollTo(0, 0); await new Promise(r => setTimeout(r, 250));
};
const MARK_BOOT = () => { [...document.body.children].forEach(el => el.setAttribute('data-qa-boot', '1')); };
module.exports = { SURFACES: S, PRE, RESET, MARK_BOOT, T1, T2 };
