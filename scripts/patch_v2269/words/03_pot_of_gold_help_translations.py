#!/usr/bin/env python3
# v2263 words 03 -- translations only: Pot of Gold's corrected help sentence (qa_v2260 games patch 04) gets es / ko / ja / zh.
# No app edits (EDITS is empty): pass the nine json files; html paths are accepted and left unchanged.
# ALSO PATCHES NON-APP FILES: the translation source and the eight built dictionaries, when they are passed:
#     python3 03_pot_of_gold_help_translations.py golf-app.html www/index.html \\
#             scripts/i18n/overrides.json i18n/es.json i18n/ko.json i18n/ja.json i18n/zh.json \\
#             www/i18n/es.json www/i18n/ko.json www/i18n/ja.json www/i18n/zh.json
#   (same pattern as scripts/qa_v2260/tourney2/04_start_tourney_wording.py: overrides.json is the source
#   scripts/i18n/build_i18n.py rebuilds from, so a later rebuild is byte-identical to what this script wrote.
#   Old keys stay in the dictionaries -- nothing is dropped.)
# ORDER: any.
import sys, json, os, re
TAG = '03_pot_of_gold_help_translations'
EDITS = json.loads(r"""[]""")
I18N = json.loads(r"""{
"voids": {
"es": "anula",
"ko": "무효로 해요:",
"ja": "無効にします:",
"zh": "作废"
},
"that hole's prize pool: nobody wins it and nothing rolls forward.": {
"es": "la bolsa de premios de ese hoyo: nadie la gana y nada pasa al siguiente hoyo.",
"ko": "그 홀의 프라이즈 풀은 아무도 받지 못하고 다음 홀로 넘어가지도 않아요.",
"ja": "そのホールのプライズプールは誰も獲得せず、次のホールにも持ち越されません。",
"zh": "该洞奖励池：无人获得，也不会顺延到下一洞。"
}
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
