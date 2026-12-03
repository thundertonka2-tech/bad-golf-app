# v2179 overnight QA (tourney) 08: the GPS player bubbles for the event's FIELD games.
#  a) Low Net / GIR / Putts pool chip: the place was the player's index in the pool's rows, which are NOT in finish order
#     (winner first, then by name) -- Heath (net 72, 7th) read "2nd of 8", Kevin (70, tied 3rd) "3rd", Rambo (70) "5th".
#     Ranked by the pool's own stat now, ties read "Tied 3rd of 8" like the Quota chip.
#  b) the event Skins chip counted HOLES won ("2 skins +12") while the pool pays skins incl. carry-overs (Kevin x5 on the
#     Tournament Summary) -- it reads the skins the pool paid now.
#  c) "0 birdies" flashed for everyone while the first field read was still in flight (the cache held only _inflight).
#  d) a cart with its own group games got the field Skins / pool chips twice (_gpsTourneyStatuses runs the chip builder
#     once per bucket and the field chips are not bucket-scoped) -- identical chips are dropped.
import sys, os
def apply(edits, name):
    root = sys.argv[1] if len(sys.argv) > 1 else '.'
    for rel in ('golf-app.html', 'www/index.html'):
        p = os.path.join(root, rel)
        src = open(p, encoding='utf-8').read()
        for old, new in edits:
            assert src.count(old) == 1, '%s: %s expected exactly 1 match, got %d for: %s' % (name, rel, src.count(old), old[:140])
            src = src.replace(old, new)
        open(p, 'w', encoding='utf-8').write(src)
    print('OK ' + name)
apply([(
"        out.push({ label: bgGameIcon(potLbl[pot.key] || pot.key) + ' \\ud83c\\udfc6', text: (i === 0 ? '1st' : ord(i + 1)) + ' of ' + rows.length, cls: i === 0 ? 'pos' : 'even' });",
"        // v2179 overnight QA: rank by the pool's stat (the rows are winner-first, not in finish order); ties say so\n"
"        let _pl = i + 1, _tie = false;\n"
"        try { const _hi = pot.key === 'girs'; const _st = x => (x && x.stat != null && isFinite(Number(x.stat))) ? Number(x.stat) : null; const _me = _st(rows[i]);\n"
"          if (_me != null) { _pl = 1 + rows.filter(x => { const v = _st(x); return v != null && (_hi ? v > _me : v < _me); }).length; _tie = rows.filter(x => _st(x) === _me).length > 1; } } catch (e) {}\n"
"        out.push({ label: bgGameIcon(potLbl[pot.key] || pot.key) + ' \\ud83c\\udfc6', text: (_tie ? 'Tied ' : '') + (_pl === 1 ? '1st' : ord(_pl)) + ' of ' + rows.length, cls: _pl === 1 ? 'pos' : 'even' });"
), (
"        } else if (F) out.push({ label: bgGameIcon('birdiePool'), text: '0 birdies', cls: 'even' });",
"        } else if (F && F.fb) out.push({ label: bgGameIcon('birdiePool'), text: '0 birdies', cls: 'even' });   // v2179 overnight QA: not while the first read is in flight"
), (
"        let won = 0; try { won = (d.holeResults || []).filter(h => h && h.winnerKey === myKey).length; } catch (e) {}",
"        let won = 0; try { won = (d.holeResults || []).filter(h => h && h.winnerKey === myKey).length; } catch (e) {}\n"
"        try { const _sr = (d.rows || []).find(r => r && normalizeNameSegment(String(r.name || '')) === myKey); if (_sr && _sr.skins != null) won = Number(_sr.skins) || 0; } catch (e) {}   // v2179 overnight QA: skins paid (carry-overs too), not holes"
), (
"    bucket(g.groupGames);   // \"your group's games\"",
"    bucket(g.groupGames);   // \"your group's games\"\n"
"    try { const _seen = {}; out = out.filter(s => { const k = (s && s.label) + '|' + (s && s.text); if (_seen[k]) return false; _seen[k] = 1; return true; }); } catch (e) {}   // v2179 overnight QA: the field chips came once per bucket"
)], '08_gps_field_chips')
