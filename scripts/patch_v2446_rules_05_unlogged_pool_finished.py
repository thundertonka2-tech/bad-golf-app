#!/usr/bin/env python3
"""v2446 (rules) -- patch 05: an unlogged pool on a FINISHED round reads "Nobody logged -- no units".

Tyler, 12/28 (wording only). A Long Drive / Long Putt / Closest to the Pin pool that nobody logged still read "No units yet" /
"Not logged yet" after the round was finished, as if something were still coming. On a finished round:
  * the Long Drive Pool / Long Putt Pool / Closest to the Pin tile: pill "Nobody logged", line "Nobody logged -- no units"
  * a Closest to the Pin hole nobody logged (tile): "Nobody logged -- no units"; the Standard list: "H4 -- nobody logged, no units"
A live round reads exactly as before ("No units yet." / "Not logged yet"). No units move.
A tourney round waits for the whole field: there only the field Closest to the Pin tile changes, once every group is in
(a cart's own pool in a tourney keeps the old wording -- conservative).
New wording (es / ko / ja / zh added to scripts/i18n/source_app.json): "Nobody logged", "Nobody logged \u2014 no units",
"H{0} \u2014 nobody logged, no units".
Usage: python3 scripts/patch_v2446_rules_05_unlogged_pool_finished.py   (from the repo root; then scripts/i18n/build_i18n.py)
"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import v2446_rules_i18n
EDITS = [
 ("function bgGtUnitTiles(g, M) {\n  const out = [];",
  "/* v2446 (Tyler 12/28): nothing more can be logged on this round -- it is finished. A tourney round waits for the whole field (its own tiles say when the day is in). */\n"
  "function bgLoggingOver(g) { try { return !!(g && g.finishedAt) && !(g.t2 && g.t2.tournamentId); } catch (e) { return false; } }\n"
  "function bgGtUnitTiles(g, M) {\n  const out = [];",
  "helper"),
 ("      if (!live) { T.pill = TT('No units yet'); T.rows.push({ t: 'html', html: '<span class=\"bg-gt-muted\">' + escapeHtml(TT('No units yet.')) + '</span>' }); }",
  "      if (!live && bgLoggingOver(g) && (k === 'longDrive' || k === 'longPutt' || k === 'ctp')) { T.pill = TT('Nobody logged'); T.rows.push({ t: 'html', html: '<span class=\"bg-gt-muted\">' + escapeHtml(TT('Nobody logged \u2014 no units')) + '</span>' }); }   // v2446: a finished round is not waiting for anything\n"
  "      else if (!live) { T.pill = TT('No units yet'); T.rows.push({ t: 'html', html: '<span class=\"bg-gt-muted\">' + escapeHtml(TT('No units yet.')) + '</span>' }); }",
  "pool tile"),
 ("E(TT(r.none ? 'Nobody on the green' : 'Not logged yet'))",
  "E(TT(r.none ? 'Nobody on the green' : ((r.fin != null ? r.fin : bgLoggingOver(g)) ? 'Nobody logged \u2014 no units' : 'Not logged yet')))",
  "ctp hole on the tile"),
 ("            if (!h || !(h.winnerName || h.winnerFirst)) { T.rows.push({ t: 'ctp', hole: hn, w: [] }); return; }",
  "            if (!h || !(h.winnerName || h.winnerFirst)) { T.rows.push({ t: 'ctp', hole: hn, w: [], fin: done }); return; }   // v2446: the field's hole is closed once every group is in",
  "field ctp hole"),
 ("      else div.innerHTML += `<div class=\"sub\" data-ctp=\"${_cj}\" style=\"color:var(--text-muted)\">H${h} \u2014 not logged yet</div>`;",
  "      else if (bgLoggingOver(g)) div.innerHTML += `<div class=\"sub\" data-ctp=\"${_cj}\" style=\"color:var(--text-muted)\">H${h} \u2014 nobody logged, no units</div>`;   // v2446 (Tyler 12/28)\n"
  "      else div.innerHTML += `<div class=\"sub\" data-ctp=\"${_cj}\" style=\"color:var(--text-muted)\">H${h} \u2014 not logged yet</div>`;",
  "ctp hole on the Standard list"),
]
MARK = "TT('Nobody logged \u2014 no units')"
for f in ['golf-app.html', 'www/index.html']:
    src = open(f, encoding='utf-8').read()
    if MARK in src:
        print('already applied:', f); continue
    for old, new, name in EDITS:
        assert src.count(old) == 1, (f, name, src.count(old))
        src = src.replace(old, new)
    open(f, 'w', encoding='utf-8').write(src)
    print('patched', f)
v2446_rules_i18n.add({
 'Nobody logged': {'es': 'Nadie registr\u00f3', 'ko': '\uae30\ub85d \uc5c6\uc74c', 'ja': '\u8a18\u9332\u306a\u3057', 'zh': '\u65e0\u4eba\u8bb0\u5f55'},
 'Nobody logged \u2014 no units': {'es': 'Nadie registr\u00f3 \u2014 sin unidades', 'ko': '\uae30\ub85d \uc5c6\uc74c \u2014 \uc720\ub2db \uc5c6\uc74c', 'ja': '\u8a18\u9332\u306a\u3057 \u2014 \u30e6\u30cb\u30c3\u30c8\u306a\u3057', 'zh': '\u65e0\u4eba\u8bb0\u5f55 \u2014 \u65e0\u5355\u4f4d'},
 'H{0} \u2014 nobody logged, no units': {'es': 'H{0} \u2014 nadie registr\u00f3, sin unidades', 'ko': 'H{0} \u2014 \uae30\ub85d \uc5c6\uc74c, \uc720\ub2db \uc5c6\uc74c', 'ja': 'H{0} \u2014 \u8a18\u9332\u306a\u3057\u3001\u30e6\u30cb\u30c3\u30c8\u306a\u3057', 'zh': 'H{0}\u2014\u2014\u65e0\u4eba\u8bb0\u5f55\uff0c\u65e0\u5355\u4f4d'}})
