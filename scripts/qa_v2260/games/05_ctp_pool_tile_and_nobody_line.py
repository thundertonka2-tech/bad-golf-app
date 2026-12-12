#!/usr/bin/env python3
"""v2260 games QA 05 -- Closest to the Pin "One pool for the round": a tile all round, the holes it logged, and
"Nobody on the green" reads as an answer on the Board.

Three display faults, no payout change (the pool still pays exactly as before: at the finish, most CTPs, ties split):
  1. _calcCtpPool returned null until the pool could settle, so a CTP pool had NO game tile on the scoring screen
     (and no Board card) for the whole round -- the only game in the app without one. A 0-unit pool, a pool with
     nothing logged and an all-square pool never showed at all, finished or not.
     Now it returns a zero-money "idle" result in those cases (money is all 0, events empty), so the card/tile is
     there from the first tee. A 0-unit pool runs through and names who took the most CTPs.
  2. The Board card looked each hole up in the engine's events by hole number; the pool's events are per WINNER and
     carry no hole, so a settled pool read "1 of 4 logged" and "H4 -- not logged yet" on every hole it had logged.
     The card now reads the hole's own entry for a pool ("H4: Steve Miller (5' 0\")"), and adds the pool line
     ("Steve Miller: most CTPs (2) +15", or what the pool is worth while it is still live).
  3. "N of M logged" counted engine events: a tied hole counted twice ("5 of 4 logged") and "Nobody on the green"
     (v2256, an answer) read "not logged yet". It now counts the holes that have an answer, and a Nobody hole says so
     on the card and on the tile.

    python3 05_ctp_pool_tile_and_nobody_line.py golf-app.html www/index.html
"""
import sys

EM = '—'   # the source has a REAL em dash in "H${h} — not logged yet"

EDITS = [
    # ---- engine: an idle (zero-money) result instead of null, so the game keeps its card and tile
    ("    if (val <= 0 || !participants || participants.length < 2) return null;\n",
     "    if (!participants || participants.length < 2) return null;\n"
     "    // v2260: a pool that cannot pay (yet) still has a card + tile -- an all-zero result, never a payout\n"
     "    const _idle = (why) => { const m = {}; (g.players || []).forEach(p => { m[p.id] = 0; }); return { money: m, events: [], pool: true, pending: why === 'live', idle: why }; };\n",
     '_calcCtpPool: 0-unit pool runs through + idle helper'),
    ("    if (!decided) return null;                       // nothing logged -> prize pool void\n",
     "    if (!decided) return _idle((g && g.finishedAt) ? 'void' : 'live');   // nothing logged -> prize pool void (v2260: still a card)\n",
     '_calcCtpPool: nothing logged'),
    ("    if (!allDone && !(g && g.finishedAt)) return null;   // pay once the round is in (or finished early)\n",
     "    if (!allDone && !(g && g.finishedAt)) return _idle('live');   // pay once the round is in (or finished early) (v2260: still a card)\n",
     '_calcCtpPool: round still live'),
    ("    if (!(best > 0)) return null;\n    const winners = participants.filter(p => (wins[p.id] || 0) === best);\n    if (winners.length >= participants.length) return null;   // all square -> no units moves\n",
     "    if (!(best > 0)) return _idle('void');\n    const winners = participants.filter(p => (wins[p.id] || 0) === best);\n    if (winners.length >= participants.length) return _idle('square');   // all square -> no units moves (v2260: still a card)\n",
     '_calcCtpPool: all square'),
    # ---- helper: how many CTP holes have an answer (a winner or Nobody)
    ("function calcCtp(g) {\n  if (!g.games || !g.games.ctp) return null;\n",
     "/* v2260: the CTP holes that have an answer -- a winner or \"Nobody on the green\". A tied hole is one hole. */\n"
     "function _bgCtpAnswered(g, cfg) {\n"
     "  try { return ((cfg && cfg.holes) || []).filter(h => { const d = g && g.ctpData && g.ctpData[h]; return !!(d && (d.pid || d.none)); }).length; } catch (e) { return 0; }\n"
     "}\n"
     "function calcCtp(g) {\n  if (!g.games || !g.games.ctp) return null;\n",
     'helper _bgCtpAnswered'),
    # ---- Board card
    ("<span class=\"val\">${ctp.events.length} of ${(cfg.holes || []).length} logged</span></div>`;",
     "<span class=\"val\">${_bgCtpAnswered(g, cfg)} of ${(cfg.holes || []).length} logged</span></div>`;",
     'Board CTP card: logged count'),
    ("      const _cj = escapeHtml(JSON.stringify({ hole: h, dist: _dist, w: _evs.map(x => ({ pid: x.playerId || '', name: String(x.name || '').replace(/\\s*\\(.*$/, ''), amt: Number(x.amt) || 0, hero: !!x.heroTax })) }));",
     "      const _cjO = { hole: h, dist: _dist, w: _evs.map(x => ({ pid: x.playerId || '', name: String(x.name || '').replace(/\\s*\\(.*$/, ''), amt: Number(x.amt) || 0, hero: !!x.heroTax })) };\n"
     "      // v2260: a hole answered \"Nobody on the green\", and a pool's logged hole (the pool pays at the end, not per hole)\n"
     "      try {\n"
     "        const _hd0 = (g.ctpData && g.ctpData[h]) || null;\n"
     "        if (!_evs.length && _hd0 && !_hd0.pid && _hd0.none) _cjO.none = true;\n"
     "        else if (!_evs.length && _hd0 && _hd0.pid && cfg.mode === 'pool') _cjO.w = bgPrizeTieIds(_hd0).map(id => g.players.find(p => p.id === id)).filter(Boolean).map(p => ({ pid: p.id, name: p.name, amt: 0, hero: false, na: true }));\n"
     "      } catch (e2) {}\n"
     "      const _cj = escapeHtml(JSON.stringify(_cjO));",
     'Board CTP card: hole data for the tile'),
    ("      else div.innerHTML += `<div class=\"sub\" data-ctp=\"${_cj}\" style=\"color:var(--text-muted)\">H${h} " + EM + " not logged yet</div>`;\n    });\n    gr.appendChild(div);\n",
     "      else if (_cjO.none) div.innerHTML += `<div class=\"sub\" data-ctp=\"${_cj}\" style=\"color:var(--text-muted)\">H${h} " + EM + " nobody on the green</div>`;\n"
     "      else if (_cjO.w.length) div.innerHTML += `<div class=\"sub\" data-ctp=\"${_cj}\">H${h}: ${escapeHtml(_cjO.w.map(x => x.name).join(' & '))}${_dist ? ' (' + escapeHtml(_dist) + ')' : ''}</div>`;\n"
     "      else div.innerHTML += `<div class=\"sub\" data-ctp=\"${_cj}\" style=\"color:var(--text-muted)\">H${h} " + EM + " not logged yet</div>`;\n"
     "    });\n"
     "    // v2260: one pool for the round -- who took it, or what it is worth while it is still live\n"
     "    try {\n"
     "      if (cfg.mode === 'pool') {\n"
     "        const _cpN = ((typeof getParticipants === 'function') ? (getParticipants(g, cfg) || []) : (g.players || [])).length;\n"
     "        const _cpPot = (Number(cfg.value) || 0) * _cpN;\n"
     "        if (ctp.events.length) ctp.events.forEach(ev => { const _w = g.players.find(p => p.id === ev.playerId); const _m = /(\\d+(?:\\.\\d+)?) CTP/.exec(String(ev.name || '')); const _a = Number(ev.amt) || 0;\n"
     "          div.innerHTML += `<div class=\"sub\">${escapeHtml(_w ? displayFull(_w) : String(ev.name || ''))}: most CTPs${_m ? ' (' + _m[1] + ')' : ''}${Math.abs(_a) >= 0.005 ? ' +' + bgWhole(_a) : ''}</div>`; });\n"
     "        else if (ctp.idle === 'square') div.innerHTML += `<div class=\"sub\" style=\"color:var(--text-muted)\">One pool " + EM + " all square, no units move</div>`;\n"
     "        else if (ctp.idle === 'void') div.innerHTML += `<div class=\"sub\" style=\"color:var(--text-muted)\">One pool " + EM + " no CTP logged, no units move</div>`;\n"
     "        else div.innerHTML += `<div class=\"sub\" style=\"color:var(--text-muted)\">One pool${_cpPot > 0 ? ' of ' + bgWhole(_cpPot) : ''} " + EM + " most CTPs takes it when the round is done</div>`;\n"
     "      }\n"
     "    } catch (e2) {}\n"
     "    gr.appendChild(div);\n",
     'Board CTP card: Nobody line, pool hole line, pool line'),
    # ---- the game tile's CTP rows
    ("    if (!r.w || !r.w.length) return '<div class=\"bg-gt-line bg-gt-ctp bg-gt-ctp-none\">' + hb + '<span class=\"bg-gt-ctp-m\">' + E(TT('Not logged yet')) + '</span></div>';",
     "    if (!r.w || !r.w.length) return '<div class=\"bg-gt-line bg-gt-ctp bg-gt-ctp-none\">' + hb + '<span class=\"bg-gt-ctp-m\">' + E(TT(r.none ? 'Nobody on the green' : 'Not logged yet')) + '</span></div>';   /* v2260: Nobody is an answer */",
     'tile CTP row: Nobody on the green'),
    ("        + '<span class=\"bg-gt-ctp-v ' + (amt < 0 ? 'neg' : 'pos') + '\" data-noi18n>' + (amt > 0 ? '+' : (amt < 0 ? '\\u2212' : '')) + Math.abs(amt) + '</span></div>';",
     "        + (w.na ? '' : '<span class=\"bg-gt-ctp-v ' + (amt < 0 ? 'neg' : 'pos') + '\" data-noi18n>' + (amt > 0 ? '+' : (amt < 0 ? '\\u2212' : '')) + Math.abs(amt) + '</span>') + '</div>';   /* v2260: a pool's hole carries no units of its own */",
     'tile CTP row: no per-hole units in a pool'),
]


def main(paths):
    for p in paths:
        src = open(p, encoding='utf-8').read()
        for old, new, name in EDITS:
            assert src.count(old) == 1, name + ' (' + str(src.count(old)) + ' matches in ' + p + ')'
            src = src.replace(old, new)
        open(p, 'w', encoding='utf-8').write(src)
        print('patched', p, '(' + str(len(EDITS)) + ' edits)')


if __name__ == '__main__':
    if len(sys.argv) < 2:
        sys.exit('usage: 05_ctp_pool_tile_and_nobody_line.py <html> [<html> ...]')
    main(sys.argv[1:])
