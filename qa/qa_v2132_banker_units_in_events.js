// qa/qa_v2132_banker_units_in_events.js -- Tyler 12/1: tournament Configure Day hid Banker's
// "Default value per player" box but the Banker check still demanded it.
//   node qa/qa_v2132_banker_units_in_events.js golf-app.html
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html');
  const b = await chromium.launch(); const fails = []; let n = 0;
  const ok = (c, name, d) => { n++; if (!c) fails.push(name + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 600) : '')); };
  const ctx = await b.newContext({ viewport: { width: 900, height: 1000 } }); await ctx.route(/supabase\.co/, r => r.abort());
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
  await p.goto('file://' + FILE); await p.waitForTimeout(2300);
  await p.addStyleTag({ content: '#edit-name-modal,#auth-modal{display:none!important}' });
  const R = await p.evaluate(async () => {
    const toasts = []; showToast = m => toasts.push(String(m));
    try { switchTab('setup'); } catch (e) {}
    await setupNewGameForm({ course: 'QA', pars: Array(18).fill(4), sis: [...Array(18).keys()].map(i => i + 1), players: [{ name: 'Al' }, { name: 'Bo' }, { name: 'Cy' }] });
    // Director's Configure Day
    state._t2DayConfig = true; state._t2GroupConfig = false; state._lgSideGamesCfg = false;
    document.body.classList.add('t2-day-config'); document.body.classList.remove('t2-group-config');
    const tick = id => { const cb = document.getElementById(id); if (cb && !cb.checked) cb.click(); };
    tick('game-banker'); tick('game-nassau');
    t2NoMainUnits(true);
    const bf = document.getElementById('banker-default-bet').closest('.field');
    const nf = (() => { const o = document.getElementById('opts-nassau'); return o ? [...o.querySelectorAll('.field')].find(f => f.querySelector('input[type=number]') && /per|units|value/i.test((f.querySelector('label') || {}).textContent || '')) : null; })();
    const out = { bankerHidden: bf.classList.contains('t2-nounits') || getComputedStyle(bf).display === 'none', nassauHidden: nf ? (nf.classList.contains('t2-nounits')) : null };
    // the check: blank -> blocked with the message; a value -> passes
    document.getElementById('banker-default-bet').value = '';
    let g1 = null; try { g1 = gatherSetup(); } catch (e) {}
    out.blankBlocked = g1 === null && toasts.some(t => /default value per player/i.test(t));
    document.getElementById('banker-default-bet').value = '5'; toasts.length = 0;
    let g2 = null; try { g2 = gatherSetup(); } catch (e) { out.err = String(e); }
    out.withValue = g2 && g2.games && g2.games.banker ? g2.games.banker.defaultBet : null;
    out.toasts2 = toasts.slice();
    return out;
  });
  ok(!R.bankerHidden, 'Configure Day: Banker "Default value per player" box is shown', R);
  ok(R.nassauHidden === true || R.nassauHidden === null, 'Configure Day: other main games still hide units (v1580)', R);
  ok(R.blankBlocked, 'blank value still asks for one (v2002 check)', R);
  ok(R.withValue === 5 && !R.toasts2.some(t => /default value per player/i.test(t)), 'a value of 5 passes and is saved', R);
  ok(errs.length === 0, 'no page errors', errs);
  await b.close();
  console.log((fails.length ? 'FAIL' : 'PASS') + '  qa_v2132 ' + (n - fails.length) + '/' + n + '  ' + path.basename(FILE));
  fails.forEach(f => console.log('  x ' + f));
  process.exit(fails.length ? 1 : 0);
})();
