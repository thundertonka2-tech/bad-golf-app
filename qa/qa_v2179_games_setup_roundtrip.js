// qa/qa_v2179_games_setup_roundtrip.js -- the setup screen: every game checkbox, every option set to a random legal value,
// gatherSetup -> applySavedConfig -> gatherSetup must give back the SAME game config (nothing lost or flipped on reopen),
// and a 2/3/4/5-player form shows a sensible message (or saves) -- never a raw error.
//   node qa/qa_v2179_games_setup_roundtrip.js golf-app.html [--verbose]
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html'); const VERB = process.argv.includes('--verbose');
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
  await p.route(/supabase\.co/, r => r.abort());
  await p.goto('file://' + FILE); await p.waitForTimeout(3000);
  const R = await p.evaluate(async (VERB) => {
    const out = { trips: 0, diffs: [], msgs: {}, errs: [], boxes: [] };
    const fire = (el, t) => el.dispatchEvent(new Event(t, { bubbles: true }));
    const tick = (el, v) => { if (el.checked !== v) { el.checked = v; fire(el, 'change'); } };
    let seed = 99; const rnd = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
    const setPlayers = n => { $('players-list').innerHTML = ''; ['Gregory Jackson', 'Steve Miller', 'Tyler OConnor', 'Larry Perkins', 'Kevin Wells'].slice(0, n).forEach((nm, i) => { try { addPlayerRow(nm.split(' ')[0], nm.split(' ')[1], [5, 4, 0, 9, 12][i], false, true); } catch (e) {} }); try { renderParticipantPickers(); } catch (e) {} };
    const toasts = []; const _st = window.showToast; window.showToast = m => { toasts.push(String(m)); };
    // ids -> names so two gathers (fresh player ids each time) compare
    const norm = (cfg, s) => { const nm = {}; (s.players || []).forEach(pl => nm[pl.id] = pl.name); const f = v => Array.isArray(v) ? v.map(f) : (v && typeof v === 'object' && !(v instanceof Set)) ? Object.keys(v).sort().reduce((o, k) => { if (k === 'savedAt' || k === 'puid') return o; o[nm[k] || k] = f(v[k]); return o; }, {}) : (typeof v === 'string' && nm[v]) ? nm[v] : v; return JSON.stringify(f(cfg)); };
    const boxes = [...document.querySelectorAll('input[type=checkbox][id^="game-"]')]; out.boxes = boxes.map(x => x.id);
    for (const n of [4, 2, 3, 5]) {
      for (const cb of boxes) {
        for (let trial = 0; trial < (n === 4 ? 5 : 1); trial++) {
          setPlayers(n); boxes.forEach(x => tick(x, false)); toasts.length = 0; state.gameParticipants = {}; state._bgPoolSeeded = new Set(); state._bgPoolKnown = {}; state._bgPoolDropped = {}; state.matchInstances = []; state.nassauInstances = [];
          const key = cb.id.slice(5); tick(cb, true);
          const tile = cb.closest('.game-toggle') || cb.parentElement; const offered = cb.checked && !cb.disabled && !(tile && (tile.classList.contains('locked') || tile.style.display === 'none' || getComputedStyle(tile).display === 'none' || tile.classList.contains('lg-off')));
          if (!offered) { (out.msgs[key] = out.msgs[key] || {})[n] = 'not offered for ' + n + ' players'; continue; }
          if (key === 'match') state.matchInstances = [{ pair: ['Gregory Jackson', 'Steve Miller'], value: trial ? 7 : 0, net: trial % 2 === 0 }];
          if (key === 'nassau') state.nassauInstances = [{ pair: ['Gregory Jackson', 'Steve Miller', 'Tyler OConnor', 'Larry Perkins', 'Kevin Wells'].slice(0, n), value: trial ? 5 : 0, net: trial % 2 === 0, format: trial % 3 ? 'match' : 'stroke', segments: trial % 2 ? 'fb' : 'fbo', carry: trial === 2, birdiePay: trial }];
          if (key === 'ctp') { try { refreshParHoleChips(); const hb = [...document.querySelectorAll('#ctp-holes-row .junk-chip[data-hole]')].filter(x => x.style.display !== 'none'); (trial % 2 ? hb.slice(0, 2) : hb.slice(-1)).forEach(x => x.click()); } catch (e) {} }
          const opts = document.getElementById('opts-' + key);
          // randomise every option in the game's own panel (trial 0 = the defaults)
          if (opts && trial > 0) {
            [...opts.querySelectorAll('select')].forEach(s => { if (s.options.length) { s.selectedIndex = Math.floor(rnd() * s.options.length); fire(s, 'change'); } });
            [...opts.querySelectorAll('input[type=checkbox]')].filter(x => !/^game-/.test(x.id) && !x.closest('.participant-picker')).forEach(x => { tick(x, rnd() < 0.5); });
            [...opts.querySelectorAll('input[type=number],input[type=range]')].forEach(x => { const mn = x.min !== '' ? Number(x.min) : 0, mx = x.max !== '' ? Number(x.max) : 20; const st = Number(x.step) > 0 ? Number(x.step) : 1; let v = mn + Math.floor(rnd() * ((Math.min(mx, mn + 40) - mn) / st + 1)) * st; x.value = String(v); fire(x, 'input'); fire(x, 'change'); });
          }
          let s1 = null, s2 = null, e1 = null;
          try { s1 = gatherSetup(); } catch (e) { e1 = 'gather1 threw ' + e.message; }
          const t1 = toasts.slice();
          if (e1) { out.errs.push([key, n, trial, e1]); continue; }
          if (!s1) { (out.msgs[key] = out.msgs[key] || {})[n] = t1.join(' | ') || '(no message, did not save)'; continue; }
          if (!s1.games || !Object.keys(s1.games).length) { (out.msgs[key] = out.msgs[key] || {})[n] = 'saved with NO game' + (t1.length ? ' (' + t1.join(' | ') + ')' : ''); continue; }
          // reopen: clear the form, apply the saved config, gather again
          try { boxes.forEach(x => tick(x, false)); applySavedConfig(JSON.parse(JSON.stringify(s1))); await new Promise(r => setTimeout(r, 30)); s2 = gatherSetup(); } catch (e) { out.errs.push([key, n, trial, 'reopen threw ' + e.message]); continue; }
          out.trips++;
          if (!s2) { out.diffs.push([key, n, trial, 'reopened form does not save: ' + toasts.slice(t1.length).join(' | ')]); continue; }
          Object.keys(s1.games).forEach(gk => { const a = norm(s1.games[gk], s1), bb = norm((s2.games || {})[gk], s2); if (a !== bb) out.diffs.push([key, n, trial, gk, a.slice(0, 500), bb.slice(0, 500)]); });
          Object.keys(s2.games || {}).forEach(gk => { if (!(gk in s1.games)) out.diffs.push([key, n, trial, 'reopen added a game: ' + gk]); });
        }
      }
    }
    window.showToast = _st; return out;
  }, VERB);
  const fails = [];
  R.errs.forEach(e => fails.push('THREW ' + JSON.stringify(e)));
  R.diffs.forEach(d => fails.push('REOPEN CHANGED ' + JSON.stringify(d)));
  console.log('checkboxes', R.boxes.length, 'round trips', R.trips);
  if (VERB) console.log(R.boxes.join(' '));
  Object.keys(R.msgs).forEach(k => console.log('  msg ' + k + ' ' + JSON.stringify(R.msgs[k])));
  errs.forEach(e => fails.push('PAGEERROR ' + e));
  fails.forEach(f => console.log('  FAIL  ' + f.slice(0, 1300)));
  console.log(fails.length ? 'FAILED (' + fails.length + ')' : 'ALL ' + R.trips + ' ROUND TRIPS PASSED');
  await b.close(); process.exit(fails.length ? 1 : 0);
})();
