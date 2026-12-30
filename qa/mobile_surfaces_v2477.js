'use strict';
/* mobile_surfaces_v2477.js -- screens built in v2444-v2476 (and openers no earlier list had), on two made-up tourneys played through the real app:
   CUP = five-day, 24-player, two-team "Desert Cup" (days 1-3 finished, 4 live, 5 to come); TRE = "Three Amigos Open", teams of 3 with their own names and logos.
   Same shape as mobile_surfaces.js; every opener is soft. */
const fs = require('fs'), path = require('path');
const S = []; const add = (name, tier, open, o) => S.push(Object.assign({ name, tier, open, soft: true }, o || {}));
let W, T, tap, live, TRIP, CUP, TRE, CD, EV, HUB, OPENALL, F, UID, TRIPC;   // lint only: the real ones come from PRE
const PRE = ' const CUP = "5c255955-0000-4000-8000-00000000a226", TRE = "5c255955-0000-4000-8000-00000000b451"; const CD = n => "cccccccc-0000-4000-8000-00000000000" + n; const F = (id, d, n) => { const D = window.__fakeDB; const ds = D.tournament_days.filter(x => x.tournament_id === id && x.day_number === d)[0]; const g = D.tournament_groups.filter(x => x.day_id === ds.id && x.group_number === n)[0]; return g; };'
  + ' const OPENALL = async (root) => { for (let k = 0; k < 3; k++) { document.querySelectorAll(root + " details:not([open]) > summary").forEach(s => s.click()); document.querySelectorAll(root + " .bg-gt-card:not(.bg-gt-open) .bg-gt-row").forEach(r => r.click()); await new Promise(r => setTimeout(r, 500)); } };'
  + ' const EV = async id => { await bgEventPageOpen({ tid: id, key: "qakey", inApp: true }); await new Promise(r => setTimeout(r, 1900)); };'
  + ' const HUB = async (id, o) => { switchTab("tourneys"); await openT2Home(id, o); await new Promise(r => setTimeout(r, 1900)); };'
  + ' const TRIPC = async () => { await TRIP(); const t = window.__fakeDB.trips[0]; if (t && t.tournament_id !== CUP) { t.tournament_id = CUP; try { await bgTxLoad(true); } catch (e) {} } };';
/* tourney tab + cards */
add('n tourneys tab: cards closed', 2, async () => { switchTab('tourneys'); await W(1500); });
add('n tourneys tab: cup card open', 2, async () => { switchTab('tourneys'); await W(900); window._t2Expanded = new Set([CUP]); try { await renderTourneys(); } catch (e) { try { await loadTournamentsTab(); } catch (x) {} } await W(1700); });
add('n tourneys tab: teams-of-3 card open', 2, async () => { switchTab('tourneys'); await W(900); window._t2Expanded = new Set([TRE]); try { await renderTourneys(); } catch (e) {} await W(1700); });
/* leaderboards */
add('n leaderboard: cup', 2, async () => { switchTab('tourneys'); await openEventLeaderboard(await T(CUP), {}); await W(2200); }, { sheet: true });
add('n leaderboard: cup, all open', 2, async () => { switchTab('tourneys'); await openEventLeaderboard(await T(CUP), {}); await W(2000); await OPENALL('.modal-overlay.show'); }, { sheet: true });
add('n leaderboard: teams of 3', 2, async () => { switchTab('tourneys'); await openEventLeaderboard(await T(TRE), {}); await W(2200); }, { sheet: true });
add('n leaderboard: teams of 3, all open', 2, async () => { switchTab('tourneys'); await openEventLeaderboard(await T(TRE), {}); await W(2000); await OPENALL('.modal-overlay.show'); }, { sheet: true });
add('n score: cup round (day 4, live)', 1, async () => { await live(F(CUP, 4, 2).game_code); window.scrollTo(0, 0); await W(500); });
add('n score: cup round, tiles open', 1, async () => { await live(F(CUP, 4, 2).game_code); await OPENALL('#score-game-tiles'); });
add('n score: teams-of-3 round', 1, async () => { await live(F(TRE, 2, 1).game_code); await OPENALL('#score-game-tiles'); });
add('n board: cup round', 1, async () => { await live(F(CUP, 4, 2).game_code); switchTab('board'); await W(1700); });
add('n board: cup scramble day (finished)', 1, async () => { await openRecent({ code: F(CUP, 1, 4).game_code }); await W(2000); });
add('n board: teams-of-3 round', 1, async () => { await live(F(TRE, 2, 1).game_code); switchTab('board'); await W(1700); });
add('n board: teams-of-3 round, all open', 1, async () => { await live(F(TRE, 2, 1).game_code); switchTab('board'); await W(1500); await OPENALL('#panel-board'); });
add('n gps: cup round', 1, async () => { await live(F(CUP, 4, 2).game_code); try { await gpsView.open({}); } catch (e) {} await W(2500); }, { sheet: true });
/* event page, TV board */
add('n event page: cup', 2, async () => { await EV(CUP); });
add('n event page: cup, all open', 2, async () => { await EV(CUP); await OPENALL('#bgevp'); });
add('n event page: player cards', 2, async () => { await EV(CUP); await bgEvpPlayerCards('Chris Applegate'); await W(900); });
add('n event page: a day of matches', 2, async () => { await EV(CUP); bgEvpCupDaySheet(2); await W(800); });
add('n event page: teams of 3', 2, async () => { await EV(TRE); await OPENALL('#bgevp'); });
add('n TV board: cup', 1, async () => { await bgTvOpen({ t: await T(CUP) }); await W(1500); });
add('n TV board: teams of 3', 1, async () => { await bgTvOpen({ t: await T(TRE) }); await W(1500); });
/* hub, details, summary, setup */
add('n hub: cup', 2, async () => { await HUB(CUP); }, { sheet: true });
add('n hub: teams of 3', 2, async () => { await HUB(TRE); }, { sheet: true });
add('n setup: cup', 2, async () => { await HUB(CUP, { edit: true }); }, { sheet: true });
add('n setup: teams of 3', 2, async () => { await HUB(TRE, { edit: true }); }, { sheet: true });
add('n summary: cup', 2, async () => { await openT2Summary(await T(CUP)); await W(1900); }, { sheet: true });
add('n summary: teams of 3', 2, async () => { await openT2Summary(await T(TRE)); await W(1900); }, { sheet: true });
add('n teams: tap a player then a team', 2, async () => { switchTab('tourneys'); await openT2TeamsSheet(await T(CUP)); await W(900); }, { sheet: true });
add('n teams: names & logos (two teams)', 2, async () => { await HUB(CUP, { edit: true }); await T(CUP); openT2TeamNamesEditor(); await W(800); });
add('n teams: names & logos (groups)', 2, async () => { await HUB(TRE, { edit: true }); await bgGroupTeamsSheet(await T(TRE), 1); await W(900); });
add('n teams: group logo picker', 2, async () => { switchTab('tourneys'); await bgGroupTeamsSheet(await T(TRE), 1); await W(700); tap('.bg-gtm-l'); await W(900); });
add('n groups screen: cup day 5', 2, async () => { await HUB(CUP, { edit: true }); await openT2Carts(5, CD(5)); await W(1200); }, { sheet: true });
add('n groups screen: teams of 3', 2, async () => { await HUB(TRE, { edit: true }); await openT2Carts(1, F(TRE, 1, 1).day_id); await W(1200); }, { sheet: true });
add('n matches: cup day 5', 2, async () => { switchTab('tourneys'); await openT2MatchesSheet(await T(CUP), 5, CD(5)); await W(1000); });
add('n match type: cup day 5', 2, async () => { switchTab('tourneys'); await openT2MatchTypeSheet(await T(CUP), 5); await W(900); });
add('n day setup: cup day 5', 2, async () => { await HUB(CUP, { edit: true }); await openT2DayConfig(5); await W(1500); });
add('n day off sheet', 2, async () => { switchTab('tourneys'); Promise.resolve(bgDayOffSheet({ tid: CUP, tday: 5 })).catch(() => {}); await W(1200); });
add('n confirmation / tee times: cup day 5', 2, async () => { await HUB(CUP, { edit: true }); await openT2TeeTimes(5, CD(5)); await W(1000); });
add('n delete round: whole tourney or this round', 2, async () => { switchTab('rounds'); await W(1000); const c = F(TRE, 1, 1).game_code; const f = [...document.querySelectorAll('#panel-rounds [onclick*="' + c + '"]')]; if (window.deleteRecentRound) { Promise.resolve(deleteRecentRound(c)).catch(() => {}); } else if (f.length) { f[f.length - 1].click(); } await W(1200); });
add('n round details: scheduled tourney', 2, async () => { switchTab('rounds'); await W(1300); tap('#panel-rounds button, #panel-rounds [role=button]', /^\s*details/i); await W(900); });
/* pool editors no list had */
add('n pools: long putt', 2, async () => { openTourneyLongPuttConfig(await T(CUP), () => {}); await W(700); }, { sheet: true });
add('n pools: skins', 2, async () => { openTourneySkinsConfig(await T(CUP), () => {}); await W(700); }, { sheet: true });
add('n pools: nassau', 2, async () => { openTourneyNassauConfig(await T(CUP), () => {}); await W(700); }, { sheet: true });
add('n pools: side pots', 2, async () => { openTourneySidePotsConfig(await T(CUP), () => {}); await W(700); }, { sheet: true });
add('n pools: scramble', 2, async () => { openTourneyScrambleConfig(await T(CUP), () => {}); await W(700); }, { sheet: true });
add('n pools: best ball', 2, async () => { openTourneyBestBallConfig(await T(CUP), () => {}); await W(700); }, { sheet: true });
add('n pools: admins picker', 2, async () => { await HUB(CUP, { edit: true }); await openT2AdminPicker(); await W(900); });
add('n classic game form', 2, async () => { openTourneyModal(null, {}); await W(800); }, { sheet: true });
add('n captain reminder', 2, async () => { const t = await T(CUP); showCaptainReminder(t, F(CUP, 4, 2)); await W(700); });
/* trips on the cup */
add('n trip: flights, every player', 2, async () => { await TRIPC(); switchTab('trips'); await W(500); bgTxFlights('T0'); await W(900); });
add('n trip: one player\'s flights', 2, async () => { await TRIPC(); switchTab('trips'); await W(500); bgTxFlightsOf('T0', 'm4'); await W(900); });
add('n trip: itinerary with Back', 2, async () => { await TRIPC(); switchTab('trips'); await W(500); bgTxSummary('T0'); await W(700); await bgTxItinerary('T0'); await W(1600); });
add('n trip: tourney tab', 2, async () => { await TRIPC(); switchTab('trips'); await W(500); await bgTripForTourneyOpen(await T(CUP)); await W(1200); });
add('n score: 11\'s sheet', 1, async () => { await live(); try { bgElevensSheetOpen(3); } catch (e) {} await W(700); });
add('n home: with the tourneys', 2, async () => { switchTab('home'); await W(1600); });
add('n rounds: with the tourneys', 2, async () => { switchTab('rounds'); await W(1600); });
add('n league carts', 2, async () => { switchTab('league'); await W(700); await lgOpenCarts('ls1', 'lw2', {}); await W(1000); }, { sheet: true });
add('n roster clean-up', 2, async () => { switchTab('crew'); await W(600); await openRosterCleanup(); await W(1200); }, { sheet: true });
add('n picker: two players called Chris', 2, async () => { switchTab('tourneys'); await T(CUP); await openT2RosterPicker(CUP); await W(1000); });

/* the seed: appended to the fake cloud. Dates are moved so that day 4 of the cup is today. */
const fx = JSON.parse(fs.readFileSync(path.join(__dirname, 'fixtures', 'screens_v2477_cup.json'), 'utf8'));
const SEED = '\n;(function () { try { var FX = ' + JSON.stringify(fx).replace(/<\//g, '<\\/') + ', DB = window.__fakeDB; if (!DB) return; var day = function (n) { var d = new Date(Date.now() + n * 864e5); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };'
  + ' var s = JSON.stringify([FX.cup, FX.three]); for (var i = 1; i <= 5; i++) s = s.split("2031-01-0" + i).join(day(i - 4)); var role = localStorage.getItem("__qa_role") || "admin", U1 = "11111111-1111-4111-8111-111111111111", UK = "22222222-2222-4222-8222-222222222222"; var skew = Date.now() - FX.now;'
  + ' JSON.parse(s).forEach(function (B) { Object.keys(B).forEach(function (k) { B[k].forEach(function (r) { if (k === "tournaments" && (role === "player" || role === "spectator")) r.commissioner_id = UK; if (k === "games" && r.data && r.data.t2) { ["createdAt", "updatedAt", "finishedAt"].forEach(function (f) { if (r.data[f]) r.data[f] += skew; }); var d = Number(r.data.t2.day) || 1; if (B.tournaments[0].num_days === 5 && r.data.finishedAt) { r.data.createdAt -= (4 - d) * 864e5; r.data.finishedAt -= (4 - d) * 864e5; } if (role === "player" || role === "spectator") { r.data.createdBy = UK; r.owner_uid = UK; r.data.t2.managerIds = [UK]; } } DB[k].push(r); }); }); });'
  + ' var c = window.__fakeClient, o = c.rpc; c.rpc = function (n, a) { if (n === "bg_rounds_by_tourney" || n === "bg_field_rounds") { var q = o.call(this, n, a), th = q.then.bind(q); q.then = function (res, rej) { return th(function (r) { if (r && Array.isArray(r.data)) r = Object.assign({}, r, { data: r.data.filter(function (x) { return x.data && x.data.t2 && x.data.t2.tournamentId === a.p_tid; }) }); return res ? res(r) : r; }, rej); }; return q; } return o.apply(this, arguments); }; window.__qaSeed2477 = true; } catch (e) { window.__qaSeedErr2477 = String(e && e.stack || e); } })();';
module.exports = { SURFACES: S, PRE, SEED };
