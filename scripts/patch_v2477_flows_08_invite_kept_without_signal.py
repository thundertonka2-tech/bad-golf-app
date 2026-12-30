#!/usr/bin/env python3
"""v2477: an event invite or a "claim your rounds" link tapped without signal was thrown away, and the app said the link was no longer valid. It is kept now, and opens by itself the next time. Safe to run twice."""
import json
K = 'No signal. Your invite is kept. Open the app again when you have signal.'
R = [
 ("async function t2ClaimSlot(token) {\n  if (!supa || !_authUser) return null;\n",
  "function bgRpcNoAnswer(e) { return !!e && !/^[0-9A-Z]{5,}$/.test(String(e.code || '')); }   // v2477: the server never answered (an answer always carries a code)\nasync function t2ClaimSlot(token) {\n  t2ClaimSlot.noAnswer = false; if (!supa || !_authUser) return null;\n"),
 ("      else showToast(m || 'Could not join');\n      return null;\n    }\n    // v2037: the event belongs",
  "      else if (bgRpcNoAnswer(error)) { t2ClaimSlot.noAnswer = true; showToast('Could not join \\u2014 check your connection', 'warn'); }   // v2477: was \"TypeError: Failed to fetch\"\n      else showToast(m || 'Could not join');\n      return null;\n    }\n    // v2037: the event belongs"),
 ("  // v1043 (Tyler, 8/16: \"when I send him an invite it takes him to the home screen\n",
  "  if (t2ClaimSlot.noAnswer) { try { localStorage.setItem('golf:pending-tjoin', token); } catch (e) {} showToast('" + K + "', 7000); return; }   // v2477: no signal is not a bad link; claiming twice is safe on the server\n  // v1043 (Tyler, 8/16: \"when I send him an invite it takes him to the home screen\n"),
 ("    if (error || !data || data.ok !== true) {\n      const reason = (data && data.reason) || '';\n      showToast(reason === 'used'",
  "    if (bgRpcNoAnswer(error)) { try { localStorage.setItem('golf:pending-claim', String(tok)); } catch (e) {} showToast('" + K + "', 7000); return false; }   // v2477\n    if (error || !data || data.ok !== true) {\n      const reason = (data && data.reason) || '';\n      showToast(reason === 'used'"),
]
for f in ['golf-app.html', 'www/index.html']:
    s = open(f, encoding='utf-8').read()
    if 'function bgRpcNoAnswer(' in s: print('already applied:', f); continue
    for o, n in R: assert s.count(o) == 1, (f, o[:100], s.count(o)); s = s.replace(o, n)
    open(f, 'w', encoding='utf-8').write(s); print('patched', f)
p = 'scripts/i18n/source_app.json'; raw = open(p, encoding='utf-8').read(); d = json.loads(raw)
N = {K: {"es": "Sin señal. Tu invitación queda guardada. Vuelve a abrir la app cuando tengas señal.", "ko": "신호가 없습니다. 초대는 저장되었습니다. 신호가 잡히면 앱을 다시 여세요.", "ja": "電波がありません。招待は保存されています。電波が入ったらアプリをもう一度開いてください。", "zh": "没有信号。您的邀请已保留。有信号时请重新打开应用。"},
     'Could not join — check your connection': {"es": "No se pudo unir — revisa tu conexión", "ko": "참가하지 못했습니다 — 연결을 확인하세요", "ja": "参加できませんでした — 接続を確認してください", "zh": "无法加入 — 请检查网络连接"}}
N = {k: v for k, v in N.items() if k not in d}
if not N: print('already applied:', p)
else:
    e = json.dumps(N, ensure_ascii=False, indent=(1 if '\n "' in raw[:40] else 2 if '\n  "' in raw[:40] else None))
    body = raw.rstrip(); assert body.endswith('}'); out = body[:-1].rstrip() + ',' + e[1:].rstrip()[:-1].rstrip() + '\n}' + raw[len(body):]; json.loads(out); open(p, 'w', encoding='utf-8').write(out); print('added', len(N))
