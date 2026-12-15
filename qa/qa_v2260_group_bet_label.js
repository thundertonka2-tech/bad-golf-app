// qa_v2260_group_bet_label.js -- v2260 QA (tourney2), Tyler decision 4: on the whole-tournament breakdown a cart's own
// side game reads "Skins (group bet)", not "Skins (your group)" (it showed under players of other carts). The Board's
// own "Group total" view keeps "(your group)" -- there it is the group whose card is open. Label only: same units.
//   node qa_v2260_group_bet_label.js golf-app.html        (reads i18n/<lang>.json beside the html)
const L = require('./qa_v2260_lib.js'); const path = require('path'), fs = require('fs');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html');
  const b = await L.chromium.launch(); const fails = []; let n = 0;
  const ok = (c, name, d) => { n++; if (!c) fails.push(name + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 900) : '')); };
  const { ctx, p, errs } = await L.openPage(b, 390, false, FILE);
  // event E: group 1 (five players) has its own Skins game, 1 a skin; event A: group 1 has its own Nassau
  for (const [k, game, grpN] of [['evE', 'Skins', 5], ['evA', 'Nassau', 4]]) {
    const spec = L.withGross(L.S[k](), 1); spec.id = 'T-gb-' + k;
    const r = await p.evaluate(async ([spec, game]) => {
      const E = __qaBuild(spec); __qaInstall(E, spec.me); const T = E.T; const N = s => String(s || '').replace(/\s+/g, ' ').trim();
      const pay = await t2ComputeCombinedPayouts(T);
      const col = pay.byGame.find(x => new RegExp('^' + game + ' \\((group game|your group)\\)$').test(x.key));
      const g1 = E.rows.find(r => r.data.t2.group === 1 && r.data.t2.day === 1).data; const own = computeAllGameMoney(g1);
      const ownRow = (own.byGame || []).find(x => /^grp:/.test(x.key) && new RegExp('^' + game).test(x.label));
      // the column on the tournament total = the group's own figures, re-keyed by name
      const byName = {}; pay.rows.forEach(r => { byName[normalizeNameSegment(r.name)] = (col && col.money && col.money[r.id]) || 0; });
      const same = !!ownRow && g1.players.every(pl => Math.abs((ownRow.money[pl.id] || 0) - (byName[normalizeNameSegment(pl.name)] || 0)) < 1e-9);
      const others = pay.rows.filter(r => !g1.players.some(pl => normalizeNameSegment(pl.name) === normalizeNameSegment(r.name))).map(r => (col && col.money && col.money[r.id]) || 0);
      const d = document.createElement('div'); d.innerHTML = _t2BreakdownTableHtml(pay.byGame, pay.rows);
      let text = ''; try { text = await buildCombinedSettleUpText(T, pay, { allowProvisional: true }); } catch (e) {}
      return { keys: pay.byGame.map(x => x.key), col: col ? col.key : null, heads: [...d.querySelectorAll('thead th')].map(th => N(th.textContent)), ownLabel: ownRow ? ownRow.label : null, same, others,
        colSum: col ? Object.keys(col.money).reduce((a, x) => a + col.money[x], 0) : null, nonZero: col ? Object.keys(col.money).filter(x => Math.abs(col.money[x]) > 0.005).length : 0, sum: pay.rows.reduce((a, r) => a + r.net, 0), text: /your group/i.test(text) };
    }, [spec, game]);
    const tag = k + ': ';
    ok(r.col === game + ' (group game)', tag + 'the tournament breakdown column is "' + game + ' (group game)"', r.keys);
    ok(!r.keys.some(x => /your group/i.test(x)) && !r.heads.some(x => /your group/i.test(x)) && r.heads.some(x => x.indexOf(game + ' (group game)') === 0), tag + 'no "(your group)" on the whole-tournament breakdown', r.heads);
    ok(!r.text, tag + 'nor in the texted standings', r.text);
    ok(r.ownLabel === game + ' (your group)', tag + 'the group\'s own Board view (Group total) still says "(your group)"', r.ownLabel);
    ok(r.same && r.nonZero >= 2 && r.nonZero <= grpN && r.others.every(v => v === 0) && Math.abs(r.colSum) < 1e-9, tag + 'same units under the renamed column: the group\'s own figures, zero for other carts, zero-sum', [r.same, r.nonZero, r.others, r.colSum]);
    ok(Math.abs(r.sum) < 0.01, tag + 'event zero-sum', r.sum);
  }
  const want = { es: '{0} (juego de grupo)', ko: '{0} (조 게임)', ja: '{0}（組のゲーム）', zh: '{0}（组内游戏）' }; const BAD = /apuesta|apostar|베팅|내기|賭|赌|下注/;
  for (const lang of Object.keys(want)) { let d = null; try { d = JSON.parse(fs.readFileSync(path.join(path.dirname(FILE), 'i18n', lang + '.json'), 'utf8')); } catch (e) {}
    const hit = d && (d.p.find(a => a[0] === '{0} (group game)') || [])[1];
    ok(hit === want[lang] && !BAD.test(hit) && !!d.x['(group game)'], lang + '.json translates "{0} (group game)" with no betting word', hit);
    ok(!!d && !!d.p.find(a => a[0] === '{0} (your group)') && d.n === Object.keys(d.x).length + d.p.length, lang + '.json keeps "(your group)" and its count is in step', d && d.n); }
  ok(!errs.length, 'no page errors', errs);
  await ctx.close(); await b.close();
  console.log((fails.length ? 'FAIL' : 'PASS') + '  qa_v2260_group_bet_label ' + (n - fails.length) + '/' + n); fails.forEach(f => console.log('  ✗ ' + f));
  process.exit(fails.length ? 1 : 0);
})();
