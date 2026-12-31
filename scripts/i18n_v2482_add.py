#!/usr/bin/env python3
"""v2482: the new wording in es / ko / ja / zh (then run scripts/i18n/build_i18n.py). Safe to run twice."""
import json
P = 'scripts/i18n/source_app.json'; S = json.load(open(P, encoding='utf-8'))
S.setdefault('+ {0} more open spots', {'es': '+ {0} lugares libres más', 'ko': '+ 빈자리 {0}개 더', 'ja': '+ 空き枠あと{0}', 'zh': '+ 还有 {0} 个空位'})
json.dump(S, open(P, 'w', encoding='utf-8'), ensure_ascii=False, indent=1); print(len(S))
