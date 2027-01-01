#!/usr/bin/env python3
"""v2484: the new wording a league commissioner or player can see, in es / ko / ja / zh (then run scripts/i18n/build_i18n.py). Admin tools stay English. Safe to run twice."""
import json
P = 'scripts/i18n/source_app.json'; S = json.load(open(P, encoding='utf-8'))
S.setdefault('Reason for the change', {'es': 'Motivo del cambio', 'ko': '변경 이유', 'ja': '変更の理由', 'zh': '更改原因'})
S.setdefault('Use Bad Golf handicaps?', {'es': '¿Usar los hándicaps de Bad Golf?', 'ko': 'Bad Golf 핸디캡을 사용할까요?', 'ja': 'Bad Golfのハンディキャップを使いますか?', 'zh': '使用 Bad Golf 差点?'})
S.setdefault('Fill them in', {'es': 'Rellenar', 'ko': '채우기', 'ja': '入力する', 'zh': '填入'})
S.setdefault('Copy your handicap summary', {'es': 'Copia tu resumen de hándicap', 'ko': '핸디캡 요약 복사', 'ja': 'ハンディキャップの概要をコピー', 'zh': '复制你的差点摘要'})
json.dump(S, open(P, 'w', encoding='utf-8'), ensure_ascii=False, indent=1); print(len(S))
