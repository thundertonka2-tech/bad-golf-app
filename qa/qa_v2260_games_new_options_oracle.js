// qa_v2260_games_new_options_oracle.js -- games QA (regression suite, passes on the base build and on the patched one).
// Hand-written rules math, independent of the app's engines, for everything added since the v2179 pass, compared with
// the real engine functions on thousands of random rounds (2-5 players, 18 and 9 holes, plus handicaps, ties):
//   Banker: automatic par-3 triple / press triples on par 3s (press-back x2) / presses on par 3s only / closest to the
//           pin takes the bank / banker pays double (par 3s or every hole) -- all stacked, with player presses, press-backs,
//           blind presses, birdie doubles, auto-press, net and gross; calcBanker AND the live banner's standings
//   Quota:  the main bet plus up to three extra Quota bets on one card (per point or entry pool, 80/20), each on its own
//   Unit restrictions: the max-loss rule (capped player back to -cap; the excess off the players who are up, pro rata)
//   Umbrella net / gross and its birdie point (gross / net), start on the back
//   CTP: pay each hole, exact ties, "Nobody on the green", par or better, Hero Tax, one pool for the round
//   Hammer: Team (1v1, 2v2) and Individual, folds, doubled stakes, halved holes carry
//   Skins: natural birdie beats a net tie x carry / split / none;  Group Nassau: Push or Carry on a tied side
//   node qa_v2260_games_new_options_oracle.js golf-app.html
const { chromium } = require('playwright'), path = require('path');
const LIB = require('./qa_v2179_games_lib.js');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html');
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 390, height: 844 } }); await ctx.route(/supabase\.co/, r => r.abort());
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
  await p.goto('file://' + FILE); await p.waitForTimeout(2300);
  await p.evaluate(() => { saveGame = async () => true; console.warn = () => {}; showToast = () => {}; });
  await p.evaluate('window.__G = (' + LIB.toString() + ')();');
  const R = await p.evaluate(() => {
const { mk, cat } = window.__G; const fails = []; let n = 0; const cnt = {}; const combos = {}; let seed, rnd, pick, strokes;

strokes = (hcp, si, nH) => { if (!(si > 0)) return 0; if (hcp < 0) { const give = -hcp, rank = nH + 1 - si; let s = 0; for (let k = 0; k < 10; k++) if (give >= k * nH + rank) s--; return s; } let s = 0; for (let k = 0; k < 10; k++) if (hcp >= k * nH + si) s++; return s; };
seed = 777; rnd = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; }; pick = a => a[Math.floor(rnd() * a.length)];
const Z = g => { const m = {}; g.players.forEach(p => m[p.id] = 0); return m; };
const cmp = (label, g, want, have) => { n++; cnt[label.split(' ')[0]] = (cnt[label.split(' ')[0]] || 0) + 1; const off = g.players.filter(p => Math.abs((want[p.id] || 0) - ((have || {})[p.id] || 0)) > 0.011); if (off.length) fails.push(label + ' rules ' + JSON.stringify(g.players.map(p => +(want[p.id] || 0).toFixed(2))) + ' engine ' + JSON.stringify(g.players.map(p => +(((have || {})[p.id]) || 0).toFixed(2)))); };
const qPts = (g, p) => { const H = g.pars.length; let t = 0; for (let h = 0; h < H; h++) { const d = g.scores[p.id][h] - g.pars[h]; t += d <= -3 ? 8 : d === -2 ? 6 : d === -1 ? 4 : d === 0 ? 2 : d === 1 ? 1 : 0; } return t - ((H === 9 ? 18 : 36) - p.hcp); };
const quotaO = (g, c) => { const m = Z(g); const P = g.players.filter(p => c.participants.indexOf(p.id) >= 0); const r = {}; P.forEach(p => r[p.id] = qPts(g, p)); const top = Math.max(...P.map(p => r[p.id])); const W = P.filter(p => r[p.id] === top);
  if (c.mode === 'perpoint') { P.forEach(p => { if (W.indexOf(p) >= 0) return; const owe = (top - r[p.id]) * c.value; m[p.id] -= owe; W.forEach(w => m[w.id] += owe / W.length); }); return m; }
  const pot = c.buyin * P.length; P.forEach(p => m[p.id] -= c.buyin); if (c.payout === '8020' && W.length === 1) { m[W[0].id] += pot * 0.8; const rest = P.filter(p => p !== W[0]); const s2 = Math.max(...rest.map(p => r[p.id])); const S = rest.filter(p => r[p.id] === s2); S.forEach(p => m[p.id] += pot * 0.2 / S.length); } else W.forEach(p => m[p.id] += pot / W.length); return m; };
for (let i = 0; i < 400; i++) { const np = pick([2, 3, 4, 5]), H = pick([18, 18, 9]); const g = mk({ n: np, holes: H, finished: true, seed: 3000 + i, tie: i % 17 === 0, hcps: [pick([0, 5, 12, -2]), pick([0, 9, 18]), pick([3, 24, -1]), 7, 15].slice(0, np) }); const ids = g.players.map(p => p.id), nm = g.players.map(p => p.name);
  const sub = () => { const k = 2 + Math.floor(rnd() * (np - 1)); const s = ids.slice().sort(() => rnd() - 0.5).slice(0, k); return g.players.filter(p => s.indexOf(p.id) >= 0).map(p => p.id); };
  const mkQ = () => { const ps = sub(); const pool = rnd() < 0.4; return { mode: pool ? 'pool' : 'perpoint', net: true, basis: 'auto', value: pool ? 0 : pick([1, 2, 0.5]), buyin: pool ? pick([5, 10]) : 0, payout: pool ? pick(['winner', '8020']) : 'winner', participants: ps, participantNames: ps.map(id => nm[ids.indexOf(id)]) }; };
  g.games.quota = mkQ(); const extra = [mkQ(), mkQ(), mkQ()].slice(0, 1 + Math.floor(rnd() * 3)); g.games.quotaMore = extra;
  const ag = computeAllGameMoney(g); cmp('quota main', g, quotaO(g, g.games.quota), (ag.byGame.find(b => b.key === 'quota') || {}).money);
  extra.forEach((c, k) => cmp('quotaX' + (k + 1) + ' #' + i + ' ' + JSON.stringify(c).slice(0, 120), g, quotaO(g, c), (ag.byGame.find(b => b.key === 'quotaX' + (k + 1)) || {}).money));
  const tot = Z(g); [g.games.quota].concat(extra).forEach(c => { const m = quotaO(g, c); ids.forEach(id => tot[id] += m[id]); }); cmp('quotaTotal', g, tot, ag.combined);
  // unit cap on top (property: the hand rule)
  const cap = pick([1, 3, 5, 10, 25]); g.unitCap = cap; const ag2 = computeAllGameMoney(g); const want = Object.assign({}, tot); let ex = 0, up = 0; ids.forEach(id => { if (tot[id] < -cap) ex += -cap - tot[id]; else if (tot[id] > 0) up += tot[id]; }); if (ex > 0.01 && up > 0) ids.forEach(id => { if (tot[id] < -cap) want[id] = -cap; else if (tot[id] > 0) want[id] = tot[id] - ex * tot[id] / up; });
  n++; cnt.cap = (cnt.cap || 0) + 1; const off = ids.filter(id => Math.abs(want[id] - ag2.combined[id]) > 0.03); if (off.length) fails.push('unitcap ' + cap + ' raw ' + JSON.stringify(tot) + ' want ' + JSON.stringify(want) + ' engine ' + JSON.stringify(ag2.combined));
  if (ids.some(id => ag2.combined[id] < -cap - 0.011)) fails.push('unitcap ' + cap + ' someone below the cap ' + JSON.stringify(ag2.combined)); if (ids.some(id => tot[id] > 0 && ag2.combined[id] < -0.011)) fails.push('unitcap flipped a winner negative ' + JSON.stringify([tot, ag2.combined]));
  const st = bgSettleNets(ag2.combined, g.players); if (ids.some(id => st[id] < -cap)) fails.push('unitcap ' + cap + ': settled whole units put someone past the cap ' + JSON.stringify([ag2.combined, st]));
}
// Umbrella
for (let i = 0; i < 250; i++) { const H = pick([18, 18, 9]); const g = mk({ n: 4, holes: H, finished: true, seed: 5000 + i, hcps: [pick([0, 5, -2]), pick([9, 18]), pick([3, 24]), pick([7, 30])] }); const c = Object.assign({}, cat(g).umbrella, { net: rnd() < 0.5, birdieBasis: pick(['gross', 'net', undefined]), value: pick([1, 0.5]) }); if (c.birdieBasis === undefined) delete c.birdieBasis; g.games.umbrella = c; if (i % 4 === 0) g.startHole = H === 18 ? 10 : 5;
  const A = c.teamA.map(id => g.players.find(p => p.id === id)), B = c.teamB.map(id => g.players.find(p => p.id === id)); let a = 0, b = 0; const seq = []; for (let k = 0; k < H; k++) seq.push(((g.startHole || 1) - 1 + k) % H + 1);
  for (let h = 0; h < H; h++) { const worth = seq.indexOf(h + 1) + 1; const sc = p => g.scores[p.id][h], nt = p => c.net ? sc(p) - strokes(p.hcp, g.sis[h], H) : sc(p); const gir = p => { const v = g.girData[p.id][h]; return v === 1 || v === true; };
    let aw = 0, bw = 0; const pt = (x, y) => { if (x < y) aw++; else if (y < x) bw++; }; pt(Math.min(...A.map(nt)), Math.min(...B.map(nt))); pt(nt(A[0]) + nt(A[1]), nt(B[0]) + nt(B[1]));
    for (let s = 0; s < 2; s++) { const x = girStatusFor(g, A[s].id, h + 1) === true, y = girStatusFor(g, B[s].id, h + 1) === true; if (x && !y) aw++; else if (y && !x) bw++; }
    const bird = T => T.some(p => (c.birdieBasis === 'gross' ? sc(p) : nt(p)) <= g.pars[h] - 1); const ab = bird(A), bb = bird(B); if (ab && !bb) aw++; else if (bb && !ab) bw++;
    let ah = aw * worth, bh = bw * worth; if (aw === 5 && bw === 0) ah *= 2; if (bw === 5 && aw === 0) bh *= 2; a += ah; b += bh; }
  const m = Z(g); A.forEach(p => m[p.id] = (a - b) * c.value); B.forEach(p => m[p.id] = -(a - b) * c.value); cmp('umbrella ' + JSON.stringify([c.net, c.birdieBasis, g.startHole]), g, m, calcUmbrella(g).money); }
// CTP: pay each hole (ties, nobody, par or better, hero tax) and one pool
for (let i = 0; i < 300; i++) { const np = pick([2, 3, 4, 5]), H = pick([18, 9]); const g = mk({ n: np, holes: H, finished: true, seed: 7000 + i }); const ids = g.players.map(p => p.id); const holes = g.pars.map((p, k) => p === 3 ? k + 1 : 0).filter(Boolean).concat(rnd() < 0.3 ? [1] : []);
  const c = { value: pick([5, 2, 1]), holes, mode: pick(['', '', 'pool']), heroTax: rnd() < 0.4, parReq: rnd() < 0.4, participants: ids.slice(0, rnd() < 0.3 && np > 2 ? np - 1 : np) }; c.participantNames = c.participants.map(id => g.players.find(p => p.id === id).name); if (c.mode === 'pool') { c.heroTax = false; c.parReq = false; } g.games.ctp = c; g.ctpData = {};
  holes.forEach(h => { const r = rnd(); if (r < 0.15) return; if (r < 0.3) { g.ctpData[h] = { none: true }; return; } const d = { pid: pick(ids), ft: 4, in: 2 }; if (rnd() < 0.2) d.co = [pick(ids)]; g.ctpData[h] = d; });
  const P = g.players.filter(p => c.participants.indexOf(p.id) >= 0); const m = Z(g);
  if (c.mode === 'pool') { const w = {}; P.forEach(p => w[p.id] = 0); holes.forEach(h => { const d = g.ctpData[h]; if (!d || !d.pid) return; const t = [d.pid].concat(d.co || []).filter((x, k, a) => a.indexOf(x) === k).filter(id => c.participants.indexOf(id) >= 0); t.forEach(id => w[id] += 1 / t.length); }); const best = Math.max(...P.map(p => w[p.id])); const W = P.filter(p => w[p.id] === best); if (best > 0 && W.length < P.length) { P.forEach(p => m[p.id] -= c.value); W.forEach(p => m[p.id] += c.value * P.length / W.length); } }
  else holes.forEach(h => { const d = g.ctpData[h]; if (!d || !d.pid) return; const t = [d.pid].concat(d.co || []).filter((x, k, a) => a.indexOf(x) === k).filter(id => c.participants.indexOf(id) >= 0); if (!t.length) return; const L = P.filter(p => t.indexOf(p.id) < 0);
      t.forEach(w => { const s = g.scores[w][h - 1]; const worse = (c.heroTax || c.parReq) && s > g.pars[h - 1]; if (worse && !c.heroTax) return; L.forEach(p => { const x = c.value / t.length * (worse ? -1 : 1); m[p.id] -= x; m[w] += x; }); }); });
  const r = calcCtp(g); cmp('ctp ' + JSON.stringify([c.mode, c.heroTax, c.parReq, np]), g, m, r ? r.money : null); }
// Hammer: team + individual
for (let i = 0; i < 300; i++) { const team = i % 2 === 0; const np = team ? pick([2, 4]) : pick([2, 3, 4, 5]); const H = pick([18, 9]); const g = mk({ n: np, holes: H, finished: true, seed: 9000 + i, hcps: [pick([0, -2, 8]), pick([9, 18]), 3, 14, 20].slice(0, np) }); const ids = g.players.map(p => p.id);
  const c = { value: pick([1, 2, 5]), net: rnd() < 0.6, carry: rnd() < 0.5, mode: team ? 'team' : 'individual', participants: ids.slice(), participantNames: g.players.map(p => p.name) }; g.games.hammer = c; g.hammerData = { holes: {} };
  for (let h = 1; h <= H; h++) { const r = rnd(); const hd = {}; if (r < 0.4) hd.stake = pick([2, 4, 8]); if (team) { const q = rnd(); if (q < 0.1) hd.result = 'foldA'; else if (q < 0.2) hd.result = 'foldB'; else hd.result = 'play'; } else if (rnd() < 0.25) hd.folded = [pick(ids)].concat(rnd() < 0.3 ? [pick(ids)] : []).filter((x, k, a) => a.indexOf(x) === k); if (Object.keys(hd).length) g.hammerData.holes[h] = hd; }
  const m = Z(g); let carry = 0; const nt = (id, h) => { const p = g.players.find(x => x.id === id); return c.net ? g.scores[id][h - 1] - strokes(p.hcp, g.sis[h - 1], H) : g.scores[id][h - 1]; };
  let sides = null; if (team) { try { sides = _hammerSides(g, g.players); } catch (e) {} }
  for (let h = 1; h <= H; h++) { const hd = g.hammerData.holes[h] || {}; const stake = hd.stake || 1;
    if (team) { const A = sides.a, B = sides.b; let w = null; if (hd.result === 'foldA') w = 'B'; else if (hd.result === 'foldB') w = 'A'; else { const a = Math.min(...A.map(id => nt(id, h))), b = Math.min(...B.map(id => nt(id, h))); w = a < b ? 'A' : (b < a ? 'B' : null); }
      if (!w) { if (c.carry) carry += stake; continue; } const amt = c.value * (stake + carry); carry = 0; const W = w === 'A' ? A : B, L = w === 'A' ? B : A; L.forEach(id => m[id] -= amt); W.forEach(id => m[id] += amt * L.length / W.length); }
    else { /* v2408 (Tyler 12/25): folding pays the carried units once and ends them for that player */ const F = (hd.folded || []); const act = ids.filter(id => F.indexOf(id) < 0); g._L = h === 1 ? [] : g._L; if (!act.length) continue; const mv = (a, b, v) => { m[a] -= v; m[b] += v; };
      F.forEach(f => act.forEach(a => mv(f, a, c.value * stake / act.length))); g._L = g._L.filter(L => { const o = F.filter(f => L.w.has(f)), k = act.filter(a => L.w.has(a)); if (!o.length) return true; k.forEach(a => o.forEach(f => mv(f, a, c.value * L.u / k.length))); o.forEach(f => L.w.delete(f)); return k.length > 1; });
      const lo = Math.min(...act.map(id => nt(id, h))), W = act.length === 1 ? act : act.filter(id => nt(id, h) === lo); if (W.length > 1) { if (c.carry) g._L.push({ u: stake, w: new Set(act) }); continue; } const w = W[0]; act.forEach(id => { if (id !== w) mv(id, w, c.value * (stake + g._L.reduce((t, L) => t + (L.w.has(id) && L.w.has(w) ? L.u : 0), 0))); }); g._L = g._L.filter(L => !L.w.has(w)); } }
  const r = calcHammer(g); cmp('hammer ' + c.mode + ' ' + np + 'p', g, m, r ? r.money : null); }
// Banker (from the Games help + the option notes under each setup box) vs calcBanker + bankerStandingsThrough


seed = 99; rnd = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
pick = a => a[Math.floor(rnd() * a.length)];
function bankerOracle(g) { const c = g.games.banker, P = g.players, H = g.pars.length, m = {}; P.forEach(p => m[p.id] = 0); const rows = {};
  const streak = {};
  for (let h = 1; h <= H; h++) { const par = g.pars[h - 1], hd = g.bankerData.holes[h] || {};
    let b = P[(h - 1) % P.length];
    if (c.ctpBank && h > 1 && g.pars[h - 2] === 3) { const ph = g.bankerData.holes[h - 1] || {}; const cid = ph.ctpPid || (g.ctpData[h - 1] && g.ctpData[h - 1].pid); const cp = P.find(p => p.id === cid); if (cp) b = cp; }
    const gs = id => g.scores[id][h - 1]; const net = p => c.net ? gs(p.id) - strokes(p.hcp, g.sis[h - 1], H) : gs(p.id);
    const auto = {}; P.forEach(p => { if (p !== b && c.autoPress && (streak[p.id] || 0) >= (c.autoPressDown || 2)) auto[p.id] = true; });
    if (gs(b.id) == null) continue;
    const pressOK = !c.pressPar3Only || par === 3; const blind = !!hd.blindPress && pressOK; const reps = (hd.blindPress || !pressOK) ? 0 : (hd.bankerRepresses || 0);
    const bird = p => { const v = c.birdieBasis === 'net' ? net0(p) : gs(p.id); return v <= par - 1; }, eag = p => { const v = c.birdieBasis === 'net' ? net0(p) : gs(p.id); return v <= par - 2; };
    function net0(p) { return gs(p.id) - strokes(p.hcp, g.sis[h - 1], H); }
    const scored = P.filter(p => gs(p.id) != null);
    P.forEach(p => { if (p === b || gs(p.id) == null) return;
      let bet = (hd.playerBets || {})[p.id]; if (bet == null) bet = c.defaultBet;
      const pr = pressOK ? (hd.presses || []).find(x => x.playerId === p.id) : null; const own = pr ? (pr.pressed ? 1 : (pr.pressCount || 0)) : 0;
      let mult = (c.par3TriplePress && par === 3) ? (own > 0 ? 3 * Math.pow(2, own - 1) : 1) * Math.pow(2, reps) : Math.pow(2, own + reps);
      if (c.par3Auto && par === 3) mult *= 3; if (blind) mult *= 3;
      const trip = c.birdieMag === 'triple-eagle';
      if (c.birdieDouble === 'all') { if (scored.some(bird)) mult *= (trip && scored.some(eag)) ? 3 : 2; }
      else if (c.birdieDouble === 'anyone') { if (bird(p) || bird(b)) mult *= (trip && (eag(p) || eag(b))) ? 3 : 2; }
      if (auto[p.id]) mult *= 2;
      const w = bet * mult, loss = w * ((c.paysDouble === 'all' || (c.paysDouble === 'par3' && par === 3)) ? 2 : 1);
      if (net(b) < net(p)) { m[b.id] += w; m[p.id] -= w; streak[p.id] = (streak[p.id] || 0) + 1; } else if (net(p) < net(b)) { m[b.id] -= loss; m[p.id] += loss; streak[p.id] = 0; }
      rows[h + ':' + p.id] = { b: b.id, bet, mult, w, loss };
    }); }
  return { m, rows }; }

for (let i = 0; i < 1500; i++) { const np = pick([3, 4, 5]), H = pick([18, 18, 9]); const g = mk({ n: np, holes: H, finished: rnd() < 0.7, thru: 1 + Math.floor(rnd() * H), seed: 1000 + i, hcps: [pick([0, 5, 12, -2]), pick([0, 9, 18]), pick([3, 24, -1]), 7, 15].slice(0, np) });
  const c = { net: rnd() < 0.5, mode: 'rotation', loserStart: 99, birdieDouble: pick(['anyone', 'all', 'off']), birdieMag: pick(['double', 'triple-eagle']), birdieBasis: pick(['gross', 'gross', 'net']), order: 'setup', autoPress: rnd() < 0.3, autoPressDown: pick([1, 2, 3]), defaultBet: pick([1, 2, 5, 0]),
    par3TriplePress: false, par3Auto: false, pressPar3Only: rnd() < 0.5, ctpBank: rnd() < 0.5, paysDouble: pick(['', 'par3', 'all']), participants: g.players.map(p => p.id), participantNames: g.players.map(p => p.name) };
  const p3 = pick(['off', 'on', 'auto']); if (p3 === 'on') c.par3TriplePress = true; if (p3 === 'auto') c.par3Auto = true;
  g.games = { banker: c }; g.bankerData = { holes: {}, picks: {}, bankerOrder: g.players.map(p => p.id) }; g.ctpData = {};
  const ids = g.players.map(p => p.id);
  for (let h = 1; h <= H; h++) { const hd = {}; if (rnd() < 0.3) hd.playerBets = { [pick(ids)]: pick([1, 3, 10]) }; const pr = []; ids.forEach(id => { const r = rnd(); if (r < 0.2) pr.push({ playerId: id, pressed: true }); else if (r < 0.28) pr.push({ playerId: id, pressCount: 2 }); }); hd.presses = pr; if (rnd() < 0.25) hd.bankerRepresses = pick([1, 1, 2]); if (rnd() < 0.15) hd.blindPress = true;
    if (g.pars[h - 1] === 3) { const r = rnd(); if (r < 0.4) hd.ctpPid = pick(ids); else if (r < 0.7) g.ctpData[h] = { pid: pick(ids), ft: 3, in: 1 }; else if (r < 0.8) g.ctpData[h] = { none: true }; }
    g.bankerData.holes[h] = hd; }
  const o = bankerOracle(g); const r = calcBanker(g); n++;
  cnt.banker = (cnt.banker || 0) + 1; combos[[p3, c.pressPar3Only, c.ctpBank, c.paysDouble].join('|')] = 1;
  const bad = ids.filter(id => Math.abs((r.money[id] || 0) - o.m[id]) > 1e-6);
  if (bad.length) { // find the first hole that differs
    let why = ''; (r.holeResults || []).forEach(hr => hr.matchups.forEach(mu => { const e = o.rows[hr.hole + ':' + mu.playerId]; if (!why && (!e || e.b !== hr.bankerId || Math.abs((mu.outcome === 'player' ? e.loss : e.w) - mu.wager) > 1e-6)) why = 'hole ' + hr.hole + ' par ' + g.pars[hr.hole - 1] + ' engine ' + JSON.stringify({ b: hr.bankerId, mu }) + ' oracle ' + JSON.stringify(e) + ' hd ' + JSON.stringify(g.bankerData.holes[hr.hole]) + ' prevhd ' + JSON.stringify(g.bankerData.holes[hr.hole - 1]) + ' ctp ' + JSON.stringify(g.ctpData[hr.hole - 1]); }));
    fails.push('#' + i + ' cfg ' + JSON.stringify(c).slice(0, 330) + ' :: ' + why); }
  // the running standings (banner) must equal the settle
  try { const s = bankerStandingsThrough(g, 18); const bad2 = ids.filter(id => Math.abs((s[id] || 0) - (r.money[id] || 0)) > 1e-6); if (bad2.length) fails.push('#' + i + ' standingsThrough != calcBanker ' + JSON.stringify([s, r.money])); } catch (e) { fails.push('standings threw ' + e); }
}

// Skins: "natural birdies & eagles beat net" (a net tie goes to the natural birdie) x carry / split / none
seed = 4141;
for (let i = 0; i < 300; i++) { const np = pick([2, 3, 4, 5]), H = pick([18, 18, 9]); const g = mk({ n: np, holes: H, finished: true, seed: 11000 + i, hcps: [pick([0, 4, -2]), pick([9, 18, 27]), pick([3, 24]), 14, 20].slice(0, np) }); g.naturalBoost = i % 3 !== 0;
  const c = Object.assign({}, cat(g).skins, { tieRule: pick(['carry', 'split', 'none']), value: pick([1, 5]) }); g.games.skins = c; const P = g.players; const m = Z(g); let carry = 0;
  for (let h = 0; h < H; h++) { const sc = P.map(p => ({ p, gr: g.scores[p.id][h], n: g.scores[p.id][h] - strokes(p.hcp, g.sis[h], H) })); const lo = Math.min(...sc.map(x => x.n)); let W = sc.filter(x => x.n === lo);
    if (g.naturalBoost && W.length > 1) { const nat = W.filter(x => x.gr <= g.pars[h] - 1); if (nat.length && nat.length < W.length) W = nat; }
    if (W.length === 1) { const amt = c.value + carry; carry = 0; P.forEach(p => { if (p !== W[0].p) { m[p.id] -= amt; m[W[0].p.id] += amt; } }); }
    else if (c.tieRule === 'carry') carry += c.value;
    else if (c.tieRule === 'split') { const amt = c.value + carry; carry = 0; const L = P.filter(p => !W.some(x => x.p === p)); L.forEach(l => m[l.id] -= amt); W.forEach(x => m[x.p.id] += amt * L.length / W.length); } }
  if (carry > 0 && c.tieRule === 'carry') { const tot = P.map(p => { let t = 0; for (let h = 0; h < H; h++) t += g.scores[p.id][h] - strokes(p.hcp, g.sis[h], H); return t; }); const lo = Math.min(...tot); const W = P.filter((p, k) => tot[k] === lo); if (W.length === 1) P.forEach(p => { if (p !== W[0]) { m[p.id] -= carry; m[W[0].id] += carry; } }); }
  cmp('skinsNatural ' + JSON.stringify([g.naturalBoost, c.tieRule, np, H]), g, m, calcSkins(g).money); }
// Group Nassau (3-5 players): a tied side is a Push (the default the setup saves) or Carries
seed = 5151;
for (let i = 0; i < 300; i++) { const np = pick([3, 4, 5]), H = pick([18, 18, 9]); const g = mk({ n: np, holes: H, finished: true, seed: 12000 + i, tie: i % 7 === 0, hcps: [pick([0, 4, -2]), pick([9, 18]), pick([3, 24]), 14, 20].slice(0, np) });
  if (i % 5 === 0) { for (let h = 0; h < 9 && h < H; h++) g.scores[g.players[1].id][h] = g.scores[g.players[0].id][h] - (strokes(g.players[0].hcp, g.sis[h], H) - strokes(g.players[1].hcp, g.sis[h], H)); }   // force a front-nine net tie between two players
  const carry = pick([true, false]); const net = rnd() < 0.7; const segs = pick(['fbo', 'fb']); const i0 = Object.assign({}, cat(g).nassau.instances[0], { value: pick([5, 10]), net: net, carry: carry, segments: segs, format: 'stroke' }); g.games.nassau = Object.assign({}, i0, { instances: [i0] });
  const P = g.players, m = Z(g); const R = H === 9 ? [[0, 9]] : (segs === 'fb' ? [[0, 9], [9, 18]] : [[0, 9], [9, 18], [0, 18]]); let cu = 0;
  R.forEach(([f, t]) => { const tot = p => { let s = 0; for (let h = f; h < t; h++) s += net ? g.scores[p.id][h] - strokes(p.hcp, g.sis[h], H) : g.scores[p.id][h]; return s; }; const lo = Math.min(...P.map(tot)); const W = P.filter(p => tot(p) === lo);
    if (W.length > 1) { if (carry) cu += 1; return; } const each = (1 + cu) * i0.value; cu = 0; P.forEach(p => { if (p !== W[0]) { m[p.id] -= each; m[W[0].id] += each; } }); });
  cmp('nassauGroup ' + JSON.stringify([carry, net, segs, np, H]), g, m, calcNassau(g).money); }

return { n, cnt, bankerCombos: Object.keys(combos).length, fails };
  });
  const uniq = {}; R.fails.forEach(f => { const k = f.split(' ')[0]; (uniq[k] = uniq[k] || []).push(f); });
  Object.keys(uniq).forEach(k => console.log('  FAIL x' + uniq[k].length + '  ' + uniq[k][0].slice(0, 700)));
  errs.forEach(e => console.log('  PAGEERROR ' + e));
  console.log('hand-checks by area: ' + JSON.stringify(R.cnt) + '   banker option combos: ' + R.bankerCombos);
  const bad = R.fails.length || errs.length || R.bankerCombos < 30;
  console.log(bad ? ('FAILED ' + R.fails.length + '/' + R.n + '  (qa_v2260_games_new_options_oracle on ' + path.basename(FILE) + ')') : ('ALL ' + R.n + ' HAND-CHECKS MATCH THE RULES  (qa_v2260_games_new_options_oracle on ' + path.basename(FILE) + ')'));
  await b.close(); process.exit(bad ? 1 : 0);
})();
