#!/usr/bin/env python3
"""v2179 overnight QA (code review): stored XSS -- raw player names painted with innerHTML.
Player names arrive from OTHER phones (shared round blob / cloud profiles); displayFull/displayFirst strip <>,
but a few Banker paths printed p.name raw:
  * Score screen banker banner ("Banker: <name>" and "default rotation: <name>")
  * Board / game tile banker hole card matchup rows (m.player = raw p.name)
  * Board Vegas + Dynamic Vegas hole rows (flipNote = raw team names)
Repro: a player named  <img src=x onerror=alert(1)>  in a Banker round -> runs on every co-scorer's phone.
Usage: python3 02_xss_banker_names.py <repo-root>"""
import sys, os
ROOT = sys.argv[1]
EDITS = [
    ("If everyone passes, default rotation: <strong>${banker ? banker.name : '—'}</strong></div>",
     "If everyone passes, default rotation: <strong>${banker ? escapeHtml(banker.name) /* v2179 overnight QA: escape (stored XSS) */ : '—'}</strong></div>"),
    ("<div style=\"flex:1\"><strong>Banker:</strong> ${banker ? banker.name : '—'}",
     "<div style=\"flex:1\"><strong>Banker:</strong> ${banker ? escapeHtml(banker.name) /* v2179 overnight QA: escape (stored XSS) */ : '—'}"),
    ("<span class=\"banker-matchup-name\">${m.player}</span>",
     "<span class=\"banker-matchup-name\">${escapeHtml(m.player) /* v2179 overnight QA: escape (stored XSS) */}</span>"),
    # Vegas / Dynamic Vegas board rows: flipNote is built from raw p.name ("Kevin & Tyler birdied - flipped")
    ("div.innerHTML += `<div class=\"sub\">H${r.hole}: ${r.aScore} vs ${r.bScore} → ${winnerStr}${multStr}${notes ? ' · ' + notes : ''}</div>`;",
     "div.innerHTML += `<div class=\"sub\">H${r.hole}: ${r.aScore} vs ${r.bScore} → ${winnerStr}${multStr}${notes ? ' · ' + escapeHtml(notes) : ''}</div>`;   // v2179 overnight QA: flipNote carries raw names (stored XSS)"),
    ("(${r.bScore}) → ${winnerStr}${multStr}${notes ? ' · ' + notes : ''}</div>`;",
     "(${r.bScore}) → ${winnerStr}${multStr}${notes ? ' · ' + escapeHtml(notes) : ''}</div>`;   // v2179 overnight QA: flipNote carries raw names (stored XSS)"),
]
for rel in ('golf-app.html', 'www/index.html'):
    p = os.path.join(ROOT, rel)
    src = open(p, encoding='utf-8').read()
    for old, new in EDITS:
        assert src.count(old) == 1, (rel, old[:80], src.count(old))
        src = src.replace(old, new)
    open(p, 'w', encoding='utf-8').write(src)
    print('patched', rel)
