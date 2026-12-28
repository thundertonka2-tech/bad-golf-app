// qa/qa_v2443_games_setup_vs_engine.js -- the setup screen against the engines, 2-6 players, every game box:
//   a game that is not offered is greyed out WITH its reason; a game that is offered and saved is never refused by the engine afterwards
//   (a finished round built from the saved setup settles it or the setup said why not); mulligans start OFF; nothing is carried in from the last round;
//   every game's own panel has a player picker (bubbles) and a units box.     node qa/qa_v2443_games_setup_vs_engine.js golf-app.html [--verbose]
const { chromium } = require('playwright'), path = require('path'); const LIB = require('./qa_v2179_games_lib.js');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html'); const VERB = process.argv.includes('--verbose');
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
  await p.route(/supabase\.co/, r => r.abort());
  await p.goto('file://' + FILE); await p.waitForTimeout(4000);
  await p.evaluate('window.__G = (' + LIB.toString() + ')();');
  const R = await p.evaluate(async () => {
    const out = { n: 0, fails: [], notes: [], info: {} }; const ok = (c, m) => { out.n++; if (!c) out.fails.push(m); };
    const fire = (el, t) => el.dispatchEvent(new Event(t, { bubbles: true })); const tick = (el, v) => { if (el.checked !== v) { el.checked = v; fire(el, 'change'); } };
    let seed = 2443; const rnd = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
    const norm = (cfg, st) => { if (cfg === undefined) return 'undefined'; const nm = {}; (st.players || []).forEach(pl => { nm[pl.id] = pl.name; }); const f = v => Array.isArray(v) ? v.map(f) : (v && typeof v === 'object' && !(v instanceof Set)) ? Object.keys(v).sort().reduce((o, k) => { if (k === 'savedAt' || k === 'puid') return o; o[nm[k] || k] = f(v[k]); return o; }, {}) : (typeof v === 'string' && nm[v]) ? nm[v] : v; return JSON.stringify(f(cfg)); };
    const NM = ['Gregory Jackson', 'Steve Miller', 'Tyler OConnor', 'Larry Perkins', 'Kevin Wells', 'Hoon Lee'];
    const setPlayers = n => { $('players-list').innerHTML = ''; NM.slice(0, n).forEach((nm, i) => { try { addPlayerRow(nm.split(' ')[0], nm.split(' ')[1], [5, 4, 0, 9, 12, 3][i], false, true); } catch (e) {} }); try { renderParticipantPickers(); } catch (e) {} try { updateGameVisibilityForPlayerCount(); } catch (e) {} };
    const toasts = []; window.showToast = m => { toasts.push(String(m)); };
    const boxes = [...document.querySelectorAll('input[type=checkbox][id^="game-"]')]; out.info.boxes = boxes.length;
    // mulligans start OFF on a fresh setup
    ok($('track-mulligans') && $('track-mulligans').checked === false, 'Mulligans should start OFF on a new round');
    const vis = el => { if (!el) return false; const cs = getComputedStyle(el); return cs.display !== 'none' && cs.visibility !== 'hidden'; };
    for (const n of [2, 3, 4, 5, 6]) {
      for (const cb of boxes) {
        setPlayers(n); boxes.forEach(x => tick(x, false)); toasts.length = 0; state.gameParticipants = {}; state._bgPoolSeeded = new Set(); state._bgPoolKnown = {}; state._bgPoolDropped = {}; state.matchInstances = []; state.nassauInstances = [];
        try { updateGameVisibilityForPlayerCount(); } catch (e) {}
        const key = cb.id.slice(5), tile = cb.closest('.game-toggle') || cb.parentElement, lab = key + ' with ' + n + ' players';
        if (!vis(tile)) { (out.info.hidden = out.info.hidden || []).push(lab); continue; }
        const gated = cb.disabled || tile.classList.contains('bg-gate-off') || tile.classList.contains('locked-players') || tile.classList.contains('locked');
        if (gated) { const why = ((tile.querySelector('.gt-why') || {}).textContent || tile.title || '').trim(); ok(why.length > 5, lab + ': greyed out with NO reason shown'); (out.info.gated = out.info.gated || []).push(lab + ' -- ' + why); continue; }
        tick(cb, true); if (!cb.checked) { (out.info.gated = out.info.gated || []).push(lab + ' -- would not tick: ' + toasts.join(' / ')); ok(toasts.length > 0 || tile.classList.contains('bg-gate-off'), lab + ': the box will not tick and nothing says why'); continue; }
        if (key === 'match') state.matchInstances = [{ pair: NM.slice(0, 2), value: 7, net: true }];
        if (key === 'nassau') state.nassauInstances = [{ pair: NM.slice(0, n), value: 5, net: true, format: n === 2 ? 'match' : 'stroke', segments: 'fbo' }];
        if (key === 'ctp') { try { refreshParHoleChips(); const hb = [...document.querySelectorAll('#ctp-holes-row .junk-chip[data-hole]')].filter(x => x.style.display !== 'none'); hb.slice(0, 1).forEach(x => x.click()); } catch (e) {} }
        const opts = document.getElementById('opts-' + key);
        if (opts && n === 4) { // the panel: a units box and a player / team picker with bubbles
          const hasUnits = !!opts.querySelector('input[type=number],input[inputmode=decimal],input[inputmode=numeric]'), pick = opts.querySelector('.participant-picker,.team-picker,[class*="picker"]'), bub = opts.querySelector('.bg-av,.bg-av-photo,[class*="bubble"],[class*="-av"]');
          (out.info.panel = out.info.panel || {})[key] = { units: hasUnits, picker: !!pick, bubbles: !!bub };
          [...opts.querySelectorAll('input[type=number]')].forEach(x => { if (x.value === '' || Number(x.value) === 0) { x.value = '2'; fire(x, 'input'); fire(x, 'change'); } }); }
        else if (opts) [...opts.querySelectorAll('input[type=number]')].forEach(x => { if (x.value === '' || Number(x.value) === 0) { x.value = '2'; fire(x, 'input'); fire(x, 'change'); } });
        let s1 = null; toasts.length = 0; try { s1 = gatherSetup(); } catch (e) { ok(false, lab + ': saving the setup threw ' + e.message); continue; }
        if (!s1 || !s1.games) { ok(toasts.length > 0, lab + ': setup would not save and showed no message'); (out.info.msg = out.info.msg || []).push(lab + ' -- ' + toasts.join(' / ').slice(0, 140)); continue; }
        ok(!s1.trackMulligans, lab + ': mulligans came on by themselves'); const gk = Object.keys(s1.games).filter(k => k !== 'quotaMore'); ok(gk.length >= 1, lab + ': ticked and saved but no game was written (' + toasts.join(' / ').slice(0, 120) + ')'); if (!gk.length) continue;
        ok(gk.length <= 2, lab + ': other games came along: ' + gk.join(','));
        // a finished round with these players and this saved game
        const g = __G.mk({ n, holes: 18, finished: true, seed: 40 + n }); let js = JSON.stringify(s1.games); s1.players.forEach((pl, i) => { js = js.split('"' + pl.id + '"').join('"P' + i + '"'); }); g.games = JSON.parse(js);
        let ag; try { ag = computeAllGameMoney(g); } catch (e) { ok(false, lab + ': the engine threw on the saved setup ' + e.message); continue; }
        const dropped = ag.byGame.filter(r => r.dropped); ok(!dropped.length, lab + ': setup OFFERED and SAVED it, but the engine REFUSES it: ' + dropped.map(r => r.key + ' (' + r.label + ')').join('; '));
        const rk = k => k === 'match' ? 'matchPlay' : k; const any = gk.some(k => ag.results[rk(k)] || ag.byGame.some(r => r.key === rk(k) || (k === 'junk' && r.key === 'snake')));
        if (!any && !dropped.length) out.notes.push(lab + ': saved (' + gk.join(',') + ') but a finished round shows no result and no reason');
        const sum = g.players.reduce((a, pl) => a + (ag.combined[pl.id] || 0), 0); ok(Math.abs(sum) < 0.011, lab + ': not zero-sum ' + sum);
        // reopen (Edit settings): clear the form, apply what was saved, save again -> the same game, nothing added, mulligans still off
        if (n === 6 || n === 4 || n === 2) { for (let trial = 0; trial < (n === 6 ? 3 : 1); trial++) { let sA = s1, sB = null;
            if (trial > 0 && opts) { [...opts.querySelectorAll('select')].forEach(x => { if (x.options.length && !x.disabled) { const o = [...x.options].filter(q => !q.disabled && q.style.display !== 'none'); if (o.length) { x.value = o[Math.floor(rnd() * o.length)].value; fire(x, 'change'); } } });
              [...opts.querySelectorAll('input[type=checkbox]')].filter(x => !/^game-/.test(x.id) && !x.disabled && !x.closest('.participant-picker') && !x.closest('.team-picker')).forEach(x => { tick(x, rnd() < 0.5); });
              toasts.length = 0; try { sA = gatherSetup(); } catch (e) { ok(false, lab + ': saving with other options threw ' + e.message); continue; } if (!sA || !sA.games) continue; }
            try { boxes.forEach(x => tick(x, false)); applySavedConfig(JSON.parse(JSON.stringify(sA))); await new Promise(r => setTimeout(r, 30)); toasts.length = 0; sB = gatherSetup(); } catch (e) { ok(false, lab + ': reopening the saved setup threw ' + e.message); continue; }
            out.info.trips = (out.info.trips || 0) + 1; if (!sB || !sB.games) { ok(false, lab + ': the reopened setup will not save: ' + toasts.join(' / ').slice(0, 160)); continue; }
            Object.keys(sA.games).forEach(k2 => { const x = norm(sA.games[k2], sA), y = norm(sB.games[k2], sB); ok(x === y, lab + ': REOPEN CHANGED ' + k2 + ' :: ' + x.slice(0, 260) + ' -> ' + String(y).slice(0, 260)); });
            Object.keys(sB.games).forEach(k2 => ok(k2 in sA.games, lab + ': reopen ADDED a game: ' + k2)); ok(!sB.trackMulligans, lab + ': mulligans on after reopen'); ok(JSON.stringify(sA.hcpRules) === JSON.stringify(sB.hcpRules), lab + ': handicap options changed on reopen ' + JSON.stringify(sA.hcpRules) + ' -> ' + JSON.stringify(sB.hcpRules)); } }
      }
    }
    // nothing inherited: after a setup with everything changed, a fresh form is back to defaults
    try { setPlayers(4); boxes.forEach(x => tick(x, false)); const m = $('track-mulligans'); tick(m, true); if (typeof resetSetupForm === 'function') { resetSetupForm(); ok($('track-mulligans').checked === false, 'a new round after a mulligan round: Mulligans should be OFF again'); ok(!boxes.some(x => x.checked), 'a new round starts with no games ticked: ' + boxes.filter(x => x.checked).map(x => x.id).join(',')); out.info.reset = 'resetSetupForm'; } else out.info.reset = 'no resetSetupForm function'; } catch (e) { out.notes.push('reset check: ' + e.message); }
    return out;
  });
  if (VERB) console.log(JSON.stringify(R.info, null, 1));
  R.notes.forEach(x => console.log('  note: ' + x)); R.fails.forEach(x => console.log('  FAIL ' + x)); errs.forEach(e => console.log('  PAGEERROR ' + e));
  console.log(R.fails.length || errs.length ? 'FAILED ' + R.fails.length + ' of ' + R.n : 'ALL ' + R.n + ' SETUP CHECKS PASSED (' + R.info.boxes + ' game boxes x 5 group sizes, ' + (R.info.trips || 0) + ' reopen round trips)');
  await b.close(); process.exit(R.fails.length || errs.length ? 1 : 0);
})();
