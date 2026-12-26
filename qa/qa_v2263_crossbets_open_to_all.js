// qa_v2263_crossbets_open_to_all.js -- real Chromium, phone sizes, real taps.
// Tyler 12/12: "add the option for cross bets when a user clicks the edit button. In tournaments this is restricted but
// for cross bets we should open this up to all. Make sure it opens all cross bets games and all players are available to
// pick and choose from. Make sure it stays mobile friendly and use the same look and feel as the rest of the app."
//  E. The Cross bets screen as a PLAYER (not the organizer): any two players of the field, all four games, change /
//     remove on the bets he is in (not on others), same-group bets said up front, clear words on a server that has not
//     had the update, search on a long field, phone layout.
//  S. The in-round Edit sheet: every signed-in player on a tournament card gets "Edit my group" + "Cross bets";
//     the organizer keeps "Edit tournament" too; a regular round, a signed-out player and a spectator are as before.
//     From the sheet: add a bet -> the screen closes, the bet is a tile on the Score screen and a GPS bubble.
//  D. The scheduled tourney's details card: a "Cross bets" button for a player; after Save the card is back with the bet.
// The cloud is a fake of the two server functions as they are AFTER migrations/01_crossbets_open_to_all.sql
// ("new"), or as they are live today ("old"); tests/sql/run_sql_tests.sh proves the real SQL separately.
//   node qa_v2263_crossbets_open_to_all.js golf-app.html [shotsDir]
const { chromium } = require('playwright'), path = require('path'), fs = require('fs');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html'); const SH = process.argv[3] || '';
  const G = JSON.parse(fs.readFileSync(require('path').join(__dirname, 'fixtures_v2253_bunker86.json'), 'utf8'));
  const b = await chromium.launch(); const fails = []; let n = 0;
  const ok = (c, name, d) => { n++; if (!c) fails.push(name + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 700) : '')); return !!c; };
  const mk = async (W, theme, H) => { const ctx = await b.newContext({ viewport: { width: W, height: H || 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: SH ? 2 : 1 }); await ctx.route(/supabase\.co/, r => r.abort()); const p = await ctx.newPage(); p._errs = []; p.on('pageerror', e => p._errs.push(String(e).slice(0, 200))); await p.goto('file://' + FILE); await p.waitForTimeout(2300); await p.addStyleTag({ content: '#edit-name-modal,#auth-modal{display:none!important}' }); await p.evaluate((t) => { document.documentElement.setAttribute('data-theme', t); window.__toasts = []; showToast = (m) => { window.__toasts.push(String(m)); }; }, theme || 'light'); return p; };
  const shot = async (p, name, sel) => { if (!SH) return; try { fs.mkdirSync(SH, { recursive: true }); const f = path.join(SH, name + '.jpg'); if (sel) await p.locator(sel).first().screenshot({ path: f, type: 'jpeg', quality: 82 }); else await p.screenshot({ path: f, type: 'jpeg', quality: 82 }); } catch (e) {} };

  // ---- the fake cloud + event, installed in the page ----
  const install = (p, opt) => p.evaluate((opt) => {
    opt = opt || {};
    const base = ['Tyler OConnor', 'Gregory Jackson', 'Hunter Montgomery', 'Christopher Wellington', 'Kevin Wells', 'Bo Peterson', 'Britt Hogland', 'Kevin Brewer'];
    const extra = ['Al Baker', 'Frank Lonigro', 'Tommy Hall', 'Larry Perkins', 'Sam Stone', 'Rolo Castillo', 'Mike Davison', 'Gary Mahan', 'Jeremy Waddle', 'Heath Stanley', 'Chris Curry', 'Steve Miller', 'Josh Varnado', 'Fred Hall', 'Dan Ortiz', 'Pete Long', 'Vic Hale', 'Walt Byrd'];
    const names = opt.big ? base.concat(extra) : base;
    const pl = names.map((nm, i) => ({ id: 'p' + i, display_name: nm, handicap: 8 + (i % 20), user_id: 'u' + i }));
    const per = 4, groups = [], members = {};
    for (let i = 0; i < pl.length; i += per) { const gi = i / per + 1; const gid = 'g' + gi; groups.push({ id: gid, group_number: gi, game_code: (opt.started || []).indexOf(gi) >= 0 ? 'CODE' + gi : null }); members[gid] = pl.slice(i, i + per).map(x => ({ tournament_player_id: x.id })); }
    const me = opt.me === undefined ? 'u1' : opt.me;   // u1 = Gregory Jackson, a player in group 1; 'org' = the organizer (not on the roster)
    const SRV = window.__srv = { T: { id: 't1', name: 'QA Classic', num_days: 1, status: opt.status || 'live', commissioner_id: 'org', settings: { crossBets: { 1: Object.assign({}, opt.bets || {
      xb1: { kind: 'match', names: ['Tyler OConnor', 'Britt Hogland'], value: 5, net: true, per: false, format: 'match', segments: 'o', by: 'Tyler OConnor', byUid: 'u0', savedAt: 10 },
      xb2: { kind: 'nassau', names: ['Gregory Jackson', 'Kevin Wells'], value: 2, net: true, per: false, format: 'stroke', segments: 'fbo', carry: false, by: 'Kevin Wells', byUid: 'u4', savedAt: 20 } }) } } }, mode: opt.server || 'new', seq: 0 };
    const K = s => String(s || '').trim().toLowerCase().replace(/\s+/g, ' ');
    const isMgr = () => me === 'org';
    const mine = () => pl.filter(x => x.user_id === me).map(x => K(x.display_name));
    t2GetPlayers = async () => pl; t2GetDays = async () => [{ id: 'd1', day_number: 1 }]; t2GetGroups = async () => groups; t2GetMembersForGroups = async () => members;
    t2Get = async () => JSON.parse(JSON.stringify(SRV.T));
    t2CanManage = () => isMgr(); _authUser = me ? { id: me, email: 'qa@x' } : null; isAdmin = () => false;
    uiConfirm = async () => true;
    window.__rpc = [];
    const missing = { data: null, error: { code: 'PGRST202', message: 'Could not find the function public.bg_t2_crossbets_change in the schema cache' } };
    supa = { rpc: async (fn, a) => {
      if (!/^bg_t2_crossbets_/.test(fn)) return { data: null, error: { message: 'offline' } };
      window.__rpc.push([fn, JSON.parse(JSON.stringify(a || {}))]);
      const bag = SRV.T.settings.crossBets[a.p_day] = SRV.T.settings.crossBets[a.p_day] || {};
      if (!me) return { data: { ok: false, reason: 'not_signed_in' }, error: null };
      if (!isMgr() && !mine().length) return { data: { ok: false, reason: 'not_allowed' }, error: null };
      if (fn === 'bg_t2_crossbets_add') {
        const out = {}, skipped = [];
        (a.p_bets || []).forEach((bt, i) => {
          const keys = bt.names.map(K);
          if (keys.some(k => !pl.some(x => K(x.display_name) === k))) { skipped.push({ i, reason: 'not_in_field' }); return; }
          if (SRV.mode === 'old' && !isMgr() && !keys.some(k => mine().indexOf(k) >= 0)) { skipped.push({ i, reason: 'not_in_bet' }); return; }
          const sig = bt.kind + '|' + keys.slice().sort().join(',');
          if (Object.keys(bag).some(id => !bag[id].off && (bag[id].kind + '|' + bag[id].names.map(K).sort().join(',')) === sig)) { skipped.push({ i, reason: 'already_set' }); return; }
          const id = 'nb' + (++SRV.seq); const byP = pl.find(x => x.user_id === me);
          bag[id] = out[id] = Object.assign({}, bt, { by: byP ? byP.display_name : 'Organizer', byUid: me, savedAt: 1000 + SRV.seq });
        });
        return { data: { ok: true, bets: JSON.parse(JSON.stringify(out)), skipped }, error: null };
      }
      const bet = bag[a.p_id];
      const inIt = bet && bet.names.map(K).some(k => mine().indexOf(k) >= 0);
      if (fn === 'bg_t2_crossbets_remove') {
        if (!bet) return { data: { ok: false, reason: 'no_bet' }, error: null };
        const may = isMgr() || (SRV.mode === 'old' ? bet.byUid === me : inIt);
        if (!may) return { data: { ok: false, reason: 'not_yours' }, error: null };
        bet.off = true; return { data: { ok: true }, error: null };
      }
      if (fn === 'bg_t2_crossbets_change') {
        if (SRV.mode === 'old') return missing;
        if (!bet || bet.off) return { data: { ok: false, reason: 'no_bet' }, error: null };
        if (!isMgr() && !inIt) return { data: { ok: false, reason: 'not_in_bet' }, error: null };
        Object.assign(bet, a.p_bet, { changedAt: 5000, changedBy: 'x' }); if (a.p_bet.kind !== 'nassau') delete bet.carry;
        return { data: { ok: true, bet: JSON.parse(JSON.stringify(bet)) }, error: null };
      }
      return { data: { ok: true }, error: null };
    } };
    window.__toasts = [];
    window.__t = JSON.parse(JSON.stringify(SRV.T));
  }, opt);
  const open = async (p, opts) => { await p.evaluate(async (o) => { window.__after = 0; await openT2CrossBetsEditor(window.__t, 1, () => { window.__after++; }, o || { from: 'hub' }); await new Promise(r => setTimeout(r, 450)); }, opts || null); return p.evaluate(() => !!document.getElementById('t2-xbets-ov')); };
  const EMPTY = { kind: '', val: '', picked: [], sum: '', save: '', saveDis: true, close: '', bets: [], kinds: [], locked: 0, tiles: 0, how: '', sub: '', _none: true };
  const xs = async (p) => (await xs0(p)) || JSON.parse(JSON.stringify(EMPTY));
  const xs0 = (p) => p.evaluate(() => { const ov = document.getElementById('t2-xbets-ov'); if (!ov) return null; const q = id => ov.querySelector('#' + id);
    return { kind: q('t2xb-kind').value, val: q('t2xb-val').value, picked: [...ov.querySelectorAll('.t2xb-pl')].filter(c => c.checked).map(c => c.dataset.name), sum: q('t2xb-count').innerText.trim(), save: q('t2xb-save').innerText.trim(), saveDis: q('t2xb-save').disabled, close: q('t2xb-close').innerText.trim(),
      bets: [...ov.querySelectorAll('#t2xb-list .bg-xb-bet')].map(x => ({ t: x.innerText.replace(/\s+/g, ' ').trim(), rm: !!x.querySelector('.t2xb-rm'), ed: !!x.querySelector('.t2xb-ed') })),
      kinds: [...ov.querySelectorAll('[data-xb-for="t2xb-kind"] .bg-xb-opt')].map(x => x.dataset.v + (x.classList.contains('off') ? ':off' : '')), locked: ov.querySelectorAll('.bg-xb-pl.lock').length, tiles: ov.querySelectorAll('.bg-xb-pl').length,
      how: (ov.querySelector('.bg-xb-how') || {}).textContent || '', sub: (ov.querySelector('.bg-xb-sub') || {}).textContent || '' }; });
  const tapIn = async (p, sel, nth) => { await p.evaluate((a) => { const e = document.querySelectorAll('#t2-xbets-ov ' + a[0])[a[1]]; if (e) e.scrollIntoView({ block: 'center' }); }, [sel, nth || 0]); try { await p.locator('#t2-xbets-ov ' + sel).nth(nth || 0).tap({ timeout: 4000 }); } catch (e) { ok(false, 'TAP BLOCKED ' + sel + ' [' + (nth || 0) + ']', String(e).split('\n').slice(0, 2)); } await p.waitForTimeout(400); };
  const pl = (nm) => '.bg-xb-pl:has(input[data-name="' + nm + '"])';
  const rpc = (p, fn) => p.evaluate((fn) => window.__rpc.filter(r => r[0] === fn).map(r => r[1]), fn);
  const toasts = p => p.evaluate(() => window.__toasts.slice());

  // ================= E. the screen as a player =================
  try {
    const p = await mk(390, 'light');
    await install(p, { started: [1, 2] });
    ok(await open(p), 'E1 a player (not the organizer) opens Cross games');
    let S = await xs(p);
    ok(S && !S._none && S.tiles === 8 && S.kinds.join() === 'match,nassau,stroke,quota', 'E2 every player of the field is a tile (both groups, his own group mates too) and all four games are offered', S && { tiles: S.tiles, kinds: S.kinds });
    ok(S.bets.length === 2 && !(S.bets[0] || {}).rm && !(S.bets[0] || {}).ed && (S.bets[1] || {}).rm && (S.bets[1] || {}).ed, 'E3 change / remove show on the game he is IN (set by someone else), not on a game between two other players', S.bets);
    ok(/Any player in the event can add a game between any players/.test(S.how) && /players in different groups/.test(S.sub) && !/between you and/.test(S.sub + S.how), 'E4 the words say any player, any players (no more "between you and...")', { sub: S.sub });
    // a bet between two OTHER players, one from each group
    await tapIn(p, pl('Gregory Jackson')); await tapIn(p, pl('Hunter Montgomery')); await tapIn(p, pl('Kevin Brewer'));
    for (const k of ['match', 'nassau', 'stroke', 'quota']) {
      await tapIn(p, '[data-xb-for="t2xb-kind"] .bg-xb-opt[data-v="' + k + '"]'); S = await xs(p);
      ok(S.kind === k && !S.saveDis && S.save === 'Add 1 game' && /1 game: Hunter v Kevin/.test(S.sum) && !/Tick yourself/.test(S.sum), 'E5 ' + k + ': a player can set a game he is not in (Hunter v Kevin B.)', { sum: S.sum, save: S.save, dis: S.saveDis });
    }
    await shot(p, '01_editor_player_any_players_after', '#t2-xbets-ov .modal');
    await tapIn(p, '#t2xb-save'); await p.waitForTimeout(300);
    let A = await rpc(p, 'bg_t2_crossbets_add'); S = await xs(p);
    ok(A.length === 1 && A[0].p_bets.length === 1 && A[0].p_bets[0].kind === 'quota' && A[0].p_bets[0].names.join() === 'Hunter Montgomery,Kevin Brewer' && A[0].p_bets[0].by === 'Gregory Jackson', 'E6 Save sends that one game with who set it', A[0]);
    ok(S && S.bets.length === 3 && /Hunter v Kevin/.test((S.bets[2] || {}).t || "") && /set by Gregory/.test((S.bets[2] || {}).t || "") && !(S.bets[2] || {}).rm && !(S.bets[2] || {}).ed, 'E7 it joins the list, "set by Gregory" -- and he cannot change or remove it (he is not in it)', S && S.bets);
    // change the bet he is in
    await tapIn(p, '#t2xb-list .t2xb-ed', 0); S = await xs(p);
    ok(S.save === 'Save changes' && S.close === 'Cancel change' && S.kind === 'nassau' && S.val === '2' && S.picked.slice().sort().join() === 'Gregory Jackson,Kevin Wells' && S.locked === 0, 'E8 the pencil loads the bet: its game, units and players (v2405: players can be changed), button reads "Save changes"', S);
    await shot(p, '02_editor_change_bet_after', '#t2-xbets-ov .modal');
    await tapIn(p, '.bg-xb-step', 1); await tapIn(p, '.bg-xb-step', 1); await tapIn(p, '[data-xb-for="t2xb-kind"] .bg-xb-opt[data-v="stroke"]'); await tapIn(p, '[data-xb-for="t2xb-pay"] .bg-xb-opt[data-v="per"]');
    await tapIn(p, '#t2xb-save'); await p.waitForTimeout(300);
    let C = await rpc(p, 'bg_t2_crossbets_change'); S = await xs(p);
    ok(C.length === 1 && C[0].p_id === 'xb2' && C[0].p_bet.kind === 'stroke' && C[0].p_bet.value === 4 && C[0].p_bet.per === true && (C[0].p_bet.names || []).join() === 'Gregory Jackson,Kevin Wells' && !('carry' in C[0].p_bet), 'E9 Save changes sends the new game and terms for that game id (v2405: with its players)', C[0]);
    ok(S.bets.length === 3 && /Gregory v Kevin/.test((S.bets[1] || {}).t || "") && /Stroke play/.test((S.bets[1] || {}).t || "") && /4 per stroke/.test((S.bets[1] || {}).t || "") && /set by Kevin/.test((S.bets[1] || {}).t || "") && S.save !== 'Save changes' && S.locked === 0, 'E10 the list shows the changed game (still "set by Kevin") and the form is back to adding', S.bets);
    // remove a bet he is in but did not set
    await tapIn(p, '#t2xb-list .t2xb-rm', 0); await p.waitForTimeout(300);
    let R = await rpc(p, 'bg_t2_crossbets_remove'); S = await xs(p);
    ok(R.length === 1 && R[0].p_id === 'xb2' && S.bets.length === 2 && !S.bets.some(x => /Gregory v Kevin/.test(x.t)), 'E11 a player in the game removes it even though someone else set it', { R, bets: S.bets });
    // same group, card already started: said up front
    await tapIn(p, '[data-xb-for="t2xb-kind"] .bg-xb-opt[data-v="match"]'); await tapIn(p, pl('Hunter Montgomery')); S = await xs(p);
    ok(S.picked.slice().sort().join() === 'Gregory Jackson,Hunter Montgomery' && S.saveDis && /same group/.test(S.sum) && /group game/.test(S.sum), 'E12 two players on the same started card: "same group -- set it as a group game", Add is off (it is never saved and dropped)', { sum: S.sum, dis: S.saveDis });
    await shot(p, '03_editor_same_group_said_up_front_after', '#t2-xbets-ov .modal');
    await tapIn(p, pl('Britt Hogland')); await tapIn(p, '[data-xb-for="t2xb-kind"] .bg-xb-opt[data-v="nassau"]'); await tapIn(p, '[data-xb-for="t2xb-mode"] .bg-xb-opt[data-v="pairs"]'); S = await xs(p);
    ok(!S.saveDis && S.save === 'Add 2 games' && /Not included \(same group/.test(S.sum) && /Gregory v Hunter/.test(S.sum.split('Not included')[1] || ''), 'E13 three players, each pair its own Nassau: the same-card pair is left out and named, the two cross pairs stay', { sum: S.sum, save: S.save });
    ok(p._errs.length === 0, 'E14 no page errors', p._errs);
    await p.context().close();
  } catch (e) { ok(false, 'section stopped: ' + String(e && e.message || e).split('\n')[0].slice(0, 160)); }
  // before the start the same-group pair is kept (it becomes that group's own game at launch), and said so
  try {
    const p = await mk(390, 'dark');
    await install(p, { started: [], status: 'setup' });
    await open(p); await tapIn(p, pl('Hunter Montgomery')); let S = await xs(p);
    ok(!S.saveDis && /Same group: Gregory v Hunter becomes that group’s own game at the start/.test(S.sum), 'E15 before the start a same-group Match play is kept and the screen says it becomes that group\'s own game', { sum: S.sum });
    // closeOnSave: back to where he came from
    await p.evaluate(() => document.getElementById('t2-xbets-ov').remove());
    await open(p, { from: 'edit', closeOnSave: true }); await tapIn(p, pl('Kevin Wells')); await tapIn(p, '[data-xb-for="t2xb-kind"] .bg-xb-opt[data-v="stroke"]'); await tapIn(p, '#t2xb-save'); await p.waitForTimeout(400);
    const Z = await p.evaluate(() => ({ open: !!document.getElementById('t2-xbets-ov'), after: window.__after, toast: window.__toasts.slice(-1)[0] }));
    ok(!Z.open && Z.after === 1 && /1 cross game saved/.test(Z.toast), 'E16 opened from Edit / the details card, a save closes the screen and returns to the caller', Z);
    await p.context().close();
  } catch (e) { ok(false, 'section stopped: ' + String(e && e.message || e).split('\n')[0].slice(0, 160)); }
  // who may not: signed-out, not in the event; the organizer may do everything
  try {
    const p = await mk(390, 'light');
    await install(p, { me: null }); let o = await open(p); let T = await toasts(p);
    ok(!o && /Sign in to set a cross game/.test(T.join('|')), 'E17 signed-out: "Sign in to set a cross game", nothing opens', T);
    await install(p, { me: 'u99' }); o = await open(p); T = await toasts(p);
    ok(!o && /not on this event’s roster/.test(T.join('|')), 'E18 signed in but not in the event: told so, nothing opens', T);
    await install(p, { me: 'org', started: [1, 2] }); o = await open(p); let S = await xs(p);
    ok(o && S.bets.length === 2 && S.bets.every(x => x.rm && x.ed), 'E19 the organizer can change and remove every game', S && S.bets);
    await tapIn(p, '#t2xb-list .t2xb-ed', 0); await tapIn(p, '.bg-xb-step', 1); await tapIn(p, '#t2xb-save'); await p.waitForTimeout(300);
    let C = await rpc(p, 'bg_t2_crossbets_change'); S = await xs(p);
    ok(C.length === 1 && C[0].p_id === 'xb1' && C[0].p_bet.value === 6 && /Tyler v Britt/.test((S.bets[0] || {}).t || "") && /6 · net/.test((S.bets[0] || {}).t || ""), 'E20 the organizer changes a game he is not in (5 -> 6)', { C, bets: S.bets });
    // v2405 (Tyler 12/25): add a forgotten player to a Nassau that is already set, then take one out
    const seen = await (async () => { await tapIn(p, '#t2xb-list .t2xb-ed', 1); return p.evaluate(() => [...document.querySelectorAll('#t2-xbets-ov .bg-xb-pl')].filter(e => e.getBoundingClientRect().height > 0).length); })();
    ok(seen === 8, 'E30 changing a game shows every player, not only the ones in it', seen);
    await tapIn(p, pl('Hunter Montgomery')); S = await xs(p); ok(/Changing to .*Hunter/.test(S.sum) && S.save === 'Save changes' && !S.saveDis && !(await p.evaluate(() => { const m = document.getElementById('t2xb-mode-wrap'); return m.getBoundingClientRect().height > 0; })), 'E31 the line names the new line-up', S);
    await shot(p, '10_add_player_to_set_nassau', '#t2-xbets-ov .modal');
    await tapIn(p, '#t2xb-save'); await p.waitForTimeout(300); C = await rpc(p, 'bg_t2_crossbets_change'); S = await xs(p); let CL = C[C.length - 1];
    ok(CL.p_id === 'xb2' && CL.p_bet.kind === 'nassau' && CL.p_bet.names.slice().sort().join() === 'Gregory Jackson,Hunter Montgomery,Kevin Wells' && S.bets.length === 2 && /Hunter/.test(S.bets[1].t) && /low score takes each side/.test(S.bets[1].t), 'E32 the player is in the same game, no second game made', { CL, b: S.bets });
    await tapIn(p, '#t2xb-list .t2xb-ed', 1); await tapIn(p, pl('Gregory Jackson')); await tapIn(p, pl('Tyler OConnor')); await tapIn(p, '#t2xb-save'); await p.waitForTimeout(300); C = await rpc(p, 'bg_t2_crossbets_change'); CL = C[C.length - 1]; S = await xs(p);
    ok(CL.p_bet.names.slice().sort().join() === 'Hunter Montgomery,Kevin Wells,Tyler OConnor' && !/Gregory/.test(S.bets[1].t) && S.save !== 'Save changes', 'E33 swap one player for another', { CL, b: S.bets });
    await tapIn(p, '#t2xb-list .t2xb-ed', 1); await tapIn(p, pl('Hunter Montgomery')); await tapIn(p, pl('Kevin Wells')); S = await xs(p); ok(S.saveDis && /at least two/.test(S.sum), 'E34 one player left: cannot save', S); await tapIn(p, '#t2xb-close'); S = await xs(p); ok(/Hunter/.test(S.bets[1].t) && /Kevin/.test(S.bets[1].t), 'E35 cancel leaves the game alone', S.bets);
    await p.context().close();
  } catch (e) { ok(false, 'section stopped: ' + String(e && e.message || e).split('\n')[0].slice(0, 160)); }
  // the server has not had the update yet: clear words, nothing written, nothing shown as saved
  try {
    const p = await mk(390, 'light');
    await install(p, { server: 'old', started: [1, 2] }); await open(p);
    await tapIn(p, pl('Gregory Jackson')); await tapIn(p, pl('Hunter Montgomery')); await tapIn(p, pl('Kevin Brewer')); await tapIn(p, '[data-xb-for="t2xb-kind"] .bg-xb-opt[data-v="stroke"]'); await tapIn(p, '#t2xb-save'); await p.waitForTimeout(300);
    let S = await xs(p), T = await toasts(p);
    ok(S.bets.length === 2 && /needs an app update on the server/.test(T.slice(-1)[0] || '') && /ask the organizer/.test(T.slice(-1)[0] || ''), 'E21 old server, a game he is not in: plain words (needs the server update / ask the organizer), nothing added', { T: T.slice(-2), bets: S.bets.length });
    await tapIn(p, '#t2xb-list .t2xb-ed', 0); await tapIn(p, '.bg-xb-step', 1); await tapIn(p, '#t2xb-save'); await p.waitForTimeout(300); S = await xs(p); T = await toasts(p);
    ok(/Changing a game needs an app update on the server/.test(T.slice(-1)[0] || '') && /2 a side/.test((S.bets[1] || {}).t || ""), 'E22 old server, change: plain words, the game is unchanged', { T: T.slice(-1), bet: S.bets[1] });
    await tapIn(p, '#t2xb-close'); await tapIn(p, '#t2xb-list .t2xb-rm', 0); await p.waitForTimeout(300); S = await xs(p); T = await toasts(p);
    ok(S.bets.length === 2 && /ask the organizer to remove it/.test(T.slice(-1)[0] || ''), 'E23 old server, removing a game someone else set: the game comes back on the list with plain words', { T: T.slice(-1), n: S.bets.length });
    // a stale phone: the bet was removed on another phone while this screen was open
    await p.evaluate(() => { window.__srv.mode = 'new'; window.__srv.T.settings.crossBets[1].xb2.off = true; });
    await tapIn(p, '#t2xb-list .t2xb-ed', 0); await tapIn(p, '.bg-xb-step', 1); await tapIn(p, '#t2xb-save'); await p.waitForTimeout(300); T = await toasts(p);
    const srvBet = await p.evaluate(() => window.__srv.T.settings.crossBets[1].xb2);
    ok(/That game was removed/.test(T.slice(-1)[0] || '') && srvBet.off === true && srvBet.value === 2, 'E24 a stale screen cannot bring back or overwrite a game another phone removed', { T: T.slice(-1), srvBet });
    await p.context().close();
  } catch (e) { ok(false, 'section stopped: ' + String(e && e.message || e).split('\n')[0].slice(0, 160)); }
  // a fresh screen shows what the server holds now (another phone added a bet after this event was loaded)
  try {
    const p = await mk(390, 'light');
    await install(p, {});
    await p.evaluate(() => { window.__srv.T.settings.crossBets[1].zz9 = { kind: 'quota', names: ['Bo Peterson', 'Tyler OConnor'], value: 3, net: true, by: 'Bo Peterson', byUid: 'u5', savedAt: 99 }; });
    await open(p); await p.waitForTimeout(300); const S = await xs(p);
    ok(S.bets.length === 3 && /Bo v Tyler/.test((S.bets[2] || {}).t || ""), 'E25 the list is re-read when the screen opens: a game added on another phone is there', S.bets);
    await p.context().close();
  } catch (e) { ok(false, 'section stopped: ' + String(e && e.message || e).split('\n')[0].slice(0, 160)); }
  // long field + phone layout
  for (const [W, theme] of [[390, 'light'], [320, 'dark']]) { try {
    const tag = '@' + W + ' ' + theme;
    const p = await mk(W, theme, W === 320 ? 568 : 844);
    await install(p, { big: true, started: [1, 2, 3, 4, 5, 6, 7] }); await open(p);
    let L = await p.evaluate(() => { const ov = document.getElementById('t2-xbets-ov'); const f = ov.querySelector('#t2xb-find'); return { tiles: ov.querySelectorAll('.bg-xb-pl').length, find: !!f, fs: f ? parseFloat(getComputedStyle(f).fontSize) : 0, fh: f ? f.getBoundingClientRect().height : 0, groups: ov.querySelectorAll('.bg-xb-grp').length }; });
    ok(L.tiles === 26 && L.find && L.fs >= 16 && L.fh >= 44 && L.groups === 7, 'L1 ' + tag + ' 26 players in 7 groups: every one is a tile and there is a search box (16px text, 44px tall)', L);
    await p.evaluate(() => { const f = document.getElementById('t2xb-find'); f.scrollIntoView({ block: 'center' }); }); await p.locator('#t2xb-find').fill('wad'); await p.waitForTimeout(250);
    let V = await p.evaluate(() => { const ov = document.getElementById('t2-xbets-ov'); return { vis: [...ov.querySelectorAll('.bg-xb-pl')].filter(l => l.getBoundingClientRect().height > 0).map(l => l.querySelector('input').dataset.name), grp: [...ov.querySelectorAll('.bg-xb-grp')].filter(l => l.getBoundingClientRect().height > 0).length }; });
    ok(V.vis.slice().sort().join() === 'Gregory Jackson,Jeremy Waddle' && V.grp === 2, 'L2 ' + tag + ' typing "wad" leaves Jeremy Waddle (and whoever is already ticked) on screen', V);
    await tapIn(p, pl('Jeremy Waddle')); await p.locator('#t2xb-find').fill('zzz'); await p.waitForTimeout(250);
    V = await p.evaluate(() => ({ none: document.getElementById('t2xb-none').hidden, vis: [...document.querySelectorAll('#t2-xbets-ov .bg-xb-pl')].filter(l => l.getBoundingClientRect().height > 0).length }));
    ok(V.vis === 2, 'L3 ' + tag + ' a search never hides a ticked player', V);
    await p.locator('#t2xb-find').fill(''); await p.waitForTimeout(250);
    if (W === 390) await shot(p, '04_editor_26_players_search_after', '#t2-xbets-ov .modal');
    const M = await p.evaluate(async () => { const ov = document.getElementById('t2-xbets-ov'), sc = document.getElementById('t2xb-scroll'), m = ov.querySelector('.modal'); const bad = []; const mr = m.getBoundingClientRect();
      for (const e of [...ov.querySelectorAll('button, .bg-xb-pl, .t2xb-rm, .t2xb-ed, input[type=number], input[type=search], summary')]) { const r0 = e.getBoundingClientRect(); if (r0.height === 0) continue; if (sc.contains(e)) e.scrollIntoView({ block: 'center' }); await new Promise(r => setTimeout(r, 0)); const r = e.getBoundingClientRect();
        const need = (e.classList.contains('t2xb-rm') || e.classList.contains('t2xb-ed') || e.type === 'search' || e.id === 't2xb-save' || e.id === 't2xb-close' || e.classList.contains('bg-xb-pl')) ? 44 : 40;
        if (r.height < need - 0.5 || r.width < need - 0.5) bad.push('small ' + (e.id || e.className) + ' ' + Math.round(r.width) + 'x' + Math.round(r.height));
        if (r.left < mr.left - 1 || r.right > mr.right + 1) bad.push('outside ' + (e.id || e.className)); }
      const save = document.getElementById('t2xb-save').getBoundingClientRect(), val = document.getElementById('t2xb-val');
      return { bad, over: document.documentElement.scrollWidth > innerWidth + 1, scOver: sc.scrollWidth > sc.clientWidth + 1, mFits: mr.right <= innerWidth + 1 && mr.bottom <= innerHeight + 1 && mr.left >= -1, saveIn: save.bottom <= innerHeight + 1 && save.top >= 0 && save.height >= 44, scrolls: sc.scrollHeight > sc.clientHeight, saveOutsideScroll: !sc.contains(document.getElementById('t2xb-save')),
        valFs: parseFloat(getComputedStyle(val).fontSize), valMode: val.getAttribute('inputmode'), valType: val.type, emoji: ([...ov.querySelectorAll('button, h2, .bg-xb-sec, .bg-xb-grp, .bg-xb-opt')].map(x => x.textContent).join(' ').match(/[\u{1F300}-\u{1FAFF}⚔➕]/gu) || []).join(''), head: (() => { const h = ov.querySelector('.bg-xb-head'), t = h.querySelector('h2').getBoundingClientRect(), x = h.querySelector('#t2xb-x').getBoundingClientRect(); return t.left < x.left && Math.abs((t.top + t.height / 2) - (x.top + x.height / 2)) < 14 && x.right <= mr.right; })() }; });
    ok(M.bad.length === 0, 'L4 ' + tag + ' every control is inside the sheet and big enough to tap (44px on Save / Done / player tiles / change / remove / search)', M.bad.slice(0, 6));
    ok(!M.over && !M.scOver && M.mFits, 'L5 ' + tag + ' nothing drags sideways; the sheet fits the screen', M);
    ok(M.saveIn && M.scrolls && M.saveOutsideScroll, 'L6 ' + tag + ' the list scrolls and Save stays pinned under it, on screen', M);
    ok(M.valFs >= 16 && M.valType === 'number' && M.valMode === 'decimal', 'L7 ' + tag + ' units box: 16px text, number pad', M);
    ok(M.emoji === '' && M.head, 'L8 ' + tag + ' no emoji on its buttons / titles; one header: title left, boxed close top-right', M);
    // keyboard up: the visual viewport shrinks; Save must still be reachable
    await p.setViewportSize({ width: W, height: 420 }); await p.waitForTimeout(300);
    const KB = await p.evaluate(() => { const s = document.getElementById('t2xb-save').getBoundingClientRect(); return { top: s.top, bottom: s.bottom, ih: innerHeight }; });
    ok(KB.bottom <= KB.ih + 1 && KB.top > 0, 'L9 ' + tag + ' with the keyboard up (420px of screen left) Save is still on screen', KB);
    ok(p._errs.length === 0, 'L10 ' + tag + ' no page errors', p._errs);
    await p.context().close();
  } catch (e) { ok(false, 'section stopped: ' + String(e && e.message || e).split('\n')[0].slice(0, 160)); } }

  // ================= S. the in-round Edit sheet =================
  const MGR = '577b3347-c4ca-4a07-bba1-ff5a7174c3e4', PLY = '96c81a63-a969-483f-acd4-887758ee1053';
  const round = (p, o) => p.evaluate(async (o) => {
    if (o.dark) document.documentElement.setAttribute('data-theme', 'dark');
    const g = JSON.parse(JSON.stringify(o.G)); if (o.regular) { delete g.t2; }
    _authUser = o.uid ? { id: o.uid, email: 'qa@x' } : null; isAdmin = () => false;
    saveGame = async () => true; gpsResolveMyId = () => 't2p1-1797015294758-ze9s';   // Kevin Wells
    window.__calls = [];
    openT2GroupSideBets = async (code) => { window.__calls.push('group:' + code); };
    if (o.stubXb) bgT2OpenCrossBetsFor = async (tid, day, after, opts) => { window.__calls.push('xb:' + tid + ':' + day + ':' + JSON.stringify(opts)); window.__xbAfter = after; };
    _t2Current = null; _t2HubReturn = null;
    document.querySelectorAll('#t2-settings-hub,#bg-redit-ov,#t2-xbets-ov').forEach(x => x.remove());
    state.game = g; state.currentHole = 12; state.viewOnlyMode = !!o.viewOnly; switchTab('score'); try { renderScoreEntry(); } catch (e) {} await new Promise(r => setTimeout(r, 900));
    document.querySelectorAll('.modal-overlay.show').forEach(m => { if (m.id !== 'bg-redit-ov') m.classList.remove('show'); });
  }, Object.assign({ G }, o));
  const sheet = p => p.evaluate(() => { const ov = document.getElementById('bg-redit-ov'); if (!ov) return null; const m = ov.querySelector('.modal').getBoundingClientRect(); const rows = [...ov.querySelectorAll('.bg-redit-b')];
    return { rows: rows.map(r => r.querySelector('.t2-step-lbl').childNodes[0].textContent.trim()), subs: rows.map(r => (r.querySelector('.bg-redit-sub') || {}).textContent || ''), h: rows.map(r => Math.round(r.getBoundingClientRect().height)), lefts: rows.map(r => Math.round(r.querySelector('.t2-step-lbl').getBoundingClientRect().left)), emoji: /[\u{1F300}-\u{1FAFF}\u2694\u2795]/u.test(rows.map(r => r.innerText).join(' ')), fits: m.width <= innerWidth && m.bottom <= innerHeight + 1 && m.left >= 0, over: document.documentElement.scrollWidth > innerWidth + 1, clip: [...ov.querySelectorAll('.modal *')].filter(e => { const r = e.getBoundingClientRect(); return r.width && (r.right > m.right + 1 || r.left < m.left - 1); }).length, head: !!ov.querySelector('.bg-redit-hd h2') && !!ov.querySelector('#bg-redit-x') }; });
  const pencil = p => p.evaluate(() => { const b = document.getElementById('btn-edit-settings-score'); b.style.display = ''; b.click(); });
  for (const [W, dark] of [[390, false], [320, true]]) { try {
    const tag = '@' + W + (dark ? ' dark' : ' light');
    const p = await mk(W, dark ? 'dark' : 'light');
    // a player who is not the organizer
    await round(p, { uid: PLY, dark, stubXb: true }); await pencil(p); await p.waitForTimeout(300);
    let C = await sheet(p);
    ok(C && C.rows.join('|') === 'Edit my group|Cross games', 'S1 ' + tag + ' a player (not the organizer) taps Edit: the sheet opens with Edit my group + Cross games', C || await p.evaluate(() => window.__calls));
    if (C) {
      ok(C.h.every(h => h >= 56) && C.fits && !C.over && C.clip === 0 && C.head, 'S2 ' + tag + ' same tile rows as the organizer\'s sheet, fits the phone, one header', C);
      ok(/other groups/.test(C.subs[1]) && C.lefts.every(x => Math.abs(x - C.lefts[0]) <= 1) && !C.emoji, 'S3 ' + tag + ' the Cross games row says what it is and lines up with the row above it (no emoji)', C);
      if (W === 390) await shot(p, '05_edit_sheet_player_after', '#bg-redit-ov .modal');
      await p.locator('#bg-redit-ov [data-act="crossbets"]').tap(); await p.waitForTimeout(250);
      const X = await p.evaluate(() => ({ calls: window.__calls.slice(), gone: !document.getElementById('bg-redit-ov') }));
      ok(X.gone && X.calls.length === 1 && /^xb:dbebe150-acc7-4dc9-ae66-42ea1bc7e036:1:/.test(X.calls[0]) && /"closeOnSave":true/.test(X.calls[0]), 'S4 ' + tag + ' Cross games opens the event\'s Cross games screen for this day (and it will close on Save)', X);
      await pencil(p); await p.waitForTimeout(250); await p.locator('#bg-redit-ov [data-act="group"]').tap(); await p.waitForTimeout(250);
      const Y = await p.evaluate(() => window.__calls.slice(-1)[0]);
      ok(Y === 'group:BUNKER86', 'S5 ' + tag + ' Edit my group still opens his group\'s editor', Y);
    }
    // the organizer: three rows
    await round(p, { uid: MGR, dark, stubXb: true }); await pencil(p); await p.waitForTimeout(300); C = await sheet(p);
    ok(C && C.rows.join('|') === 'Edit my group|Edit tournament|Cross games' && C.fits && !C.over, 'S6 ' + tag + ' the organizer gets Edit my group / Edit tournament / Cross games', C);
    if (W === 390 && C) await shot(p, '06_edit_sheet_organizer_after', '#bg-redit-ov .modal');
    // opened from the GPS gear: Cancel and "after Cross bets" both go back to the map
    await p.evaluate(async () => { window.__back = 0; document.querySelectorAll('#bg-redit-ov').forEach(x => x.remove()); bgRoundEditOpen(state.game, () => { window.__calls.push('group'); }, { onCancel: () => { window.__back++; } }); await new Promise(r => setTimeout(r, 200)); });
    await p.locator('#bg-redit-ov [data-act="crossbets"]').tap(); await p.waitForTimeout(200);
    const GB = await p.evaluate(() => { if (typeof window.__xbAfter === 'function') window.__xbAfter(); return window.__back; });
    ok(GB === 1, 'S7 ' + tag + ' opened from the GPS gear, closing Cross games goes back to the map (the same way Cancel does)', GB);
    // unchanged: regular round, signed-out, spectator
    for (const [what, o] of [['a regular (non-tournament) round', { uid: PLY, regular: true }], ['a signed-out player', { uid: null }], ['a spectator (view-only)', { uid: PLY, viewOnly: true }]]) {
      await round(p, Object.assign({ dark, stubXb: true }, o));
      const r = await p.evaluate(async () => { let ran = 0; await bgRoundEditOpen(state.game, () => { ran++; }); await new Promise(r => setTimeout(r, 150)); return { ran, sheet: !!document.getElementById('bg-redit-ov') }; });
      ok(r.ran === 1 && !r.sheet, 'S8 ' + tag + ' ' + what + ': Edit goes straight to the group editor, no sheet, no Cross games (as before)', r);
    }
    ok(p._errs.length === 0, 'S9 ' + tag + ' no page errors', p._errs);
    await p.context().close();
  } catch (e) { ok(false, 'section stopped: ' + String(e && e.message || e).split('\n')[0].slice(0, 160)); } }
  // the whole way through: Edit -> Cross bets -> add -> back on the card with a tile and a GPS bubble
  try {
    const p = await mk(390, 'light');
    await round(p, { uid: PLY });
    const pre = await p.evaluate(async (G) => {
      const TID = 'dbebe150-acc7-4dc9-ae66-42ea1bc7e036';
      const other = JSON.parse(JSON.stringify(G)); other.code = 'CADDIE11'; other.t2 = Object.assign({}, other.t2, { group: 2, groupId: 'grp-2' });
      const nn = ['Britt Hogland', 'Larry Perkins', 'Tommy Hall']; other.players.forEach((pp, i) => { const old = pp.id; pp.id = 'o' + i; pp.name = nn[i]; pp.firstName = nn[i].split(' ')[0]; pp.lastName = nn[i].split(' ')[1]; pp.puid = 'opu' + i; if (other.scores && other.scores[old]) { other.scores[pp.id] = other.scores[old]; delete other.scores[old]; } });
      other.games = {}; other.groupGames = null; try { other.updatedAt = Date.now(); state.game.updatedAt = Date.now(); } catch (e) {} /* v2271 (Tyler 12/12 decisions 1-4): a cart that is still playing was touched today -- a cart last touched on an earlier day is now closed out */
      const names = state.game.players.map(x => x.name).concat(nn);
      const pl = names.map((nm, i) => ({ id: 'tp' + i, display_name: nm, handicap: 10, user_id: nm === 'Kevin Wells' ? '96c81a63-a969-483f-acd4-887758ee1053' : 'u' + i }));
      const T = { id: TID, name: 'Bad Golf Friday', status: 'live', num_days: 1, commissioner_id: '577b3347-c4ca-4a07-bba1-ff5a7174c3e4', settings: { type: 'individual', crossBets: {} } };
      window.__srvT = T;
      t2Get = async () => JSON.parse(JSON.stringify(window.__srvT)); t2GetPlayers = async () => pl; t2GetDays = async () => [{ id: 'D1', day_number: 1 }];
      t2GetGroups = async () => [{ id: 'g1', group_number: 1, game_code: 'BUNKER86' }, { id: 'g2', group_number: 2, game_code: 'CADDIE11' }];
      t2GetMembersForGroups = async () => ({ g1: pl.slice(0, 3).map(x => ({ tournament_player_id: x.id })), g2: pl.slice(3).map(x => ({ tournament_player_id: x.id })) });
      t2CanManage = () => false; window.__rpc = [];
      supa = { rpc: async (fn, a) => { window.__rpc.push([fn, a]); if (fn === 'bg_t2_crossbets_add') { const out = {}; a.p_bets.forEach((bt, i) => { out['nb' + i] = Object.assign({}, bt, { by: 'Kevin Wells', byUid: '96c81a63-a969-483f-acd4-887758ee1053' }); }); window.__srvT.settings.crossBets[1] = Object.assign({}, window.__srvT.settings.crossBets[1] || {}, out); return { data: { ok: true, bets: out, skipped: [] }, error: null }; } return { data: { ok: true }, error: null }; } };
      window._t2CrossGps = { tid: TID, at: Date.now(), t: JSON.parse(JSON.stringify(T)), rows: [{ data: state.game }, { data: other }] };
      return { tiles: bgGtCrossTiles(state.game).length, gps: _t2MyCrossGroupStatuses(state.game, 't2p1-1797015294758-ze9s').length };
    }, G);
    ok(pre.tiles === 0 && pre.gps === 0, 'W1 before: no cross-bet tile and no GPS bubble on the card', pre);
    await pencil(p); await p.waitForTimeout(300);
    const hasRow = await p.evaluate(() => !!document.querySelector('#bg-redit-ov [data-act="crossbets"]'));
    ok(hasRow, 'W2 the player\'s Edit sheet has the Cross games row');
    if (hasRow) {
      await p.locator('#bg-redit-ov [data-act="crossbets"]').tap(); await p.waitForTimeout(900);
      let S = await xs(p);
      ok(S && S.tiles === 6 && S.picked.join() === 'Kevin Wells', 'W3 the Cross games screen opens over the card with the whole field; he is pre-ticked', S && { tiles: S.tiles, picked: S.picked });
      await tapIn(p, pl('Britt Hogland')); await tapIn(p, '[data-xb-for="t2xb-kind"] .bg-xb-opt[data-v="stroke"]'); await tapIn(p, '#t2xb-save'); await p.waitForTimeout(700);
      const post = await p.evaluate(() => { const tiles = bgGtCrossTiles(state.game); const gps = _t2MyCrossGroupStatuses(state.game, 't2p1-1797015294758-ze9s');
        return { open: !!document.getElementById('t2-xbets-ov'), tab: (document.querySelector('.panel.active') || {}).id, hole: state.currentHole, code: state.game.code, tiles: tiles.length, tileTxt: JSON.stringify(tiles).replace(/<[^>]+>/g, ' ').slice(0, 400), gps: gps.length, gpsTxt: JSON.stringify(gps).slice(0, 300), rpc: window.__rpc.length }; });
      ok(!post.open && post.tab === 'panel-score' && post.hole === 12 && post.code === 'BUNKER86', 'W4 after Save the screen closes and he is back on his card, same hole', post);
      ok(post.tiles === 1 && /Britt/.test(post.tileTxt), 'W5 the new game is a cross-bet tile on the Score screen straight away', post);
      ok(post.gps >= 1 && /Britt/.test(post.gpsTxt), 'W6 and a bubble for the GPS left side', post);
      await p.evaluate(() => { try { renderGameBanners(); if (typeof bgGtPaint === 'function') bgGtPaint(true); } catch (e) {} }); await p.waitForTimeout(500);
      await p.evaluate(() => { const c = [...document.querySelectorAll('#panel-score [class*="bg-gt"]')].filter(e => /Britt/.test(e.textContent) && e.getBoundingClientRect().height > 0 && e.getBoundingClientRect().height < 400); const e = c[c.length - 1]; if (e) e.scrollIntoView({ block: 'center' }); }); await p.waitForTimeout(300);
      await shot(p, '07_score_screen_new_cross_bet_tile_after');
    }
    ok(p._errs.length === 0, 'W7 no page errors', p._errs);
    await p.context().close();
  } catch (e) { ok(false, 'section stopped: ' + String(e && e.message || e).split('\n')[0].slice(0, 160)); }

  // ================= D. the scheduled tourney's details card =================
  for (const [W, theme] of [[390, 'light'], [320, 'dark']]) { try {
    const tag = '@' + W + ' ' + theme;
    const p = await mk(W, theme);
    await install(p, { status: 'setup', started: [] });
    const openCard = (who) => p.evaluate(async (who) => {
      const ev = window.__ev = JSON.parse(JSON.stringify(window.__srv.T)); ev.settings.dayGames = { 1: {} };
      t2GetGroupMembers = async () => []; getCourseScorecard = async () => null;
      t2CanManage = () => who === 'org'; _authUser = who ? { id: who === 'org' ? 'org' : who } : null;
      const r = { course: 'QA Course', t2Det: { ev, dayId: 'd1', dayNum: 1, date: '2026-12-19', myGid: who === 'org' ? '' : 'g1', grp: who === 'org' ? 0 : 1 }, t2Tile: { name: 'QA Classic', tee: '9:10 AM', grp: 1, nGroups: 2, who: 'Tyler OConnor, Gregory Jackson, Hunter Montgomery, Christopher Wellington' } };
      document.querySelectorAll('#t2-xbets-ov').forEach(x => x.remove());
      bgOpenT2Details(r); await new Promise(r2 => setTimeout(r2, 400));
      const ov = document.getElementById('bg-rd-ov'); const sec = ov.querySelector('.bg-rd-betsec'); const xb = sec.querySelector('.bg-rd-xb');
      return { shown: ov.style.display !== 'none', xb: !!xb, xbTxt: xb ? xb.textContent.trim() : '', xbH: xb ? Math.round(xb.getBoundingClientRect().height) : 0, editGrp: !!sec.querySelector('.bg-rd-editgrp'), heads: [...sec.querySelectorAll('.bg-rd-h')].map(x => x.textContent), bets: [...sec.querySelectorAll('.bg-rd-bet')].map(x => x.innerText.replace(/\s+/g, ' ').trim()), over: document.documentElement.scrollWidth > innerWidth + 1 };
    }, who);
    let D = await openCard('u1');
    ok(D.xb && D.xbTxt === 'Cross games' && D.xbH >= 44 && !D.editGrp && !D.over, 'D1 ' + tag + ' a player (not the organizer) sees a "Cross games" button on the card (44px; no "Edit group games")', D);
    ok(D.heads.indexOf('Cross games') >= 0 && D.bets.some(x => /Match Play/.test(x) && /Tyler/.test(x)) && D.bets.some(x => /Nassau/.test(x) && /Gregory/.test(x)), 'D2 ' + tag + ' the card lists the cross games his group is in', D);
    if (W === 390) { await p.evaluate(() => { const x = document.querySelector('#bg-rd-ov .bg-rd-xb'); if (x) x.scrollIntoView({ block: 'center' }); }); await shot(p, '08_details_card_cross_bets_button_after'); }
    if (D.xb) {
      await p.evaluate(() => document.querySelector('#bg-rd-ov .bg-rd-xb').scrollIntoView({ block: 'center' })); await p.locator('#bg-rd-ov .bg-rd-xb').tap(); await p.waitForTimeout(900);
      let S = await xs(p); const hid = await p.evaluate(() => document.getElementById('bg-rd-ov').style.display === 'none');
      ok(S && S.tiles === 8 && hid, 'D3 ' + tag + ' the button opens the Cross games screen (the card steps aside)', { S: !!S, hid });
      if (S) {
        await tapIn(p, pl('Kevin Brewer')); await tapIn(p, '[data-xb-for="t2xb-kind"] .bg-xb-opt[data-v="quota"]'); await tapIn(p, '#t2xb-save'); await p.waitForTimeout(600);
        const B = await p.evaluate(() => { const ov = document.getElementById('bg-rd-ov'); const sec = ov.querySelector('.bg-rd-betsec'); return { editor: !!document.getElementById('t2-xbets-ov'), card: ov.style.display !== 'none', bets: [...sec.querySelectorAll('.bg-rd-bet')].map(x => x.innerText.replace(/\s+/g, ' ').trim()), xb: !!sec.querySelector('.bg-rd-xb') }; });
        ok(!B.editor && B.card && B.xb, 'D4 ' + tag + ' after Save he is back on the details card', B);
        ok(B.bets.some(x => /Quota/.test(x) && /Gregory/.test(x) && /Kevin/.test(x)), 'D5 ' + tag + ' and the new game is in its Cross games list', B.bets);
        if (W === 390) { await p.evaluate(() => { const x = document.querySelector('#bg-rd-ov .bg-rd-xb'); if (x) x.scrollIntoView({ block: 'center' }); }); await shot(p, '09_details_card_after_adding_a_bet_after'); }
      }
    }
    D = await openCard('org');
    ok(D.xb, 'D6 ' + tag + ' the organizer has the button too', D);
    // v2405 (Tyler 12/25): Home's copy is old -- a game was taken off and set again with one more player; the card shows what is set now
    await p.evaluate(() => { const g = window.__srv.T.settings.crossBets[1]; window.t2GetX = t2GetX = async () => { await new Promise(r => setTimeout(r, 700)); const T = JSON.parse(JSON.stringify(window.__srv.T)); T.settings.dayGames = { 1: {} }; const b = T.settings.crossBets[1]; b.xb2.off = true; b.nw = Object.assign({}, b.xb2, { off: false, names: ['Gregory Jackson', 'Kevin Wells', 'Bo Peterson'], savedAt: 99 }); return { ok: true, data: T }; }; });
    D = await openCard('u1'); const before = D.bets.some(x => /Bo P/.test(x)); await p.waitForTimeout(900);
    const N = await p.evaluate(() => ({ shown: document.getElementById('bg-rd-ov').style.display !== 'none', bets: [...document.querySelectorAll('#bg-rd-ov .bg-rd-bet')].map(x => x.innerText.replace(/\s+/g, ' ').trim()) }));
    ok(!before && N.shown && N.bets.some(x => /Nassau/.test(x) && /Bo P/.test(x)) && N.bets.filter(x => /Nassau/.test(x)).length === 1, 'D9 ' + tag + ' an old copy is replaced by the games as they are set now', N);
    D = await openCard(null);
    ok(!D.xb, 'D7 ' + tag + ' signed-out: no button', D);
    ok(p._errs.length === 0, 'D8 ' + tag + ' no page errors', p._errs);
    await p.context().close();
  } catch (e) { ok(false, 'section stopped: ' + String(e && e.message || e).split('\n')[0].slice(0, 160)); } }

  await b.close();
  console.log(fails.length ? (fails.length + ' FAILED of ' + n) : ('ALL ' + n + ' CHECKS PASSED') + '  (qa_v2263_crossbets_open_to_all on ' + path.basename(FILE) + ')');
  fails.forEach(f => console.log('  - ' + f));
  process.exit(fails.length ? 1 : 0);
})().catch(e => { console.error('CRASH', e); process.exit(2); });
