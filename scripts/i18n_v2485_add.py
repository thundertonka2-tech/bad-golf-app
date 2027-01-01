#!/usr/bin/env python3
"""v2485: "4 upcoming" in es / ko / ja / zh (then scripts/i18n/build_i18n.py). Safe to run twice."""
import json
P = 'scripts/i18n/source_app.json'; S = json.load(open(P, encoding='utf-8'))
S.setdefault('{0} upcoming', {'es': '{0} próximas', 'ko': '예정 {0}개', 'ja': '予定 {0}件', 'zh': '{0} 场即将进行'})
json.dump(S, open(P, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
