"""v2446 (rules): shared by the patch_v2446_rules_NN patchers -- adds English strings with their es / ko / ja / zh to
scripts/i18n/source_app.json (beside "Max of 1 stroke per hole"). Idempotent. After the patchers: python3 scripts/i18n/build_i18n.py"""
import json
P = 'scripts/i18n/source_app.json'
ANCHOR = ' "Max of 1 stroke per hole": {\n'
def add(strings):
    s = open(P, encoding='utf-8').read(); done = 0
    for en, tr in strings.items():
        key = ' ' + json.dumps(en, ensure_ascii=False) + ': {\n'
        if key in s: continue
        assert s.count(ANCHOR) == 1, (P, s.count(ANCHOR))
        block = key + ',\n'.join('  ' + json.dumps(l) + ': ' + json.dumps(tr[l], ensure_ascii=False) for l in ('es', 'ko', 'ja', 'zh')) + '\n },\n'
        s = s.replace(ANCHOR, block + ANCHOR); done += 1
    if done:
        json.loads(s); open(P, 'w', encoding='utf-8').write(s)
    print(('patched ' if done else 'already applied: ') + P + (' (+%d strings)' % done if done else ''))
