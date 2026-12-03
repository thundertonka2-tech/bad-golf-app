# v2179 overnight QA (tourney) 03: in a tournament the day's Birdie Bump is a FIELD game (one pool, the whole field), so
# computeAllGameMoney strips it from the cart and bgGtUnitTiles drew its tile from nothing: "Birdie Bump · No units yet"
# on the Score screen, the Board's Pools and the Round complete Pools -- for the whole round and after the day settled
# (MC Donk +26 on the leaderboard, "No units yet" on his own phone). The tile now reads the event's field Birdie Bump
# (t2ComputeFieldBirdiePool over bgFieldLive's rows, the same rows the Quota pool tile uses): every player in the bump,
# birdies made and units (running "as it stands" until the day is in). Same for the event's Tournament Long Putt (the
# card carries a value-0 fieldOnly stub): the field's longest putt, the leader while live, every player's units once paid.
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
"function bgGtUnitTiles(g, M) {\n  const out = [];",
"// v2179 overnight QA: the field Birdie Bump as a tile (whole field, from the event's cards) -- null when not a field game\n"
"function bgGtFieldBirdieTile(g) {\n"
"  try {\n"
"    const c = g && g.games && g.games.birdiePool;\n"
"    if (!c || !g.t2 || !g.t2.tournamentId) return null;\n"
"    if (!(c.fieldOnly || (Array.isArray(g.t2.dayGameKeys) && g.t2.dayGameKeys.indexOf('birdiePool') >= 0))) return null;\n"
"    const TT = (typeof bgT === 'function') ? bgT : (x => x);\n"
"    const T = { key: 'u-birdiepool', ci: -1, icon: (typeof bgGameIcon === 'function' ? bgGameIcon('birdiePool') : '') || '\\u26F3', name: TT('Birdie Bump'), terms: TT('whole field'), grp: false, pool: true, pill: '', rows: [] };\n"
"    const F = (typeof bgFieldLive === 'function') ? bgFieldLive(g) : null;\n"
"    if (!F) { T.pill = TT('Loading'); T.rows.push({ t: 'html', html: '<span class=\"bg-gt-muted\">' + escapeHtml(TT('Loading the field\\u2026')) + '</span>' }); return T; }\n"
"    const fb = t2ComputeFieldBirdiePool(F.rows); const day = Number(g.t2.day || 1);\n"
"    const d = fb && Array.isArray(fb.perDay) ? (fb.perDay.find(x => Number(x.day) === day && !x.flight) || fb.perDay.find(x => Number(x.day) === day)) : null;\n"
"    if (!d || !Array.isArray(d.rows) || !d.rows.length) { T.pill = TT('No birdies yet'); T.rows.push({ t: 'html', html: '<span class=\"bg-gt-muted\">' + escapeHtml(TT('No birdies yet.')) + '</span>' }); return T; }\n"
"    const nm = s => normalizeNameSegment(String(s || ''));\n"
"    const pByN = {}; F.rows.forEach(r => { const dd = r && r.data ? r.data : r; ((dd && dd.players) || []).forEach(p => { if (p && p.name && !pByN[nm(p.name)]) pByN[nm(p.name)] = p; }); });\n"
"    const done = d.complete !== false; const uOf = x => Number(done ? x.money : x.live) || 0;\n"
"    T.terms = TT('whole field') + ' \\u00b7 ' + d.rows.length + ' ' + TT('players') + (d.birdie ? ' \\u00b7 ' + d.birdie + ' ' + TT('a birdie') : '') + (done ? '' : ' \\u00b7 ' + TT('live'));\n"
"    const made = d.rows.reduce((a, x) => a + (Number(x.made) || 0), 0);\n"
"    if (!made) { T.pill = TT('No birdies yet'); T.rows.push({ t: 'html', html: '<span class=\"bg-gt-muted\">' + escapeHtml(TT('No birdies yet.')) + '</span>' }); return T; }\n"
"    if (!done) T.rows.push({ t: 'html', html: '<span class=\"bg-gt-muted bg-gt-cap\">' + escapeHtml(TT('Units as it stands \\u2014 pays when every group is in')) + '</span>' });\n"
"    d.rows.slice().sort((a, b) => (uOf(b) - uOf(a)) || ((Number(b.made) || 0) - (Number(a.made) || 0))).forEach(x => {\n"
"      const p = pByN[nm(x.name)] || { id: 'fb:' + nm(x.name), name: x.name }; const v = uOf(x), m = Number(x.made) || 0;\n"
"      T.rows.push({ t: 'player', p: p, val: m + ' ' + (m === 1 ? TT('birdie') : TT('birdies')) + (Math.abs(v) < 0.005 ? '' : '\\u2002'), delta: Math.abs(v) < 0.005 ? '' : signed(v), cls: v > 0 ? 'pos' : 'neg', big: true });\n"
"    });\n"
"    const top = d.rows.reduce((a, x) => Math.max(a, uOf(x)), -Infinity), lead = d.rows.filter(x => Math.abs(uOf(x) - top) < 0.005);\n"
"    T.pill = top > 0.005 ? (lead.length > 1 ? TT('Tied') + ' ' + signed(top) : (String(lead[0].first || lead[0].name || '').split(/\\s+/)[0] + ' ' + signed(top))) : (made + ' ' + (made === 1 ? TT('birdie') : TT('birdies')));\n"
"    return T;\n"
"  } catch (e) { return null; }\n"
"}\n"
"// v2179 overnight QA: the event's Tournament Long Putt as a tile (the whole field's longest putt, paid when the day is in)\n"
"function bgGtFieldLongPuttTile(g) {\n"
"  try {\n"
"    const c = g && g.games && g.games.longPutt;\n"
"    if (!c || !c.fieldOnly || Number(c.value) > 0 || !g.t2 || !g.t2.tournamentId) return null;\n"
"    const F = (typeof bgFieldLive === 'function') ? bgFieldLive(g) : null; if (!F || !F.t) return null;\n"
"    const cfg = F.t.settings && F.t.settings.tourneyLongPutt; if (!cfg || !cfg.on) return null;\n"
"    const TT = (typeof bgT === 'function') ? bgT : (x => x);\n"
"    const T = { key: 'u-longputt', ci: -1, icon: (typeof bgGameIcon === 'function' ? bgGameIcon('longPutt') : '') || '\\u26F3', name: TT('Long Putt'), terms: TT('whole field'), grp: false, pool: true, pill: '', rows: [] };\n"
"    const r = t2ComputeFieldLongPutt(F.rows, cfg); const day = Number(g.t2.day || 1);\n"
"    const d = r && Array.isArray(r.perDay) ? (r.perDay.find(x => Number(x.day) === day && !x.flight) || r.perDay.find(x => Number(x.day) === day)) : null;\n"
"    if (!d) { T.pill = TT('No putt logged yet'); T.rows.push({ t: 'html', html: '<span class=\"bg-gt-muted\">' + escapeHtml(TT('No putt logged yet.')) + '</span>' }); return T; }\n"
"    const done = d.complete !== false; const rows = Array.isArray(d.rows) ? d.rows : [];\n"
"    T.terms = TT('whole field') + ' \\u00b7 ' + rows.length + ' ' + TT('players') + (d.pot ? ' \\u00b7 ' + TT('pool') + ' ' + bgWhole(d.pot * (d.tied && d.winnerName ? String(d.winnerName).split(' & ').length : 1)) : '') + (done ? '' : ' \\u00b7 ' + TT('live'));\n"
"    T.mid = String(d.dist || '');\n"
"    T.pill = String(d.winnerFirst || d.winnerName || '') + (done ? '' : ' ' + TT('leads'));\n"
"    if (!done) { T.rows.push({ t: 'html', html: '<span class=\"bg-gt-muted\">' + escapeHtml(TT('Longest so far') + ': ' + (d.winnerName || '') + (d.dist ? ' \\u00b7 ' + d.dist : '') + ' \\u2014 ' + TT('pays when every group is in')) + '</span>' }); return T; }\n"
"    const nm = s => normalizeNameSegment(String(s || ''));\n"
"    const pByN = {}; F.rows.forEach(rw => { const dd = rw && rw.data ? rw.data : rw; ((dd && dd.players) || []).forEach(p => { if (p && p.name && !pByN[nm(p.name)]) pByN[nm(p.name)] = p; }); });\n"
"    rows.slice().sort((a, b) => (Number(b.net) || 0) - (Number(a.net) || 0)).forEach(x => { const v = Number(x.net) || 0; const p = pByN[nm(x.name)] || { id: 'lp:' + nm(x.name), name: x.name };\n"
"      T.rows.push({ t: 'player', p: p, val: x.winner ? (String(d.dist || '') + '\\u2002') : '', delta: Math.abs(v) < 0.005 ? '' : signed(v), cls: v > 0 ? 'pos' : 'neg', big: true }); });\n"
"    return T;\n"
"  } catch (e) { return null; }\n"
"}\n"
"function bgGtUnitTiles(g, M) {\n  const out = [];"
), (
"      const id = (grp ? 'grp:' : '') + nm.toLowerCase(); if (have[id] || done[id]) return; done[id] = 1;\n",
"      const id = (grp ? 'grp:' : '') + nm.toLowerCase(); if (have[id] || done[id]) return; done[id] = 1;\n"
"      if (k === 'birdiePool' && !grp) { const _fb = bgGtFieldBirdieTile(g); if (_fb) { out.push(_fb); return; } }   // v2179 overnight QA: the field bump reads the field\n"
"      if (k === 'longPutt' && !grp) { const _fl = bgGtFieldLongPuttTile(g); if (_fl) { out.push(_fl); return; } }   // v2179 overnight QA: so does the event's Long Putt\n"
)], '03_field_birdie_tile')
