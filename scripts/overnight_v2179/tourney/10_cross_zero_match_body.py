# v2179 overnight QA (tourney) 10: a finished $0 cross Match tile opened to "Nothing to show yet." under a header that
# already said "Heath won (6&4)" -- a $0 bet has no units rows, so the body was empty. It now says the result and that no
# units ride on it ("Heath won (6&4) · no units on this bet"), the wording the $0 group Quota tile uses.
import sys, os
def apply(edits, name):
    root = sys.argv[1] if len(sys.argv) > 1 else '.'
    for rel in ('golf-app.html', 'www/index.html'):
        p = os.path.join(root, rel)
        src = open(p, encoding='utf-8').read()
        for old, new in edits:
            assert src.count(old) == 1, '%s: %s expected exactly 1 match, got %d for: %s' % (name, rel, src.count(old), old[:140])
            src = src.replace(old, new)
        open(p, 'w', encoding='utf-8').write(src)
    print('OK ' + name)
apply([(
"pill: _t2CrossMatchLine(m, L), rows: unitRows([m.aKey, m.bKey], matchNet(m), !m.settled, m.value) });",
"pill: _t2CrossMatchLine(m, L), rows: (function () { const _ur = unitRows([m.aKey, m.bKey], matchNet(m), !m.settled, m.value); if (_ur.length || Number(m.value) > 0 || m.notStarted) return _ur; let _ln = ''; try { _ln = String(_t2CrossMatchLine(m, L) || ''); } catch (e) {} return _ln ? [{ t: 'html', html: '<span class=\"bg-gt-muted\">' + E(_ln + ' \\u00b7 ' + TT('no units on this bet')) + '</span>' }] : _ur; })() });   // v2179 overnight QA: a $0 match says its result in the body too"
)], '10_cross_zero_match_body')
