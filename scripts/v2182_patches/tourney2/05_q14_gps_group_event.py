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
# v2182 Tyler decision Q14: in an event the GPS units bubble always shows both figures -- "Group −15 · Event −102".
# Group = this cart's own games (as before); Event = my whole-event total (the same zero-sum figure as Unit totals),
# read in the background at most every 30 s and cached per event; "Event …" until the first read lands.
apply([
("function updateGpsMoneyMatch() {\n",
 "// v2182 Tyler decision Q14: my whole-event units for the GPS bubble (null until read). Refreshes in the background.\n"
 "window._bgGpsEvU = window._bgGpsEvU || {};\n"
 "function bgGpsEventUnits(g, myId) {\n"
 "  try {\n"
 "    if (!g || !g.t2 || !g.t2.tournamentId) return null;\n"
 "    const tid = String(g.t2.tournamentId), C = window._bgGpsEvU[tid] || (window._bgGpsEvU[tid] = {});\n"
 "    if (!C.busy && (!C.at || Date.now() - C.at > 30000)) {\n"
 "      C.busy = 1;\n"
 "      (async function () {\n"
 "        try {\n"
 "          let t = null; try { const S = window._bgFL && window._bgFL[tid]; t = (S && S.t) || null; } catch (e) {}\n"
 "          if (!t) t = await t2Get(tid);\n"
 "          const pay = t ? await t2ComputeCombinedPayouts(t) : null;\n"
 "          if (pay && Array.isArray(pay.rows)) {\n"
 "            const m = {}; bgEventTotalRows(pay).forEach(r => { m[normalizeNameSegment(String(r.name || ''))] = r.whole; m[String(r.id)] = r.whole; });\n"
 "            const sig = JSON.stringify(m), ch = sig !== C.sig; C.map = m; C.sig = sig;\n"
 "            if (ch) setTimeout(function () { try { updateGpsMoneyMatch(); } catch (e) {} }, 0);\n"
 "          }\n"
 "        } catch (e) {} finally { C.at = Date.now(); C.busy = 0; }\n"
 "      })();\n"
 "    }\n"
 "    if (!C.map) return null;\n"
 "    const p = (g.players || []).find(x => x && x.id === myId); if (!p || !p.name) return null;\n"
 "    const k = normalizeNameSegment(String(p.name));\n"
 "    if (typeof C.map[k] === 'number') return C.map[k];\n"
 "    try { const f = (typeof displayFull === 'function') ? normalizeNameSegment(String(displayFull(p) || '')) : ''; if (f && typeof C.map[f] === 'number') return C.map[f]; } catch (e) {}\n"
 "    return 0;\n"
 "  } catch (e) { return null; }\n"
 "}\n"
 "function updateGpsMoneyMatch() {\n"),
("  } else if (moneyEl) { moneyEl.style.display = 'none'; }\n",
 "  } else if (moneyEl) { moneyEl.style.display = 'none'; }\n"
 "  // v2182 Tyler decision Q14: an event round always shows both -- \"Group −15 · Event −102\"\n"
 "  try {\n"
 "    if (moneyEl && g.t2 && g.t2.tournamentId) {\n"
 "      const _sg = v => (v > 0 ? '+' : (v < 0 ? '\\u2212' : '')) + Math.abs(v);\n"
 "      const _gn = (res.byGame && res.byGame.length) ? bgNetWholeOf(res.combined, g.players, myId) : 0;\n"
 "      const _ev = bgGpsEventUnits(g, myId);\n"
 "      const _icEl = moneyEl.querySelector('.mm-ic');\n"
 "      const _ic = (_icEl && res.byGame && res.byGame.length) ? _icEl.outerHTML : '<span class=\"mm-lbl mm-ic\" title=\"Net units\" aria-label=\"Net units\">\\u{1F4B5}</span>';\n"
 "      moneyEl.innerHTML = _ic + '<span class=\"mm-q14\" data-noi18n>' + esc((typeof bgT === 'function' ? bgT('Group') : 'Group') + ' ' + _sg(_gn) + ' \\u00b7 ' + (typeof bgT === 'function' ? bgT('Event') : 'Event') + ' ' + (_ev == null ? '\\u2026' : _sg(_ev))) + '</span>';\n"
 "      const _c = (_ev == null) ? _gn : _ev;\n"
 "      moneyEl.className = 'gps-mm ' + (_c > 0 ? 'pos' : _c < 0 ? 'neg' : 'even');\n"
 "      moneyEl.style.display = 'flex'; moneyEl.style.cursor = 'pointer'; moneyEl.onclick = goToBoard; any = true;\n"
 "    }\n"
 "  } catch (e) {}\n"),
], '05_q14_gps_group_event')
