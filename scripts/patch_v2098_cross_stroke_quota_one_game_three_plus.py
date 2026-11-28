#!/usr/bin/env python3
# v2026.11.2098 -- Tyler, 11/28 1:06pm: "we should be able to do quota with multiple people not just two."
# Asked how: ONE game, winner takes the units from every other player; Stroke play the same; tied winners split.
# Until now Stroke play / Quota with 3+ ticked made one bet per pair.
# Engine: a 3+ Stroke/Quota cross bet settles as a nassauGroup-shaped result carrying xkind and one 'Total'
# segment, so every total / settle-up path that already reads nassauGroups pays it with no further change.
import io
OLD_V, NEW_V = 'v2026.11.2097', 'v2026.11.2098'

SETTLE = r'''// v2098 (Tyler 11/28): Stroke play / Quota across groups with THREE OR MORE players is ONE game. Low total (or most
// points over quota) takes `value` from every other player; tied winners split what the others pay. Scored on the
// holes EVERY player has in; settled once those are all in (or everyone is finished and no hole is blank).
function _t2SettleCrossGroupTotal(Ps, o) {
  try {
    o = o || {};
    if (!Array.isArray(Ps) || Ps.length < 2 || Ps.some(P => !P)) return null;
    const S = _t2CrossShared(Ps);
    if (!S.length) return null;
    const isQ = o.xkind === 'quota', net = o.net !== false, v = Number(o.value) || 0, q = o.q || [];
    const valOf = (i, h) => isQ ? ((q[i] && q[i].pts && q[i].pts[h] != null) ? q[i].pts[h] : null) : _t2CrossVal(Ps[i], h, net);
    const sums = Ps.map(() => 0), used = []; let played = 0;
    S.forEach(h => { const vs = Ps.map((P, i) => valOf(i, h)); if (vs.some(x => x == null)) return; played++; used.push(h); vs.forEach((x, i) => { sums[i] += x; }); });
    if (!played) return null;
    const allFin = Ps.every(P => !!P.fin), complete = played === S.length;
    const blank = !complete && Ps.some(P => _t2CrossForgotIn(P, S));
    const settled = (complete || allFin) && !blank;
    const quotas = isQ ? Ps.map((P, i) => Math.round((Number(q[i] && q[i].full) || 0) * played / (Number(q[i] && q[i].rh) || 18))) : null;
    const score = Ps.map((P, i) => isQ ? (sums[i] - quotas[i]) : -sums[i]);   // higher is better
    const best = Math.max.apply(null, score);
    const win = Ps.filter((P, i) => score[i] === best), lose = Ps.filter((P, i) => score[i] !== best);
    const money = {}; Ps.forEach(P => { money[P.key] = 0; });
    if (settled && lose.length) { const share = v * lose.length / win.length; lose.forEach(P => { money[P.key] = -v; }); win.forEach(P => { money[P.key] = share; }); }
    const sgn = n => (n > 0 ? '+' : (n < 0 ? '−' : '')) + Math.abs(n);
    const bestTxt = isQ ? (sgn(best) + ' vs quota') : ((net ? 'net ' : 'gross ') + (-best));
    const st = !lose.length ? ('all tied at ' + (isQ ? sgn(best) : (-best)) + ' - no winner') : (win.length === 1 ? bestTxt : ('tie at ' + (isQ ? sgn(best) : (-best)) + ' - ' + win.map(P => P.first).join(' & ') + ' split'));
    const seg = { name: 'Total', holesFrom: S[0], holesTo: S[S.length - 1], played: played, complete: complete, settled: settled, pending: !settled, noBet: false, blank: blank,
      winners: lose.length ? win.map(P => P.key) : [], leaders: win.map(P => P.key), winnerFirst: (win.length === 1 && lose.length) ? win[0].first : null, split: win.length > 1 && lose.length > 0,
      carry: 0, units: (win.length === 1 && lose.length) ? 1 : 0, leavers: [],
      status: st + (settled ? '' : (blank ? ' - waiting on a blank hole' : ' - in progress')) };
    const totals = {}, qpts = {};
    Ps.forEach((P, i) => { totals[P.key] = isQ ? { pts: sums[i], quota: quotas[i] } : { strokes: sums[i] }; if (isQ) qpts[P.key] = _t2CrossQPts(q[i], S); });
    return { segments: [seg], money: money, holes: S.slice(), used: used, played: played, totals: totals, qpts: isQ ? qpts : null };
  } catch (e) { return null; }
}
'''

ENGINE = r'''      // v2098: Stroke play / Quota with 3+ players -- ONE game (see _t2SettleCrossGroupTotal). From the event's
      // Cross bets step (code 'event') or a cart's own round (g.xbets). Joins out.nassauGroups with xkind.
      try {
        const xg = [];
        (rows || []).forEach(row => {
          const g = row && row.data ? row.data : row; if (!g || !Array.isArray(g.players)) return;
          const xb = g.xbets; if (!xb || typeof xb !== 'object') return;
          const d = Number((g.t2 && g.t2.day) || 1), grp = (g.t2 && g.t2.group) || null;
          Object.keys(xb).forEach(id => { const b = xb[id]; if (!b || typeof b !== 'object' || b.off || (b.kind !== 'stroke' && b.kind !== 'quota') || !Array.isArray(b.names) || b.names.length < 3) return; xg.push({ id: id, b: b, day: d, group: grp, code: g.code || '', at: Number(b.savedAt) || Number(g.createdAt) || 1 }); });
        });
        try { xgEvent.forEach(x => xg.push(x)); } catch (e) {}
        xg.sort((a, b) => (a.at - b.at) || (a.id < b.id ? -1 : (a.id > b.id ? 1 : 0)));
        const gseen = {};
        xg.forEach(c => {
          try {
            const b = c.b, kind = b.kind; let names = b.names.slice(), keys = names.map(resolve);
            if (new Set(keys).size !== keys.length) return;
            const lbl = kind === 'quota' ? 'Quota' : 'Stroke play';
            const who = ns => ns.map(firstOf).join(', ');
            const tm = { value: Number(b.value) || 0, net: kind === 'quota' ? true : (b.net !== false), per: false };
            const sk = c.day + '|' + kind + 'Group|' + keys.slice().sort().join(',');
            if (gseen[sk]) {
              const u = gseen[sk].tm;
              if (u.value !== tm.value || u.net !== tm.net) out.conflicts.push({ day: c.day, kind: kind, keys: keys.slice().sort(), used: { value: u.value, net: u.net, format: kind }, other: { value: tm.value, net: tm.net, format: kind }, fromGroup: c.group, usedGroup: gseen[sk].group });
              return;
            }
            gseen[sk] = { tm: tm, group: c.group };
            const D = byDay[c.day] || { pdata: {}, playerRound: {}, seat: {} };
            let seat = keys.map(k => D.seat[k] || null);
            const missing = names.filter((n, i) => !seat[i]);
            if (missing.length) {
              if (anyOpen) { out.pendingAny = true; out.dropped.push({ day: c.day, kind: kind, names: names.slice(), keys: keys, reason: 'cart-not-started', text: who(names) + ' (' + lbl + '): waiting for ' + missing.map(firstOf).join(', ') + '’s group to start', pending: true, settled: false, terms: Object.assign({}, tm, { xkind: kind }) }); return; }
              const keep = keys.map((k, i) => seat[i] ? i : -1).filter(i => i >= 0);
              if (keep.length < 2) { drop(c.day, kind, names, 'name-not-found', who(names) + ' (' + lbl + '): ' + missing.join(', ') + ' ' + (missing.length === 1 ? 'is' : 'are') + ' not on any card' + (oneDay ? '' : ' on day ' + c.day) + ' — game dropped', { keys: keys, terms: Object.assign({}, tm, { xkind: kind }) }); return; }
              names = keep.map(i => names[i]); keys = keep.map(i => keys[i]); seat = keep.map(i => seat[i]);   // it settles among the players who are here
            }
            const sameCart = new Set(seat.map(s => s.rid)).size <= 1;
            if (sameCart && c.code !== 'event') { drop(c.day, kind, names, 'same-cart', who(names) + ' (' + lbl + '): everyone is on the same card — set it as a group game', { keys: keys }); return; }
            const x2s = new Set(seat.map(s => s.x2 || ''));
            if (x2s.size > 1 || (x2s.size === 1 && !x2s.has(''))) { drop(c.day, kind, names, 'nine-twice', who(names) + ' (' + lbl + '): a nine played twice can’t be matched hole for hole — no bet', { keys: keys }); return; }
            const P = keys.map(k => D.pdata[k] || null);
            const firsts = keys.map((k, i) => (P[i] && P[i].first) || seat[i].first);
            const cardNames = keys.map((k, i) => (P[i] && P[i].name) || seat[i].name);
            const base = { day: c.day, kind: 'nassauGroup', xkind: kind, xid: c.id, xcode: c.code, sameCart: !!sameCart, keys: keys.slice(), value: tm.value, net: tm.net, savedAt: c.at, src: 'xbets:' + c.code, format: 'stroke', segmentsSetting: 'o',
              players: keys.map((k, i) => ({ key: k, name: cardNames[i], first: firsts[i] })) };
            const notYet = () => {
              if (keys.every((k, i) => seat[i].fin)) { drop(c.day, kind, names, 'no-scores', who(names) + ' (' + lbl + '): no shared hole was scored — no bet', { keys: keys }); return; }
              out.pendingAny = true;
              const nb = {}; keys.forEach(k => { nb[k] = 0; });
              out.nassauGroups.push(Object.assign(base, { segments: [], netByKey: nb, money: nb, settled: false, pending: true, notStarted: true }));
            };
            if (P.some(x => !x)) { notYet(); return; }
            if (!_t2CrossShared(P).length) { drop(c.day, kind, names, 'no-shared-holes', who(names) + ' (' + lbl + '): the carts played no hole in common — no bet', { keys: keys }); return; }
            let q = null;
            if (kind === 'quota') { q = P.map(qOf); if (q.some(x => !x)) { notYet(); return; } }
            const r = _t2SettleCrossGroupTotal(P, { value: tm.value, net: tm.net, xkind: kind, q: q });
            if (!r) { notYet(); return; }
            const pend = r.segments.some(s => s.pending);
            if (pend) out.pendingAny = true;
            out.nassauGroups.push(Object.assign(base, { segments: r.segments, holes: r.holes, netByKey: r.money, money: r.money, totals: r.totals, qpts: r.qpts, played: r.played, settled: !pend, pending: pend }));
          } catch (e) {}
        });
      } catch (e) {}
'''

def patch(path):
    src = io.open(path, encoding='utf-8', newline='').read()
    assert src.count(OLD_V) == 4, (path, 'version', src.count(OLD_V))
    def rep(name, old, new):
        nonlocal src
        c = src.count(old); assert c == 1, (path, name, c)
        src = src.replace(old, new)

    # ---- engine ----
    rep('settle-fn', "function _t2SettleCrossGroupNassau(Ps, value, net, segments, carryOn) {", SETTLE + "function _t2SettleCrossGroupNassau(Ps, value, net, segments, carryOn) {")
    rep('xg-decl', "    const xbEvent = [];\n", "    const xbEvent = [], xgEvent = [];   // v2098: xgEvent = Stroke / Quota with 3+ players (one game)\n")
    rep('xg-collect', "          else if ((b.kind === 'stroke' || b.kind === 'quota') && b.names.length === 2) xbEvent.push({ id: id, b: b, day: dayN, group: null, code: 'event', at: Number(b.savedAt) || 1 });",
        "          else if ((b.kind === 'stroke' || b.kind === 'quota') && b.names.length === 2) xbEvent.push({ id: id, b: b, day: dayN, group: null, code: 'event', at: Number(b.savedAt) || 1 });\n"
        "          else if ((b.kind === 'stroke' || b.kind === 'quota') && b.names.length >= 3) xgEvent.push({ id: id, b: b, day: dayN, group: null, code: 'event', at: Number(b.savedAt) || 1 });")
    rep('xg-engine', "          out.nassaus.push(Object.assign(base, r, { settled: !pend, pending: pend }));\n        } catch (e) {}\n      });\n",
        "          out.nassaus.push(Object.assign(base, r, { settled: !pend, pending: pend }));\n        } catch (e) {}\n      });\n" + ENGINE)
    rep('record-skip', "      if (!g || !g.settled || g.pending || g.notStarted) return;\n      rows.push({ day: g.day, kind: 'nassauGroup',",
        "      if (!g || !g.settled || g.pending || g.notStarted) return;\n      if (g.xkind) return;   // v2098: like a pair Stroke/Quota bet, recomputed from the cards\n      rows.push({ day: g.day, kind: 'nassauGroup',")

    # ---- names on screen: a 3+ Stroke/Quota game is not a "Nassau" ----
    rep('banner-name', "bgGameIconPrefix('nassau') + 'Nassau (cross-group): ' + escapeHtml(names) + meta(G, true)",
        "bgGameIconPrefix(G.xkind === 'quota' ? 'quota' : 'nassau') + (G.xkind === 'quota' ? 'Quota' : (G.xkind === 'stroke' ? 'Stroke play' : 'Nassau')) + ' (cross-group): ' + escapeHtml(names) + (G.xkind ? bgXbetMeta(G, g) : meta(G, true))")
    rep('chip-name', "' · ')) + 'Nassau (' + G.keys.length + ')';", "' · ')) + (G.xkind === 'quota' ? 'Quota' : (G.xkind === 'stroke' ? 'Stroke play' : 'Nassau')) + ' (' + G.keys.length + ')';")
    rep('model-total', "if (!(from >= 1 && to >= from) || s.name === 'Total') return;", "if (!(from >= 1 && to >= from) || (s.name === 'Total' && !G.xkind)) return;")
    rep('model-val', "cols.forEach((h, i) => { if (h < from || h > to) return; const v = val(P, h, net); if (v == null) return; tot += v; r.cells[i] = String(tot); r.cls[i] = 'as'; });",
        "cols.forEach((h, i) => { if (h < from || h > to) return; const v = (G.xkind === 'quota') ? ((G.qpts && G.qpts[k] && G.qpts[k][h] != null) ? G.qpts[k][h] : null) : val(P, h, net); if (v == null) return; tot += v; r.cells[i] = String(tot); r.cls[i] = 'as'; });")
    rep('model-xkind', "return { kind: 'nassauGroup', day: G.day, cross: true, net: net, fmt: 'stroke', value: Number(G.value) || 0, nH: cols.length,", "return { kind: 'nassauGroup', xkind: G.xkind || null, day: G.day, cross: true, net: net, fmt: 'stroke', value: Number(G.value) || 0, nH: cols.length,")
    rep('pay-item', "try { const _it = crossItem('Nassau', (ng.players || []).map(pp => ({ key: pp.key, first: pp.first }))); Object.keys(ng.money).forEach(k => { _it.money[k] = ng.money[k]; }); } catch (e) {}   // v2063",
        "try { const _it = crossItem(ng.xkind === 'quota' ? 'Quota' : (ng.xkind === 'stroke' ? 'Stroke play' : 'Nassau'), (ng.players || []).map(pp => ({ key: pp.key, first: pp.first }))); Object.keys(ng.money).forEach(k => { _it.money[k] = ng.money[k]; });\n"
        "          if (ng.xkind && !ng.pending && !ng.notStarted) { const sg = (ng.segments || [])[0]; if (sg && sg.settled) { const ws = sg.winners || []; Object.keys(ng.money).forEach(k => { const m = !ws.length ? 'AS' : (ws.indexOf(k) >= 0 ? 'W' : 'L'); _it.marks[k] = m; _it.notes[k] = 'Total ' + (m === 'AS' ? 'tie' : m); }); } }   // v2098: a 0-unit game still names its winner\n"
        "        } catch (e) {}   // v2063")
    rep('label-many', "else if (k === 'stroke' || k === 'quota') terms += b.per ? (k === 'quota' ? ' per point' : ' per stroke') : ' flat';",
        "else if (k === 'stroke' || k === 'quota') terms += many ? ' from each player · one game' : (b.per ? (k === 'quota' ? ' per point' : ' per stroke') : ' flat');")

    # ---- the event's Cross bets screen ----
    rep('build-group', "  if (kind === 'nassau' && names.length >= 3 && o.mode === 'group') {",
        "  if ((kind === 'stroke' || kind === 'quota') && names.length >= 3) {   // v2098: ONE game, winner takes from every other player\n"
        "    const uniq = []; const seenK = new Set(); names.forEach(n => { const k = _t2SKey(n); if (!k || seenK.has(k)) return; seenK.add(k); uniq.push(n); });\n"
        "    if (uniq.length >= 3) {\n"
        "      if (uniq.length > 8) return 'A Stroke play or Quota game takes up to 8 players';\n"
        "      if (must && !uniq.some(n => _t2SKey(n) === must)) return 'Tick yourself — you can only set a bet you’re in';\n"
        "      return { bets: [{ kind: kind, names: uniq, value: v, net: kind === 'quota' ? true : (o.net !== false), per: false, format: 'stroke', segments: 'o', savedAt: at, by: String((o && o.by) || '') }] };\n"
        "    }\n"
        "  }\n"
        "  if (kind === 'nassau' && names.length >= 3 && o.mode === 'group') {")
    rep('sync-pay', "      q('t2xb-pay-wrap').style.display = (k === 'stroke' || k === 'quota') ? '' : 'none';", "      q('t2xb-pay-wrap').style.display = ((k === 'stroke' || k === 'quota') && nPick < 3) ? '' : 'none';   // v2098: 3+ is one game at a flat amount")
    rep('sync-lbl', "if (vl) vl.textContent = grpN ? 'Units a side (from each player you beat)' : (k === 'nassau' ? 'Units a side (each pair)' : 'Units (each pair)');",
        "if (vl) vl.textContent = grpN ? 'Units a side (from each player you beat)' : (k === 'nassau' ? 'Units a side (each pair)' : (((k === 'stroke' || k === 'quota') && nPick >= 3) ? 'Units (each player pays the winner)' : 'Units (each pair)'));")
    rep('sync-sum', "(n + ' bet' + (n === 1 ? '' : 's') + ': ' + d.bets.map(b => b.names.map(x => String(x).split(/\\s+/)[0]).join(' v ')).join(', ') + (d.skipped && d.skipped.length",
        "((n === 1 && d.bets[0].names.length >= 3 && d.bets[0].kind !== 'nassau' ? ('One ' + (d.bets[0].kind === 'quota' ? 'Quota' : 'Stroke play') + ' game, winner takes') : (n + ' bet' + (n === 1 ? '' : 's'))) + ': ' + d.bets.map(b => b.names.map(x => String(x).split(/\\s+/)[0]).join(' v ')).join(', ') + (d.skipped && d.skipped.length")

    # ---- the in-round "Cross bet with other groups" sheet ----
    rep('round-build', "  if (!P.pairs.length) return 'Those players are all on the same card — set it as a group game';\n  const at = Date.now();\n",
        "  if (!P.pairs.length) return 'Those players are all on the same card — set it as a group game';\n  const at = Date.now();\n"
        "  { const uniq = []; const seenK = new Set(); names.forEach(n => { const k = _t2SKey(n); if (!k || seenK.has(k)) return; seenK.add(k); uniq.push(String(n)); });   // v2098: 3+ = one game\n"
        "    if (uniq.length > 8) return 'A Stroke play or Quota game takes up to 8 players';\n"
        "    if (uniq.length >= 3) return { bets: [{ kind: kind, names: uniq, value: v, net: kind === 'quota' ? true : (o.net !== false), per: false, savedAt: at, by: String(o.by || '') }], same: [] }; }\n")
    rep('round-sync', "      const po = q('xb-pay').querySelector('option[value=\"per\"]'); if (po) po.textContent = isQ ? 'Per point of the gap' : 'Per stroke of the gap';\n      const d = draft(), c = q('xb-count');",
        "      const po = q('xb-pay').querySelector('option[value=\"per\"]'); if (po) po.textContent = isQ ? 'Per point of the gap' : 'Per stroke of the gap';\n"
        "      try { const many = picked().length >= 3; const pl = ov.querySelector('label[for=\"xb-pay\"]'), pb = ov.querySelector('.bg-xb-opts[data-xb-for=\"xb-pay\"]'); if (pl) pl.style.display = many ? 'none' : ''; if (pb) pb.style.display = many ? 'none' : ''; const vl = ov.querySelector('label[for=\"xb-val\"]'); if (vl) vl.textContent = many ? 'Units (each player pays the winner)' : 'Units (each pair)'; } catch (e) {}   // v2098\n"
        "      const d = draft(), c = q('xb-count');")

    rep('round-sum', "(d.bets.length + ' bet' + (d.bets.length === 1 ? '' : 's') + ': ' + d.bets.map(b => b.names.map(n => String(n).split(/\\s+/)[0]).join(' v ')).join(', ')",
        "((d.bets.length === 1 && d.bets[0].names.length >= 3 ? ('One ' + (d.bets[0].kind === 'quota' ? 'Quota' : 'Stroke play') + ' game, winner takes') : (d.bets.length + ' bet' + (d.bets.length === 1 ? '' : 's'))) + ': ' + d.bets.map(b => b.names.map(n => String(n).split(/\\s+/)[0]).join(' v ')).join(', ')")

    # ---- Tyler 1:30pm (11's keep-or-toss sheet): "change this button to show remaining tosses instead of the round
    # total." The fourth box is now "tosses left", and like the total it follows the button that is lit. ----
    rep('toss-base', "keptBase: c.kept - (r.st === 'keep' ? 1 : 0), rnd: rnd,", "keptBase: c.kept - (r.st === 'keep' ? 1 : 0), tossBase: c.maxOut - (c.out - (r.st === 'out' ? 1 : 0)), rnd: rnd,")
    rep('toss-box', "+ (r.rnd ? _st('bg-el-sh-st-rnd', r.rnd.sum + ' <small>' + bgElevensToPar(r.rnd.tp) + '</small>', '<span>round thru</span> <span data-noi18n>' + r.rnd.n + '</span>') : '') + '</div></div>';",
        "+ _st('bg-el-sh-st-toss', String(Math.max(0, (Number(r.tossBase) || 0) - (_k ? 0 : 1))), 'tosses left') + '</div></div>';   // v2098: was the round total")

    src = src.replace(OLD_V, NEW_V)
    io.open(path, 'w', encoding='utf-8', newline='').write(src)
    print('patched', path)

for p in ('golf-app.html', 'www/index.html'):
    patch(p)
