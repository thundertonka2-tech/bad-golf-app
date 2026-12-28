#!/usr/bin/env python3
"""v2443 (overnight full test, 12/27): text and pictures typed by one player always show as plain text / a plain picture.

Found by qa/qa_v2443_security_text_is_text_every_screen.js (every text field of the fake cloud filled with an
awkward string such as  O'Brien "quoted" <tag>, every screen opened):
  1. event pictures: the shared picture list is now read through one filter, so only a real picture
     (our own logo, or a small jpeg/png/webp) is ever handed to a screen
  2. Settings > account card: "You're playing as <name>" shows the name as text
  3. tournament day set-up: the "Move to <team name>" hint on a player chip shows the team name as text

Run from the repo root, no arguments:   python3 scripts/patch_v2443_security_01_text_is_text.py
Applies the same edits to golf-app.html and www/index.html. Safe to run twice (says so and changes nothing).
"""
import sys

FILES = ['golf-app.html', 'www/index.html']
MARK = '/* v2443: only a real picture leaves the shared list */'

EDITS = [
    ('event pictures: one filter',
     "async function getEventImgs() { if (_bgEvCloud) return Object.assign({}, _bgEvCloud); try { const v = await safeGet(KEY_EVENT_IMGS, true); return v ? (JSON.parse(v) || {}) : {}; }",
     MARK + "\n"
     "function _bgEvSafeMap(m) { const o = {}; try { if (m && typeof m === 'object' && !Array.isArray(m)) Object.keys(m).forEach(k => { const u = m[k]; if (u === '' || u === BG_DEFAULT_EVENT_IMG || _bgEvPicOk(u) || _bgEvLink(u)) o[k] = u; }); } catch (e) {} return o; }\n"
     "async function getEventImgs() { if (_bgEvCloud) return Object.assign({}, _bgEvCloud); try { const v = await safeGet(KEY_EVENT_IMGS, true); return v ? _bgEvSafeMap(JSON.parse(v) || {}) : {}; }"),
    ('event pictures: the copy from the cloud',
     "r = await _bgSingletonRead('shared:event-images'), m = r && !r.error && r.data && r.data.data;\n"
     "    if (!m || typeof m !== 'object' || Array.isArray(m)) return null;",
     "r = await _bgSingletonRead('shared:event-images'), m0 = r && !r.error && r.data && r.data.data;\n"
     "    if (!m0 || typeof m0 !== 'object' || Array.isArray(m0)) return null;\n"
     "    const m = _bgEvSafeMap(m0);"),
    ('event pictures: after saving mine',
     "_bgEvCloud = Object.assign({}, m); window._eventImgs = Object.assign({}, m);",
     "_bgEvCloud = _bgEvSafeMap(m); window._eventImgs = _bgEvSafeMap(m);"),
    ('account card: my name as text',
     "playing as <strong>' + me + '</strong>",
     "playing as <strong>' + escapeHtml(me) + '</strong>"),
    ('day set-up: team name hint as text',
     "data-to=\"' + dest + '\" title=\"' + title + '\"",
     "data-to=\"' + dest + '\" title=\"' + t2esc(title) + '\""),
]


def main():
    srcs = {f: open(f, encoding='utf-8').read() for f in FILES}
    if all(MARK in s for s in srcs.values()):
        print('patch_v2443_security_01: already applied to both files - nothing changed')
        return 0
    if any(MARK in s for s in srcs.values()):
        print('patch_v2443_security_01: applied to ONE file only - fix by hand'); return 1
    for f, src in srcs.items():
        for name, old, new in EDITS:
            assert src.count(old) == 1, '%s: "%s" anchor found %d times (need 1)' % (f, name, src.count(old))
            src = src.replace(old, new)
        srcs[f] = src
    for f, src in srcs.items():
        open(f, 'w', encoding='utf-8').write(src)
        print('patched', f, '(%d edits)' % len(EDITS))
    return 0


if __name__ == '__main__':
    sys.exit(main())
