#!/usr/bin/env python3
"""v2477 games 04: "an exact half unit rounds up" (Tyler 12/28) on each game's own tile, results row and GPS chip. The totals, who pays who and the tiles rebuilt since v2405
already used the settle's rounding; the older tiles still rounded a half DOWN: a 2.5 game read "+2 / -2" on its tile beside "+3 / -3" in Unit totals.
Display only; a round settled before v2446 prints on every screen what it always printed."""
import os
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SUBS = [
 ("window.bgWhole = bgWhole;\n", "window.bgWhole = bgWhole;\nfunction bgWholeOf(v, g) { const n = Number(v) || 0; return bgHalfUp(g) ? (n < 0 ? -1 : 1) * Math.floor(Math.abs(n) + 0.5 + 1e-9) : bgWhole(n); }   // v2477: one figure of round g on its own: a half rounds up (a round settled before v2446: as it was)\nfunction bgGameWhole(g, money) { if (!bgRuleOld(g, 2446)) return bgNetsWhole(money, g.players, g); const o = {}; Object.keys(money || {}).forEach(k => { o[k] = bgWhole(money[k]) || 0; }); return o; }   // v2477: one game's units, player by player, rounded as the settle does; a round settled before v2446 prints what it always printed\nfunction bgHeadAmt(v, g) { return bgRuleOld(g, 2446) ? bgBkAmt(v) : (bgWholeOf(v, g) || bgBkAmt(v)); }   // a team tile's headline: whole units; less than half a unit stays as it is\n"),
 # Junk, Birdie Bump, Greenie, Marks, Animals, Hot Potato, B.B.B. tiles
 ("holes: [], rows: [], any: false }, by = {}; ps.forEach(p => { by[p.id] = { p: p, u: Number(raw.money[p.id]) || 0, v: bgWhole(Number(raw.money[p.id]) || 0) || 0, c: 0, bits: [] }; });",
  "holes: [], rows: [], any: false }, by = {}, W = bgGameWhole(g, raw.money); ps.forEach(p => { by[p.id] = { p: p, u: Number(raw.money[p.id]) || 0, v: W[p.id] || 0, c: 0, bits: [] }; });   // v2477: the settle's own rounding"),
 # Skins, Hammer, Low Net, GIR, Putts, Long Putt, Long Drive ... tiles
 ("        vals.forEach(x => { const s = signed(x.v); T.rows.push(", "        const _w = bgGameWhole(g, money); vals.forEach(x => { x.w = _w[x.p.id] || 0; const s = signed(x.w); T.rows.push("),
 ("displayFirst(top.p, g.players) : top.p.name) + ' ' + signed(top.v);\n      }", "displayFirst(top.p, g.players) : top.p.name) + ' ' + signed(top.w);   // v2477\n      }"),
 # the Skins card's lines
 ("${r.take > 0 ? ' +' + bgWhole(r.take) : ''}", "${r.take > 0 ? ' +' + bgWholeOf(r.take, g) : ''}"),
 ("${escapeHtml(r.winner)} +${bgWhole(winnerGain)}${r.split", "${escapeHtml(r.winner)} +${bgWholeOf(winnerGain, g)}${r.split"),
 # Games on the results sheets
 ("v: (bg.money[p.id] || 0) })).filter(x => Math.abs(x.v) >= 0.005).sort((a, b) => (b.v - a.v) || _c(a.p.id, b.p.id));\n      if (!parts.length) return;\n      let rl = '';",
  "v: (bg.money[p.id] || 0) })).filter(x => Math.abs(x.v) >= 0.005).sort((a, b) => (b.v - a.v) || _c(a.p.id, b.p.id));\n      if (!parts.length) return; const _w = bgGameWhole(g, bg.money);   // v2477\n      let rl = '';"),
 ('bgGameStatFig(g, bg.key, x.p.id); return f ? \'<span class="bg-et-stat" data-noi18n>\' + escapeHtml(f) + \'</span>\' : \'\'; })() + \'<span class="rt-bd-money bg-et-amt \' + (x.v > 0 ? \'positive\' : (x.v < 0 ? \'negative\' : \'zero\')) + \'" data-noi18n>\' + signed(x.v)',
  'bgGameStatFig(g, bg.key, x.p.id); return f ? \'<span class="bg-et-stat" data-noi18n>\' + escapeHtml(f) + \'</span>\' : \'\'; })() + \'<span class="rt-bd-money bg-et-amt \' + (x.v > 0 ? \'positive\' : (x.v < 0 ? \'negative\' : \'zero\')) + \'" data-noi18n>\' + signed(_w[x.p.id] || 0)'),
 ("signed(x.v) + '</span></div>').join('')\n        + (function () { try { return bgTeamCardHtml(g, bg.key); }",
  "signed(bgGameWhole(g, bg.money)[x.p.id] || 0) + '</span></div>').join('')\n        + (function () { try { return bgTeamCardHtml(g, bg.key); }"),
 # the team games' headline
 ("nm + (S.amt > 0 ? ' +' + bgBkAmt(S.amt) + (S.forfeit", "nm + (S.amt > 0 ? ' +' + bgHeadAmt(S.amt, g) + (S.forfeit"),
 ("hd = nm(up) + (val > 0 ? ' +' + bgBkAmt(val) +", "hd = nm(up) + (val > 0 ? ' +' + bgHeadAmt(val, g) +"),
 # GPS chips
 ("        const v = sk.money[myId] || 0;\n", "        const v = bgGameWhole(g, sk.money)[myId] || 0;\n"),
 ("        if (r && r.money && myId in r.money) {\n          const v = r.money[myId] || 0;\n          const _bm", "        if (r && r.money && myId in r.money) {\n          const v = bgGameWhole(g, r.money)[myId] || 0;\n          const _bm"),
 ("      const v = Number(_sn.money[myId]) || 0;\n      out.push({ gk: 'snake'", "      const v = bgGameWhole(g, _sn.money)[myId] || 0;\n      out.push({ gk: 'snake'"),
 ("      const v = r.money[myId] || 0;\n      const abs = Math.abs(v);\n      const amt = String(bgWhole(abs));", "      const v = bgGameWhole(g, r.money)[myId] || 0;\n      const abs = Math.abs(v);\n      const amt = String(bgWhole(abs));"),
 ("(b.key === key || b.key === 'grp:' + key) && b.money) m = num(b.money[myId]); }); } catch (e) {}\n    if (m == null && r && r.money) m = num(r.money[myId]);",
  "(b.key === key || b.key === 'grp:' + key) && b.money && b.money[myId] != null) m = num(bgGameWhole(g, b.money)[myId]); }); } catch (e) {}   // v2477\n    if (m == null && r && r.money && r.money[myId] != null) m = num(bgGameWhole(g, r.money)[myId]);"),
]
def main():
    out = {}
    for f in ('golf-app.html', 'www/index.html'):
        p = os.path.join(ROOT, f); s = open(p, encoding='utf-8', newline='').read()
        if all(b in s for a, b in SUBS): print(f, 'already applied'); continue
        for a, b in SUBS:
            assert s.count(a) == 1, (f, s.count(a), a[:110]); s = s.replace(a, b)
        out[p] = s
    for p, s in out.items(): open(p, 'w', encoding='utf-8', newline='').write(s); print(p, 'patched')
main()
