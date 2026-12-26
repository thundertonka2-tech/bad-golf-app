// qa/qa_v2179_games_oracle.js -- hand-written rules math (from the Games help tab), independent of the engine,
// compared with computeAllGameMoney on hundreds of random rounds. Every game below is re-implemented from its rules text.
//   node qa/qa_v2179_games_oracle.js golf-app.html [--verbose]
const { chromium } = require('playwright'), path = require('path'); const LIB = require('./qa_v2179_games_lib.js');
// ---------------- the oracle (plain node, no app code) ----------------
const strokes = (hcp, si, nH) => { if (!(si > 0)) return 0; if (hcp < 0) { const give = -hcp, rank = nH + 1 - si; let s = 0; for (let k = 0; k < 10; k++) if (give >= k * nH + rank) s--; return s; } let s = 0; for (let k = 0; k < 10; k++) if (hcp >= k * nH + si) s++; return s; };
const NH = g => g.pars.length === 9 ? 9 : 18;
const gross = (g, id, h) => { const a = g.scores[id]; return a && a[h] != null ? a[h] : null; };
const net = (g, p, h, hcp) => { const s = gross(g, p.id, h); return s == null ? null : s - strokes(hcp == null ? p.hcp : hcp, g.sis[h], NH(g)); };
const Z = g => { const m = {}; g.players.forEach(p => m[p.id] = 0); return m; };
const parts = (g, c) => c.participants ? g.players.filter(p => c.participants.indexOf(p.id) >= 0) : g.players;
const O = {};
O.skins = (g, c) => { const P = parts(g, c), m = Z(g); let carry = 0; const H = NH(g);
  for (let h = 0; h < H; h++) { const sc = P.map(p => ({ p, n: net(g, p, h, Math.round(p.hcp * (c.hcpPct == null ? 100 : c.hcpPct) / 100)), gr: gross(g, p.id, h) }));
    if (sc.some(x => x.gr == null)) { if (sc.some(x => x.gr != null) && c.tieRule !== 'none') carry += c.value; continue; }
    const lo = Math.min(...sc.map(x => x.n)); let w = sc.filter(x => x.n === lo);
    if (c.require === 'net') w = w.filter(x => x.n <= g.pars[h]); if (c.require === 'gross') w = w.filter(x => x.gr <= g.pars[h]);
    if (w.length === 1) { const amt = c.value + carry; carry = 0; P.forEach(p => { if (p.id !== w[0].p.id) { m[p.id] -= amt; m[w[0].p.id] += amt; } }); }
    else if (w.length === 0 || c.tieRule === 'carry') { if (c.tieRule !== 'none') carry += c.value; }
    else if (c.tieRule === 'split') { const amt = c.value + carry; carry = 0; const ls = P.filter(p => !w.some(x => x.p.id === p.id)); ls.forEach(l => { m[l.id] -= amt; }); w.forEach(x => m[x.p.id] += amt * ls.length / w.length); } }
  if (carry > 0 && g.finishedAt && c.tieRule !== 'none') { const tot = P.map(p => { let t = 0; for (let h = 0; h < H; h++) { const n = net(g, p, h, Math.round(p.hcp * (c.hcpPct == null ? 100 : c.hcpPct) / 100)); if (n != null) t += n; } return { p, t }; }); const lo = Math.min(...tot.map(x => x.t)); const w = tot.filter(x => x.t === lo); if (w.length === 1) P.forEach(p => { if (p.id !== w[0].p.id) { m[p.id] -= carry; m[w[0].p.id] += carry; } }); }
  return m; };
O.stroke = (g, c) => { const P = parts(g, c), m = Z(g), H = NH(g); if (!g.finishedAt) return m; const tot = p => { let t = 0; for (let h = 0; h < H; h++) t += c.net ? net(g, p, h) : gross(g, p.id, h); return t; };
  const lo = Math.min(...P.map(tot)); const w = P.filter(p => tot(p) === lo); P.forEach(p => m[p.id] -= c.buyin); w.forEach(p => m[p.id] += c.buyin * P.length / w.length); return m; };
const ptsPayout = (g, c, P, pts, m) => { // pool winner/8020 or per-point (winner collects the gap)
  if (c.mode === 'perpoint') { const top = Math.max(...P.map(p => pts[p.id])); const W = P.filter(p => pts[p.id] === top); P.forEach(p => { if (W.indexOf(p) >= 0) return; const owe = (top - pts[p.id]) * c.value; m[p.id] -= owe; W.forEach(w => m[w.id] += owe / W.length); }); return m; }
  const pot = c.buyin * P.length; P.forEach(p => m[p.id] -= c.buyin); const srt = P.slice().sort((a, b) => pts[b.id] - pts[a.id]); const f = P.filter(p => pts[p.id] === pts[srt[0].id]);
  if (c.payout === '8020' && f.length === 1) { m[f[0].id] += pot * 0.8; const rest = srt.filter(p => p !== f[0]); const s = rest.filter(p => pts[p.id] === pts[rest[0].id]); s.forEach(p => m[p.id] += pot * 0.2 / s.length); }
  else f.forEach(p => m[p.id] += pot / f.length); return m; };
O.stableford = (g, c) => { const P = parts(g, c), m = Z(g), H = NH(g); if (!g.finishedAt) return m; const pts = {}; P.forEach(p => { pts[p.id] = 0; for (let h = 0; h < H; h++) { const s = c.net ? net(g, p, h) : gross(g, p.id, h); const d = s - g.pars[h]; pts[p.id] += d <= -3 ? 5 - (d + 3) : d === -2 ? 4 : d === -1 ? 3 : d === 0 ? 2 : d === 1 ? 1 : 0; } }); return ptsPayout(g, c, P, pts, m); };
O.quota = (g, c) => { const P = parts(g, c), m = Z(g), H = NH(g); if (!g.finishedAt) return m; const pts = {}; P.forEach(p => { let t = 0; for (let h = 0; h < H; h++) { const d = gross(g, p.id, h) - g.pars[h]; t += d <= -3 ? 8 : d === -2 ? 6 : d === -1 ? 4 : d === 0 ? 2 : d === 1 ? 1 : 0; } pts[p.id] = t - ((H === 9 ? 18 : 36) - p.hcp); }); return ptsPayout(g, c, P, pts, m); };
const threeWay = (g, c, table, avg) => { const P = parts(g, c), m = Z(g), H = NH(g); const pts = {}; P.forEach(p => pts[p.id] = 0); let n = 0;
  for (let h = 0; h < H; h++) { const s = P.map(p => c.net ? net(g, p, h) : gross(g, p.id, h)); if (s.some(x => x == null)) continue; n++; const srt = s.slice().sort((a, b) => a - b);
    // places 0,1,2 share their table points when tied
    const r = s.map(x => { const tied = []; srt.forEach((y, i) => { if (y === x) tied.push(i); }); return tied.reduce((a, i) => a + table[i], 0) / tied.length; });
    if (c.blitz && srt[1] - srt[0] >= 2) { s.forEach((x, i) => r[i] = x === srt[0] ? 9 : 0); }
    P.forEach((p, i) => pts[p.id] += r[i]); }
  P.forEach(p => m[p.id] = (pts[p.id] - avg * n) * c.value); return m; };
O.splixSixes = (g, c) => threeWay(g, c, [4, 2, 0], 2);
O.niners = (g, c) => threeWay(g, c, [5, 3, 1], 3);
O.bingoBangoBongo = (g, c) => { const P = parts(g, c), m = Z(g); Object.keys(g.bbbData || {}).forEach(h => ['bingo', 'bango', 'bongo'].forEach(k => { const w = g.bbbData[h][k]; if (!w) return; P.forEach(p => { if (p.id === w) m[p.id] += c.value * (P.length - 1); else m[p.id] -= c.value; }); })); return m; };
O.wolf = (g, c) => { const P = parts(g, c), m = Z(g); for (let h = 0; h < 18; h++) { const hd = (g.wolfData.holes || {})[h + 1]; if (!hd) continue; const cap = P[h % P.length]; const s = {}; let ok = true; P.forEach(p => { const v = c.net ? net(g, p, h) : gross(g, p.id, h); if (v == null) ok = false; s[p.id] = v; }); if (!ok) continue;
    let A, B, mult; if (hd.choice === 'partner') { const pt = P.find(p => p.id === hd.partnerId); if (!pt || pt === cap) continue; A = [cap, pt]; mult = 1; } else { A = [cap]; mult = hd.choice === 'blind' ? 3 : 2; } B = P.filter(p => A.indexOf(p) < 0);
    const a = Math.min(...A.map(p => s[p.id])), b = Math.min(...B.map(p => s[p.id])); if (a === b) continue; const W = a < b ? A : B, L = a < b ? B : A, wag = c.value * mult;
    if (W.length > 1 && L.length > 1) { L.forEach(l => m[l.id] -= wag); W.forEach(w => m[w.id] += wag * L.length / W.length); } else W.forEach(w => L.forEach(l => { m[w.id] += wag; m[l.id] -= wag; })); } return m; };
O.sixes = (g, c) => { const P = parts(g, c), m = Z(g), H = NH(g), seg = H / 3; [[[0, 1], [2, 3]], [[0, 2], [1, 3]], [[0, 3], [1, 2]]].forEach((pr, k) => { let a = 0, b = 0, any = false, full = true; for (let h = k * seg; h < (k + 1) * seg; h++) { const sa = pr[0].map(i => c.net ? net(g, P[i], h) : gross(g, P[i].id, h)), sb = pr[1].map(i => c.net ? net(g, P[i], h) : gross(g, P[i].id, h)); if (sa.concat(sb).some(x => x == null)) { full = false; continue; } any = true; a += Math.min(...sa); b += Math.min(...sb); }
    if (!(full || (g.finishedAt && any)) || a === b) return; const W = a < b ? pr[0] : pr[1], L = a < b ? pr[1] : pr[0]; W.forEach(i => m[P[i].id] += c.value); L.forEach(i => m[P[i].id] -= c.value); }); return m; };
O.birdiePool = (g, c) => { const P = parts(g, c), m = Z(g); for (let h = 0; h < 18; h++) P.forEach(p => { const s = gross(g, p.id, h); if (s == null) return; const d = s - g.pars[h]; const amt = (s === 1 && c.hio > 0) ? c.hio : (d <= -2 && c.eagle > 0) ? c.eagle : d <= -1 ? c.birdie : 0; if (!amt) return; P.forEach(o => { if (o !== p) { m[o.id] -= amt; m[p.id] += amt; } }); }); return m; };
const pool = (g, c, stat, low, elig) => { const P = parts(g, c), m = Z(g); if (!g.finishedAt || !(c.value > 0)) return m; const st = P.map(p => ({ p, v: stat(p) })).filter(x => elig(x)); if (!st.length) return m; const best = low ? Math.min(...st.map(x => x.v)) : Math.max(...st.map(x => x.v)); const W = st.filter(x => x.v === best); if (W.length >= P.length) return m; P.forEach(p => m[p.id] -= c.value); W.forEach(x => m[x.p.id] += c.value * P.length / W.length); return m; };
O.lowNetPool = (g, c) => pool(g, c, p => { let t = 0; for (let h = 0; h < NH(g); h++) t += net(g, p, h); return t; }, true, () => true);
O.girPool = (g, c) => pool(g, c, p => { let n = 0; for (let h = 0; h < NH(g); h++) { const s = gross(g, p.id, h), pu = (g.puttsData[p.id] || [])[h]; if (s != null && pu != null && s - pu <= g.pars[h] - 2) n++; } return n; }, false, x => x.v > 0);   // GIR = on in par-2 (score - putts), as the help says
O.puttsPool = (g, c) => pool(g, c, p => (g.puttsData[p.id] || []).slice(0, NH(g)).reduce((a, x) => a + (x || 0), 0), true, () => true);
O.teamLowball = (g, c) => { const m = Z(g); if (!g.finishedAt) return m; const A = g.players.filter(p => c.teamA.indexOf(p.id) >= 0), B = g.players.filter(p => c.teamB.indexOf(p.id) >= 0); let a = 0, b = 0; for (let h = 0; h < NH(g); h++) { a += Math.min(...A.map(p => c.net ? net(g, p, h) : gross(g, p.id, h))); b += Math.min(...B.map(p => c.net ? net(g, p, h) : gross(g, p.id, h))); } if (a === b) return m; const W = a < b ? A : B, L = a < b ? B : A; W.forEach(p => m[p.id] += c.value); L.forEach(p => m[p.id] -= c.value); return m; };
O.comboScore = (g, c) => { const m = Z(g); if (!g.finishedAt) return m; const A = g.players.filter(p => c.teamA.indexOf(p.id) >= 0), B = g.players.filter(p => c.teamB.indexOf(p.id) >= 0); let a = 0, b = 0; for (let h = 0; h < NH(g); h++) { A.forEach(p => a += c.net ? net(g, p, h) : gross(g, p.id, h)); B.forEach(p => b += c.net ? net(g, p, h) : gross(g, p.id, h)); } if (a === b) return m; const W = a < b ? A : B, L = a < b ? B : A; W.forEach(p => m[p.id] += c.value); L.forEach(p => m[p.id] -= c.value); return m; };
O.teamMatch = (g, c) => { const m = Z(g); const A = g.players.filter(p => c.teamA.indexOf(p.id) >= 0), B = g.players.filter(p => c.teamB.indexOf(p.id) >= 0); let up = 0; const H = NH(g); for (let h = 0; h < H; h++) { const a = Math.min(...A.map(p => c.net ? net(g, p, h) : gross(g, p.id, h))), b = Math.min(...B.map(p => c.net ? net(g, p, h) : gross(g, p.id, h))); if (a < b) up++; else if (b < a) up--; if (Math.abs(up) > H - 1 - h) break; } if (!g.finishedAt || up === 0) return m; const W = up > 0 ? A : B, L = up > 0 ? B : A; W.forEach(p => m[p.id] += c.value); L.forEach(p => m[p.id] -= c.value); return m; };
O.match = (g, c) => { const m = Z(g); c.instances.forEach(i => { const [a, b] = i.participants.map(id => g.players.find(p => p.id === id)); let up = 0; const H = NH(g); for (let h = 0; h < H; h++) { const x = i.net ? net(g, a, h) : gross(g, a.id, h), y = i.net ? net(g, b, h) : gross(g, b.id, h); if (x == null || y == null) continue; if (x < y) up++; else if (y < x) up--; if (Math.abs(up) > H - 1 - h) break; } if (!g.finishedAt || up === 0) return; const W = up > 0 ? a : b, L = up > 0 ? b : a; m[W.id] += i.value; m[L.id] -= i.value; }); return m; };
O.nassau = (g, c) => { const m = Z(g); if (!g.finishedAt) return m; c.instances.forEach(i => { const P = g.players.filter(p => i.participants.indexOf(p.id) >= 0); const H = NH(g); const segs = H === 9 ? [[0, 9]] : (i.segments === 'fb' ? [[0, 9], [9, 18]] : [[0, 9], [9, 18], [0, 18]]);
    let carry = 0; segs.forEach(([f, t], k) => { const val = i.value + carry; const tot = p => { let s = 0; for (let h = f; h < t; h++) s += i.net ? net(g, p, h) : gross(g, p.id, h); return s; };
      if (i.format === 'match' && P.length === 2) { let up = 0; for (let h = f; h < t; h++) { const x = i.net ? net(g, P[0], h) : gross(g, P[0].id, h), y = i.net ? net(g, P[1], h) : gross(g, P[1].id, h); if (x < y) up++; else if (y < x) up--; } if (up === 0) { if (i.carry) carry += i.value; return; } carry = 0; const W = up > 0 ? P[0] : P[1], L = up > 0 ? P[1] : P[0]; m[W.id] += val; m[L.id] -= val; return; }
      const lo = Math.min(...P.map(tot)); const W = P.filter(p => tot(p) === lo); if (W.length > 1) {   // a tie for low (even 2 of 3) is no winner -- the app's rule (see QUESTIONS)
        if (i.carry) carry += i.value; return; } carry = 0;
      // each loser pays the segment value, split among the winners
      const L = P.filter(p => W.indexOf(p) < 0); L.forEach(l => m[l.id] -= val); W.forEach(w => m[w.id] += val * L.length / W.length); }); }); return m; };

// Vegas (rules text): rotate every 6 (A&B v C&D, A&C v B&D, A&D v B&C); low digit first (a 10+ goes first); one natural birdie
// flips the other team, an eagle or two birdies flip + double, two eagles 4x; a tie doubles the next hole (cap 64x); both teams
// boosted = no flip and the next hole doubles (app rule). Each winner takes points x value / 2 (the app's split - see QUESTIONS).
O.vegas = (g, c) => { const P = parts(g, c), m = Z(g), H = NH(g); const seg = H / 3; let streak = 0;
  const pair = (x, y) => { const lo = Math.min(x, y), hi = Math.max(x, y); return hi >= 10 ? (lo >= 10 ? lo * 100 + hi : hi * 10 + lo) : lo * 10 + hi; };
  const flip = (x, y) => { const lo = Math.min(x, y), hi = Math.max(x, y); return hi < 10 ? hi * 10 + lo : (lo >= 10 ? hi * 100 + lo : lo * 100 + hi); };
  for (let h = 0; h < H; h++) { const k = Math.min(2, Math.floor(h / seg)); const pr = [[[0, 1], [2, 3]], [[0, 2], [1, 3]], [[0, 3], [1, 2]]][k]; const A = pr[0].map(i => P[i]), B = pr[1].map(i => P[i]);
    const sc = p => c.net ? net(g, p, h) : gross(g, p.id, h); const a = A.map(sc), b = B.map(sc); if (a.concat(b).some(x => x == null)) continue;
    const nat = p => (c.net && c.birdieBasis === 'net') ? net(g, p, h) : gross(g, p.id, h);
    const tier = T => { const e = T.filter(p => nat(p) <= g.pars[h] - 2).length, bi = T.filter(p => nat(p) === g.pars[h] - 1).length; return e ? Math.pow(2, e) : bi === 1 ? 1 : bi >= 2 ? 2 : 0; };
    let at = pair(a[0], a[1]), bt = pair(b[0], b[1]); const ta = tier(A), tb = tier(B); let mult = Math.pow(2, Math.min(streak, 6)); let both = false;
    if (ta && !tb) { bt = flip(b[0], b[1]); if (ta > 1) mult *= ta; } else if (tb && !ta) { at = flip(a[0], a[1]); if (tb > 1) mult *= tb; } else if (ta && tb) both = true;
    if (at === bt) { streak += both ? 2 : 1; continue; } streak = both ? 1 : 0; const W = at < bt ? A : B, L = at < bt ? B : A, pts = Math.abs(at - bt) * mult * c.value;
    W.forEach(p => m[p.id] += pts / 2); L.forEach(p => m[p.id] -= pts / 2); } return m; };
O.highLow = (g, c) => { const m = Z(g); const A = g.players.filter(p => c.teamA.indexOf(p.id) >= 0), B = g.players.filter(p => c.teamB.indexOf(p.id) >= 0); let d = 0;
  for (let h = 0; h < NH(g); h++) { const sc = p => c.net ? net(g, p, h) : gross(g, p.id, h); const a = A.map(sc), b = B.map(sc); if (a.concat(b).some(x => x == null)) continue;
    const bird = (T, v) => { const p = T.find(q => sc(q) === v); return gross(g, p.id, h) <= g.pars[h] - 1; };
    [[Math.min(...a), Math.min(...b)], [Math.max(...a), Math.max(...b)]].forEach(([x, y]) => { if (x === y) return; const w = x < y ? 1 : -1; const pts = (c.birdieDouble && bird(x < y ? A : B, Math.min(x, y))) ? 2 : 1; d += w * pts; }); }
  A.forEach(p => m[p.id] = d * c.value); B.forEach(p => m[p.id] = -d * c.value); return m; };
// Pot of Gold, as the setup screen writes it (potMode 'split'): each hole's pot = base x (19 - SI) (+ carry), everyone chips in
// pot / N and the low score takes it; a gross birdie winner 2x, eagle 3x (bonus); a carry left at the end goes to low total.
O.potofgold = (g, c) => { const P = parts(g, c), m = Z(g), H = NH(g); let carry = 0; const sc = (p, h) => c.net ? net(g, p, h) : gross(g, p.id, h);
  for (let h = 0; h < H; h++) { const s = P.map(p => sc(p, h)); if (s.some(x => x == null)) continue; const val = c.base * (H + 1 - g.sis[h]) + carry; const lo = Math.min(...s); const W = P.filter((p, i) => s[i] === lo);
    if (W.length > 1) { carry = c.carry ? val : 0; continue; } carry = 0; let mult = 1; const d = gross(g, W[0].id, h) - g.pars[h]; if (c.bonus) mult = d <= -2 ? 3 : d === -1 ? 2 : 1;
    const per = val * mult / P.length; P.forEach(p => { if (p !== W[0]) { m[p.id] -= per; m[W[0].id] += per; } }); }
  if (carry > 0 && g.finishedAt) { const t = P.map(p => { let x = 0; for (let h = 0; h < H; h++) x += sc(p, h); return x; }); const lo = Math.min(...t); const W = P.filter((p, i) => t[i] === lo); if (W.length === 1) P.forEach(p => { if (p !== W[0]) { m[p.id] -= carry / P.length; m[W[0].id] += carry / P.length; } }); }
  return m; };
O.scramble = (g, c) => { const m = Z(g); const A = g.players.filter(p => c.teamA.indexOf(p.id) >= 0), B = g.players.filter(p => c.teamB.indexOf(p.id) >= 0); let at = 0, bt = 0, aw = 0, bw = 0;
  for (let h = 1; h <= NH(g); h++) { const d = g.scrambleData[h]; if (!d) continue; at += d.teamA; bt += d.teamB; if (d.teamA < d.teamB) aw++; else if (d.teamB < d.teamA) bw++; }
  if (c.scoring === 'match') { if (aw === bw) return m; const W = aw > bw ? A : B, L = aw > bw ? B : A; W.forEach(p => m[p.id] += c.value); L.forEach(p => m[p.id] -= c.value); return m; }
  const amt = Math.abs(at - bt) * c.value; if (!amt) return m; const W = at < bt ? A : B, L = at < bt ? B : A; W.forEach(p => m[p.id] += amt); L.forEach(p => m[p.id] -= amt); return m; };
O.teamQuota = (g, c) => { const m = Z(g); const A = g.players.filter(p => c.teamA.indexOf(p.id) >= 0), B = g.players.filter(p => c.teamB.indexOf(p.id) >= 0); const H = NH(g);
  const res = p => { let t = 0; for (let h = 0; h < H; h++) { const d = gross(g, p.id, h) - g.pars[h]; t += d <= -3 ? 8 : d === -2 ? 6 : d === -1 ? 4 : d === 0 ? 2 : d === 1 ? 1 : 0; } return t - ((H === 9 ? 18 : 36) - p.hcp); };
  const a = A.reduce((s, p) => s + res(p), 0), b = B.reduce((s, p) => s + res(p), 0);
  if (c.mode === 'pool') { if (a === b) return m; const all = A.concat(B), pot = c.buyin * all.length; all.forEach(p => m[p.id] -= c.buyin); (a > b ? A : B).forEach(p => m[p.id] += pot / A.length); return m; }
  A.forEach(p => m[p.id] = (a - b) * c.value); B.forEach(p => m[p.id] = -(a - b) * c.value); return m; };
O.ctp = (g, c) => { const P = parts(g, c), m = Z(g); (c.holes || []).forEach(h => { const d = (g.ctpData || {})[h]; if (!d || !d.pid) return; const w = d.pid; if (c.parReq || c.heroTax) { const s = gross(g, w, h - 1); if (s == null) return; if (s > g.pars[h - 1]) { if (c.heroTax) P.forEach(p => { if (p.id !== w) { m[p.id] += c.value; m[w] -= c.value; } }); return; } } P.forEach(p => { if (p.id !== w) { m[p.id] -= c.value; m[w] += c.value; } }); }); return m; };
O.p3greenie = (g, c) => { const P = parts(g, c), m = Z(g); for (let h = 1; h <= NH(g); h++) { if (g.pars[h - 1] !== 3) continue; const d = (g.p3greenieData || {})[h]; if (!d || !d.winners || !d.winners.length) continue; const w = d.winners[0];
    if ((d.threePutts || []).indexOf(w) >= 0 || (g.trackPutts && g.puttsData && g.puttsData[w] && g.puttsData[w][h - 1] >= 3)) { /* v2422: putts on the card */ if (c.bfEnabled !== false && c.bfValue > 0) P.forEach(p => { if (p.id !== w) { m[w] -= c.bfValue; m[p.id] += c.bfValue; } }); continue; }
    const s = gross(g, w, h - 1); if (s == null || s > 3) continue; P.forEach(p => { if (p.id !== w) { m[w] += c.value; m[p.id] -= c.value; } }); } return m; };
// ---------------- the run ----------------
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html'); const VERB = process.argv.includes('--verbose');
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 390, height: 844 } }); await ctx.route(/supabase\.co/, r => r.abort());
  const p = await ctx.newPage(); await p.goto('file://' + FILE); await p.waitForTimeout(2300);
  await p.evaluate(() => { saveGame = async () => true; console.warn = () => {}; showToast = () => {}; });
  await p.evaluate('window.__G = (' + LIB.toString() + ')();');
  // variants: [key, cfg overrides, allowed player counts]
  const V = [
    ['skins', { tieRule: 'carry' }, [2, 3, 4, 5]], ['skins', { tieRule: 'split' }, [3, 4, 5]], ['skins', { tieRule: 'none' }, [2, 4]], ['skins', { tieRule: 'carry', require: 'net' }, [4]], ['skins', { tieRule: 'carry', require: 'gross' }, [4]], ['skins', { tieRule: 'carry', hcpPct: 80 }, [4]], ['skins', { net: false, tieRule: 'none', hcpPct: 0 }, [3]],
    ['stroke', { net: true }, [2, 3, 4, 5]], ['stroke', { net: false }, [4]],
    ['stableford', { mode: 'perpoint', value: 1 }, [2, 3, 4, 5]], ['stableford', { mode: 'pool', buyin: 10, payout: 'winner' }, [3, 4]], ['stableford', { mode: 'pool', buyin: 10, payout: '8020' }, [4, 5]], ['stableford', { mode: 'perpoint', net: false, value: 2 }, [4]],
    ['quota', { mode: 'perpoint', value: 1 }, [2, 3, 4, 5]], ['quota', { mode: 'pool', buyin: 10, payout: 'winner' }, [4]], ['quota', { mode: 'pool', buyin: 10, payout: '8020' }, [4, 5]],
    ['splixSixes', { mode: 'perpoint', value: 1, net: false }, [3]], ['splixSixes', { mode: 'perpoint', value: 2, net: true }, [3]],
    ['niners', { mode: 'perpoint', value: 1, net: true }, [3]], ['niners', { mode: 'perpoint', value: 1, net: false, blitz: true }, [3]],
    ['bingoBangoBongo', {}, [2, 3, 4, 5]], ['wolf', { net: true }, [3, 4, 5]], ['wolf', { net: false }, [4]], ['sixes', { net: true }, [4]], ['sixes', { net: false }, [4]],
    ['birdiePool', {}, [2, 3, 4, 5]], ['lowNetPool', {}, [2, 3, 4]], ['girPool', {}, [3, 4]], ['puttsPool', {}, [3, 4]],
    ['teamLowball', { net: true }, [4]], ['teamLowball', { net: false }, [4]], ['comboScore', { net: true }, [4]], ['teamMatch', { net: true }, [4]], ['match', null, [2, 3, 4]],
    ['vegas', { rotate: 'rotate', net: true, birdieBasis: 'gross' }, [4]], ['vegas', { rotate: 'rotate', net: false, birdieBasis: 'gross' }, [4]], ['vegas', { rotate: 'rotate', net: true, birdieBasis: 'net' }, [4]],
    ['highLow', { net: true, birdieDouble: false }, [4]], ['highLow', { net: false, birdieDouble: true }, [4]], ['highLow', { net: true, birdieDouble: true }, [4]],
    ['potofgold', { net: true, carry: true, base: 1, potMode: 'split', bonus: false }, [2, 3, 4, 5]], ['potofgold', { net: false, carry: false, base: 2, potMode: 'split', bonus: true }, [4]],
    ['scramble', { scoring: 'match' }, [4]], ['scramble', { scoring: 'stroke', value: 2 }, [4]], ['teamQuota', { mode: 'pool', buyin: 10 }, [4]],
    ['ctp', { value: 5 }, [2, 3, 4]], ['ctp', { value: 5, heroTax: true, parReq: true }, [4]], ['p3greenie', { value: 5, bfEnabled: true, bfValue: 5 }, [3, 4]],
    ['nassau', { format: 'stroke', segments: 'fbo', carry: false }, [2, 3, 4]], ['nassau', { format: 'stroke', segments: 'fb', carry: true }, [3, 4]], ['nassau', { format: 'match', segments: 'fbo', carry: false }, [2]], ['nassau', { format: 'match', segments: 'fbo', carry: true }, [2]]
  ];
  const fails = []; let n = 0;
  for (const [key, over, counts] of V) for (const np of counts) for (const H of [18, 9]) for (let s = 0; s < 14; s++) {
    const sh = { n: np, holes: H, finished: true, seed: 1000 + s * 31 + np * 7 + H, tie: s === 13, hcps: s === 12 ? [0, 0, 0, 0, 0].slice(0, np) : (s % 3 === 0 ? [-2, 7, 13, 0, 22].slice(0, np) : undefined) };
    if (key === 'sixes' && H === 9) continue;
    const r = await p.evaluate(([key, over, sh]) => { const { mk, cat } = window.__G; const g = mk(sh); let c = cat(g)[key]; if (over) { c = Object.assign({}, c, over); if (c.instances) c.instances = c.instances.map(i => Object.assign({}, i, over)); } g.games[key] = c; const ag = computeAllGameMoney(g); const rk = key === 'match' ? 'matchPlay' : key; const row = ag.byGame.find(b => b.key === rk); return { g: JSON.parse(JSON.stringify(g)), money: row ? row.money : null, res: ag.results[rk] }; }, [key, over, sh]);
    const g = r.g, c = g.games[key]; const want = O[key](g, c); const have = r.money || Z(g); n++;
    const off = g.players.filter(pl => Math.abs((want[pl.id] || 0) - (have[pl.id] || 0)) > 0.011);
    if (off.length) fails.push(key + ' ' + JSON.stringify(over) + ' ' + np + 'p/' + H + 'h seed' + s + ': rules ' + JSON.stringify(g.players.map(pl => +(want[pl.id] || 0).toFixed(2))) + ' engine ' + JSON.stringify(g.players.map(pl => +(have[pl.id] || 0).toFixed(2))) + (VERB ? '  hcp ' + JSON.stringify(g.players.map(pl => pl.hcp)) : ''));
  }
  const uniq = {}; fails.forEach(f => { const k = f.split(':')[0].replace(/seed\d+/, '').replace(/\d+p\/\d+h/, ''); (uniq[k] = uniq[k] || []).push(f); });
  Object.keys(uniq).forEach(k => { console.log('  FAIL x' + uniq[k].length + '  ' + uniq[k][0]); if (VERB) uniq[k].slice(1, 4).forEach(f => console.log('          ' + f)); });
  console.log(fails.length ? 'FAILED ' + fails.length + '/' + n : 'ALL ' + n + ' HAND-CHECKS MATCH THE RULES');
  await b.close(); process.exit(fails.length ? 1 : 0);
})();
