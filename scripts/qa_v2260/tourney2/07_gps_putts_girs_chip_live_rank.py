#!/usr/bin/env python3
# v2260 QA (tourney2) 07 -- Tyler decision 5: the GPS "Fewest Putts" and "Most GIRs" field-pool place chips while carts
# are on different holes. They ranked by the running COUNT, so whoever had played the fewest holes "led" Fewest Putts
# (14 putts thru 9 beat a finished 30) and trailed Most GIRs (9 greens out of 9 sat behind 12 out of 18).
#  While the field is on different holes the chips now rank by RATE -- putts per hole putted (lower is better), greens
#  hit per hole played (higher is better) -- the same approach patch 02 took for Low Net. Once everyone has played the
#  same number of holes they rank by the count exactly as before (what the pools pay on). Ties still read "Tied".
#  A player with no putts logged yet has no rate and ranks behind everyone who has one.
#  Chips only: the pool rows gain one read-only field (puttHoles); no payout line is touched.
#  Applies AFTER tourney patch 02 (it builds on that patch's lines).
#   python3 07_gps_putts_girs_chip_live_rank.py golf-app.html www/index.html
import sys
EDITS = [
("stat: statOf(p), scored: p.scored, toPar:",
 "stat: statOf(p), scored: p.scored, puttHoles: p.puttHoles, toPar:", 'row extra'),
("          const _q60Mid = pot.key === 'lowNet' && rows.some(x => x && x.scored != null && x.scored !== rows[0].scored) && rows.every(",
 "          const _q61Diff = rows.some(x => x && x.scored != null && x.scored !== rows[0].scored);   // v2260 QA (Tyler decision 5): carts on different holes\n"
 "          const _q60Mid = pot.key === 'lowNet' && _q61Diff && rows.every(", 'different holes'),
("          const _st = x => _q60Mid ? Number(x.toPar) : (",
 "          // v2260 QA (Tyler decision 5): Fewest Putts / Most GIRs mid-round -> per hole (putts per hole putted, greens per hole played)\n"
 "          const _q61Rate = (!_q61Diff || !rows.every(x => x && x.scored > 0 && x.stat != null && isFinite(Number(x.stat)))) ? null\n"
 "            : (pot.key === 'putts' && rows.every(x => x.puttHoles != null)) ? (x => (x.puttHoles > 0 ? Number(x.stat) / x.puttHoles : Infinity))\n"
 "            : (pot.key === 'girs' ? (x => Number(x.stat) / x.scored) : null);\n"
 "          const _st = x => _q61Rate ? _q61Rate(x) : _q60Mid ? Number(x.toPar) : (", 'rate'),
]
TAG = '07_gps_putts_girs_chip_live_rank'
for path in sys.argv[1:]:
    src = open(path, encoding='utf-8').read()
    for old, new, name in EDITS:
        assert src.count(old) == 1, '%s: %s: %s expected 1 match, got %d' % (TAG, path, name, src.count(old))
        src = src.replace(old, new)
    open(path, 'w', encoding='utf-8').write(src)
    print('OK %s' % TAG, path)
