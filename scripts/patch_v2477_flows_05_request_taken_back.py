#!/usr/bin/env python3
"""v2477: accepting a friend request the other player had just taken back said "Friend added" although nothing was added. It now says so. Safe to run twice."""
import json
R = [("    const r = await supa.from('friendships').update({ status: 'accepted' }).eq('id', id);\n    if (r && r.error) { console.warn('acceptFriend', r.error); showToast(\"Couldn't accept that request — try again on a better connection\"); return false; }\n    try { _bgSocialCacheBust(); } catch (e2) {}\n",
      "    const r = await supa.from('friendships').update({ status: 'accepted' }).eq('id', id).select('id');\n    if (r && r.error) { console.warn('acceptFriend', r.error); showToast(\"Couldn't accept that request — try again on a better connection\"); return false; }\n    try { _bgSocialCacheBust(); } catch (e2) {}\n    if (r && Array.isArray(r.data) && !r.data.length) { showToast('That request was taken back'); return false; }   // v2477: he cancelled it in the meantime\n")]
for f in ['golf-app.html', 'www/index.html']:
    s = open(f, encoding='utf-8').read()
    if "'That request was taken back'" in s: print('already applied:', f); continue
    for o, n in R: assert s.count(o) == 1, (f, o[:100], s.count(o)); s = s.replace(o, n)
    open(f, 'w', encoding='utf-8').write(s); print('patched', f)
p = 'scripts/i18n/source_app.json'; raw = open(p, encoding='utf-8').read(); d = json.loads(raw); k = 'That request was taken back'
if k in d: print('already applied:', p)
else:
    e = json.dumps({k: {"es": "Esa solicitud fue retirada", "ko": "취소된 요청입니다", "ja": "そのリクエストは取り消されました", "zh": "该请求已被撤回"}}, ensure_ascii=False, indent=(1 if '\n "' in raw[:40] else 2 if '\n  "' in raw[:40] else None))
    body = raw.rstrip(); assert body.endswith('}'); out = body[:-1].rstrip() + ',' + e[1:].rstrip()[:-1].rstrip() + '\n}' + raw[len(body):]; json.loads(out); open(p, 'w', encoding='utf-8').write(out); print('added', k)
