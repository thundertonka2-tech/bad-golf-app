// qa/qa_v2443_games_same_figure.js -- one whole-unit figure per player everywhere a total is printed (Tyler 11/2, v1998):
// the settle (bgSettleNets) against the texted standings, who-pays-who, the finish notification, the watch, the Game history row and the
// end-of-round summary -- for every game alone and for mixes, with awkward unit values (0.25, 2.5, 3.33) so the rounding is really used.
//   node qa/qa_v2443_games_same_figure.js golf-app.html
'use strict';
const path = require('path'), vm = require('vm'); const { loadApp } = require(path.join(__dirname, 'app.js')); const LIB = require('./qa_v2179_games_lib.js');
const app = loadApp(path.resolve(process.argv[2] || 'golf-app.html'));
app.ctx.__done = R => { R.fails.slice(0, 40).forEach(f => console.log('  FAIL ' + f)); console.log('rounds', R.rounds, 'surfaces read', JSON.stringify(R.seen)); console.log(R.fails.length ? 'FAILED ' + R.fails.length + ' of ' + R.n : 'ALL ' + R.n + ' SAME-FIGURE CHECKS PASSED'); process.exit(R.fails.length ? 1 : 0); };
vm.runInContext('console.warn = () => {}; var __G = (' + LIB.toString() + ')();', app.ctx);
async function T() {
  const { mk, cat, rnd, setSeed } = __G; const out = { n: 0, fails: [], rounds: 0, seen: { text: 0, pays: 0, finish: 0, watch: 0, history: 0, summary: 0 } }; const J = x => JSON.stringify(x);
  const keys = Object.keys(cat(mk({ n: 4 }))); const VAL = [0.25, 2.5, 3.33, 1, 0.5, 7];
  const frac = (c, v) => { c = JSON.parse(J(c)); ['value', 'buyin', 'base', 'gir', 'sandy', 'barkie', 'birdie', 'eagle', 'defaultBet', 'bfValue'].forEach(f => { if (typeof c[f] === 'number' && c[f] > 0) c[f] = v; }); (c.instances || []).forEach(i => { if (i.value > 0) i.value = v; }); return c; };
  const one = async (sh, ks, v, cap) => { const g = mk(sh), C = cat(g); ks.forEach(k => { g.games[k] = frac(C[k], v); }); if (cap) g.unitCap = cap; const lab = ks.join('+') + ' ' + sh.n + 'p/' + (sh.holes || 18) + ' @' + v + (cap ? ' cap' + cap : ''); out.rounds++;
    let ag; try { ag = computeAllGameMoney(g); } catch (e) { out.fails.push(lab + ' settle threw ' + e); return; } const nets = bgSettleNets(ag.combined, g.players), ids = g.players.map(p => p.id); const ok = (c, m) => { out.n++; if (!c) out.fails.push(lab + ' ' + m + ' :: settle ' + J(nets) + ' from ' + J(ids.map(id => Math.round((ag.combined[id] || 0) * 100) / 100))); };
    ok(ids.reduce((a, id) => a + nets[id], 0) === 0, 'settle does not add to zero');
    const num = s => +String(s).replace('−', '-').replace('+', '');
    // the texted standings
    try { const t = await bgPlainRoundShareText(g); const L = String(t).split('\n'); g.players.forEach(p => { const nm = displayFull(p), ln = L.find(x => x.indexOf('  ' + nm + '  ') === 0); if (!ln) { if (nets[p.id] !== 0 && /RESULTS/.test(t)) ok(false, 'texted standings leave out ' + nm); return; } out.seen.text++; ok(num(ln.slice(nm.length + 4)) === nets[p.id], 'TEXTED standings print ' + ln.trim()); });
      const pays = calculateSettlements(ag.combined, g.players); pays.forEach(x => { out.seen.pays++; ok(L.some(l => l.indexOf(x.from + ' → ' + x.to + '  ' + x.amount) === 0), 'texted who-pays-who is missing ' + x.from + ' → ' + x.to + ' ' + x.amount); });
      const net2 = {}; ids.forEach(id => { net2[id] = 0; }); pays.forEach(x => { net2[x.fromId] -= x.amount; net2[x.toId] += x.amount; }); ok(ids.every(id => net2[id] === nets[id]), 'who-pays-who does not come to the settle figure ' + J(net2));
      ok(!/NaN|undefined|\[object/.test(t), 'texted standings have a broken word'); } catch (e) { out.fails.push(lab + ' text threw ' + e); }
    // the finish notification
    try { const f = bgFinishSummaryLines(g); String(f).split('\n').forEach(ln => { const p = g.players.find(q => ln.indexOf('. ' + displayFirst(q, g.players) + ' ') > 0); if (!p) return; const m = ln.match(/ · ([+-]\d+)$/); out.seen.finish++; ok((m ? +m[1] : 0) === nets[p.id], 'FINISH notification prints ' + ln); }); } catch (e) { out.fails.push(lab + ' finish threw ' + e); }
    // the watch
    try { const w = bgWatchStandings(g); if (w && w.units) ids.forEach(id => { out.seen.watch++; ok(w.units[id] === nets[id], 'WATCH shows ' + id + ' ' + w.units[id]); }); } catch (e) { out.fails.push(lab + ' watch threw ' + e); }
    // Game history rows (the round's frozen cents, as the archive writes them)
    try { const net = {}; ids.forEach(id => { net[id] = Math.round((ag.combined[id] || 0) * 100) / 100; }); const sum = ids.reduce((a, id) => a + net[id], 0); if (Math.abs(sum) <= Math.max(0.05, ids.length * 0.01 + 0.005)) { const g2 = JSON.parse(J(g)); g2.settledMoney = { at: g2.finishedAt, build: 'qa', source: 'group', net }; localStorage.setItem('game:' + g.code, J(g2));
        g.players.forEach(p => { out.seen.history++; const h = bgHistoryRowWhole({ money: net[p.id], gameCode: g.code }, p.name); ok(h === nets[p.id], 'GAME HISTORY row prints ' + p.name + ' ' + h); }); localStorage.removeItem('game:' + g.code); } } catch (e) { out.fails.push(lab + ' history threw ' + e); }
    // the end-of-round summary
    try { const h = String(buildRoundSummary(g)).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' '); const fs = h.split('Final units')[0]; g.players.forEach(p => { const nm = displayFull(p).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), m = fs.match(new RegExp('\\d\\. ' + nm + ' Gross \\d+(?: · Net \\d+)? ([+\\-−]?\\d+(?:\\.\\d+)?)(?= \\d\\. | $|[^\\d.])')); if (!m) return; out.seen.summary++; ok(num(m[1]) === nets[p.id], 'ROUND SUMMARY standings print ' + p.name + ' ' + m[1]); }); } catch (e) { out.fails.push(lab + ' summary threw ' + e); }
  };
  const SH = [{ n: 4, holes: 18, finished: true, seed: 5 }, { n: 3, holes: 18, finished: true, seed: 6 }, { n: 6, holes: 9, finished: true, seed: 7 }, { n: 2, holes: 18, finished: true, seed: 8 }, { n: 5, holes: 18, finished: true, seed: 9, leaver: true }];
  for (const sh of SH) for (const k of keys) for (const v of [0.25, 2.5, 3.33]) await one(sh, [k], v, 0);
  setSeed(909); for (let t = 0; t < 600; t++) { const sh = Object.assign({}, SH[t % SH.length], { seed: 300 + t }), m = 2 + (t % 5), ks = []; while (ks.length < m) { const k = keys[Math.floor(rnd() * keys.length)]; if (ks.indexOf(k) < 0) ks.push(k); } await one(sh, ks, VAL[t % VAL.length], t % 4 === 3 ? [4, 15][t % 2] : 0); }
  return out;
}
vm.runInContext('(' + T.toString() + ')().then(__done, e => { console.log("crashed " + (e && e.stack || e)); __done({ fails: ["crashed"], n: 1, rounds: 0, seen: {} }); })', app.ctx);
