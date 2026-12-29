#!/usr/bin/env python3
"""v2474, part 3 (Tyler 12/29). The Board: the Unit totals button is gone ("not needed anymore since we cleaned up the leaderboard and have a TV board"), Text final standings sits under Copy to GHIN. Per-game breakdown: a group's own Hot Potato, Animals, Skins... was listed twice (the totals were right), and it no longer says "(your group)"; the game cards say "(group game)", true for whoever is looking. Friends highlights: "they did not finish the round 5h ago they started the round 5 hours ago": a finished round says when it finished, one still going says when it started. Run after part 2. Safe to run twice."""
R = [
 ("          <button id=\"btn-bets-breakdown\" class=\"bg-btn bg-btn--full full\">Unit totals</button>\n          <button id=\"btn-text-settle\" class=\"bg-btn bg-btn--primary bg-btn--full primary full\">Text final standings</button>\n        </div>\n", "", 1),
 ("        <div style=\"display:flex;flex-direction:column;gap:10px;margin-top:12px\">\n      </div>\n\n      <div class=\"card money-breakdown\"", "      </div>\n\n      <div class=\"card money-breakdown\"", 1),
 (">Copy to GHIN</button><!-- v1607 (Tyler): was \"Post this round to GHIN\" + a two-line subtitle -->\n\n      <div id=\"board-edit-row\"", ">Copy to GHIN</button><!-- v1607 (Tyler): was \"Post this round to GHIN\" + a two-line subtitle -->\n      <button id=\"btn-text-settle\" class=\"bg-btn bg-btn--primary bg-btn--full primary full\" style=\"margin-bottom:12px\">Text final standings</button><!-- v2474 (Tyler): under Copy to GHIN -->\n\n      <div id=\"board-edit-row\"", 1),
 ("  const betsBtn = $('btn-bets-breakdown');   // v1051\n  if (betsBtn) betsBtn.onclick = () => { try { openBetsBreakdownScreen(); } catch (e) { try { showToast(\"Couldn't open the breakdown\"); } catch (e2) {} } };\n", "", 1),
 ("if (b && b.group && b.money) games.push({ key: b.label, r: { money: b.money } }); });", "if (b && b.group && b.money) { const nm = String(b.label).replace(/\\s*\\(your group\\)\\s*$/i, ''); games.push({ key: games.some(x => x.key === nm) ? nm + ' (group game)' : nm, r: { money: b.money } }); } });   /* v2474 */", 1),
 ("      if (!r || !r.money || _seen.has(r)) return;\n      if (!Object.keys(r.money)", "      if (!r || !r.money || _seen.has(r) || k.indexOf('grp:') === 0) return;   // v2474: the group's own games are in the list already; this doubled them\n      if (!Object.keys(r.money)", 1),
 ("_tag.textContent = ' (your group)';", "_tag.textContent = ' (group game)';", 1),
 ("_tg.textContent = ' (your group)';", "_tg.textContent = ' (group game)';", 1),
 ("tagged <strong>(your group)</strong>", "tagged <strong>(group game)</strong>", 1),
 (" finished — ' + gross + tpStr + ' at ' + course, t: x.t, key:", " finished — ' + gross + tpStr + ' at ' + course, t: x.t, done: bgRoundEndAt(g), key:", 1),
 ("(tl.t ? ' · ' + escapeHtml(_hlAgo(tl.t)) : '')", "(tl.fin ? (tl.fin.done ? ' · ' + escapeHtml(_hlAgo(tl.fin.done)) : '') : tl.t ? ' · <span>' + escapeHtml(bgT('started')) + '</span> ' + escapeHtml(_hlAgo(tl.t)) : '')", 1),
 ("function _boardTimeAgo(t) {\n", "// v2474: when a round really ended. finishedAt moves when an old round is reopened and fixed, so an end more than 14 hours after the start is not believed.\nfunction bgRoundEndAt(g) { const s = Number(g && (g.createdAt || g.firstScoreAt)) || 0, f = Number(g && g.finishedAt) || 0; if (!f || f > Date.now() + 6e4) return 0; return !s || (f >= s && f - s <= 14 * 36e5) ? f : 0; }\nfunction _boardTimeAgo(t) {\n", 1),
]
for f in ['golf-app.html', 'www/index.html']:
    s = open(f, encoding='utf-8').read()
    if 'function bgRoundEndAt' in s: print('already applied:', f); continue
    for a, b, n in R: assert s.count(a) == n, (f, a[:100], s.count(a)); s = s.replace(a, b)
    open(f, 'w', encoding='utf-8').write(s); print('patched', f)
