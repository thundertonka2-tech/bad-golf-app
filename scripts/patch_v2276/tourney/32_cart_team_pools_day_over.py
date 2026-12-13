#!/usr/bin/env python3
# v2271 (tourney, SET B / money) 32 -- Tyler 12/12 decision 3: the 4-man Team Quota, 4-man Best Ball, Shamble and
# Scramble pools settle when the day is over, like the other pools.
#  Before: all four waited for EVERY cart to tap Finish ("D.finished === D.rounds").
#  Now: each also settles when _t2DayFieldComplete(day, true) says the day is over (the gate Low Net / the Quota pool
#  use). While it is still today and a cart is out they stay "still live". The old test is kept and the new one is
#  OR-ed to it, so an event where every cart finished pays exactly what it paid before.
#  What happens to a cart / team that did not finish -- per pool, each using that pool's own existing rule:
#   * 4-man Best Ball, Shamble (each cart one team): a cart short of the day's holes pays its entry but cannot win --
#     the rule those pools already apply to a cart that tapped Finish early (v2002, TOURNEY-14), the Low Net rule.
#     A cart that never posted a score is not in the pool and is not charged (as before).
#   * 4-man Team Quota (each cart one team): the same -- a cart short of the day's holes pays but cannot win. In
#     addition, on a cart that never tapped Finish, a PLAYER whose own card is short is judged on the holes he played
#     (quota x holes played / holes of the round, rounded -- decision 1's proration), so a cart whose other players
#     finished is not sunk by one short card. Finished carts are untouched.
#   * Scramble (each cart one team, one ball): a team short of the day's holes pays its entry but cannot win -- the
#     rule the pool already applies to a team that tapped Finish before the last hole (v2002, TOURNEY-14). A team that
#     never posted a score is not in the pool. The Scramble pool's day is over only by date (its cards are the team
#     card, so the "every posted card is full" shortcut is not used).
#  In all four, if NO cart has a full card everyone competes as before (unchanged existing rule).
#  Display: a 4-man Best Ball / Shamble pool that is still being played now reads "still live" on Unit totals; it used
#  to be absent until it paid (the same gap decision 1 closes for Team Quota). No units move for that.
#   python3 32_cart_team_pools_day_over.py golf-app.html www/index.html
import sys
EDITS = [
# ---- 4-man Team Quota / 4-man Best Ball / Shamble (_t2ComputeFieldCartTeam) ----
("      D.rounds++; if (g.finishedAt) D.finished++;\n      if (!D.value && +(cfg.value || 0) > 0) D.value = +cfg.value;",
 "      D.rounds++; if (g.finishedAt) D.finished++;\n"
 "      // v2271 (Tyler 12/12 decision 3): what the shared day gate reads, noted the way Low Net / the Quota pool note it\n"
 "      try { const _G = D._doGate || (D._doGate = { rounds: 0, finished: 0 }); _G.rounds++; if (g.finishedAt) _G.finished++; const _t = _t2RoundTouchMs(g); if (_t > (_G.lastTouch || 0)) _G.lastTouch = _t; _t2NoteDayCards(_G, g); } catch (e) {}\n"
 "      if (!D.value && +(cfg.value || 0) > 0) D.value = +cfg.value;",
 'cart team: gate notes'),
("        r = q ? { result: { teamTotal: q.aTotal, played: pl } } : null;\n      }\n      if (!r || !r.result || !r.result.played) return;\n      side('cart:'",
 "        r = q ? { result: { teamTotal: q.aTotal, played: pl } } : null;\n"
 "        // v2271 (decision 3): on a cart that never tapped Finish, the team total with each short card judged on the holes it played\n"
 "        try { if (q && r && !g.finishedAt) { let _rh = (Array.isArray(g.pars) && g.pars.filter(x => x != null).length === 9) ? 9 : 18; if (g._bgEarly && g._bgEarly.n > 0) _rh = g._bgEarly.n; let _adj = 0;\n"
 "          (q.teamAIds || []).forEach(id => { const sc = (g.scores && g.scores[id]) || []; let n = 0; for (let i = 0; i < 18; i++) { if (sc[i] != null) n++; } const fq = Number(q.quotas[id]) || 0; _adj += (Number(q.points[id]) || 0) - (n < _rh ? Math.round(fq * n / _rh) : fq); }); r.result.adjTotal = _adj; } } catch (e) {}\n"
 "      }\n      if (!r || !r.result || !r.result.played) return;\n      side('cart:'",
 'team quota: prorated total kept beside the plain one'),
("      try { const S = D.sides['cart:' + String(g.code || ((g.t2 && g.t2.group) || '?'))]; S.nH = (Array.isArray(g.pars) && g.pars.filter(x => x != null).length === 9) ? 9 : 18; if (g._bgEarly) S.nH = g._bgEarly.n; } catch (e) {}",
 "      try { const S = D.sides['cart:' + String(g.code || ((g.t2 && g.t2.group) || '?'))]; S.nH = (Array.isArray(g.pars) && g.pars.filter(x => x != null).length === 9) ? 9 : 18; if (g._bgEarly) S.nH = g._bgEarly.n; if (r.result.adjTotal != null) S.adjTotal = r.result.adjTotal; /* v2271 */ } catch (e) {}",
 'team quota: carry it on the side'),
("      const sides = Object.values(D.sides).sort((a, b) => ((a.holes >= (a.nH || 18) ? 0 : 1) - (b.holes >= (b.nH || 18) ? 0 : 1)) || (_tq ? (b.total - a.total) : (a.total - b.total))",
 "      // v2271 (Tyler 12/12 decision 3): the day is over by the shared gate although a cart never tapped Finish\n"
 "      let _doOver = false; try { _doOver = !(D.rounds > 0 && D.finished === D.rounds) && !!D._doGate && _t2DayFieldComplete(D._doGate, true); } catch (e) { _doOver = false; }\n"
 "      if (_doOver && _tq) { try { Object.values(D.sides).forEach(s => { if (s.adjTotal != null) s.total = s.adjTotal; }); } catch (e) {} }\n"
 "      const sides = Object.values(D.sides).sort((a, b) => ((a.holes >= (a.nH || 18) ? 0 : 1) - (b.holes >= (b.nH || 18) ? 0 : 1)) || (_tq ? (b.total - a.total) : (a.total - b.total))",
 'cart team: day over + prorated totals'),
("      const complete = D.rounds > 0 && D.finished === D.rounds && sides.length >= 2;\n",
 "      const complete = ((D.rounds > 0 && D.finished === D.rounds) || _doOver) && sides.length >= 2;   // v2271 (decision 3)\n",
 'cart team: complete'),
# ---- Scramble (t2ComputeFieldScramble) ----
("      const D = byDay[day] || (byDay[day] = { teams: [], rounds: 0, finished: 0 });\n",
 "      const D = byDay[day] || (byDay[day] = { teams: [], rounds: 0, finished: 0 });\n"
 "      // v2271 (Tyler 12/12 decision 3): the shared day gate's inputs (carts, Finish stamps, newest activity); a marked no-show is not waited for\n"
 "      try { if (!_t2IsNoShowRound(g)) { const _G = D._doGate || (D._doGate = { rounds: 0, finished: 0 }); _G.rounds++; if (g.finishedAt) _G.finished++; const _t = _t2RoundTouchMs(g); if (_t > (_G.lastTouch || 0)) _G.lastTouch = _t; } } catch (e) {}\n",
 'scramble: gate notes'),
("      const dayComplete = D.rounds > 0 && D.finished === D.rounds && D.teams.length >= 2;\n",
 "      let _doOver = false; try { _doOver = !!D._doGate && _t2DayFieldComplete(D._doGate, true); } catch (e) { _doOver = false; }   // v2271 (decision 3)\n"
 "      const dayComplete = ((D.rounds > 0 && D.finished === D.rounds) || _doOver) && D.teams.length >= 2;\n",
 'scramble: complete'),
# ---- display: a 4-man Best Ball / Shamble pool still being played reads "still live" on Unit totals (it was absent) ----
("      if (fieldBB && fieldBB.complete === false && (fieldBB.perDay || []).some(d => (d.value || 0) > 0)) _pendingGameLabels.add('Best Ball (teams)');   // v1724\n",
 "      if (fieldBB && fieldBB.complete === false && (fieldBB.perDay || []).some(d => (d.value || 0) > 0)) { _pendingGameLabels.add('Best Ball (teams)'); gameTotals['Best Ball (teams)'] = gameTotals['Best Ball (teams)'] || {}; /* v2271: so the still-live line shows */ }   // v1724\n",
 'best ball: still live line'),
("      if (fieldSH && fieldSH.complete === false && (fieldSH.perDay || []).some(d => (d.value || 0) > 0)) _pendingGameLabels.add('Shamble (teams)');   // v1768\n",
 "      if (fieldSH && fieldSH.complete === false && (fieldSH.perDay || []).some(d => (d.value || 0) > 0)) { _pendingGameLabels.add('Shamble (teams)'); gameTotals['Shamble (teams)'] = gameTotals['Shamble (teams)'] || {}; /* v2271 */ }   // v1768\n",
 'shamble: still live line'),
]
TAG = '32_cart_team_pools_day_over'
for path in sys.argv[1:]:
    src = open(path, encoding='utf-8').read()
    for old, new, name in EDITS:
        assert src.count(old) == 1, '%s: %s: %s expected 1 match, got %d' % (TAG, path, name, src.count(old))
        src = src.replace(old, new)
    open(path, 'w', encoding='utf-8').write(src)
    print('OK %s' % TAG, path)
