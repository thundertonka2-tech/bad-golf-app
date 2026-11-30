#!/usr/bin/env python3
# v2120 (Tyler 11/30 12:50, Score screen Games screenshot): "we need to add back to the map button to the bottom here so
# when they click the bubble on the gps to go to a certain game tile they can quickly get back."
# A full-width "Back to map" button under the game tiles on the Score screen, shown only when the player came from
# the GPS map (state._gpsReturn). Same action as the top "Back to GPS" button (returnFromGps). Every GPS bubble that
# lands on a game tile now stamps the return, Long Putt / Long Drive included.
import sys
OLD_V, NEW_V = 'v2026.11.2119', 'v2026.11.2120'
def patch(path):
    src = open(path, encoding='utf-8').read()
    def rep(name, old, new, n=1):
        nonlocal src
        c = src.count(old)
        assert c == n, (path, name, c)
        src = src.replace(old, new)
    rep('html', '        <div id="score-game-tiles"></div>\n      </div>\n',
        '        <div id="score-game-tiles"></div>\n        <div id="bg-gt-backmap-wrap" class="bg-gt-backmap-wrap" hidden><button type="button" class="bg-btn bg-btn--primary bg-btn--full" id="bg-gt-backmap" onclick="try{returnFromGps()}catch(e){}">← Back to map</button></div>\n      </div>\n')
    rep('css', "  .bg-pot-tile .bg-pot-sep { display: none; }\n", "  .bg-pot-tile .bg-pot-sep { display: none; }\n  .bg-gt-backmap-wrap { margin-top: 12px; }\n  .bg-gt-backmap-wrap[hidden] { display: none; }\n  .bg-gt-backmap-wrap .bg-btn { display: block; width: 100%; min-height: 48px; }\n")
    rep('sync', "    if (_gv) _gv.textContent = (state._gpsReturn != null) ? '\U0001F6F0️ Back to GPS' : '\U0001F6F0️ GPS';\n  } catch (e) {}\n",
        "    if (_gv) _gv.textContent = (state._gpsReturn != null) ? '\U0001F6F0️ Back to GPS' : '\U0001F6F0️ GPS';\n  } catch (e) {}\n  try { bgGtBackMapSync(); } catch (e) {}   // v2120\n")
    rep('go', "function bgGoGameTile(rx) {\n  try {\n    _bgGT.want = rx; _bgGT.wantReady = false;\n",
        "function bgGtBackMapSync() { try { const w = document.getElementById('bg-gt-backmap-wrap'); if (w) w.hidden = !(state && state._gpsReturn != null && state.game && !state.viewOnlyMode); } catch (e) {} }\n"
        "function bgGoGameTile(rx) {\n  try {\n    try { if (state._gpsReturn == null) state._gpsReturn = (state.game && state.currentHole != null) ? state.currentHole : true; } catch (e0) {}   // v2120: every bubble can get back\n    _bgGT.want = rx; _bgGT.wantReady = false;\n")
    rep('go2', "    setTimeout(function () { try { bgGtScoreRefresh(true); } catch (e) {} }, 30);\n  } catch (e) {}\n}\ntry { window.bgGtModel = bgGtModel;",
        "    setTimeout(function () { try { bgGtScoreRefresh(true); } catch (e) {} try { bgGtBackMapSync(); } catch (e) {} }, 30);\n  } catch (e) {}\n}\ntry { window.bgGtModel = bgGtModel;")
    assert src.count(OLD_V) == 4, (path, 'ver', src.count(OLD_V))
    src = src.replace(OLD_V, NEW_V)
    open(path, 'w', encoding='utf-8').write(src); print('patched', path)
for f in (sys.argv[1:] or ['golf-app.html', 'www/index.html']):
    patch(f)
