// qa/qa_v2299_t2card_pools_crossbet_purge.js -- Tyler 12/19 (Kerbo Group):
// (1) the event card's "Tourney games" listed only CTP; Skins, Long Putt, Low Net, Most GIRs, Fewest Putts were missing.
// (2) removing a player left him in a cross game (Nassau).
//   node qa/qa_v2299_t2card_pools_crossbet_purge.js golf-app.html
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html');
  const b = await chromium.launch(); const c = await b.newContext(); await c.route(/supabase\.co|jsdelivr/, r => r.abort());
  const p = await c.newPage(); await p.goto('file://' + FILE); await p.waitForTimeout(1500);
  const R = await p.evaluate(async () => {
    const out = {};
    const s = { dayGames: { 1: { ctp: { holes: [17], value: 1 } } }, tourneySkins: { on: true, mode: 'buyin', value: 5 }, tourneyLongPutt: { on: true, value: 1 },
      tourneySidePots: { girs: { on: true, value: 1 }, putts: { on: true, value: 1 }, lowNet: { on: true, value: 1 } },
      crossBets: { 1: { x1: { kind: 'nassau', value: 10, names: ['Gregory Jackson', 'Larry Perkins', 'Steve Miller', 'Tyler OConnor'] },
                        x2: { kind: 'match', value: 5, names: ['Larry Perkins', 'Tyler OConnor'] } } } };
    const ov = document.createElement('div'); ov.id = 'bg-rd-ov'; ov.innerHTML = '<div class="bg-rd-betsec"></div>'; document.body.appendChild(ov);
    _bgT2DetGames({ id: 't', settings: s }, { dayNum: 1 }, ['Tyler OConnor', 'Brian Meldrum', 'Hoon Choi'], false);
    out.card = Array.from(ov.querySelectorAll('.bg-rd-betsec .bg-rd-bets'))[0]?.innerText || '';
    try { t2MergeSettings = async (tid, fn) => { fn(s); return true; }; } catch (e) { out.err = String(e); }
    await t2PurgePlayerFromSettings('t', 'tp-larry', 'Larry Perkins');
    out.nassau = s.crossBets[1].x1.names; out.match = s.crossBets[1].x2;
    return out;
  });
  const fails = []; let n = 0; const ok = (cnd, name, d) => { n++; if (!cnd) fails.push(name + '   ' + JSON.stringify(d)); };
  for (const g of ['Closest to the Pin', 'Skins', 'Long Putt', 'Low Net', 'Most GIRs', 'Fewest Putts']) ok(R.card.includes(g), 'card lists ' + g, R.card);
  ok(/5 u/.test(R.card), 'Skins shows its 5 u', R.card);
  ok(JSON.stringify(R.nassau) === JSON.stringify(['Gregory Jackson', 'Steve Miller', 'Tyler OConnor']), 'removed player leaves the Nassau', R.nassau);
  ok(R.match.off === true && R.match.names.length === 1, 'a one-on-one with him is switched off', R.match);
  await b.close();
  if (fails.length) { console.log(fails.map(f => '  FAIL  ' + f).join('\n')); console.log('FAILED ' + (n - fails.length) + '/' + n); process.exit(1); }
  console.log('ALL ' + n + '/' + n + ' CHECKS PASSED');
})();
