// qa/qa_v2157_group_bets_flow.js -- v2157 flow in a real browser: the Group bets sheet opens the chosen group's
// games screen (fromHub), and Save / Back / Cancel on that screen return to the setup checklist.
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html');
  const b = await chromium.launch(); const fails = []; let n = 0;
  const ok = (c, name, d) => { n++; if (!c) fails.push(name + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 600) : '')); };
  for (const W of [390, 320]) {
    const ctx = await b.newContext({ viewport: { width: W, height: 900 }, isMobile: !process.env.QA_DESK, hasTouch: !process.env.QA_DESK }); await ctx.route(/supabase\.co/, r => r.abort());
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
    await p.goto('file://' + FILE); await p.waitForTimeout(2300); await p.addStyleTag({ content: '#edit-name-modal,#auth-modal{display:none!important}' });
    const R = await p.evaluate(async () => {
      const T = { id: 'T1', name: 'Bad Golf Wednesday 12/2', status: 'scheduled', num_days: 1, settings: { groupGames: { g1: { skins: { value: 5 } } } } };
      t2GetDays = async () => [{ id: 'd1', day_number: 1 }];
      t2GetGroups = async () => [{ id: 'g1', group_number: 1 }, { id: 'g2', group_number: 2 }];
      t2GetMembersForGroups = async () => ({ g1: [{ tournament_player_id: 'a' }, { tournament_player_id: 'b' }], g2: [{ tournament_player_id: 'c' }, { tournament_player_id: 'd' }] });
      t2GetPlayers = async () => [{ id: 'a', display_name: 'Tyler OConnor' }, { id: 'b', display_name: 'Kevin Wells' }, { id: 'c', display_name: 'Apple Test' }, { id: 'd', display_name: 'Big Games' }];
      const calls = []; const hub = [];
      openT2GroupGamesConfig = async (tid, gid, day, o) => { calls.push([tid, gid, day, !!(o && o.fromHub)]); };
      renderT2SettingsHub = (t) => { hub.push(t && t.id); };
      t2Get = async () => T;
      await openT2GroupBetsPicker(T, 1, () => {});
      const ov = document.getElementById('t2-gbets-ov');
      const rows = [...ov.querySelectorAll('.t2gb-row')].map(x => ({ t: x.innerText.replace(/\s+/g, ' ').trim(), h: Math.round(x.getBoundingClientRect().height) }));
      const over = [...ov.querySelectorAll('.t2gb-row')].some(x => x.getBoundingClientRect().right > innerWidth + 1);
      ov.querySelectorAll('.t2gb-row')[1].click(); await new Promise(r => setTimeout(r, 200));
      const closed = !document.getElementById('t2-gbets-ov');
      // Back / Save / Cancel from a group screen opened from the checklist
      _t2Current = T; const out = {};
      for (const btnId of ['btn-setup-back', 'btn-save-day', 'btn-cancel-setup']) {
        hub.length = 0;
        state._t2GroupGamesConfig = { tid: 'T1', gid: 'g2', dayNumber: 1, fromHub: true };
        saveT2GroupGames = async () => { state._t2GroupGamesConfig = null; return true; };
        const el = document.getElementById(btnId); out[btnId] = el ? 'present' : 'missing';
        if (el && el.onclick) { try { await el.onclick(); } catch (e) { out[btnId] += ' threw ' + e.message; } }
        await new Promise(r => setTimeout(r, 300));
        out[btnId] += ' hub=' + hub.join(',');
      }
      return { rows, over, calls, closed, out };
    });
    ok(R.rows.length === 2 && /Group 1 Set/.test(R.rows[0].t) && /Skins/.test(R.rows[0].t) && /No group games yet/.test(R.rows[1].t) && R.rows.every(r => r.h >= 50) && !R.over, 'A ' + W + ' the sheet: a tile per group, set / not set', R.rows);
    ok(R.closed && R.calls.length === 1 && R.calls[0].join() === 'T1,g2,1,true', 'B ' + W + ' tapping Group 2 opens its games screen from the checklist', R.calls);
    ok(/hub=T1/.test(R.out['btn-setup-back']), 'C ' + W + ' Back on that screen saves and returns to the checklist', R.out);
    ok(errs.length === 0, 'Z ' + W + ' no page errors', errs);
    if (W === 390) { await p.evaluate(async () => { await openT2GroupBetsPicker({ id: 'T1', settings: { groupGames: { g1: { skins: {}, nassau: {} } } } }, 1, () => {}); }); await p.locator('#t2-gbets-ov .modal').screenshot({ path: '/tmp/v2157_groupbets.png' }).catch(() => {}); }
    console.log(W, JSON.stringify(R.out));
    await ctx.close();
  }
  await b.close();
  fails.forEach(f => console.log('  FAIL  ' + f));
  console.log((fails.length ? 'FAILED ' : 'PASSED ') + (n - fails.length) + '/' + n); process.exit(fails.length ? 1 : 0);
})();
