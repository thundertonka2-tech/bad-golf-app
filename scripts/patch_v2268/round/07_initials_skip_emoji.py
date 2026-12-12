#!/usr/bin/env python3
"""v2263 round 07 -- a name that starts with an emoji no longer shows a broken initial in its avatar circle.

"🏌️ Émile D'Arcy" drew "�" (half an emoji) in his circle on Home's live tile, the Wolf captain card, the
scorecard tags and everywhere else initials are drawn: the code took the first UTF-16 unit of the name.

One shared helper now does it:
  bgInitialLetter(s) -- the first letter or digit in s, upper-cased ('' when there is none); emoji, symbols,
                        punctuation and spaces are skipped
  bgInitialChar(s)   -- the same, and for a name with no letter at all its first WHOLE character (never half an
                        emoji; never a character that means something in HTML)
displayInitials (which every avatar circle goes through) and the eleven places that worked an initial out by hand
now use it. Ordinary names give exactly what they gave before. Display only.

    python3 07_initials_skip_emoji.py golf-app.html www/index.html
"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from _common import run

HELPER = r"""/* v2263: initials. bgInitialLetter = the first letter or digit of a string, upper-cased ('' if none) -- emoji, symbols,
   punctuation and spaces are skipped, so "🏌️ Émile" gives "É". bgInitialChar = that, or for a string with no letter at
   all its first whole character (a whole emoji, never half of one), or ''. Use these wherever an initial is drawn. */
function bgInitialLetter(s) {
  try {
    s = String(s == null ? '' : s);
    let m = null;
    try { m = s.match(/[\p{L}\p{N}]/u); } catch (e) { m = s.match(/[A-Za-z0-9À-ɏ]/); }
    return m ? m[0].toUpperCase() : '';
  } catch (e) { return ''; }
}
function bgInitialChar(s) {
  try {
    s = String(s == null ? '' : s).trim(); if (!s) return '';
    const L = bgInitialLetter(s); if (L) return L;
    let g = '';
    try { if (typeof Intl !== 'undefined' && Intl.Segmenter) { const it = new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(s)[Symbol.iterator]().next(); g = (it && it.value && it.value.segment) || ''; } } catch (e) { g = ''; }
    if (!g) g = Array.from(s)[0] || '';
    return /[<>&"'`]/.test(g) ? '?' : g;
  } catch (e) { return ''; }
}
"""

EDITS = [
    ("function displayInitials(p) {", HELPER + "function displayInitials(p) {", 'helpers bgInitialLetter / bgInitialChar'),
    ("""  if (f && l) return (f[0] + l[0]).toUpperCase();
  if (f) return f[0].toUpperCase();
  if (p.name) {
    const parts = p.name.trim().split(/\\s+/);
    if (parts.length >= 2) return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
    return (parts[0] || '?')[0].toUpperCase();
  }
  return '?';""",
     """  /* v2263: letters only -- an emoji in front of a name is skipped, never cut in half */
  const _L = bgInitialLetter;
  const _two = s => { const w = String(s || '').trim().split(/\\s+/).filter(x => _L(x)); return w.length >= 2 ? _L(w[0]) + _L(w[w.length - 1]) : (w.length ? _L(w[0]) : ''); };
  if (f && l) { const a = _L(f), b = _L(l); return (a && b) ? a + b : (_two(f + ' ' + l) || bgInitialChar(f + ' ' + l) || '?'); }
  if (f) return _L(f) || bgInitialChar(f) || '?';
  if (p.name) return _two(p.name) || bgInitialChar(p.name) || '?';
  return '?';""",
     'displayInitials uses the helper'),
    ("esc((u.display_name || u.my_player || '?').trim().charAt(0).toUpperCase())",
     "esc(bgInitialChar(u.display_name || u.my_player || '?') || '?')", 'admin users list initial'),
    ("const ini = x => String(x.oppName || '?').charAt(0).toUpperCase();",
     "const ini = x => bgInitialChar(x.oppName || '?') || '?';", 'cross match tag initial'),
    ("const tagOf = ps => ps.map(p => (first(p).charAt(0) || '?').toUpperCase()).join('');",
     "const tagOf = ps => ps.map(p => bgInitialChar(first(p)) || '?').join('');", 'match result line tag'),
    ("return f ? escapeHtml(f.charAt(0).toUpperCase()) : '?'; };   // v2010 (decision 9)",
     "return f ? escapeHtml(bgInitialChar(f) || '?') : '?'; };   // v2010 (decision 9)", 'scorecard match tag initial'),
    ("escapeHtml(String(player.name || '?').slice(0, 1).toUpperCase())",
     "escapeHtml(bgInitialChar(player.name || '?') || '?')", 'handicap card fallback circle'),
    ("escapeHtml(String(a.name || '?').charAt(0).toUpperCase())",
     "escapeHtml(bgInitialChar(a.name || '?') || '?')", 'leaderboard row circle'),
    ("(sp && sp.textContent) || nm.slice(0, 1).toUpperCase();",
     "(sp && sp.textContent) || bgInitialChar(nm) || '?';", 'profile circle fallback'),
    ("const initial = String(p.firstName || p.name || '?').trim().charAt(0).toUpperCase();",
     "const initial = bgInitialChar(p.firstName || p.name || '?') || '?';", 'stats compare circle'),
    ("const ini = (name || '').trim().split(/\\s+/).map(w => w[0] || '').slice(0, 2).join('').toUpperCase() || '?';",
     "const ini = (name || '').trim().split(/\\s+/).map(w => bgInitialLetter(w)).filter(Boolean).slice(0, 2).join('') || bgInitialChar(name) || '?';", 'picker chip initials'),
    ("tag: ps.map(p => String(first(p) || '?').charAt(0).toUpperCase()).join('').slice(0, 4),",
     "tag: ps.map(p => bgInitialChar(first(p) || '?') || '?').slice(0, 4).join(''),", 'match side tag'),
    ("var ini=((pr.first||pr.name||'?').charAt(0)||'?').toUpperCase();",
     "var ini=bgInitialChar(pr.first||pr.name||'?')||'?';", 'tee times pick row circle'),
]

if __name__ == '__main__':
    run(EDITS)
