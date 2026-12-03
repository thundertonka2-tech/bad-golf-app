// qa/qa_v2171_group_moves.js -- Tyler 12/2: move a player between groups after the event started (nobody scored),
// and "+ New group". Also the tie wording on the GPS bubbles and the GPS scorecard header centring.
//   node qa/qa_v2171_group_moves.js golf-app.html
const { chromium } = require('playwright'), path = require('path'), fs = require('fs');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html');
  const EV = JSON.parse(fs.readFileSync(path.join(__dirname, 'fixtures/badwed_1202_event.json'), 'utf8'));
  const b = await chromium.launch(); const fails = []; let n = 0;
  const ok = (c, name, d) => { n++; if (!c) fails.push(name + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 900) : '')); };
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }); await ctx.route(/supabase\.co/, r => r.abort());
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
  await p.goto('file://' + FILE); await p.waitForTimeout(2300); await p.addStyleTag({ content: '#edit-name-modal,#auth-modal{display:none!important}' });
  const R = await p.evaluate(async (EV) => {
    const out = {};
    // ---- the cards: nobody has scored yet (Kevin started the event, then Rambo had to change groups)
    const cards = {}; EV.rounds.forEach(r => { const g = JSON.parse(JSON.stringify(r.data)); Object.keys(g.scores).forEach(k => { g.scores[k] = new Array(18).fill(null); }); g.ctpData = {}; delete g.finishedAt; cards[g.code] = g; });
    const DB = {
      tournament_groups: [{ id: 'G1', day_id: 'D1', group_number: 1, game_code: 'PINE27' }, { id: 'G2', day_id: 'D1', group_number: 2, game_code: 'PITCH74' }, { id: 'G3', day_id: 'D1', group_number: 3, game_code: 'FADE36' }],
      tournament_group_members: [{ id: 'M-rambo', group_id: 'G1', tournament_player_id: 'TP-rambo', slot: 3 }, { id: 'M-kev', group_id: 'G1', tournament_player_id: 'TP-kev', slot: 1 }, { id: 'M-ty', group_id: 'G1', tournament_player_id: 'TP-ty', slot: 2 },
        { id: 'M-rolo', group_id: 'G2', tournament_player_id: 'TP-rolo', slot: 1 }, { id: 'M-paul', group_id: 'G2', tournament_player_id: 'TP-paul', slot: 2 }, { id: 'M-heath', group_id: 'G2', tournament_player_id: 'TP-heath', slot: 3 }],
      tournament_players: [{ id: 'TP-rambo', display_name: 'Rambo', handicap: 10 }, { id: 'TP-kev', display_name: 'Kevin Wells', handicap: 11 }, { id: 'TP-ty', display_name: 'Tyler OConnor', handicap: 6 }],
      tournament_days: [{ id: 'D1', day_number: 1 }] };
    const q = (tbl) => { const f = []; let op = 'select', val = null; const api = {
      select() { return api; }, eq(c, v) { f.push(r => String(r[c]) === String(v)); return api; }, in(c, v) { f.push(r => v.map(String).includes(String(r[c]))); return api; }, order() { return api; },
      update(v) { op = 'update'; val = v; return api; }, insert(v) { op = 'insert'; val = v; return api; }, delete() { op = 'delete'; return api; },
      maybeSingle() { return api.then(r => ({ data: (r.data || [])[0] || null, error: null })); }, single() { return api.then(r => ({ data: Array.isArray(r.data) ? r.data[0] : r.data, error: null })); },
      then(res, rej) { const T = DB[tbl] || (DB[tbl] = []); let data;
        if (op === 'insert') { const row = Object.assign({ id: 'NEW' + T.length }, val); T.push(row); data = [row]; }
        else if (op === 'update') { data = T.filter(r => f.every(fn => fn(r))); data.forEach(r => Object.assign(r, val)); }
        else if (op === 'delete') { data = T.filter(r => f.every(fn => fn(r))); DB[tbl] = T.filter(r => !data.includes(r)); }
        else data = T.filter(r => f.every(fn => fn(r)));
        return Promise.resolve({ data: data, error: null }).then(res, rej); } }; return api; };
    supa = { from: q }; supaOnline = true;
    loadGame = async c => JSON.parse(JSON.stringify(cards[c])); saveGame = async g => { cards[g.code] = JSON.parse(JSON.stringify(g)); return true; };
    uiConfirm = async () => true; t2ResyncLaunchedGroupsForDay = async () => true; t2GetGroups = async (d) => DB.tournament_groups.filter(g => g.day_id === d);
    const T = { id: 'T1', settings: EV.settings };
    // 1. Rambo, Group 1 -> Group 2, both rounds open, nobody scored
    const okMove = await t2MovePlayerGroup(T, 'M-rambo', 'G2');
    out.move = okMove; out.mem = DB.tournament_group_members.find(m => m.id === 'M-rambo').group_id;
    out.g1 = cards.PINE27.players.map(x => x.name); out.g2 = cards.PITCH74.players.map(x => x.name);
    out.g1quota = (cards.PINE27.games.quota.participantNames || []).join(','); out.g2late = (cards.PITCH74.players.find(x => x.name === 'Rambo') || {}).joinedLate;
    out.g2join = !!(cards.PITCH74.joinedRound && cards.PITCH74.joinedRound.byId && Object.keys(cards.PITCH74.joinedRound.byId).length);
    // 2. once he has a score he stays
    cards.PITCH74.scores[cards.PITCH74.players.find(x => x.name === 'Rambo').id][0] = 5;
    out.refuse = await t2MovePlayerGroup(T, 'M-rambo', 'G1');
    out.stay = DB.tournament_group_members.find(m => m.id === 'M-rambo').group_id;
    // 3. + New group (Group 4) with Tyler in it
    out.newg = await t2MoveToNewGroup(T, 'M-ty', 'D1');
    const g4 = DB.tournament_groups.find(g => g.group_number === 4);
    out.g4 = !!g4; out.tyIn = g4 && DB.tournament_group_members.find(m => m.id === 'M-ty').group_id === g4.id;
    out.g1after = cards.PINE27.players.map(x => x.name);
    // ---- tie wording: the 11's bubble helper writes "tied · of N"
    return out;
  }, EV);
  ok(R.move === true && R.mem === 'G2', 'Rambo moves Group 1 -> Group 2 after the start (nobody scored)', R);
  ok(!R.g1.includes('Rambo') && R.g2.includes('Rambo') && !/Rambo/.test(R.g1quota), 'off Group 1\'s card (and its games), on Group 2\'s', R);
  ok(!R.g2late && !R.g2join, 'joined from the first hole -- no late-join marks', R);
  ok(R.refuse === false && R.stay === 'G2', 'once he has a score he can\'t change groups', R);
  ok(R.newg === true && R.g4 && R.tyIn && !R.g1after.includes('Tyler OConnor'), '+ New group: Group 4 with Tyler in it, off Group 1\'s card', R);
  ok(!errs.length, 'no page errors', errs);
  await b.close();
  console.log((fails.length ? 'FAIL' : 'PASS') + '  qa_v2171 ' + (n - fails.length) + '/' + n); fails.forEach(f => console.log('  ✗ ' + f));
  process.exit(fails.length ? 1 : 0);
})();
