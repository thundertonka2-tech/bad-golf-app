#!/usr/bin/env python3
"""v2453 01 (Tyler 12/28: "On quota, I want to see my scores like I do today but I would also like to see another scorecard that shows quota, what points I earned on what hole" -- and the same
for Stableford, 11's, Banker, Pot of Gold, Split 6's, Bingo Bango Bongo, Hammer, Team Quota, Vegas; "the old standard button, lets get rid of that"; "Hammer - needs to be moved to single games").
A tab per game on every scorecard (scripts/v2453_game_cards.js / .css), the Standard / Tiles buttons and the Classic score buttons setting are gone, Hammer sits under Single games.
Run from the repo root; both html files; safe to run twice."""
import os
H = os.path.dirname(os.path.abspath(__file__)); JS = open(os.path.join(H, 'v2453_game_cards.js'), encoding='utf-8').read(); TEAM = open(os.path.join(H, 'v2453_group_team_tile.js'), encoding='utf-8').read(); CSS = open(os.path.join(H, 'v2453_game_cards.css'), encoding='utf-8').read()
OLD = "bgOldStd()"
KEYS = "['bg_sc_view','bg_gt_view','bg_rb_sc_view','bg_sum_sc_view','bg_board_sc_view','bg_gps_card_view']"
EDITS = [
 ("  .bg-et-list { display: flex; flex-direction: column; gap: 8px; }\n", CSS + "  .bg-et-list { display: flex; flex-direction: column; gap: 8px; }\n", 'css'),
 ("var _bgScStand = {", "/* v2453 (Tyler 12/28): \"the old standard button, lets get rid of that\". true only in the older qa suites (qa/v2453_old_standard.js), which still check the table the tiles are built from. */\nfunction bgOldStd() { try { return window.__bgOldStandard === true; } catch (e) { return false; } }\nvar _bgScStand = {", 'flag'),
 ("function bgScStandPaint(g) {\n", JS + "function bgScStandPaint(g) {\n", 'js'),
 ("r.by[h - 1].push({ label: fin.label || k, amt: d });", "r.by[h - 1].push({ label: fin.label || k, amt: d, k: k });", 'units by game'),
 ("    const model = { rows, end, pts, games, played: played, nH: nH, label: 'Units',\n", "    /* v2453: every game on the card, one that is back to even too, for the game scorecards */\n    _bgUnitsMem.full = { rows, end, played: played, nH: nH, games: Array.from(keys).filter(k => last.g[k]).map(k => ({ key: k, label: last.g[k].label || k, money: last.g[k].money || {}, end: end.some(e => e.key === k), moved: Object.keys(rows).some(id => rows[id].by.some(b => b && b.some(z => z.k === k))) })) };\n    const model = { rows, end, pts, games, played: played, nH: nH, label: 'Units',\n", 'even games'),
 ("    if (_bgUnitsMem.stamp === stamp) return _bgUnitsMem.model;\n    const nH", "    if (_bgUnitsMem.stamp === stamp) return _bgUnitsMem.model;\n    _bgUnitsMem.full = null;   // v2453\n    const nH", 'even games reset'),
 # every scorecard: the tiles go inside the tabs
 ("    box.innerHTML = bgScStandHtml(g, M, D);\n", "    box.innerHTML = bgGcWrap(g, bgScStandHtml(g, M, D)); bgGcHelp();   // v2453\n", 'score tab'),
 ("      h = (_D ? bgScStandHtml(g, M, _D) : bgScStandHtml(g, M)) || '';\n", "      h = (_D ? bgScStandHtml(g, M, _D) : bgGcWrap(g, bgScStandHtml(g, M))) || '';   // v2453: the game tabs are the card's own now\n", 'games sheet'),
 ("      try { if (opts && opts.tabs && !M._field) {", "      try { if (bgOldStd() && opts && opts.tabs && !M._field) {", 'games sheet old tabs'),
 ("  try { _bgScStand.open = _bgLvOpen[code] || (_bgLvOpen[code] = {}); return bgScStandHtml(g, bgScStandModel(g), _bgLvTeams(g)) || ''; }", "  try { _bgScStand.open = _bgLvOpen[code] || (_bgLvOpen[code] = {}); return bgGcWrap(g, bgScStandHtml(g, bgScStandModel(g), _bgLvTeams(g))) || ''; }", 'live'),
 ("        box.innerHTML = bgScStandHtml(g, M) || '';\n", "        box.innerHTML = bgGcWrap(g, bgScStandHtml(g, M)) || '';\n", 'group sheet tap'),
 ("data-code=\"' + t2esc(code) + '\">' + (bgScStandHtml(g, M) || '') + '</div></div>';", "data-code=\"' + t2esc(code) + '\">' + (bgGcWrap(g, bgScStandHtml(g, M)) || '') + '</div></div>';", 'group sheet'),
 # Standard is gone
 ("try { window.bgBoardScPaint = bgBoardScPaint; } catch (e) {}\n", "try { window.bgBoardScPaint = bgBoardScPaint; } catch (e) {}\ntry { if (!bgOldStd()) ['bg-sc-stand-switch', 'board-sc-view', 'bg-gt-switch', 'pref-classic-score-row'].forEach(function (i) { const b = document.getElementById(i); if (b) b.remove(); }); } catch (e) {}   // v2453\n", 'three buttons'),
 ("<button type=\"button\" class=\"bg-btn bg-btn--ghost bg-btn--sm\" id=\"summary-sc-view\">Standard</button>", "' + (bgOldStd() ? '<button type=\"button\" class=\"bg-btn bg-btn--ghost bg-btn--sm\" id=\"summary-sc-view\">Standard</button>' : '') + '", 'button summary'),
 ("<button type=\"button\" class=\"bg-btn bg-btn--ghost bg-btn--sm\" id=\"evp-lb-view\">' + (_lbTiles ? 'Standard' : 'Tiles') + '</button>", "' + (bgOldStd() ? '<button type=\"button\" class=\"bg-btn bg-btn--ghost bg-btn--sm\" id=\"evp-lb-view\">' + (_lbTiles ? 'Standard' : 'Tiles') + '</button>' : '') + '", 'button event page'),
 ("    if (!sw) { const lab = document.createElement('span');", "    if (!sw && bgOldStd()) { const lab = document.createElement('span');", 'button games sheet'),
 ("    sw.style.display = ok ? '' : 'none'; sw.textContent = TT(on ? 'Standard' : 'Tiles');\n    sw.onclick = function () {", "    if (sw) sw.style.display = ok ? '' : 'none'; if (sw) sw.textContent = TT(on ? 'Standard' : 'Tiles');\n    if (sw) sw.onclick = function () {", 'button games sheet 2'),
 ("    if (!bgGpsCardTilesOk(g)) return '';\n    const TT", "    if (!bgOldStd() || !bgGpsCardTilesOk(g)) return '';\n    const TT", 'button gps'),
 ("try { " + KEYS + ".forEach(function (k) { try { localStorage.removeItem(k); } catch (e) {} }); } catch (e) {}\n", "try { " + KEYS + ".concat('bg_evp_lb_view').forEach(function (k) { try { localStorage.removeItem(k); sessionStorage.removeItem(k); } catch (e) {} }); } catch (e) {}   // v2453: Standard is gone; nobody stays in it\n", 'nobody stuck'),
 ("function bgFlClassic() { try { return localStorage.getItem(KEY_CLASSIC_SCORE) === '1'; } catch (e) { return false; } }", "function bgFlClassic() { try { return bgOldStd() && localStorage.getItem(KEY_CLASSIC_SCORE) === '1'; } catch (e) { return false; } }   // v2453 (Tyler 12/28): \"the new scoring is perfect and proven now so that old stuff is not needed anymore\"", 'classic off'),
 ("          <label style=\"display:flex;align-items:center;justify-content:space-between;gap:10px;padding:10px 12px;border:1px solid var(--border);border-radius:8px;cursor:pointer;margin-top:10px\">\n            <span style=\"font-weight:500\">Classic score buttons<br>", "          <label id=\"pref-classic-score-row\" style=\"display:none\">\n            <span style=\"font-weight:500\">Classic score buttons<br>", 'classic setting'),
 # the group's own team on the Groups list (Tyler 7:44 PM: "we should see our team scores here as well on it own tile")
 ("window._t2GrpRd = window._t2GrpRd || {};\nfunction t2GrpTilesHtml(info) {\n", TEAM + "window._t2GrpRd = window._t2GrpRd || {};\nfunction t2GrpTilesHtml(info) {\n", 'team tile'),
 ("    return '<div class=\"t2-grp-teams\">' + side(cfg.teamA, 'teamA',", "    if (g.games.scramble && cfg.teamMode === '4man') { const _tt = bgGrpTeamTiles(g, info); if (_tt) return '<div class=\"t2-grp-teams\">' + _tt + '</div>'; }\n    return '<div class=\"t2-grp-teams\">' + side(cfg.teamA, 'teamA',", 'team tile scramble'),
 ("      return '<div class=\"t2-grp-ptiles\">' + M.rows.map(r => {\n", "      return '<div class=\"t2-grp-ptiles\">' + bgGrpTeamTiles(g, info) + M.rows.map(r => {\n", 'team tile on'),
 # Hammer: a single game
 ("'quota', 'potofgold', 'splix-sixes', 'elevens', 'niners', 'bbb']);", "'quota', 'potofgold', 'splix-sixes', 'elevens', 'niners', 'bbb', 'hammer']);   // v2453 (Tyler 12/28): + hammer", 'hammer setup'),
 ("                         'hammer', 'umbrella', 'team-elevens']);   // v1551: Tyler moved Hammer and Umbrella here", "                         'umbrella', 'team-elevens']);   // v1551: Tyler moved Umbrella here; v2453: Hammer is a single game", 'hammer not team'),
 ("|high & low|high and low|hammer|umbrella|team 11's)\\b/;", "|high & low|high and low|umbrella|team 11's)\\b/;", 'hammer info'),
]
SUM = ("      h = bgScStandHtml(g, M) || '';\n", "      h = bgGcWrap(g, bgScStandHtml(g, M)) || '';   // v2453\n")   # summary + leaderboard
GPS = ("    const h = bgScStandHtml(g, M);\n", "    const h = bgGcWrap(g, bgScStandHtml(g, M));   // v2453\n")   # GPS: my group + full field
for f in ['golf-app.html', 'www/index.html']:
    s = open(f, encoding='utf-8').read()
    if 'function bgGcWrap(' in s: print('already applied:', f); continue
    for old, new, name in EDITS:
        assert s.count(old) == 1, (f, name, s.count(old)); s = s.replace(old, new)
    for old, new in (SUM, GPS):
        assert s.count(old) == 2, (f, old, s.count(old)); s = s.replace(old, new)
    open(f, 'w', encoding='utf-8').write(s); print('patched', f)
