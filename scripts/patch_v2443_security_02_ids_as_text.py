#!/usr/bin/env python3
"""v2443 (overnight full test, 12/27): an id written into the page is written as text, like a name is.

A player's id inside a round is not always a made-up code: a scheduled round makes it from the typed name
("sp-" + the name). A name with a quote mark in it (John "Bubba" Smith) cut the player's own buttons in half on the
score screen, the scorecard and the map, and the same went for a course id or an event id that carried one.
Every place that writes an id into a tag ( data-pid="..."  id="val-..."  data-course-id="..."  value="..." ) now
passes it through escAttr(), the app's own helper. For every id in use today (letters, digits, dash, underscore,
space) the page that comes out is byte-for-byte the same as before; only an id with  " < > &  is written differently.

This is ONE mechanical change made at every matching spot (about 144 per file), so it is a pattern, not a list of
anchors. It only touches   attr="' + <something>.id + '"   and   attr="${<something>.id}"   (also with a fixed
prefix such as val-), never a CSS selector, and never anything already inside escAttr( / escapeHtml(.

RUN IT LAST, after every other v2443 patcher (other patchers anchor on the lines as they are now).
Run from the repo root, no arguments:   python3 scripts/patch_v2443_security_02_ids_as_text.py
Safe to run twice: the second run finds nothing left to change and says so.
Test: node qa/qa_v2443_security_text_is_text_every_screen.js golf-app.html
"""
import re
import sys

FILES = ['golf-app.html', 'www/index.html']
ID = r"(?:[A-Za-z_$][\w$]*\.)*(?:[A-Za-z_$][\w$]*[pP]id|[pP]id|id|[A-Za-z_$][\w$]*Id|ID)"
ATTR = r"(?:data-[\w-]+|value|id|for|name|aria-controls|aria-labelledby)"
# attr="prefix' + x.id + 'suffix"      (the look-behind keeps CSS selectors such as [data-pid="' + id + '"] out)
R_CAT = re.compile(r"""(?<=[\s'"`])(""" + ATTR + r"""=\\?"[\w:. -]*)'\s*\+\s*(""" + ID + r""")\s*\+\s*'(?=[\w:. -]*\\?")""")
# attr="prefix${x.id}suffix"           (inside a template string)
R_TPL = re.compile(r"""(?<=[\s'"`])(""" + ATTR + r"""="(?:[\w:. -]|\$\{[^}]*\})*?)\$\{(""" + ID + r""")\}(?=(?:[\w:. -]|\$\{[^}]*\})*")""")


def patch(src):
    # only inside the app's own script (the one that defines escAttr)
    start = src.index('function escAttr(s) {')
    a = src.rfind('<script', 0, start)
    b = src.index('</script>', start)
    head, body, tail = src[:a], src[a:b], src[b:]
    n = [0]

    def cat(m):
        n[0] += 1
        return m.group(1) + "' + escAttr(" + m.group(2) + ") + '"

    def tpl(m):
        n[0] += 1
        return m.group(1) + "${escAttr(" + m.group(2) + ")}"

    body = R_CAT.sub(cat, body)
    for _ in range(6):   # an attribute can hold two ids
        nxt = R_TPL.sub(tpl, body)
        if nxt == body:
            break
        body = nxt
    assert 'escAttr(escAttr(' not in body
    return head + body + tail, n[0]


def main():
    out, counts = {}, {}
    for f in FILES:
        out[f], counts[f] = patch(open(f, encoding='utf-8').read())
    if not any(counts.values()):
        print('patch_v2443_security_02: already applied (nothing left to change)')
        return 0
    assert len(set(counts.values())) == 1, 'the two files differ: %r' % counts
    for f in FILES:
        open(f, 'w', encoding='utf-8').write(out[f])
        print('patched', f, '(%d ids now written as text)' % counts[f])
    return 0


if __name__ == '__main__':
    sys.exit(main())
