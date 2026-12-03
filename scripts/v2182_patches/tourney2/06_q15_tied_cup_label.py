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
# v2182 Tyler decision Q15: a tied team cup keeps the entries returned (no change to the money) and now SAYS so: the
# Tournament prize pool column of the Per-game breakdown reads "Tied — entries returned" instead of a bare dash
# (which read as "nobody won it"). The note rides on the byGame entry (gm.note).
apply([
("    await _t2ApplyTourneyPot(t, evPlayers, { nm: nm, bump: bump, bumpGame: bumpGame, allFinished: _potAllIn, pending: _pendingGameLabels, always: _alwaysShowGameLabels,",
 "    const _q15Notes = {};   // v2182 Tyler decision Q15: a game's one-line note (a tied cup: \"Tied — entries returned\")\n"
 "    await _t2ApplyTourneyPot(t, evPlayers, { nm: nm, bump: bump, bumpGame: bumpGame, allFinished: _potAllIn, pending: _pendingGameLabels, always: _alwaysShowGameLabels, note: (l, s) => { _q15Notes[l] = s; },"),
("    try { const _cg = byGame.find(gm => gm && gm.key === 'Cross-group games');",
 "    try { byGame.forEach(gm => { if (gm && _q15Notes[gm.key]) gm.note = _q15Notes[gm.key]; }); } catch (e) {}   // v2182 Tyler decision Q15\n"
 "    try { const _cg = byGame.find(gm => gm && gm.key === 'Cross-group games');"),
("    const winPlayers = payers.filter(p => winners.indexOf(p.team) >= 0);",
 "    const winPlayers = payers.filter(p => winners.indexOf(p.team) >= 0);\n"
 "    try { if (winners.length > 1 && typeof ctx.note === 'function') ctx.note(LABEL, 'Tied \\u2014 entries returned'); } catch (e) {}   // v2182 Tyler decision Q15: the split IS the entries back"),
("      const zeroCellHtml = mark ? (",
 "      const zeroCellHtml = (!mark && gm.note && !gm.pending) ? ('<span style=\"color:var(--text-muted);font-size:11px\">' + escapeHtml(gm.note) + '</span>') : mark ? ( /* v2182 Tyler decision Q15 */"),
], '06_q15_tied_cup_label')
