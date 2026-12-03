# v2179 overnight QA (tourney) 09: Per-game breakdown (Board / Round complete / Event Leaderboard / event page Units) while
# ANY cross bet is still open: the "Cross-group games" pending flag was copied onto EVERY itemized cross bet, so
#  - a settled bet (Rambo v Rolo stroke play, both carts finished: Rambo +1, "Units - final" on its tile) read "still live";
#  - every player's card listed every OTHER pair's bet as "not settled" (Kevin's card: "Match: Heath vs Tyler -- not
#    settled", a bet he is not in; the event page: "pending").
# Each cross bet now carries its own pending state from the engine, and a player not in a bet shows nothing for it.
# An open bet with no units yet (a 3-player Quota with one cart still out) keeps its own line for its players, instead of
# vanishing into the lump.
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
"const _it = crossItem('Match', [{ key: wk, first: m.winnerFirst }, { key: _lk, first: m.loserFirst }]);",
"const _it = crossItem('Match', [{ key: wk, first: m.winnerFirst }, { key: _lk, first: m.loserFirst }]); _it.pending = false; /* v2179 overnight QA: only settled matches get here */"
), (
"try { const _it = _nIt = crossItem(n.xkind === 'quota' ? 'Quota' : (n.xkind === 'stroke' ? 'Stroke play' : 'Nassau'), [{ key: ak, first: n.aFirst }, { key: bk, first: n.bFirst }]);",
"try { const _it = _nIt = crossItem(n.xkind === 'quota' ? 'Quota' : (n.xkind === 'stroke' ? 'Stroke play' : 'Nassau'), [{ key: ak, first: n.aFirst }, { key: bk, first: n.bFirst }]); _it.pending = !!(n.pending || n.notStarted || n.settled === false || (n.segments || []).some(s => s && s.pending)); /* v2179 overnight QA: this bet's own state */"
), (
"try { const _it = crossItem(ng.xkind === 'quota' ? 'Quota' : (ng.xkind === 'stroke' ? 'Stroke play' : 'Nassau'), (ng.players || []).map(pp => ({ key: pp.key, first: pp.first })));",
"try { const _it = crossItem(ng.xkind === 'quota' ? 'Quota' : (ng.xkind === 'stroke' ? 'Stroke play' : 'Nassau'), (ng.players || []).map(pp => ({ key: pp.key, first: pp.first }))); _it.pending = !!(ng.pending || ng.notStarted || ng.settled === false || (ng.segments || []).some(s => s && s.pending)); /* v2179 overnight QA: this bet's own state */"
), (
"gm.items.forEach(it => out.push({ key: it.label, money: it.money || {}, marks: it.marks, pending: !!gm.pending, crossItem: true",
"gm.items.forEach(it => out.push({ key: it.label, money: it.money || {}, marks: it.marks, pending: (it.pending != null ? !!it.pending : !!gm.pending) /* v2179 overnight QA: the bet's own state */, crossItem: true"
), (
"      const zeroCellHtml = mark ? ('<span class=\"' + markCls + '\" style=\"font-weight:700\">' + mark + '</span>')\n        : (gm.pending ? (lv != null",
"      const _notIn = !!(gm.crossItem && Array.isArray(gm.people) && gm.people.length && !gm.people.some(pp => pp && String(pp.key) === String(r.id)));   // v2179 overnight QA: not his bet\n"
"      const zeroCellHtml = mark ? ('<span class=\"' + markCls + '\" style=\"font-weight:700\">' + mark + '</span>')\n        : ((gm.pending && !_notIn) ? (lv != null"
), (
"            const lines = games.map(gm => ({ label: gm.crossItem ? _bgCrossItemLabel(gm, r.id) : gm.key, v: (gm.money && gm.money[r.id]) || 0, pending: !!gm.pending })).filter(x => Math.abs(x.v) > 0.004 || x.pending);",
"            const lines = games.map(gm => ({ label: gm.crossItem ? _bgCrossItemLabel(gm, r.id) : gm.key, v: (gm.money && gm.money[r.id]) || 0, pending: !!gm.pending && !(gm.crossItem && Array.isArray(gm.people) && gm.people.length && !gm.people.some(pp => pp && String(pp.key) === String(r.id))) })).filter(x => Math.abs(x.v) > 0.004 || x.pending);   // v2179 overnight QA: another pair's open bet is not his line"
), (
"const _ci = crossItems.filter(it => Object.keys(it.money).some(k => Math.abs(Number(it.money[k]) || 0) >= 0.005) || Object.keys(it.marks).length);",
"const _ci = crossItems.filter(it => Object.keys(it.money).some(k => Math.abs(Number(it.money[k]) || 0) >= 0.005) || Object.keys(it.marks).length || it.pending); /* v2179 overnight QA: an open bet keeps its own line (its players read not settled) */"
)], '09_cross_items_pending')
