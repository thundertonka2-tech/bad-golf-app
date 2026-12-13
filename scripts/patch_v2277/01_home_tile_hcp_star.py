#!/usr/bin/env python3
# v2277 -- Tyler 12/12 18:52: "take out the included and excluded stuff ... Just put a little star in the bottom right
# corner if it counts. Then add small text at the bottom explaining what it means."
# The words are gone; a round the handicap index averages gets a small star in the tile's bottom-right corner (still in
# the padding, so the tile keeps its size); rounds that do not count show nothing. One small line under the Your rounds
# list explains the star, shown only when a star is on screen.
import sys, json, os, re
TAG = '01_home_tile_hcp_star'
EDITS = [
 ("  .bg-rt--hcp .bg-rt-gr{transform:translateY(-4px)}\n"
  "  .bg-rt-hcp{position:absolute;right:12px;bottom:2px;font-size:9px;font-weight:700;line-height:1;white-space:nowrap;color:var(--bg-text-muted);pointer-events:none}\n"
  "  .bg-rt-hcp--in{color:#166534}\n"
  "  :root[data-theme=\"dark\"] .bg-rt-hcp--in{color:#86efac}\n"
  "  @media (max-width: 374px){ .bg-rt-hcp{right:10px;bottom:1px} }\n",
  "  .bg-rt-hcp{position:absolute;right:8px;bottom:2px;width:10px;height:10px;line-height:0;color:#166534;pointer-events:none}\n"
  "  .bg-rt-hcp svg,.bg-rt-hcpkey svg{width:10px;height:10px;display:block;fill:currentColor}\n"
  "  .bg-rt-hcpkey{display:flex;align-items:center;gap:5px;margin-top:8px;font-size:11px;line-height:1.3;color:var(--bg-text-muted)}\n"
  "  .bg-rt-hcpkey > span{flex:none;color:#166534;line-height:0}\n"
  "  :root[data-theme=\"dark\"] .bg-rt-hcp,:root[data-theme=\"dark\"] .bg-rt-hcpkey > span{color:#86efac}\n"
  "  @media (max-width: 374px){ .bg-rt-hcp{right:6px;bottom:1px} }\n", 'css'),
 ("  const _hcpTag = ((o.hcpIn === true || o.hcpIn === false) && hasGross && !o.btnHtml && !o.extrasHtml) ? '<span class=\"bg-rt-hcp' + (o.hcpIn ? ' bg-rt-hcp--in' : '') + '\">' + (o.hcpIn ? '(Included in HCP)' : '(Excluded in HCP)') + '</span>' : '';   // v2270\n",
  "  const _hcpTag = (o.hcpIn === true && !o.btnHtml && !o.extrasHtml) ? '<span class=\"bg-rt-hcp\" role=\"img\" aria-label=\"Counts toward your handicap\">' + BG_HCP_STAR_SVG + '</span>' : '';   // v2277: a star when the index averages this round\n", 'tile star'),
 ("function bgHcpCountingSet(scoreHistory) {\n",
  "const BG_HCP_STAR_SVG = '<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M12 2.6l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.4l-5.9 3.3 1.3-6.6-4.9-4.6 6.6-.8z\"></path></svg>';   // v2277\n"
  "function bgHcpCountingSet(scoreHistory) {\n", 'star svg'),
 ("        <div class=\"bg-rt-key\" id=\"home-rounds-key\" aria-label=\"Tile colours\"></div>\n",
  "        <div class=\"bg-rt-key\" id=\"home-rounds-key\" aria-label=\"Tile colours\"></div>\n"
  "        <div class=\"bg-rt-hcpkey\" id=\"home-rounds-hcpkey\" style=\"display:none\"><span aria-hidden=\"true\"><svg viewBox=\"0 0 24 24\"><path d=\"M12 2.6l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.4l-5.9 3.3 1.3-6.6-4.9-4.6 6.6-.8z\"></path></svg></span>Counts toward your handicap</div>\n", 'legend'),
 ("        if (shown.length) shown[shown.length - 1].style.borderBottom = 'none';\n        if (moreBtn) {\n          if (rowEls.length > ROUNDS_PREVIEW_HOME || _ub > 0) {\n",
  "        if (shown.length) shown[shown.length - 1].style.borderBottom = 'none';\n"
  "        try { const _hk = document.getElementById('home-rounds-hcpkey'); if (_hk) _hk.style.display = shown.some(r => r.querySelector('.bg-rt-hcp')) ? '' : 'none'; } catch (e) {}   // v2277: the star's meaning, only when a star shows\n"
  "        if (moreBtn) {\n          if (rowEls.length > ROUNDS_PREVIEW_HOME || _ub > 0) {\n", 'legend toggle'),
]
I18N = json.loads(r"""{
"Counts toward your handicap": {"es": "Cuenta para tu hándicap", "ko": "핸디캡에 반영되는 라운드", "ja": "ハンディキャップに算入", "zh": "计入你的差点"}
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
