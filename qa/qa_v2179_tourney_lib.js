// qa/qa_v2179_tourney_lib.js -- shared harness for the v2179 overnight tournament QA (area: tourney).
// Builds synthetic events the way t2ResyncLaunchedGroupsForDay builds a launched cart (t2RemapGamesToGroup on the
// day's games, field stamps, group bets), stubs the cloud, and scrapes every units surface so the tests can compare.
const { chromium } = require('playwright'), path = require('path'), fs = require('fs');

const PARS = [4, 4, 5, 3, 4, 4, 4, 3, 4, 4, 4, 3, 4, 5, 4, 5, 3, 4];
const SIS = [9, 11, 3, 15, 13, 1, 7, 17, 5, 8, 10, 18, 14, 12, 6, 4, 16, 2];

// deterministic gross scores: seed by name so every run is the same
function grossFor(name, hcp, seed) {
  let h = 2166136261 ^ (seed || 0); for (const c of String(name)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); }
  const rnd = () => { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; return ((h >>> 0) % 10000) / 10000; };
  return PARS.map((par, i) => { const r = rnd(); const extraP = hcp / 18; let d = 0;
    if (r < 0.06) d = -1; else if (r < 0.06 + 0.5 * (1 - extraP * 0.5)) d = 0; else if (r < 0.93) d = 1; else d = 2;
    if (hcp > 15 && rnd() < 0.3) d += 1; return Math.max(2, par + d); });
}

// spec -> { T, rows, evPlayers } (all JSON); the page-side part (remap) runs in __qaBuild below
function specToJson(spec) { return JSON.parse(JSON.stringify(spec)); }

// Runs IN THE PAGE. Builds the launched cards from the spec with the app's own remap.
function pageBuild(spec) {
  const PARS = spec.pars, SIS = spec.sis;
  const TID = spec.id || 'T-qa';
  const T = { id: TID, name: spec.name, num_days: spec.numDays || Object.keys(spec.days).length, status: 'active', settings: JSON.parse(JSON.stringify(spec.settings || {})), commissioner_id: 'u0', created_by: 'u0' };
  T.settings.type = T.settings.type || (T.num_days > 1 ? 'multi' : 'oneday');
  const evPlayers = []; const seen = {};
  const rows = []; const groupsDb = []; const membersDb = [];
  Object.keys(spec.days).forEach(dn => {
    const day = Number(dn); const D = spec.days[dn];
    const dayCfg = (T.settings.dayGames && T.settings.dayGames[day]) || null;
    D.groups.forEach((G, gi) => {
      const gnum = G.n || (gi + 1);
      const code = G.code || ('Q' + day + 'G' + gnum + 'X');
      const gid = 'G' + day + '_' + gnum;
      groupsDb.push({ id: gid, day_id: 'D' + day, group_number: gnum, game_code: G.stage === 'unlaunched' ? null : code });
      const players = G.players.map((p, i) => {
        const k = p.name; if (!seen[k]) { seen[k] = 'TP-' + (evPlayers.length + 1); evPlayers.push({ id: seen[k], display_name: p.name, handicap: p.hcp, team: p.team || null, user_id: null }); }
        membersDb.push({ id: 'M-' + day + '-' + seen[k], group_id: gid, tournament_player_id: seen[k], slot: i + 1, team: p.team || null });
        return { id: 'd' + day + 'g' + gnum + String.fromCharCode(97 + i), name: p.name, hcp: p.hcp, teeLabel: 'Blue' };
      });
      if (G.stage === 'unlaunched') return;
      const gp = players.map((p, i) => Object.assign({}, p, { _team: G.players[i].team || undefined }));
      const keys = ['A', 'B'];
      const Aids = gp.filter(p => p._team === 'A').map(p => p.id), Bids = gp.filter(p => p._team === 'B').map(p => p.id);
      let games = {};
      if (dayCfg) {
        games = t2RemapGamesToGroup(dayCfg, gp, Aids, Bids, keys);
        if (games.stableford) { games.stableford._t2field = true; games.stableford._t2fieldCount = _t2FieldCountFor(dayCfg.stableford, evPlayers); }
        if (!_t2ApplyFieldGreenie(games, dayCfg) && games.ctp) { games.ctp.fieldOnly = true; }
        if (games.quota) { games.quota._t2field = true; games.quota._t2fieldCount = _t2FieldCountFor(dayCfg.quota, evPlayers); }
        if (games.teamQuota) { games.teamQuota._t2field = true; games.teamQuota._t2fieldCount = evPlayers.length; }
      }
      if (T.settings.tourneyLongPutt && T.settings.tourneyLongPutt.on && !games.longPutt) games.longPutt = { value: 0, fieldOnly: true };   // as t2LaunchDayRounds
      const g = { code: code, course: 'Buffalo Creek Golf Club', courseId: 'buffalo-creek', pars: PARS.slice(), sis: SIS.slice(),
        hcpRules: { pct: 100, set: true, basis: 'full', hcp18: false, holes: 18, noHandicaps: false, noPar3Strokes: false },
        t2: { day: day, name: spec.name, group: gnum, format: (T.settings.format || 'stroke'), dayGameKeys: Object.keys(games), tournamentId: TID },
        players: players, scores: {}, games: games, ctpData: {}, createdAt: 1700000000000 + day * 1000 + gnum };
      const ggCfg = T.settings.groupGames && T.settings.groupGames[gid];
      if (ggCfg && Object.keys(ggCfg).length) { const r = t2RemapGamesToGroup(ggCfg, gp, Aids, Bids, keys); if (r && Object.keys(r).length) g.groupGames = r; }
      const thru = G.stage === 'done' ? 18 : (G.stage === 'none' ? 0 : (typeof G.stage === 'number' ? G.stage : (/^thru(\d+)$/.exec(G.stage || '') || [0, 18])[1] * 1));
      players.forEach((p, i) => { const src = G.players[i]; const gross = src.gross || spec.gross[src.name + '#' + day];
        g.scores[p.id] = gross.map((s, h) => h < thru ? s : null); });
      if (G.ctp) Object.keys(G.ctp).forEach(h => { const c = G.ctp[h]; const p = players.find(x => x.name === c.name); g.ctpData[h] = { ft: c.ft, in: c.in || 0, pid: p ? p.id : null }; });
      if (G.lp) { const p = players.find(x => x.name === G.lp.name); g.longPuttData = { ft: G.lp.ft, in: G.lp.in || 0, pid: p ? p.id : null }; }
      if (G.extra) Object.assign(g, G.extra);
      if (G.stage === 'done') g.finishedAt = 1796250000000 + gnum;
      rows.push({ code: code, data: g, updated_at: '2026-12-02T20:00:00Z' });
    });
  });
  if (!T.settings.startDate) T.settings.startDate = '2026-12-02';
  const dayNums = {}; Object.keys(spec.days).forEach(d => { dayNums[d] = 1; });
  return { T: T, rows: rows, evPlayers: evPlayers, groupsDb: groupsDb, membersDb: membersDb, dayNums: dayNums };
}

// Runs IN THE PAGE: stub the cloud for this event.
function pageInstall(E, myId) {
  window.__QA = E;
  const T = E.T, rows = E.rows;
  const clone = x => JSON.parse(JSON.stringify(x));
  saveGame = async (g) => { const r = rows.find(x => x.code === g.code); if (r) r.data = g; return true; };
  t2Get = async () => T; t2GetX = async () => ({ ok: true, data: T }); t2GetPlayers = async () => E.evPlayers.slice();
  t2GetRetry = async () => T;
  loadTourneyRawRounds = async () => rows.map(r => ({ code: r.code, data: r.data, updated_at: r.updated_at }));
  _t2FetchFieldRounds = async () => ({ data: rows.map(r => ({ code: r.code, data: r.data, updated_at: r.updated_at })), error: null });
  try { _t2FetchFieldRoundsRaw = async () => ({ data: rows.map(r => ({ code: r.code, data: r.data, updated_at: r.updated_at })), error: null }); } catch (e) {}
  loadGame = async c => { const r = rows.find(x => x.code === c); return r ? r.data : null; };
  t2GetDays = async () => Object.keys(E.dayNums || { 1: 1 }).map(d => ({ id: 'D' + d, day_number: Number(d) }));
  t2GetGroups = async (d) => E.groupsDb.filter(g => g.day_id === d);
  t2GetGroupMembers = async (gid) => E.membersDb.filter(m => m.group_id === gid);
  t2GetMembersForGroups = async (ids) => E.membersDb.filter(m => ids.indexOf(m.group_id) >= 0);
  gpsResolveMyId = () => myId;
  try { t2GetMatches = async () => []; } catch (e) {}
  try { _t2FetchFieldSkinMap = async () => ({}); } catch (e) {}
  try { window._t2CrossGps = { tid: T.id, at: Date.now() + 864e5, t: T, rows: rows.map(r => ({ code: r.code, data: r.data, updated_at: r.updated_at })) }; window._bgT2PlayersCache = window._bgT2PlayersCache || {}; window._bgT2PlayersCache[T.id] = E.evPlayers.slice(); } catch (e) {}
  try { bgT2EnsureWebLink = async () => 'https://officialbadgolf.com/e/test'; } catch (e) {}
  try { _t2CrossStoredFetch = async () => null; } catch (e) {}
  try { _t2SaveCrossRecords = async () => true; } catch (e) {}
  try { t2PersistStandings = async () => true; } catch (e) {}
  try { t2UpsertStandings = async () => true; } catch (e) {}
  try { _t2MyGroupInfo = async () => null; } catch (e) {}
  uiConfirm = async () => true;
}

// Runs IN THE PAGE: every surface's units per full name. Returns { name -> units } maps.
async function pageScrape(code) {
  const N = s => String(s || '').replace(/\s+/g, ' ').trim();
  const num = s => { const m = /([+\-−]?)\s*(\d+(?:\.\d+)?)/.exec(String(s || '')); if (!m) return null; return (m[1] === '-' || m[1] === '−' ? -1 : 1) * Number(m[2]); };
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const E = window.__QA, T = E.T;
  const out = { errs: [] };
  const pay = await t2ComputeCombinedPayouts(T);
  out.pay = pay ? { rows: pay.rows.map(r => ({ id: r.id, name: r.name, net: r.net })), allFinished: pay.allFinished, roundsFinished: pay.roundsFinished, roundsTotal: pay.roundsTotal,
    byGame: pay.byGame.map(b => ({ key: b.key, pending: !!b.pending, money: b.money, marks: b.marks, items: (b.items || []).map(it => ({ label: it.label, money: it.money, marks: it.marks, notes: it.notes })) })), pendingPots: pay.pendingPots } : null;
  // texted
  try { out.text = await buildCombinedSettleUpText(T, pay, { allowProvisional: true }); } catch (e) { out.errs.push('text ' + e); }
  // per-group engine
  out.groups = E.rows.map(r => { let m = null; try { m = computeAllGameMoney(r.data); } catch (e) { out.errs.push('cagm ' + r.code + ' ' + e); }
    return { code: r.code, combined: m ? m.combined : null, byGame: m ? m.byGame.map(b => ({ key: b.key, label: b.label, money: b.money })) : null }; });
  return out;
}

async function openPage(b, W, dark, file) {
  const ctx = await b.newContext({ viewport: { width: W, height: 844 }, isMobile: true, hasTouch: true });
  await ctx.route(/supabase\.co/, r => r.abort());
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 300)));
  p.on('console', m => { if (m.type() === 'error' && /TypeError|ReferenceError|NaN/.test(m.text())) errs.push('console: ' + m.text().slice(0, 300)); });
  await p.goto('file://' + file); await p.waitForTimeout(2300);
  await p.addStyleTag({ content: '#edit-name-modal,#auth-modal{display:none!important}' });
  if (dark) await p.evaluate(() => document.documentElement.setAttribute('data-theme', 'dark'));
  await p.evaluate(`window.__qaBuild = ${pageBuild.toString()}; window.__qaInstall = ${pageInstall.toString()}; window.__qaScrape = ${pageScrape.toString()};`);
  return { ctx, p, errs };
}

// fill spec.gross for every player/day
function withGross(spec, seed) {
  spec.pars = PARS; spec.sis = SIS; spec.gross = spec.gross || {};
  Object.keys(spec.days).forEach(d => spec.days[d].groups.forEach(G => G.players.forEach(p => {
    const k = p.name + '#' + d; if (!spec.gross[k]) spec.gross[k] = grossFor(p.name, p.hcp, (seed || 0) + Number(d));
  })));
  return spec;
}

module.exports = { PARS, SIS, grossFor, withGross, openPage, pageBuild, pageInstall, pageScrape, chromium, path, fs };
