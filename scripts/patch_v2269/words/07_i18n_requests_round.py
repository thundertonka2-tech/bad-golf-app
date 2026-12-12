#!/usr/bin/env python3
# v2263 words 07 -- translations only: the strings the `round` agent added (max loss lines, quota bet tile, My clubs menu) in es / ko / ja / zh.
# Source: /home/claude/qa2263/round/I18N_REQUESTS.md. No app edits (EDITS is empty). Keys that were already translated are left alone.
# ALSO PATCHES NON-APP FILES: the translation source and the eight built dictionaries, when they are passed:
#     python3 07_i18n_requests_round.py golf-app.html www/index.html \\
#             scripts/i18n/overrides.json i18n/es.json i18n/ko.json i18n/ja.json i18n/zh.json \\
#             www/i18n/es.json www/i18n/ko.json www/i18n/ja.json www/i18n/zh.json
#   (same pattern as scripts/qa_v2260/tourney2/04_start_tourney_wording.py: overrides.json is the source
#   scripts/i18n/build_i18n.py rebuilds from, so a later rebuild is byte-identical to what this script wrote.
#   Old keys stay in the dictionaries -- nothing is dropped.)
# ORDER: any.
import sys, json, os, re
TAG = '07_i18n_requests_round'
EDITS = json.loads(r"""[]""")
I18N = json.loads(r"""{
"Max loss {0} applied": {
"es": "Pérdida máx. {0} aplicada",
"ko": "최대 손실 {0} 적용됨",
"ja": "最大損失 {0} を適用",
"zh": "已应用最大损失 {0}"
},
"Max loss {0} applied (Group {1})": {
"es": "Pérdida máx. {0} aplicada (Grupo {1})",
"ko": "최대 손실 {0} 적용됨 ({1}조)",
"ja": "最大損失 {0} を適用（{1}組）",
"zh": "已应用最大损失 {0}（第 {1} 组）"
},
"Max loss {0} per player": {
"es": "Pérdida máx. {0} por jugador",
"ko": "플레이어당 최대 손실 {0}",
"ja": "プレーヤーあたり最大損失 {0}",
"zh": "每位球员最大损失 {0}"
},
"Unit restrictions · group bets only": {
"es": "Restricciones de unidades · solo juegos de grupo",
"ko": "유닛 제한 · 조 게임만",
"ja": "ユニット制限 · 組のゲームのみ",
"zh": "单位限制 · 仅组内游戏"
},
"No units on this bet.": {
"es": "Este juego no lleva unidades.",
"ko": "이 게임에는 유닛이 없어요.",
"ja": "このゲームにユニットはありません。",
"zh": "此游戏不计单位。"
},
"pace": {
"es": "ritmo",
"ko": "페이스",
"ja": "ペース",
"zh": "进度"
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
