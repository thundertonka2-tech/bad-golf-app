#!/usr/bin/env python3
"""v2475. Tyler 12/29, the trip itinerary picture: "we need to show the main game we are playing for the day as well. And we should show player HCPs by their name." Each golf day names its main game under the course; the handicap from the tourney is beside each name in the tee times and under each name in Who's in. Nothing shows where the tourney has none or can't be read. Safe to run twice."""
JS = r"""// v2475: the main game of a tourney day in words: the match type of a two-team tourney, else the first format its games name. '' = none picked yet
function _bgTxDayGame(tt, day, td) {
  try {
    const S = (tt && tt.settings) || {}, pick = o => (o && (o[day] || o[String(day)])) || null;
    if (bgT2IsTwoTeam(tt)) { const k = pick(S.dayMatchType) || (td && td.format) || ''; return k === 'altshot' ? bgT('Alternate shot') : BG_EVP_FMT[k] ? bgT(BG_EVP_FMT[k]) : ''; }
    const F = bgRoundFmt({ games: pick(S.dayGames) || {}, t2: {} }); return F ? F.l : '';
  } catch (e) { return ''; }
}
function _bgTxHcpTxt(v) { return v == null || v === '' || !isFinite(Number(v)) ? '' : fmtHcp(Number(v)).replace(/\.0$/, ''); }
"""
R = [
 ("async function _bgTxItinModel(D) {\n", JS + "async function _bgTxItinModel(D) {\n"),
 ("  let tee = null; if (t.tournament_id) { try { tee = await bgTxTeeLoad(id); } catch (e) {} }\n",
  "  let tee = null, tps = [], tds = []; if (t.tournament_id) { try { [tee, tps, tds] = await Promise.all([bgTxTeeLoad(id), t2GetPlayers(t.tournament_id).catch(() => []), t2GetDays(t.tournament_id).catch(() => [])]); } catch (e) {} }\n"
  "  const _nk = s => { try { return normalizeNameSegment(String(s || '')); } catch (e) { return String(s || '').toLowerCase().trim(); } }, hcpOf = (name, uid, tp) => { const L = tps || [], p = (tp && L.find(x => x.id === tp)) || (uid && L.find(x => x.user_id === uid)) || L.find(x => _nk(x.display_name) === _nk(name)); return p ? _bgTxHcpTxt(p.handicap) : ''; };   // v2475\n"),
 ("title: td.course || bgT('Golf'), sub: x ?", "title: td.course || bgT('Golf'), game: x ? '' : _bgTxDayGame(D.tt, td.day, (tds || []).find(q => Number(q.day_number) === Number(td.day))), sub: x ?"),
 ("names: (g.players || []).filter(Boolean).map(p => p.name) })) }); });", "names: (g.players || []).filter(Boolean).map(p => p.name), hcp: (g.players || []).filter(Boolean).reduce((o, p) => { o[p.name] = hcpOf(p.name, p.uid); return o; }, {}) })) }); });"),
 ("open: open, people: people, stays: stays,", "open: open, people: people, hcp: people.reduce((o, m) => { o[m.id] = hcpOf(m.display_name, m.user_id, m.tp_id); return o; }, {}), stays: stays,"),
 ("const chips = (ns, x0, mx) => { let x = x0; ns.slice().sort((a, b) => _bgTxAz(a, b)).forEach(n => { const s = cut(short(n), 23, 700, 200), w = 36 + 9 + wid(s, 23, 700) + 20;", "const chips = (ns, x0, mx, hc) => { let x = x0; ns.slice().sort((a, b) => _bgTxAz(a, b)).forEach(n => { const s = cut(short(n), 23, 700, 200), h = hc && hc[n] ? '(' + hc[n] + ')' : '', w1 = wid(s, 23, 700), w = 36 + 9 + w1 + (h ? 7 + wid(h, 22, 600) : 0) + 20;"),
 ("text(s, x + 45, y + 26, { z: 23, w: 700, c: '#33445c' }); x += w; });", "text(s, x + 45, y + 26, { z: 23, w: 700, c: '#33445c' }); if (h) text(h, x + 52 + w1, y + 26, { z: 22, w: 600, c: BLUE }); x += w; });"),
 ("y += 50 + (ti.length - 1) * 32;\n", "y += 50 + (ti.length - 1) * 32; if (r.game) { wrap(r.game, 25, 800, R - 26 - tx - 60, 2).forEach(q => { text(q, tx + 60, y + 18, { z: 25, w: 800, c: NAVY }); y += 34; }); y += 2; }\n"),
 ("chips(g.names, tx + 180, R - 20); }); y += 8; });", "chips(g.names, tx + 180, R - 20, g.hcp); }); y += 8; });"),
 ("text(p.display_name, x + 80, yy + 48, { z: 25, w: 800, max: w - 94 }); });", "const h = (M.hcp || {})[p.id]; text(p.display_name, x + 80, yy + (h ? 36 : 48), { z: 25, w: 800, max: w - 94 }); if (h) text('HCP ' + h, x + 80, yy + 63, { z: 21, w: 700, c: BLUE }); });"),
]
for f in ['golf-app.html', 'www/index.html']:
    s = open(f, encoding='utf-8').read()
    if 'function _bgTxDayGame' in s: print('already applied:', f); continue
    for a, b in R: assert s.count(a) == 1, (f, a[:100], s.count(a)); s = s.replace(a, b)
    assert s.count('v2026.11.2474') == 2; s = s.replace('v2026.11.2474', 'v2026.11.2475')
    open(f, 'w', encoding='utf-8').write(s); print('patched', f)
