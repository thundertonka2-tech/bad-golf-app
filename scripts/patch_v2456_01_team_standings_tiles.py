#!/usr/bin/env python3
"""v2456 (Tyler 12/29, on "Team standings - Day 1": "This should use our team logos or player bubbles like everything else"). One tile per team, the same row the player standings use: place, the team's logo
(or its players' bubbles), its name (or Group 1), the players, quota / points / thru, the score big. Order, places and figures are unchanged. Safe to run twice."""
A = "      ds.teams.forEach((tm, i) => {\n        const score = ds.points\n"
NEW = r'''      ds.teams.forEach((tm, i) => {
        const pl = (tm.pl && tm.pl.length) ? tm.pl : String(tm.name || '').split(', ').filter(Boolean).map(x => ({ name: x })), qt = tm.T && tm.T.qt, d0 = tm.parTotal != null ? tm.total - tm.parTotal : null;
        const av = tm.logo ? '<span class="bg-tst-lg">' + tm.logo + '</span>' : '<span class="bg-tst-av">' + pl.slice(0, 4).map(p => { try { return bgAvCircleHtml(p, 'bg-ss-av bg-gt-av', 'bg-ss-av-photo'); } catch (e) { return ''; } }).join('') + '</span>';
        const sub = [qt ? '<span>Quota</span> ' + qt.quota + ' \u00b7 ' + qt.pts + ' <span>pts</span>' : '', tm.thru == null ? '' : (tm.T && tm.T.fin) ? '<span>Finished</span>' : '<span>Thru ' + tm.thru + '</span>', tm.tb ? '<span>' + escapeHtml(_sT('next ball')) + '</span>' : ''].filter(Boolean).join(' \u00b7 ');
        const big = ds.points ? (tm.total > 0 ? '+' + tm.total : tm.total < 0 ? '\u2212' + (-tm.total) : '0') : String(tm.total);
        html += '<div class="bg-fs-row bg-fst-row bg-tst" data-group="' + escapeHtml(String(tm.group)) + '"><span class="bg-et-pos">' + (tm.place || (i + 1)) + '</span>' + av
          + '<div class="bg-fs-main"><strong' + (tm.own ? ' data-noi18n' : '') + '>' + (tm.own ? escapeHtml(tm.own) : 'Group ' + escapeHtml(String(tm.group))) + '</strong><div class="small-text" data-noi18n>' + pl.map(p => '<span class="bg-tst-n">' + escapeHtml(p.name || '') + '</span>').join(', ') + '</div>' + (sub ? '<div class="small-text">' + sub + '</div>' : '') + '</div>'
          + '<span class="bg-fst-big"><span class="bg-fs-amt">' + big + '</span><small>' + (ds.points ? '<span>pts</span>' : d0 != null ? _evFmtTp(d0) : '') + '</small></span></div>';
      });
'''
CSS_AT = "  .bg-fst-row.is-wd { opacity: .7; }\n"
CSS = "  .bg-tst-lg { flex: 0 0 auto; display: flex; width: 48px; height: 48px; } .bg-tst-lg > * { width: 100% !important; height: 100% !important; } .bg-tst-av { flex: 0 0 auto; display: grid; grid-template-columns: repeat(2, 24px); gap: 0; justify-items: center; } .bg-tst .bg-tst-av .bg-gt-av { width: 27px; height: 27px; font-size: 10.5px; box-shadow: 0 0 0 2px var(--bg-surface); } .bg-tst-av > :last-child:nth-child(odd):not(:first-child) { grid-column: 1 / -1; margin-top: -4px; } .bg-tst-n { white-space: nowrap; display: inline-block; max-width: 100%; overflow: hidden; text-overflow: ellipsis; vertical-align: bottom; } .bg-tst .bg-fs-main { min-width: 0; }   /* v2456 */\n"
R = [("T: _T1 }; } }\n", "T: _T1, pl: _T1.team }; } }\n"),
 ("name: r.result.teamName }; label = 'Combo Score'; }", "name: r.result.teamName, pl: (g.games.comboScore.teamA || []).map(id => g.players.find(p => p.id === id)).filter(Boolean) }; label = 'Combo Score'; }"),
 ("Object.assign({ group: grp, own: bgGroupTeamName(t, g.t2 && g.t2.groupId) }, entry)", "Object.assign({ group: grp, own: bgGroupTeamName(t, g.t2 && g.t2.groupId), logo: bgGroupTeamLogo(t, g.t2 && g.t2.groupId, 48) }, entry)"),
 ("vs the field</span></h3><div style=\"font-size:13px\">';\n      ds.teams.forEach", "vs the field</span></h3><div class=\"bg-fst-list\">';\n      ds.teams.forEach"),
 (CSS_AT, CSS_AT + CSS), ("<!--BGVER=v2026.11.2455-->", "<!--BGVER=v2026.11.2456-->"), ("const BG_BUILD = 'v2026.11.2455';", "const BG_BUILD = 'v2026.11.2456';")]
for f in ['golf-app.html', 'www/index.html']:
    s = open(f, encoding='utf-8').read()
    if 'bg-tst-av' in s: print('already applied:', f); continue
    for o, n in R: assert s.count(o) == 1, (f, o[:70], s.count(o)); s = s.replace(o, n)
    assert s.count(A) == 1; a = s.index(A); b = s.index("      });\n", a) + 10; s = s[:a] + NEW + s[b:]
    open(f, 'w', encoding='utf-8').write(s); print('patched', f)
