#!/usr/bin/env python3
# v2263 words 04 -- translations only: the strings the `tourney` agent added (texted standings once the day is over, the results picture sub-title) and "Make link", in es / ko / ja / zh.
# Source: /home/claude/qa2263/tourney/I18N_REQUESTS.md. No app edits (EDITS is empty).
# ALSO PATCHES NON-APP FILES: the translation source and the eight built dictionaries, when they are passed:
#     python3 04_i18n_requests_tourney.py golf-app.html www/index.html \\
#             scripts/i18n/overrides.json i18n/es.json i18n/ko.json i18n/ja.json i18n/zh.json \\
#             www/i18n/es.json www/i18n/ko.json www/i18n/ja.json www/i18n/zh.json
#   (same pattern as scripts/qa_v2260/tourney2/04_start_tourney_wording.py: overrides.json is the source
#   scripts/i18n/build_i18n.py rebuilds from, so a later rebuild is byte-identical to what this script wrote.
#   Old keys stay in the dictionaries -- nothing is dropped.)
# ORDER: any (the English strings arrive with the tourney agent's own patches).
import sys, json, os, re
TAG = '04_i18n_requests_tourney'
EDITS = json.loads(r"""[]""")
I18N = json.loads(r"""{
"⚠️ The day is over — {0} of {1} groups never finished.": {
"es": "⚠️ El día terminó — {0} de {1} grupos no terminaron.",
"ko": "⚠️ 오늘 일정이 끝났어요 — {1}개 조 중 {0}개 조가 끝내지 못했어요.",
"ja": "⚠️ 本日は終了 — {1}組中{0}組が未完了です。",
"zh": "⚠️ 当天已结束——{1} 个组中有 {0} 个未完成。"
},
"⚠️ The day is over — {0} of {1} group never finished.": {
"es": "⚠️ El día terminó — {0} de {1} grupo no terminó.",
"ko": "⚠️ 오늘 일정이 끝났어요 — {1}개 조 중 {0}개 조가 끝내지 못했어요.",
"ja": "⚠️ 本日は終了 — {1}組中{0}組が未完了です。",
"zh": "⚠️ 当天已结束——{1} 个组中有 {0} 个未完成。"
},
"⚠️ The day is over — {0} of {1} groups never finished. Not settled yet: {2}.": {
"es": "⚠️ El día terminó — {0} de {1} grupos no terminaron. Aún sin cuadrar: {2}.",
"ko": "⚠️ 오늘 일정이 끝났어요 — {1}개 조 중 {0}개 조가 끝내지 못했어요. 아직 정산 안 됨: {2}.",
"ja": "⚠️ 本日は終了 — {1}組中{0}組が未完了です。未精算: {2}。",
"zh": "⚠️ 当天已结束——{1} 个组中有 {0} 个未完成。尚未结算：{2}。"
},
"⚠️ The day is over — {0} of {1} group never finished. Not settled yet: {2}.": {
"es": "⚠️ El día terminó — {0} de {1} grupo no terminó. Aún sin cuadrar: {2}.",
"ko": "⚠️ 오늘 일정이 끝났어요 — {1}개 조 중 {0}개 조가 끝내지 못했어요. 아직 정산 안 됨: {2}.",
"ja": "⚠️ 本日は終了 — {1}組中{0}組が未完了です。未精算: {2}。",
"zh": "⚠️ 当天已结束——{1} 个组中有 {0} 个未完成。尚未结算：{2}。"
},
"· day over, {0} of {1} never finished": {
"es": "· día terminado, {0} de {1} sin terminar",
"ko": "· 일정 종료, {1}개 중 {0}개 미완료",
"ja": "· 終了、{1}組中{0}組未完了",
"zh": "· 当天已结束，{1}组中{0}组未完成"
},
"Not settled yet:": {
"es": "Aún sin cuadrar:",
"ko": "아직 정산 안 됨:",
"ja": "未精算:",
"zh": "尚未结算："
},
"Make link": {
"es": "Crear enlace",
"ko": "링크 만들기",
"ja": "リンクを作成",
"zh": "创建链接"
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
