// qa/qa_v2307_team_matches.js -- Tyler 12/19: team events, Matches build the groups.
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html'); const SHOT = process.argv[3] || '/tmp';
  const b = await chromium.launch(); const fails = []; let n = 0;
  const ok = (c, name, d) => { n++; if (!c) fails.push(name + '   ' + JSON.stringify(d).slice(0, 500)); };
  const c = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
  await c.route(/supabase\.co|jsdelivr/, r => r.abort());
  const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + FILE); await p.waitForTimeout(2000);
  await p.evaluate(() => {
    document.querySelectorAll('.modal-overlay.show').forEach(e => e.classList.remove('show')); _authUser = { id: 'U' };
    const names = ['Tyler OConnor', 'Kevin Wells', 'Hoon Choi', 'Gregory Jackson', 'Steve Miller', 'Don Stokely', 'Matt Irvine', 'Roland Diaz'];
    const DB = window.DB = { players: names.map((nm, i) => ({ id: 'p' + i, tournament_id: 'T', display_name: nm, handicap: 2 + i * 2, team: i < 4 ? 'A' : 'B' })), groups: [], members: [], days: [1, 2, 3].map(d => ({ id: 'D' + d, tournament_id: 'T', day_number: d, format: 'singles', play_date: '2027-03-0' + d })) };
    let gid = 0, mid = 0;
    _t2Current = { id: 'T', name: 'Cup', settings: { type: 'team', quickSetup: true, dayCourses: { 1: { id: 'C', name: 'Buffalo Creek' }, 2: { id: 'C', name: 'Buffalo Creek' }, 3: { id: 'C', name: 'Buffalo Creek' } } }, num_days: 3, status: 'draft', commissioner_id: 'U' };
    t2CanManage = () => true;
    t2MergeSettings = async (id, fn) => { fn(_t2Current.settings); return true; };
    t2GetPlayers = async () => DB.players.map(x => Object.assign({}, x));
    t2GetDays = async () => DB.days.map(x => Object.assign({}, x));
    t2SetDays = async (tid, ds) => { ds.forEach(d => { const r = DB.days.find(x => x.day_number === d.dayNumber); r.format = d.format; }); return null; };
    t2GetGroups = async (dayId) => DB.groups.filter(g => g.day_id === dayId).sort((a, b) => a.group_number - b.group_number).map(g => Object.assign({}, g));
    t2GetMembersForGroups = async (gs) => { const o = {}; gs.forEach(g => { o[g.id] = DB.members.filter(m => m.group_id === g.id).map(m => Object.assign({}, m)); }); return o; };
    t2CreateGroupsBulk = async (dayId, specs) => specs.map(s => { const g = { id: 'g' + (++gid), day_id: dayId, group_number: s.groupNumber, tee_time: '', captain: null, game_code: null }; DB.groups.push(g); return g; });
    t2SetGroupCaptain = async (id, nm) => { const g = DB.groups.find(x => x.id === id); g.captain = nm; return true; };
    _t2PruneGroupGames = async () => true;
    t2WithdrawnSet = () => new Set();
    _t2LinkNameOnlySlots = async () => {};
    // tiny supabase query builder over DB
    supa = { from: (tbl) => { const q = { tbl, op: null, row: null, f: [] }; const api = {
      update(r) { q.op = 'u'; q.row = r; return api; }, insert(r) { q.op = 'i'; q.row = r; return api; }, delete() { q.op = 'd'; return api; },
      eq(k, v) { q.f.push(x => x[k] === v); return api; }, in(k, v) { q.f.push(x => v.indexOf(x[k]) >= 0); return api; }, is(k, v) { q.f.push(x => (x[k] == null) === (v == null)); return api; }, select() { return api; },
      then(res, rej) { const T = tbl === 'tournament_groups' ? DB.groups : DB.members; let out = [];
        if (q.op === 'i') { const r = Object.assign({ id: 'm' + (++mid) }, q.row); T.push(r); out = [r]; }
        else { const hit = T.filter(x => q.f.every(f => f(x))); if (q.op === 'u') hit.forEach(x => Object.assign(x, q.row)); if (q.op === 'd') { hit.forEach(x => T.splice(T.indexOf(x), 1)); if (tbl === 'tournament_groups') hit.forEach(g => { DB.members = DB.members.filter(m => m.group_id !== g.id); }); } out = hit; }
        return Promise.resolve({ data: out, error: null }).then(res, rej); } }; return api; } };
  });
  const rows = async (d) => p.evaluate(async (d) => { const days = await t2GetDays('T'); const r = await bgT2QuickChecklist(_t2Current, days, await t2GetPlayers('T'));
    const div = document.createElement('div'); div.innerHTML = r.html; const out = []; let sec = '';
    div.childNodes.forEach(el => { if (el.classList.contains('t2qs-sec')) sec = el.textContent; else if (/Day 1|Day 2|Day 3/.test(sec)) out.push(sec.split(' ')[0] + sec.split(' ')[1] + ':' + el.querySelector('.t2-step-lbl').firstChild.textContent + ':' + (el.dataset.act || '') + ':' + (el.classList.contains('is-ok') ? 'ok' : (el.classList.contains('is-need') ? 'need' : '-'))); });
    return { rows: out, missing: r.missing }; }, d);
  let R = await rows();
  const d1 = R.rows.filter(x => x.startsWith('Day1')).map(x => x.split(':')[1]);
  ok(d1.slice(0, 5).join('|') === 'Date|Course|Course logo|Match type|Matches' && d1.indexOf('Groups') < 0, 'team day rows: Date, Course, Course logo (added v2310), Match type, Matches — no Groups', d1);
  ok(R.rows.some(x => /Day1:Match type:fmt\|1:ok/.test(x)), 'Match type shows the creation default (Singles) as picked', R.rows);
  ok(R.missing.indexOf('Matches (Day 1)') >= 0 && R.missing.indexOf('Groups (Day 1)') < 0, 'Start readiness needs Matches, not Groups', R.missing);
  // Day 1 -> Four-ball
  await p.evaluate(() => openT2MatchTypeSheet(_t2Current, 1, () => { window.__mt = 1; })); await p.waitForTimeout(300);
  await p.screenshot({ path: SHOT + '/v2307_matchtype.png' });
  await p.click('#bgmt-type .bgmt-opt[data-k="bestball"]'); await p.waitForTimeout(300);
  ok(await p.evaluate(() => DB.days[0].format === 'bestball' && _t2Current.settings.dayMatchType[1] === 'bestball' && window.__mt === 1 && !document.getElementById('bgmt-type')), 'picking Four-ball saves the day format', await p.evaluate(() => DB.days[0]));
  // Matches day 1: auto-pair, Done -> 2 groups of 4
  await p.evaluate(() => openT2MatchesSheet(_t2Current, 1, 'D1', () => { window.__m = 1; })); await p.waitForTimeout(500);
  p.once('dialog', dd => dd.accept());
  await p.click('#bgmt-matches .bgmb-auto[data-hcp="1"]'); await p.waitForTimeout(400);
  await p.screenshot({ path: SHOT + '/v2307_matches_fourball.png' });
  const M1 = await p.evaluate(() => ({ txt: document.querySelector('#bgmt-matches').innerText, ms: _t2Current.settings.dayMatchups[1].foursomes }));
  ok(M1.ms.length === 2 && M1.ms.every(f => f.a.length === 2 && f.b.length === 2) && !/Carts &|Carts & teams/.test(M1.txt), 'Four-ball: 2 matches of 2 v 2, no "Carts & teams" wording', M1);
  await p.click('#bgmt-matches .bgmt-done'); await p.waitForTimeout(600);
  let G = await p.evaluate(() => DB.groups.filter(g => g.day_id === 'D1').map(g => DB.members.filter(m => m.group_id === g.id).length));
  ok(G.length === 2 && G.every(x => x === 4), 'Done builds 2 groups of 4', G);
  R = await rows();
  ok(R.rows.some(x => /Day1:Matches:matches\|1:ok/.test(x)), 'Matches row goes green', R.rows);
  // tee times + scorekeeper, then swap a player and check tee times kept
  await p.evaluate(() => { const gs = DB.groups.filter(g => g.day_id === 'D1').sort((a, b) => a.group_number - b.group_number); gs[0].tee_time = '8:00 AM'; gs[1].tee_time = '8:10 AM';
    const nm = id => DB.players.find(x => x.id === id).display_name; const m0 = DB.members.filter(m => m.group_id === gs[0].id); const m1 = DB.members.filter(m => m.group_id === gs[1].id);
    gs[0].captain = nm(m0.find(m => m.team === 'A').tournament_player_id); gs[1].captain = nm(m1.find(m => m.team === 'B').tournament_player_id);
    window.__g = gs.map(g => g.id); window.__cap0 = gs[0].captain;
    // swap: first A player of match 1 with first A player of match 2
    const f = _t2Current.settings.dayMatchups[1].foursomes; window.__mv = f[0].a[0]; const x = f[0].a[0]; f[0].a[0] = f[1].a[0]; f[1].a[0] = x;
    _t2Current.settings.dayMatchups[1].foursomes = f.map(z => ({ a: z.a.slice(), b: z.b.slice() })); });
  await p.evaluate(() => t2BuildCartsFromMatchups('D1', 1, { keepTimes: true })); await p.waitForTimeout(300);
  const K = await p.evaluate(() => { const gs = DB.groups.filter(g => g.day_id === 'D1').sort((a, b) => a.group_number - b.group_number); return { ids: gs.map(g => g.id), times: gs.map(g => g.tee_time), caps: gs.map(g => g.captain), mv: DB.members.find(m => m.tournament_player_id === window.__mv).group_id, sizes: gs.map(g => DB.members.filter(m => m.group_id === g.id).length) }; });
  const capWasMoved = await p.evaluate(() => DB.players.find(x => x.display_name === window.__cap0).id === window.__mv);
  ok(K.ids.join() === (await p.evaluate(() => window.__g.join())) && K.times.join() === '8:00 AM,8:10 AM' && K.sizes.join() === '4,4', 'moving a player keeps both groups and their tee times', K);
  ok(K.mv === K.ids[1], 'the moved player is in the other group', K);
  ok(capWasMoved ? K.caps[0] === null && K.caps[1] !== null : (K.caps[0] !== null && K.caps[1] !== null), 'scorekeeper cleared only if he left his group', { K, capWasMoved });
  // teed-off group locked
  await p.evaluate(() => { DB.groups.find(g => g.id === window.__g[1]).game_code = 'LIVE1'; });
  await p.evaluate(() => openT2MatchesSheet(_t2Current, 1, 'D1', () => {})); await p.waitForTimeout(500);
  const Lk = await p.evaluate(() => ({ locks: document.querySelectorAll('#bgmt-matches .bgmb-pl.is-lock').length, pill: /Teed off/.test(document.getElementById('bgmt-matches').innerText) }));
  ok(Lk.locks === 4 && Lk.pill, 'players of the teed-off group show locked on the board', Lk);
  await p.screenshot({ path: SHOT + '/v2307_matches_locked.png' });
  const before = await p.evaluate(() => JSON.stringify(_t2Current.settings.dayMatchups[1]));
  const lockedPid = await p.evaluate(() => DB.members.find(m => m.group_id === window.__g[1]).tournament_player_id);
  await p.locator('#bgmt-matches .bgmb-pl[data-pid="' + lockedPid + '"]').click(); await p.waitForTimeout(300);
  const after = await p.evaluate(() => JSON.stringify(_t2Current.settings.dayMatchups[1]));
  ok(after.indexOf(lockedPid) >= 0, 'a locked player cannot be split out of his match', { before, after });
  await p.evaluate(() => { document.getElementById('bgmt-matches').remove(); });
  // Day 2 singles, pre-filled? no carts on day 2 and day 1 is 2v2 -> empty (size differs)
  await p.evaluate(() => openT2MatchesSheet(_t2Current, 2, 'D2', () => {})); await p.waitForTimeout(500);
  await p.click('#bgmt-matches .bgmb-auto[data-hcp="1"]'); await p.waitForTimeout(400);
  await p.screenshot({ path: SHOT + '/v2307_matches_singles.png' });
  const S = await p.evaluate(() => _t2Current.settings.dayMatchups[2].foursomes);
  ok(S.length === 4 && S.every(f => f.a.length === 1 && f.b.length === 1), 'Singles: 4 matches of 1 v 1', S);
  // tap-to-pair: remove a match then re-pair by taps
  await p.locator('#bgmt-matches .bgmb-del').first().click(); await p.waitForTimeout(250);
  const loose = await p.evaluate(() => Array.from(document.querySelectorAll('#bgmt-matches .bgmb-b')).map(x => x.dataset.side));
  ok(loose.join() === 'A,B', 'removing a match puts both players back', loose);
  await p.locator('#bgmt-matches .bgmb-b[data-side="B"]').click(); await p.waitForTimeout(150);
  await p.locator('#bgmt-matches .bgmb-b[data-side="A"]').click(); await p.waitForTimeout(250);
  ok((await p.evaluate(() => _t2Current.settings.dayMatchups[2].foursomes.filter(f => f.a.length && f.b.length).length)) === 4, 'tap a player then an opponent makes a match');
  await p.screenshot({ path: SHOT + '/v2307_matches_singles2.png' });
  await p.click('#bgmt-matches .bgmt-done'); await p.waitForTimeout(600);
  const G2 = await p.evaluate(() => { const gs = DB.groups.filter(g => g.day_id === 'D2'); return gs.map(g => DB.members.filter(m => m.group_id === g.id).sort((a, b) => a.slot - b.slot).map(m => m.team).join('')); });
  ok(G2.length === 2 && G2.every(x => x === 'ABAB'), 'Singles day: 2 groups, each two 1 v 1s (A,B,A,B by slot)', G2);
  // Day 3: carts built before -> matches pre-filled from the carts
  await p.evaluate(() => { const g = { id: 'gX', day_id: 'D3', group_number: 1, tee_time: '9:00', game_code: null }, g2 = { id: 'gY', day_id: 'D3', group_number: 2, tee_time: '9:10', game_code: null }; DB.groups.push(g, g2);
    ['p0', 'p1', 'p4', 'p5'].forEach((id, i) => DB.members.push({ id: 'mx' + i, group_id: 'gX', tournament_player_id: id, team: DB.players.find(x => x.id === id).team, slot: i + 1 }));
    ['p2', 'p3', 'p6', 'p7'].forEach((id, i) => DB.members.push({ id: 'my' + i, group_id: 'gY', tournament_player_id: id, team: DB.players.find(x => x.id === id).team, slot: i + 1 }));
    DB.days[2].format = 'bestball'; });
  await p.evaluate(() => openT2MatchesSheet(_t2Current, 3, 'D3', () => {})); await p.waitForTimeout(500);
  const P3 = await p.evaluate(() => _t2Current.settings.dayMatchups[3] && _t2Current.settings.dayMatchups[3].foursomes);
  ok(P3 && P3.length === 2 && JSON.stringify(P3[0]) === JSON.stringify({ a: ['p0', 'p1'], b: ['p4', 'p5'] }), 'groups built before -> Matches pre-filled from them', P3);
  await p.click('#bgmt-matches .bgmt-done'); await p.waitForTimeout(500);
  ok(await p.evaluate(() => DB.groups.filter(g => g.day_id === 'D3').map(g => g.id + g.tee_time).join() === 'gX9:00,gY9:10'), 'unchanged pre-filled matches leave the groups alone');
  // 2v2 tap-to-fill on day 3: take a player out, tap him back in
  await p.evaluate(() => openT2MatchesSheet(_t2Current, 3, 'D3', () => {})); await p.waitForTimeout(400);
  await p.locator('#bgmt-matches .bgmb-pl[data-pid="p1"]').click(); await p.waitForTimeout(250);
  const O = await p.evaluate(() => ({ open: document.querySelectorAll('#bgmt-matches .bgmb-open').length, bench: Array.from(document.querySelectorAll('#bgmt-matches .bgmb-b')).map(x => x.dataset.pid) }));
  await p.locator('#bgmt-matches .bgmb-b[data-pid="p1"]').click(); await p.waitForTimeout(250);
  const O2 = await p.evaluate(() => _t2Current.settings.dayMatchups[3].foursomes[0]);
  ok(O.open === 1 && O.bench.join() === 'p1' && O2.a.indexOf('p1') >= 0, 'taking a player out leaves an open spot; tapping him fills it back', { O, O2 });
  await p.evaluate(() => document.getElementById('bgmt-matches').remove());
  // Trips: $1,500 format + dates from the tourney
  const TR = await p.evaluate(async () => {
    const f = [_bgTxAmtFmt('1500'), _bgTxAmtFmt('1,500'), _bgTxAmtFmt('1234.5'), _bgTxAmtFmt(''), _bgTxCents('$1,500.25')];
    BG_TRIPS.tourneys.TT = { id: 'TT', num_days: 3 };
    const F = _bgTxF = { tournament_id: 'TT', tourneys: [] };
    await _bgTxFillDates(F, 'TT', [{ day_number: 1, play_date: '2027-01-23' }, { day_number: 2 }, { day_number: 3 }]);
    return { f, start: F.start, end: F.end };
  });
  ok(TR.f.join('|') === '1,500.00|1,500.00|1,234.50||150025' && TR.start === '2027-01-23' && TR.end === '2027-01-25', 'trip money shows 1,500.00 style (cents always, v2329+); dates come from the tourney (3 days)', TR);
  // Individual event unchanged
  const I = await p.evaluate(async () => { const t = Object.assign({}, _t2Current, { settings: Object.assign({}, _t2Current.settings, { type: 'oneday' }) }); const r = await bgT2QuickChecklist(t, await t2GetDays('T'), await t2GetPlayers('T')); return { groups: /data-act="carts\|1"/.test(r.html), fmt: /data-act="fmt\|1"/.test(r.html) }; });
  ok(I.groups && !I.fmt, 'individual event keeps the Groups row', I);
  const Q = await p.evaluate(async () => { const t = Object.assign({}, _t2Current, { settings: Object.assign({}, _t2Current.settings, { type: 'group' }) }); const r = await bgT2QuickChecklist(t, await t2GetDays('T'), await t2GetPlayers('T')); return { groups: /data-act="carts\|1"/.test(r.html), fmt: /data-act="fmt\|1"/.test(r.html) }; });
  ok(Q.groups && !Q.fmt, 'Teams-of-4 event keeps the Groups row', Q);
  const PR = await p.evaluate(async () => { const t = Object.assign({}, _t2Current, { settings: Object.assign({}, _t2Current.settings, { pairs: true, teamCount: 4 }) }); return bgT2IsTwoTeam(t); });
  ok(PR === false, '2-man teams (pairs) is not a two-team match event');
  ok(!errs.length, 'no page errors', errs);
  console.log(n - fails.length + '/' + n + ' passed'); fails.forEach(f => console.log('FAIL ' + f));
  await b.close(); process.exit(fails.length ? 1 : 0);
})();
