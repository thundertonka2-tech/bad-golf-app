#!/usr/bin/env python3
"""v2465: the TV board's side window shows each group's team by its own name and logo, with its score. See v2465_tv_teams.js; the server's bg_tv_board now sends groupTeam and teamSize. Also: a tap beside a trip form no longer closes it. Safe to run twice."""
import os
JS = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'v2465_tv_teams.js'), encoding='utf-8').read()
R = [
 ("function _bgTvIsWide() {", JS + "function _bgTvIsWide() {"),
 ("    pts = _bgTvPointsCols(_T, data.rounds || []); cards =", "    pts = _bgTvTeamCols(_T, data.rounds || []).concat(_bgTvPointsCols(_T, data.rounds || [])); cards ="),
 ("pts.map(c => c.key === 'quota' ? 'Quota' : 'Stableford'));", "pts.filter(c => c.key !== 'team').map(c => c.key === 'quota' ? 'Quota' : 'Stableford'));"),
 ("    + S + '.bgtv-pools{display:grid;", "    + S + '.bgtv-tl,' + S + '.bgtv-tb{flex:0 0 auto;display:flex;align-items:center;justify-content:center;width:3.2em;height:3.2em}' + S + '.bgtv-tl > *,' + S + '.bgtv-tl img,' + S + '.bgtv-tl svg{width:3.2em !important;height:3.2em !important;object-fit:contain}' + S + '.bgtv-tb{flex-wrap:wrap}' + S + '.bgtv-tb .bgtv-av{width:1.5em !important;height:1.5em !important;margin:0 -.12em !important}'\n    + S + '.bgtv-pools{display:grid;"),
 (".bgtv-slide .bgtv-ptcol .ln:nth-child(n+7):not(.win){display:none}'", ".bgtv-slide .bgtv-ptcol:not(.bgtv-tm) .ln:nth-child(n+7):not(.win){display:none}'"),
 ("#bgtv .bgtv-body .bgtv-ptcol .ln:nth-child(n+11)", "#bgtv .bgtv-body .bgtv-ptcol:not(.bgtv-tm) .ln:nth-child(n+11)"),
 # Tyler 12/29: "i was adding flight and click on a differnt part of the screen and whole screen went away"
 ("    ov.addEventListener('click', e => { if (e.target === ov) bgTxClose(); });", "    ov.addEventListener('click', e => { if (e.target === ov && !ov.querySelector('.bgtx-bk,textarea,select,input:not([type=hidden]):not([type=checkbox])')) bgTxClose(); });   // v2465: a tap beside a screen you are filling in, or one opened from the trip, does nothing; the X, Back and Cancel leave it"),
 ("<!--BGVER=v2026.11.2464-->", "<!--BGVER=v2026.11.2465-->"), ("const BG_BUILD = 'v2026.11.2464';", "const BG_BUILD = 'v2026.11.2465';")]
for f in ['golf-app.html', 'www/index.html']:
    s = open(f, encoding='utf-8').read()
    if 'function _bgTvTeamCols(' in s: print('already applied:', f); continue
    for o, n in R: assert s.count(o) == 1, (f, o[:100], s.count(o)); s = s.replace(o, n)
    open(f, 'w', encoding='utf-8').write(s); print('patched', f)
