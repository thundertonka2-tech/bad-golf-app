#!/usr/bin/env python3
"""v2477 screens 04. What a player who is NOT the organizer gets when he taps a tourney's name (an organizer never sees this page once the easy setup is used, so it kept the old look):
 - "Open" on another group's live round let him type scores on that group's card. Someone who is not in the group and does not run the event now gets that group's board, view only (the app's own "view that group's board");
 - the trophy beside a group left him on a blank "Start a new round" page. It opens the group's games only for people who can change them, and the board for everyone else;
 - the player list was headed "Assign team"; the leaderboard was a plain text table with cut-off names; the refresh button was an emoji; 14.5 instead of 14½.
Safe to run twice."""
R = [
 ("  body.querySelectorAll('.t2-open-round').forEach(b => b.onclick = () => openT2Round(b.dataset.code));\n  body.querySelectorAll('.t2-grp-sidebets').forEach(b => b.onclick = () => openT2GroupSideBets(b.dataset.code));",
  "  body.querySelectorAll('.t2-open-round').forEach(b => b.onclick = () => bgT2OpenGroupRound(b.dataset.code, amCommish));\n  body.querySelectorAll('.t2-grp-sidebets').forEach(b => b.onclick = async () => { let _ed = amCommish; if (!_ed) { try { _ed = await _t2CanEditGroupBets(b.dataset.code); } catch (e) { _ed = false; } } if (_ed) openT2GroupSideBets(b.dataset.code); else bgT2OpenGroupRound(b.dataset.code, false); });   // v2477: a player was left on a blank setup page"),
 ("async function openT2Round(code) {\n", """// v2477: from the tourney page. The group's own players and whoever runs the event open the round as always; anyone else sees that group's board, view only -- he could type on their card.
async function bgT2OpenGroupRound(code, manages) {
  let own = !!manages;
  if (!own) { try { const g = (state.game && state.game.code === code) ? state.game : await loadGame(code); own = !g || !!g.finishedAt || bgAmInRound(g) || roundManagedByMe(g); } catch (e) { own = true; } }
  if (own) return openT2Round(code);
  const hm = document.getElementById('t2-home-modal'); if (hm) hm.classList.remove('show'); try { t2UnsubscribeHome(); } catch (e) {}
  return openT2GroupBoardReadOnly(code);
}
async function openT2Round(code) {
"""),
 ("""    html += '<h3 style="margin:14px 0 6px">Assign team</h3>';""", """    if (amCommish) html += '<h3 style="margin:14px 0 6px">Assign team</h3>';"""),
 ("""'<div class="bgcs-sc">' + standings.aFinal + '<span class="bgcs-dash">&ndash;</span>' + standings.bFinal + '</div>'""", """'<div class="bgcs-sc">' + _bgEvpPts(standings.aFinal) + '<span class="bgcs-dash">&ndash;</span>' + _bgEvpPts(standings.bFinal) + '</div>'"""),
 ("""projected with live matches: ' + standings.aProj + ' — ' + standings.bProj + '</div>'""", """projected with live matches: ' + _bgEvpPts(standings.aProj) + ' — ' + _bgEvpPts(standings.bProj) + '</div>'"""),
 ("""<button class="bg-btn bg-btn--sm small" id="t2-refresh" title="Refresh scores">🔄</button>""", """<button class="bg-btn bg-btn--sm small" id="t2-refresh" title="Refresh scores" aria-label="Refresh scores">' + bgWIco('refresh') + '</button>"""),
 ("""<button class="bg-btn bg-btn--sm small" id="t2-refresh-lb" title="Refresh scores">🔄</button>""", """<button class="bg-btn bg-btn--sm small" id="t2-refresh-lb" title="Refresh scores" aria-label="Refresh scores">' + bgWIco('refresh') + '</button>"""),
 ("""title="Side games for this group only">🏆</button>'""", """title="Side games for this group only" aria-label="Side games for this group only">' + bgWIco('trophy') + '</button>'"""),
 ("BG_W_ICO = {", "BG_W_ICO = { refresh: '<path d=\"M20 11a8 8 0 1 0-2.3 6.3\"/><path d=\"M20 4v7h-7\"/>',"),
]
import re
def table(s):   # the text table -> a tile per player, same order, ties and numbers
    a = s.index("        '<div style=\"display:flex;font-size:11px;color:var(--text-muted);padding:2px 0\"><div style=\"flex:1\">Player</div><div style=\"width:50px;text-align:right\">Holes</div>")
    b = s.index("        (function () {\n          // v986 (T43)", a); c = s.index("          return strokeRows.map((r, i) =>\n", b); d = s.index("          ).join('');\n        })() + '</div>';", c)
    assert b - a < 700 and d - c < 900
    new = ("          return '<div class=\"bg-fst-list\">' + strokeRows.map((r, i) => { let av = ''; try { av = bgAvCircleHtml({ name: r.name }, 'bg-ss-av bg-gt-av', 'bg-ss-av-photo'); } catch (e) {}   // v2477: a tile per player\n"
           "            return '<div class=\"bg-fs-row bg-fst-row\"><span class=\"bg-et-pos\">' + ((_n[_pos[i]] > 1 ? 'T' : '') + _pos[i]) + '</span>' + av + '<div class=\"bg-fs-main\" style=\"min-width:0\"><strong data-noi18n style=\"overflow-wrap:anywhere\">' + t2esc(r.name) + '</strong><div class=\"small-text\"><span>Gross ' + r.gross + '</span> \\u00b7 <span>Thru\\u00a0' + r.holes + '</span></div></div><span class=\"bg-fst-big\"><span class=\"bg-fs-amt\">' + r.net + '</span><small>Net</small></span></div>'; }\n")
    return s[:a] + s[b:c] + new + "          ).join('') + '</div>';\n        })() + '</div>';" + s[d + len("          ).join('');\n        })() + '</div>';"):]
MARK = "a tile per player\n            return '<div class=\"bg-fs-row bg-fst-row\"><span class=\"bg-et-pos\">'"
for f in ('golf-app.html', 'www/index.html'):
    s = open(f, encoding='utf-8').read()
    if MARK in s and all(b in s for a, b in R): print('already applied', f); continue
    for a, b in R:
        assert s.count(a) == 1, (f, a[:100], s.count(a)); s = s.replace(a, b)
    s = table(s); assert s.count(MARK) == 1
    open(f, 'w', encoding='utf-8').write(s); print('patched', f)
