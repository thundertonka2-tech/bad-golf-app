#!/usr/bin/env python3
# v2182 Tyler 12/03 home card B: the new short tile labels translate in all four languages.
#   "Units" (was "Lifetime units") and "Avg" / "Best" / "Rounds" / "Putts" / "Handicap index" are already in
#   source_app.json; "Units" is pinned in overrides.json too so it cannot drift. "Best diff" and "FW" are new.
#   "Lifetime units" stays in overrides.json on purpose: build_i18n.py stops on a dropped live translation (v2074), and
#   qa_v2182_ui_i18n_ko_ja.js still checks it. "GIR" is the same word in every language (no entry, like "GIR %").
#   Rebuilds the language files with scripts/i18n/build_i18n.py (the way ui2's 02_q28 did).
#   Usage: python3 02_home_card_b_i18n.py <repo_root>
import sys, os, json, subprocess
ROOT = sys.argv[1] if len(sys.argv) > 1 else '.'
OVP = os.path.join(ROOT, 'scripts', 'i18n', 'overrides.json')
ov = json.load(open(OVP, encoding='utf-8'))
ADD = {
    'Units': {'es': 'Unidades', 'ko': '유닛', 'ja': 'ユニット', 'zh': '单位'},
    'Best diff': {'es': 'Mejor dif.', 'ko': '베스트 Diff', 'ja': 'ベストDiff', 'zh': '最佳差值'},
    'FW': {'es': 'FW', 'ko': '페어웨이', 'ja': 'FW', 'zh': '球道'},
}
for k, v in ADD.items():
    assert k not in ov, ('already there', k)
    ov[k] = v
open(OVP, 'w', encoding='utf-8', newline='\n').write(json.dumps(ov, ensure_ascii=False, indent=1) + '\n')
r = subprocess.run([sys.executable, os.path.join(ROOT, 'scripts', 'i18n', 'build_i18n.py')], cwd=ROOT, capture_output=True, text=True)
print(r.stdout.strip()); assert r.returncode == 0, r.stdout + r.stderr
