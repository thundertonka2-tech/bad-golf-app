#!/usr/bin/env python3
# v2105 (Tyler 11/29 13:22, answering v2104's questions):
#   1 "Yes lets remove them"            -> the cross-bet banners on the Score screen go; the tiles carry them now
#                                          (the warnings about a bet that will not count, and the + Cross bet button, stay)
#   2 "Yes, lets add running units"     -> each cross-bet tile lists its players with the units as it stands
#   3 "Yes all of them"                 -> the Long Putt and Long Drive bubbles land on their tile too
#   4 "start them closed unless there is just one game" -> a lone game tile starts open (Score screen and GPS Card)
import sys
OLD_V, NEW_V = 'v2026.11.2104', 'v2026.11.2105'

UNITS = r'''    // v2105: running units. Settled sides come from the engine; a side still being played counts for whoever leads
    // it right now ("if it ended now"). A 0-unit bet has no units rows.
    const pByKey = {}; try { (cache.rows || []).forEach(r => { const d = r && r.data ? r.data : r; ((d && d.players) || []).forEach(p => { if (p && p.name) { const k = _t2SKey(p.name); if (!pByKey[k]) pByKey[k] = p; } }); }); (g.players || []).forEach(p => { if (p && p.name) pByKey[_t2SKey(p.name)] = p; }); } catch (e) {}
    const unitRows = (keys, net, live, value) => {
      const rows = []; if (!(Number(value) > 0)) return rows;
      rows.push({ t: 'html', html: '<span class="bg-gt-muted bg-gt-cap">' + E(TT(live ? 'Units as it stands — if it ended now' : 'Units — final')) + '</span>' });
      keys.map(k => ({ k: k, v: Number(net[k]) || 0 })).sort((a, b) => b.v - a.v).forEach(x => { const p = pByKey[x.k] || { id: 'x:' + x.k, name: L.name(x.k) }; rows.push({ t: 'player', p: p, val: Math.abs(x.v) < 0.005 ? '—' : '', delta: Math.abs(x.v) < 0.005 ? '' : signed(x.v), cls: x.v > 0 ? 'pos' : 'neg', big: true }); });
      return rows;
    };
    const rmRow = x => (x.xid && x.xcode && x.xcode === g.code && !g.finishedAt && !(state && state.viewOnlyMode)) ? [{ t: 'xrm', xid: String(x.xid) }] : [];
    const matchNet = m => { const net = {}; net[m.aKey] = 0; net[m.bKey] = 0; if (!m.noBet && !m.push && !m.notStarted && m.winnerKey) { const lose = m.winnerKey === m.aKey ? m.bKey : m.aKey; net[m.winnerKey] = m.value; net[lose] = -m.value; } return net; };
    const nassauNet = n => { const net = {}; net[n.aKey] = Number(n.aNet) || 0; net[n.bKey] = Number(n.bNet) || 0;
      n.segments.forEach(s => { if (!s.pending || s.noBet || s.pushed || !s.played || !s.winnerKey) return; const amt = n.value * (n.per ? Math.abs(Number(s.gap) || 0) : 1) * (Number(s.units) || 1); const lose = s.winnerKey === n.aKey ? n.bKey : n.aKey; net[s.winnerKey] += amt; net[lose] -= amt; }); return net; };
    const groupNet = G => { const net = {}; G.keys.forEach(k => { net[k] = Number((G.netByKey || {})[k]) || 0; });
      G.segments.forEach(s => { if (!s.pending || s.noBet || !s.played) return; const w = (s.winners || []).filter(k => G.keys.indexOf(k) >= 0); const out2 = (s.leavers || []); const losers = G.keys.filter(k => w.indexOf(k) < 0 && out2.indexOf(k) < 0); if (!w.length || !losers.length) return; const each = G.value * (Number(s.units) || 1); losers.forEach(k => { net[k] -= each; }); w.forEach(k => { net[k] += each * losers.length / w.length; }); }); return net; };
'''

def patch(path):
    src = open(path, encoding='utf-8').read()
    def rep(name, old, new, n=1):
        nonlocal src
        c = src.count(old)
        assert c == n, (path, name, c)
        src = src.replace(old, new)

    # ---- 1. banners off (warnings stay) ----
    rep('ban-add', "const add = html => { const d = document.createElement('div'); d.className = 'turn-banner bg-cross-banner'; d.innerHTML = html; banners.appendChild(d); };",
        "const add = html => { if (!/^<div class=\"small-text\"/.test(html)) return;   /* v2105 (Tyler: \"lets remove them\"): the bets are tiles in Games now; only the warnings stay up here */ const d = document.createElement('div'); d.className = 'turn-banner bg-cross-banner'; d.innerHTML = html; banners.appendChild(d); };")
    rep('ban-fb1', "      _t2CrossBannerFallback(g, banners);\n      return;", "      return;   // v2105: no fallback banner; the tile shows the card's own picks")
    rep('ban-fb2', "if (!X) { _t2CrossBannerFallback(g, banners); return; }", "if (!X) return;")

    # ---- 2. running units on the cross tiles ----
    a = "    const seen = {}; const add = T => { let k = T.key; let n = 2; while (seen[k]) k = T.key + '-' + (n++); seen[k] = 1; T.key = k; T.ci = -1; T.grp = false; T.cross = true; T.rows.push(foot); out.push(T); };\n"
    rep('units-helpers', a, UNITS + a)
    rep('m-rows', "pill: _t2CrossMatchLine(m, L), rows: [] });", "pill: _t2CrossMatchLine(m, L), rows: unitRows([m.aKey, m.bKey], matchNet(m), !m.settled, m.value) });")
    rep('n-rows', "pill: rows.length > 1 ? '' : last, rows: rows.length > 1 ? rows : [] });\n    });\n    X.nassauGroups",
        "pill: rows.length > 1 ? '' : last, rows: unitRows([n.aKey, n.bKey], nassauNet(n), !n.settled, n.value).concat(rows.length > 1 ? rows : [], rmRow(n)) });\n    });\n    X.nassauGroups")
    rep('G-rows', "pill: rows.length > 1 ? '' : last, rows: rows.length > 1 ? rows : [] });\n    });\n  } catch (e) {}\n  return out;",
        "pill: rows.length > 1 ? '' : last, rows: unitRows(G.keys, groupNet(G), !G.settled, G.value).concat(rows.length > 1 ? rows : [], rmRow(G)) });\n    });\n  } catch (e) {}\n  return out;")
    rep('xrm-html', "        else if (r.t === 'kv') h += ", "        else if (r.t === 'xrm') h += '<button type=\"button\" class=\"bg-btn bg-btn--sm bg-btn--full bg-gt-btn\" data-gt-xrm=\"' + E(r.xid) + '\">' + E(TT('Remove this bet')) + '</button>';\n        else if (r.t === 'kv') h += ")
    rep('xrm-click', "    const tg = t.closest('[data-gt-toggle]'); if (!tg) return;", "    const xr = t.closest('[data-gt-xrm]'); if (xr) { try { bgXbetRemove(state.game, xr.dataset.gtXrm); } catch (e) {} return; }\n    const tg = t.closest('[data-gt-toggle]'); if (!tg) return;")

    # ---- 4. a lone game starts open ----
    rep('open', "const open = where === 'board' ? !_bgGT.closedBoard[T.key] : (where === 'gps' ? !!(_bgGT.openGps && _bgGT.openGps[T.key]) : !!_bgGT.openScore[T.key]);",
        "const _os = where === 'gps' ? (_bgGT.openGps || {}) : _bgGT.openScore;\n    const open = where === 'board' ? !_bgGT.closedBoard[T.key] : (_os[T.key] === 1 || (M.length === 1 && _os[T.key] !== 0));   // v2105: \"start them closed unless there is just one game\"")
    rep('click', "    else if (where === 'gps') { _bgGT.openGps = _bgGT.openGps || {}; if (_bgGT.openGps[k]) delete _bgGT.openGps[k]; else _bgGT.openGps[k] = 1; }\n    else { if (_bgGT.openScore[k]) delete _bgGT.openScore[k]; else _bgGT.openScore[k] = 1; }",
        "    else { if (where === 'gps') _bgGT.openGps = _bgGT.openGps || {}; const os = where === 'gps' ? _bgGT.openGps : _bgGT.openScore; const card = tg.closest('.bg-gt-card'); os[k] = (card && card.classList.contains('bg-gt-open')) ? 0 : 1; }")

    # ---- 3. Long Putt / Long Drive bubbles land on their tile ----
    rep('lp', "{ const _lp = el('gps-lp-bubble'); if (_lp) _lp.onclick = () => { try { if (state.game) state.currentHole = hole; close(); if (typeof switchTab === 'function') switchTab('score'); } catch (e) {} }; }",
        "{ const _lp = el('gps-lp-bubble'); if (_lp) _lp.onclick = () => { try { if (state.game) state.currentHole = hole; close(); bgGoGameTile(/long putt/i); } catch (e) {} }; }   // v2105")
    rep('ld', "{ const _ld = el('gps-ld-bubble'); if (_ld) _ld.onclick = () => { try { if (state.game) state.currentHole = hole; close(); if (typeof switchTab === 'function') switchTab('score'); } catch (e) {} }; }",
        "{ const _ld = el('gps-ld-bubble'); if (_ld) _ld.onclick = () => { try { if (state.game) state.currentHole = hole; close(); bgGoGameTile(/long drive/i); } catch (e) {} }; }   // v2105")
    rep('css', "  .bg-gt-kv { display: flex;", "  .bg-gt-cap { font-size: 12px; letter-spacing: .02em; }\n  .bg-gt-kv { display: flex;")

    assert src.count(OLD_V) == 4, (path, 'ver', src.count(OLD_V))
    src = src.replace(OLD_V, NEW_V)
    open(path, 'w', encoding='utf-8').write(src)
    print('patched', path)

for f in (sys.argv[1:] or ['golf-app.html', 'www/index.html']):
    patch(f)
