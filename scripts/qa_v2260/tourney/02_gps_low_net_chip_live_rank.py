#!/usr/bin/env python3
# v2260 QA (tourney) 02: the GPS "Low Net pool" place chip while the day is still being played.
#  The chip ranked every player by net STROKES SO FAR, so whoever had played the fewest holes read "1st" (a player at
#  +20 thru 9 holes "led" a finished 70). While the field is on different holes the chip now ranks by net TO PAR over
#  the holes each player has played -- the same figure the leaderboard shows. Once everyone has the same number of holes
#  in (a finished day) it ranks by net strokes exactly as before, which is what the pool pays on.
#  Display only: the pool rows gain two read-only fields (scored, toPar); no payout line is touched.
#   python3 02_gps_low_net_chip_live_rank.py golf-app.html www/index.html
import sys
EDITS = [
("        let scored = 0, net = 0, girs = 0, putts = 0, puttHoles = 0;\n        const nets = new Array(_nH).fill(null);",
 "        let scored = 0, net = 0, girs = 0, putts = 0, puttHoles = 0, _q60Par = 0;   // v2260 QA: par of the holes played (GPS chip only)\n        const nets = new Array(_nH).fill(null);", 'par sum var'),
("          net += _hn;\n          if (h < _nH) nets[h] = _hn;",
 "          net += _hn; _q60Par += (Number(par) || 0);\n          if (h < _nH) nets[h] = _hn;", 'par sum'),
("scored: scored, net: net, girs: girs, putts: putts, puttHoles: puttHoles, nets: nets };",
 "scored: scored, net: net, girs: girs, putts: putts, puttHoles: puttHoles, nets: nets, parSum: _q60Par };", 'part'),
("          return { name: p.name, first: p.first, money: money, winner: isW, stat: statOf(p) };",
 "          return { name: p.name, first: p.first, money: money, winner: isW, stat: statOf(p), scored: p.scored, toPar: (k === 'lowNet' && p.parSum > 0) ? (p.net - p.parSum) : null };   // v2260 QA: scored / toPar are read-only extras for the GPS chip", 'row'),
("        try { const _hi = pot.key === 'girs'; const _st = x => (x && x.stat != null && isFinite(Number(x.stat))) ? Number(x.stat) : null; const _me = _st(rows[i]);",
 "        try { const _hi = pot.key === 'girs';\n"
 "          // v2260 QA: Low Net while the field is on different holes -> net to par over the holes played (strokes so far favoured whoever had played least)\n"
 "          const _q60Mid = pot.key === 'lowNet' && rows.some(x => x && x.scored != null && x.scored !== rows[0].scored) && rows.every(x => x && x.toPar != null && isFinite(Number(x.toPar)));\n"
 "          const _st = x => _q60Mid ? Number(x.toPar) : ((x && x.stat != null && isFinite(Number(x.stat))) ? Number(x.stat) : null); const _me = _st(rows[i]);", 'chip'),
]
for path in sys.argv[1:]:
    src = open(path, encoding='utf-8').read()
    for old, new, name in EDITS:
        assert src.count(old) == 1, '02_gps_low_net_chip_live_rank: %s: %s expected 1 match, got %d' % (path, name, src.count(old))
        src = src.replace(old, new)
    open(path, 'w', encoding='utf-8').write(src)
    print('OK 02_gps_low_net_chip_live_rank', path)
