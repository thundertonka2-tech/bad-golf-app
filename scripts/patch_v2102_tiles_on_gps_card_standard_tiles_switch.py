#!/usr/bin/env python3
# v2026.11.2102 -- Tyler, 11/29:
# (1) "we have a button that says new or old scorecard. Change this to 'Standard' or 'Tiles'."
# (2) "add these tiles to the 'card' button on the GPS screen as well. Make this the default view with a button they
#     can click at the top for the scorecard view we have today."
# GPS Card sheet: opens on the tiles (this group's players, strokes: gross to par, net under it) with a "Standard"
# button top right; Standard is today's sheet unchanged (full field / my group in a tournament) with a "Tiles" button.
# The choice is remembered on the phone (bg_gps_card_view), separately from the Score screen's own choice.
# A team-only round (scramble, Ryder Cup) keeps the standard sheet on GPS: its team tiles are built from the Score
# screen's table.
import io, re
OLD_V, NEW_V = 'v2026.11.2101', 'v2026.11.2102'
FN = r'''// v2102 (Tyler): the GPS Card sheet opens on the tiles; "Standard" is the sheet as it was.
function bgGpsCardView() { try { return localStorage.getItem('bg_gps_card_view') === 'standard' ? 'standard' : 'tiles'; } catch (e) { return 'tiles'; } }
function bgGpsCardTilesOk(g) {
  try {
    if (!g || typeof bgScStandOk !== 'function' || !bgScStandOk(g)) return false;
    const D0 = (typeof bgScStandDom === 'function') ? bgScStandDom(g) : null;
    return !(D0 && D0.teams.length > 0 && !D0.order.length);
  } catch (e) { return false; }
}
function _bgGpsScSwitchHtml(g) {
  try {
    if (!bgGpsCardTilesOk(g)) return '';
    const TT = (typeof bgT === 'function') ? bgT : (x => x), v = bgGpsCardView();
    return '<div id="gps-sc-viewrow"><button type="button" class="bg-btn bg-btn--ghost bg-btn--sm" id="gps-sc-view" data-view="' + (v === 'tiles' ? 'standard' : 'tiles') + '">' + escapeHtml(TT(v === 'tiles' ? 'Standard' : 'Tiles')) + '</button></div>';
  } catch (e) { return ''; }
}
function _bgGpsScTilesHtml(g) {
  try {
    const M = bgScStandModel(g), code = String(g.code || '');
    if (!_bgScStand.seeded[code]) {   // first look: my own card open, like the Score screen
      let me = null; try { me = (typeof gpsResolveMyId === 'function') ? gpsResolveMyId(g) : null; } catch (e) { me = null; }
      if (me != null && M.rows.some(r => r.id === me)) { _bgScStand.open = {}; _bgScStand.open[me] = 1; _bgScStand.seeded[code] = 1; }
    }
    const h = bgScStandHtml(g, M);
    return h ? '<div id="gps-sc-tiles">' + h + '</div>' : '';
  } catch (e) { return ''; }
}
'''
def patch(path):
    src = io.open(path, encoding='utf-8', newline='').read()
    assert src.count(OLD_V) == 4, (path, 'version', src.count(OLD_V))
    def rep(name, old, new):
        nonlocal src
        c = src.count(old); assert c == 1, (path, name, c)
        src = src.replace(old, new)
    # ---- (1) the switch wording ----
    rep('sw-static', 'id="bg-sc-stand-switch">Classic scorecard</button>', 'id="bg-sc-stand-switch">Standard</button>')
    rep('sw-paint', "sw.textContent = TT(stand ? 'Classic scorecard' : 'New scorecard');", "sw.textContent = TT(stand ? 'Standard' : 'Tiles');")   # was Classic scorecard / New scorecard
    # ---- (2) the tiles' own styles also apply inside the GPS sheet ----
    n = len(re.findall(r'#bg-sc-stand(?= \.bg-ss-| \{)', src)); assert n >= 5, (path, 'css', n)
    src = re.sub(r'#bg-sc-stand(?= \.bg-ss-| \{)', ':is(#bg-sc-stand, #gps-sc-tiles)', src)
    rep('css', "  .bg-ss-card.bg-ss-bb { border-style: dashed; }", "  .bg-ss-card.bg-ss-bb { border-style: dashed; }\n  #gps-sc-viewrow { display: flex; justify-content: flex-end; margin: 0 0 8px; }\n  #gps-sc-viewrow .bg-btn { min-height: 40px; }\n  #gps-sc-tiles { padding-bottom: 6px; }")
    # ---- (2) the GPS sheet ----
    rep('fn', "function _bgGpsScToggleHtml(isT2) {\n  if (!isT2) return '';\n", FN + "function _bgGpsScToggleHtml(isT2) {\n  const _sw = _bgGpsScSwitchHtml(state.game);   // v2102: every standard paint carries the Tiles button\n  if (!isT2) return _sw;\n")
    rep('tog-ret', "  return '<div id=\"gps-sc-scope\" style=\"display:flex;gap:6px;margin-bottom:8px\">'", "  return _sw + '<div id=\"gps-sc-scope\" style=\"display:flex;gap:6px;margin-bottom:8px\">'")
    rep('wire', "function _bgGpsScWire() {\n  const w = document.getElementById('gps-sc-scope');\n",
        "function _bgGpsScWire() {\n"
        "  try {   // v2102: the Standard / Tiles button, and opening a player's tile\n"
        "    const vb = document.getElementById('gps-sc-view');\n"
        "    if (vb) vb.onclick = () => { try { localStorage.setItem('bg_gps_card_view', vb.dataset.view === 'standard' ? 'standard' : 'tiles'); } catch (e) {} try { bgPaintGpsScorecard(); } catch (e) {} };\n"
        "    const tl = document.getElementById('gps-sc-tiles');\n"
        "    if (tl) tl.onclick = (ev) => { try { const tg = ev.target && ev.target.closest ? ev.target.closest('[data-ss-toggle]') : null; if (!tg) return; const id = tg.dataset.ssToggle; _bgScStand.seeded[String((state.game && state.game.code) || '')] = 1; if (_bgScStand.open[id]) delete _bgScStand.open[id]; else _bgScStand.open[id] = 1; bgPaintGpsScorecard(); } catch (e) {} };\n"
        "  } catch (e) {}\n"
        "  const w = document.getElementById('gps-sc-scope');\n")
    rep('paint', "  const tog = _bgGpsScToggleHtml(isT2);\n\n  if (!isT2 || _bgGpsScScope === 'group') {",
        "  const tog = _bgGpsScToggleHtml(isT2);\n"
        "  if (bgGpsCardTilesOk(g) && bgGpsCardView() === 'tiles') {   // v2102: the tiles are the default view\n"
        "    const _th = _bgGpsScTilesHtml(g);\n"
        "    if (_th) { body.innerHTML = _bgGpsScSwitchHtml(g) + _th; _bgGpsScWire(); return; }\n"
        "  }\n\n  if (!isT2 || _bgGpsScScope === 'group') {")
    rep('skins-guard', "    if (_bgGpsScScope !== 'group') return;\n    body.innerHTML = _bgGpsScToggleHtml(true) + buildStackedScorecardHtml(g, fieldSkinMap);",
        "    if (_bgGpsScScope !== 'group') return;\n    if (bgGpsCardTilesOk(g) && bgGpsCardView() === 'tiles') return;   // v2102: never paint the table over the tiles\n    body.innerHTML = _bgGpsScToggleHtml(true) + buildStackedScorecardHtml(g, fieldSkinMap);")
    # ---- (3) Tyler 11:17, Score screen on a phone: "Remove the trophy and the Hole... along with the hole advance
    # buttons"; "Remove all the small text under the Scorecard title"; the switch "the width of the mobile screen and
    # centered"; "Strokes, Units and Quota should all be on one line"; "move the auto advance stuff to the very bottom".
    rep('css-clean', "  #gps-sc-tiles { padding-bottom: 6px; }",
        "  #gps-sc-tiles { padding-bottom: 6px; }\n"
        "  /* v2102: Score screen clean-up */\n"
        "  #prev-hole-recap-section h3, #recap-prev, #recap-next { display: none !important; }\n"
        "  #bg-sc-stand-help { display: none !important; }\n"
        "  .bg-ss-top { display: block; }\n"
        "  #bg-sc-stand-switch { display: flex; width: 100%; min-height: 44px; justify-content: center; text-align: center; }\n"
        "  .bg-ss-tabs { flex-wrap: nowrap; gap: 6px; overflow-x: auto; -webkit-overflow-scrolling: touch; scrollbar-width: none; }\n"
        "  .bg-ss-tabs::-webkit-scrollbar { display: none; }\n"
        "  .bg-ss-tabs .bg-ss-tab { flex: 1 0 auto; white-space: nowrap; justify-content: center; }\n"
        "  @media (max-width: 430px) { :is(#bg-sc-stand, #gps-sc-tiles) .bg-ss-tab { padding-left: 10px; padding-right: 10px; font-size: 14px; } }")
    a = "      <!-- v1826: the auto-advance mode, one tap to cycle. The two buttons above stay\n"
    b = "      <!-- v1184 (Tyler, 8/23): \"When I am on the scoring screen entering in scores,"
    assert src.count(a) == 1 and src.count(b) == 1, (path, 'aa', src.count(a), src.count(b))
    i, j = src.index(a), src.index(b); assert 0 < j - i < 900, (path, 'aa span', j - i)
    blk = src[i:j].rstrip() + "\n"; src = src[:i] + src[j:]
    assert 'id="auto-advance-mode-row"' in blk and blk.count('<div') == blk.count('</div>'), (path, 'aa block')
    blk = blk.replace('justify-content:center;gap:8px;margin-top:8px;', 'justify-content:center;gap:8px;margin-top:18px;')
    end = "        <button class=\"bg-btn bg-btn--danger bg-btn--full\" id=\"btn-delete-round\" style=\"width:100%\">🗑️ Delete round</button>\n      </div>\n"
    rep('aa-bottom', end, end + "      <!-- v2102 (Tyler): the auto-advance setting lives at the very bottom of the Score screen now. -->\n" + blk)

    # one line of tabs: with many games the strip scrolls sideways; the lit tab is always brought into view
    rep('tabs-view', "    box.innerHTML = bgScStandHtml(g, M, D);\n",
        "    box.innerHTML = bgScStandHtml(g, M, D);\n"
        "    try { const _ts = box.querySelector('.bg-ss-tabs'), _on = _ts && _ts.querySelector('.bg-ss-tab.is-on'); if (_ts && _on && _ts.scrollWidth > _ts.clientWidth + 1) { const _l = _on.getBoundingClientRect().left - _ts.getBoundingClientRect().left + _ts.scrollLeft; if (_l < _ts.scrollLeft || _l + _on.offsetWidth > _ts.scrollLeft + _ts.clientWidth) _ts.scrollLeft = Math.max(0, _l - 12); } } catch (e) {}   // v2102\n")

    src = src.replace(OLD_V, NEW_V)
    io.open(path, 'w', encoding='utf-8', newline='').write(src)
    print('patched', path)
for p in ('golf-app.html', 'www/index.html'):
    patch(p)
