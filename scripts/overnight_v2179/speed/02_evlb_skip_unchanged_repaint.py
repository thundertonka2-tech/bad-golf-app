#!/usr/bin/env python3
# v2179 overnight QA (speed): the Event Leaderboard repaints its whole body every 15 s while it is open, even when
# nothing changed. On a 24-player / 6-group event that is a ~0.5 s main-thread freeze (4x CPU, phone-like) every
# 15 s while the reader is scrolling. Keep the live refresh (the data is still re-read and re-built), but only
# swap the DOM when what would be painted differs from what is on screen. A forced full repaint still happens at
# least once a minute (every 4th tick) so late-loading photos land, and anything else that repaints the body
# (a group tab tap, an error message) makes the next tick paint again.
import sys, os
root = sys.argv[1] if len(sys.argv) > 1 else '.'
OLD = """    _evlbCache = { raw: _rawRounds, html: html, evPlayers: evPlayers };
    _evlbPaint(_rawRounds, html);
    _evlbWire(evPlayers);
    _evlbPay = _combinedPay || null; _evlbSyncSettle();   // v1731: the live refresh reveals the button the moment the last group finishes"""
NEW = """    _evlbCache = { raw: _rawRounds, html: html, evPlayers: evPlayers };
    // v2179 overnight QA: the 15 s refresh repainted the whole board even when nothing moved (~0.5 s freeze on a phone for
    // a 24-player field, and it reset any tile the reader had open). Same tab + same markup + same cards + the body still
    // ours -> leave the screen alone. A full repaint still runs at least every 4th tick (late photos).
    let _evSig = null;
    try { _evSig = String(_evlbTab || '') + '\\u0001' + html + '\\u0001' + JSON.stringify((_rawRounds || []).map(r => (r && r.data) ? r.data : r)) + '\\u0001' + JSON.stringify(evPlayers || []); } catch (e) { _evSig = null; }
    let _evSame = false;
    try { _evSame = !!(_evSig && body._bgEvlbSig === _evSig && body.firstElementChild && body._bgEvlbNode === body.firstElementChild && (body._bgEvlbSkips || 0) < 3); } catch (e) { _evSame = false; }
    if (_evSame) { body._bgEvlbSkips = (body._bgEvlbSkips || 0) + 1; }
    else {
    _evlbPaint(_rawRounds, html);
    _evlbWire(evPlayers);
    try { body._bgEvlbSig = _evSig; body._bgEvlbNode = body.firstElementChild; body._bgEvlbSkips = 0; } catch (e) {}
    }
    _evlbPay = _combinedPay || null; _evlbSyncSettle();   // v1731: the live refresh reveals the button the moment the last group finishes"""
for rel in ('golf-app.html', 'www/index.html'):
    p = os.path.join(root, rel); src = open(p, encoding='utf-8').read()
    assert src.count(OLD) == 1, (rel, src.count(OLD))
    src = src.replace(OLD, NEW); open(p, 'w', encoding='utf-8').write(src); print('patched', rel)
