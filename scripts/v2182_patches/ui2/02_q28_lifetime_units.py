#!/usr/bin/env python3
# v2182 Tyler decision Q28: the Home stat tile "Lifetime Games" shows the lifetime UNITS result (e.g. -305), so it is
# called "Lifetime units" (units wording rule). Only the label changes -- the tap still opens Game history.
# Also adds the four translations of the new label to scripts/i18n/overrides.json and rebuilds the language files
# (scripts/i18n/build_i18n.py) so it does not show in English.
# Edits BOTH golf-app.html and www/index.html. No BGVER/BG_BUILD bump.   Usage: python3 02_....py <repo_root>
import sys, os, json, subprocess
ROOT = sys.argv[1] if len(sys.argv) > 1 else '.'
OLD = "tile(moneyTxt, 'Lifetime Games', moneyColor, null, validMoney.length ? \"openBetHistory('\" + _betKey + \"')\" : '') +"
NEW = "tile(moneyTxt, 'Lifetime units', moneyColor, null, validMoney.length ? \"openBetHistory('\" + _betKey + \"')\" : '') +   // v2182 Tyler decision Q28: the number is units, so the label says units"
for f in ('golf-app.html', 'www/index.html'):
    p = os.path.join(ROOT, f); src = open(p, encoding='utf-8').read()
    assert src.count(OLD) == 1, (f, src.count(OLD))
    open(p, 'w', encoding='utf-8').write(src.replace(OLD, NEW)); print(f, 'ok')
OVP = os.path.join(ROOT, 'scripts', 'i18n', 'overrides.json')
ov = json.load(open(OVP, encoding='utf-8'))
assert 'Lifetime units' not in ov
ov['Lifetime units'] = {'es': 'Unidades acumuladas', 'ko': '누적 유닛', 'ja': '通算ユニット', 'zh': '累计单位'}
open(OVP, 'w', encoding='utf-8', newline='\n').write(json.dumps(ov, ensure_ascii=False, indent=1) + '\n')
r = subprocess.run([sys.executable, os.path.join(ROOT, 'scripts', 'i18n', 'build_i18n.py')], cwd=ROOT, capture_output=True, text=True)
print(r.stdout.strip()); assert r.returncode == 0, r.stdout + r.stderr
