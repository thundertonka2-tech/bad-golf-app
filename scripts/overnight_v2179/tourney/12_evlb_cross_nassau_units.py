# v2179 overnight QA (tourney) 12: Event Leaderboard > Full scorecard > Matches (tiles): a cross Nassau's two players read
# "—" in the units spot (MC Donk — / Paul Husebo —) although it paid MC +2 / Paul -2; Match play and Stroke play show
# their figure there. A staked cross Nassau shows each player's units now (a $0 one still shows its sides below).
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
"        a: Object.assign({ first: L.first(n.aKey, n.aFirst), name: L.name(n.aKey, n.aName), units: units(n.aKey) }, ra),\n        b: Object.assign({ first: L.first(n.bKey, n.bFirst), name: L.name(n.bKey, n.bName), units: units(n.bKey) }, rb) };",
"        a: Object.assign({ first: L.first(n.aKey, n.aFirst), name: L.name(n.aKey, n.aName), units: units(n.aKey) }, ra, _xnTot(n.aKey)),\n        b: Object.assign({ first: L.first(n.bKey, n.bFirst), name: L.name(n.bKey, n.bName), units: units(n.bKey) }, rb, _xnTot(n.bKey)) };"
), (
"      const units = (k) => (k === n.aKey ? n.aNet : n.bNet) || 0;\n      return { kind: 'nassau', xkind: n.xkind || null,",
"      const units = (k) => (k === n.aKey ? n.aNet : n.bNet) || 0;\n"
"      // v2179 overnight QA: a staked Nassau / Stroke bet shows each side's units on the tile (Quota keeps its points line)\n"
"      const _xnTot = k => { try { if (n.xkind === 'quota' || !(Number(n.value) > 0) || n.notStarted || !(n.segments || []).length) return {}; const u = units(k); return { tot: (u > 0 ? '+' : (u < 0 ? '\\u2212' : '')) + Math.abs(bgWhole(u)), totCls: u > 0 ? 'up' : (u < 0 ? 'dn' : 'as') }; } catch (e) { return {}; } };\n"
"      return { kind: 'nassau', xkind: n.xkind || null,"
)], '12_evlb_cross_nassau_units')
