#!/usr/bin/env python3
"""v2480: when the last group finished, its phone worked out the event's units before its own finish had reached the cloud, got "a group is still out" (or nothing), kept that for a minute and did not
   look again, so the units were posted only when somebody opened the event later. An answer that is not final is now kept 4 seconds, and the phone looks again a few times after a finish. Safe to run twice."""
import sys
E = [
 ("if (hit && (Date.now() - hit.at) < 60000 && !(_opts && _opts.fresh)) return hit.val;", "if (hit && (Date.now() - hit.at) < ((hit.val && hit.val.source === 'event') || hit.bad ? 60000 : 4000) && !(_opts && _opts.fresh)) return hit.val;   // v2480: not final yet (a group still out, or its finish still on the way)"),
 ("      try { bgReportBettingIssue(tid, { players: _n, sum: Math.round(_sum * 100) / 100, tol: Math.round(_tol * 1000) / 1000 }); } catch (e) {}\n      _bgEventMoneyCache[tid] = { at: Date.now(), val: null };", "      try { bgReportBettingIssue(tid, { players: _n, sum: Math.round(_sum * 100) / 100, tol: Math.round(_tol * 1000) / 1000 }); } catch (e) {}\n      _bgEventMoneyCache[tid] = { at: Date.now(), val: null, bad: true };"),
 ("      const _res = await _bgEventMoney(_t2id);\n", "      const _res = await _bgEventMoney(_t2id);\n      try { if (!_res || _res.source !== 'event') _bgT2SettleSoon(g); } catch (e) {}   // v2480\n"),
 ("async function archiveScoresFromRound(g) {\n", """/* v2480: a tourney round just finished and the event is not settled yet: look again when the finish has landed, and settle as soon as every group is in. Only for a round finished in the last ten minutes. */
const _bgT2SoonOn = {};
function _bgT2SettleSoon(g) {
  const tid = g && g.t2 && g.t2.tournamentId, code = g && g.code; if (!tid || !code || _bgT2SoonOn[tid] || !(Date.now() - (Number(g.finishedAt) || 0) < 600000)) return; _bgT2SoonOn[tid] = 1;
  const W = [5000, 10000, 20000, 40000]; let i = 0; const next = () => { if (i >= W.length) { delete _bgT2SoonOn[tid]; return; } setTimeout(look, W[i++]); };
  const look = async () => { try { try { _t2InvalidateFieldRounds(tid); } catch (e) {} const t = await t2Get(tid), rows = t ? await loadTourneyRawRounds(t) : [], L = rows.map(r => (r && r.data) || r).filter(Boolean);
      if (L.length && L.every(r => r.finishedAt || _t2IsNoShowRound(r))) { delete _bgEventMoneyCache[tid]; const r = await loadGame(code); if (r && r.finishedAt) await archiveScoresFromRound(r); delete _bgT2SoonOn[tid]; return; } } catch (e) {} next(); };
  next();
}
async function archiveScoresFromRound(g) {
"""),
]
for f in ('golf-app.html', 'www/index.html'):
    s = open(f, encoding='utf-8', newline='').read()
    if 'function _bgT2SettleSoon(' in s: print(f, 'already'); continue
    crlf = '\r\n' in s; s = s.replace('\r\n', '\n') if crlf else s
    bad = [(a[:90], s.count(a)) for a, b in E if s.count(a) != 1]
    if bad: print(f, bad); sys.exit(1)
    for a, b in E: s = s.replace(a, b)
    open(f, 'w', encoding='utf-8', newline='').write(s.replace('\n', '\r\n') if crlf else s); print(f, 'ok')
