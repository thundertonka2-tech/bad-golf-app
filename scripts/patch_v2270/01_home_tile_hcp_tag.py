#!/usr/bin/env python3
# v2270 -- Tyler 12/12: a small "(Included in HCP)" / "(Excluded in HCP)" line on each finished round tile on Home.
# Included = one of the differentials the handicap index averages (same 20-round window and bands as calcHandicapIndex);
# excluded = everything else (not one of the lowest, outside the last 20, switched off, or no rating/slope).
# The line sits in the tile's bottom padding (position:absolute), so the tile keeps its exact size.
#     python3 01_home_tile_hcp_tag.py golf-app.html www/index.html \\
#             scripts/i18n/overrides.json i18n/es.json i18n/ko.json i18n/ja.json i18n/zh.json \\
#             www/i18n/es.json www/i18n/ko.json www/i18n/ja.json www/i18n/zh.json
import sys, json, os, re
TAG = '01_home_tile_hcp_tag'
EDITS = [
 ("  .bg-rt-gl{font-size:11px;font-weight:600;color:var(--bg-text-muted);margin-top:4px}\n",
  "  .bg-rt-gl{font-size:11px;font-weight:600;color:var(--bg-text-muted);margin-top:4px}\n"
  "  /* v2270 (Tyler 12/12): \"(Included in HCP)\" / \"(Excluded in HCP)\" on a finished Home tile. It sits in the tile's bottom padding, so the tile keeps its size. */\n"
  "  .bg-rt.bg-rt--hcp{position:relative}\n"
  "  .bg-rt--hcp .bg-rt-gr{transform:translateY(-4px)}\n  .bg-rt-hcp{position:absolute;right:12px;bottom:2px;font-size:9px;font-weight:700;line-height:1;white-space:nowrap;color:var(--bg-text-muted);pointer-events:none}\n"
  "  .bg-rt-hcp--in{color:#166534}\n"
  "  :root[data-theme=\"dark\"] .bg-rt-hcp--in{color:#86efac}\n"
  "  @media (max-width: 374px){ .bg-rt-hcp{right:10px;bottom:1px} }\n", 'css'),
 ("function calcHandicapIndex(scoreHistory) {\n",
  "/* v2270 (Tyler 12/12): WHICH rounds the index averages -- the same window, switch-off rule and bands as\n"
  "   calcHandicapIndex() below. Returns a Set of the score-history entries, or null when there is no index yet. Pure. */\n"
  "function bgHcpCountingSet(scoreHistory) {\n"
  "  try {\n"
  "    const list = Array.isArray(scoreHistory) ? scoreHistory : [];\n"
  "    const c = calcHandicapIndex(list);\n"
  "    if (!c || c.index == null) return null;\n"
  "    const dOf = s => (!s || s.hcpOff) ? null : ((s.differentialRaw != null) ? s.differentialRaw : s.differential);\n"
  "    const recent = [...list].filter(s => dOf(s) != null).sort((a, b) => (b.date || 0) - (a.date || 0)).slice(0, 20);\n"
  "    const n = recent.length;\n"
  "    const use = (n <= 5) ? 1 : (n <= 8) ? 2 : (n <= 11) ? 3 : (n <= 14) ? 4 : (n <= 16) ? 5 : (n <= 18) ? 6 : (n === 19) ? 7 : 8;\n"
  "    return new Set(recent.map((s, i) => ({ s: s, d: dOf(s), i: i })).sort((a, b) => (a.d - b.d) || (a.i - b.i)).slice(0, use).map(o => o.s));\n"
  "  } catch (e) { return null; }\n"
  "}\n"
  "function calcHandicapIndex(scoreHistory) {\n", 'helper'),
 ("  const _sched = !!o.sched || /bg-chip-scheduled|>INVITED</.test(String(o.subHtml || ''));   // v2185: blue tint for scheduled\n"
  "  return '<div class=\"bg-rt bg-rt-x bg-rt--' + type + (_sched ? ' bg-rt--sched' : '')",
  "  const _sched = !!o.sched || /bg-chip-scheduled|>INVITED</.test(String(o.subHtml || ''));   // v2185: blue tint for scheduled\n"
  "  const _hcpTag = ((o.hcpIn === true || o.hcpIn === false) && hasGross && !o.btnHtml && !o.extrasHtml) ? '<span class=\"bg-rt-hcp' + (o.hcpIn ? ' bg-rt-hcp--in' : '') + '\">' + (o.hcpIn ? '(Included in HCP)' : '(Excluded in HCP)') + '</span>' : '';   // v2270\n"
  "  return '<div class=\"bg-rt bg-rt-x bg-rt--' + type + (_sched ? ' bg-rt--sched' : '') + (_hcpTag ? ' bg-rt--hcp' : '')", 'tile class'),
 ("      + right\n    + '</div>'\n    + (o.btnHtml || '')\n",
  "      + right\n    + '</div>'\n    + _hcpTag\n    + (o.btnHtml || '')\n", 'tile tag'),
 ("        state._homeRoundsHistTotal = _histAll6.length;\n",
  "        state._homeRoundsHistTotal = _histAll6.length;\n"
  "        let _hcpSet6 = null; try { _hcpSet6 = bgHcpCountingSet(mineP6.scoreHistory); } catch (e) {}   // v2270: which of my rounds the index averages\n", 'home set'),
 ("              kind: 'completed', gameCode: s.gameCode || null, manual: !!s.manual, imported: !!s.imported, course: s.course || 'Round', sim: bgIsSimRound(s),   // v1833\n",
  "              kind: 'completed', gameCode: s.gameCode || null, manual: !!s.manual, imported: !!s.imported, course: s.course || 'Round', sim: bgIsSimRound(s),   // v1833\n"
  "              hcpIn: (_hcpSet6 && !bgIsSimRound(s)) ? _hcpSet6.has(s) : null,   // v2270\n", 'home row'),
 ("          gross: (_done && !r.sim) ? r.gross : null, others: _done ? r.others : null, subHtml: _sub,\n",
  "          gross: (_done && !r.sim) ? r.gross : null, others: _done ? r.others : null, subHtml: _sub, hcpIn: (_done && !r.sim) ? r.hcpIn : null,\n", 'home tile'),
]
I18N = json.loads(r"""{
"(Included in HCP)": {"es": "(Cuenta para el HCP)", "ko": "(HCP에 포함)", "ja": "(HCPに算入)", "zh": "(计入差点)"},
"(Excluded in HCP)": {"es": "(No cuenta para el HCP)", "ko": "(HCP에서 제외)", "ja": "(HCP対象外)", "zh": "(不计入差点)"}
}""")

def patch_i18n(path):
    raw = open(path, encoding='utf-8').read(); d = json.loads(raw)
    if os.path.basename(path) == 'overrides.json':            # the translators' source: {English: {es, ko, ja, zh}}
        for k, v in I18N.items(): d.setdefault(k, {}).update(v)
        out = json.dumps(d, ensure_ascii=False, indent=1) + '\n'
    else:                                                     # a built dictionary: {lang, n, x: {exact}, p: [[pattern, text]]}
        L = d.get('lang'); assert L in ('es', 'ko', 'ja', 'zh') and 'x' in d and 'p' in d, '%s: %s is not an app dictionary' % (TAG, path)
        for k, v in I18N.items():
            if re.search(r'\{\d+\}', k):
                hit = [a for a in d['p'] if a[0] == k]
                if hit: hit[0][1] = v[L]
                else: d['p'].append([k, v[L]])
            else: d['x'][k] = v[L]
        d['p'].sort(key=lambda a: -len(re.sub(r'\{\d+\}', '', a[0])))   # same order build_i18n.py writes (stable sort)
        d['n'] = len(d['x']) + len(d['p'])
        out = json.dumps(d, ensure_ascii=False, separators=(',', ':'))
    open(path, 'w', encoding='utf-8', newline='\n').write(out)
    print('OK %s (i18n, %d strings)' % (TAG, len(I18N)), path)

for path in sys.argv[1:]:
    if path.endswith('.json'): patch_i18n(path); continue
    src = open(path, encoding='utf-8').read()
    for old, new, name in EDITS:
        assert src.count(old) == 1, '%s: %s: %s expected 1 match, got %d' % (TAG, path, name, src.count(old))
        src = src.replace(old, new)
    open(path, 'w', encoding='utf-8').write(src)
    print('OK %s (%d edits)' % (TAG, len(EDITS)), path)
