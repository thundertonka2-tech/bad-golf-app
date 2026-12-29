#!/usr/bin/env python3
"""v2473 (Tyler 12/29: "I think we need to show the game type here somewhere so it makes more sense"): the leaderboard's Scorecard names the picked day's format under the day buttons (icon, name; a Ryder Cup day also says which format is on which holes), and so does each day on a player's cards. Groups playing different formats on one day each get their own on the group line. Safe to run twice; run after v2472."""
JS = r"""// v2473: what a saved round's day was played as. From its games; the stored format only when no game says it ('singles' is also what a tourney without two sides is saved with, so that one is never guessed).
function bgRoundFmt(r) {
  try {
    const G = (r && r.games) || {}, one = Object.keys(BG_ONE_TEAM).concat('comboScore').find(k => G[k] && G[k].teamMode === '4man');
    if (one) { const three = Number(G[one].teamSize) === 3; return { k: one, l: bgT(one === 'comboScore' ? 'Combo Score' : BG_ONE_TEAM[one]) + ' \u00b7 ' + bgT(three ? 'Teams of 3' : 'Teams of 4'), s: '' }; }
    let f = t2FormatFromGames(G); if (!f || f === 'stroke') { const s = String((r.t2 && r.t2.format) || ''); f = s && s !== 'singles' ? s : f; } if (!f) return null;
    const ik = { rydercup: 'ryderCup', altshot: 'ryderCup', teamquota: 'teamQuota', vegas2: 'vegas', elevens2: 'teamElevens', bestball: G.teamLowball ? 'teamLowball' : 'teamMatch', singles: 'match', teamstableford: 'stableford' }[f] || f;
    const nm = f === 'rydercup' ? 'Ryder Cup' : f === 'altshot' ? 'Alternate shot' : BG_EVP_FMT[f]; if (!nm) return null;
    let s = ''; if (f === 'rydercup' && G.ryderCup) { const n = roundHoles(r) || 18, z = Math.max(1, Math.floor(n / 3)), L = { bestball: 'Best Ball', scramble: 'Scramble', altshot: 'Alternate shot' }, c = G.ryderCup; s = [c.seg1, c.seg2, c.seg3].map(x => bgT(L[x] || '')).filter(Boolean).join(', ') + ' \u00b7 ' + z + ' ' + bgT('holes each'); }
    return { k: ik, l: bgT(nm), s: s };
  } catch (e) { return null; }
}
function bgFmtLineHtml(F, cls) { if (!F) return ''; let ic = ''; try { ic = bgGameIconHas(F.k) ? bgGameIconImg(F.k, 24) : ''; } catch (e) {} return '<div class="bg-fmtl ' + (cls || '') + '">' + (ic ? '<span class="bg-fmtl-i" aria-hidden="true">' + ic + '</span>' : '') + '<span><b>' + escapeHtml(F.l) + '</b>' + (F.s ? '<small>' + escapeHtml(F.s) + '</small>' : '') + '</span></div>'; }
"""
R = [
 ("function bgEvScTiles(lb, raw) {\n", JS + "function bgEvScTiles(lb, raw) {\n"),
 ("    } else if (bar) bar.remove();\n",
  "    } else if (bar) bar.remove();\n    { const old = wrap.querySelector('.bg-evsc-fmt'); if (old) old.remove(); const fs = onDay.map(bgRoundFmt), same = fs[0] && fs.every(f => f && f.l === fs[0].l && f.s === fs[0].s); if (same && bgRbScView() === 'tiles') { const at = (multi && wrap.querySelector('.bg-evsc-days')) || hd; at.insertAdjacentHTML('afterend', bgFmtLineHtml(fs[0], 'bg-evsc-fmt')); } }   // v2473\n"),
 ("    host.innerHTML = onDay.slice().sort(", "    const _fm = onDay.map(r => { const f = bgRoundFmt(r); return f ? f.l : ''; }), _mix = new Set(_fm).size > 1;   // v2473: groups on different formats say their own\n    host.innerHTML = onDay.slice().sort("),
 ("'<div class=\"bg-evsc-gh\">Group ' + t2esc(String(r.t2.group || '?')) + '</div>", "'<div class=\"bg-evsc-gh\">Group ' + t2esc(String(r.t2.group || '?')) + (_mix && bgRoundFmt(r) ? ' \\u00b7 ' + t2esc(bgRoundFmt(r).l) : '') + '</div>"),
 ("(c.course ? '<span>' + E(c.course) + '</span>' : '') + '</div>'\n", "(c.course ? '<span>' + E(c.course) + '</span>' : '') + '</div>' + bgFmtLineHtml(bgRoundFmt(c.g), 'bgpc-fmt') + '\\n'\n"),
 ("  .bg-evsc-gh{", "  .bg-fmtl{display:flex;align-items:center;gap:8px;margin:2px 2px 10px;font-size:15px;color:var(--bg-text)}.bg-fmtl-i{display:inline-flex;flex:0 0 24px}.bg-fmtl b{font-weight:800}.bg-fmtl small{display:block;font-size:13px;font-weight:600;color:var(--bg-text-muted)}.bgpc-fmt{margin:6px 0 4px;font-size:14px}\n  .bg-evsc-gh{"),
]
for f in ['golf-app.html', 'www/index.html']:
    s = open(f, encoding='utf-8').read()
    if 'function bgRoundFmt' in s: print('already applied:', f); continue
    for a, b in R: assert s.count(a) == 1, (f, a[:90], s.count(a)); s = s.replace(a, b)
    assert s.count('v2026.11.2472') == 2; s = s.replace('v2026.11.2472', 'v2026.11.2473')
    open(f, 'w', encoding='utf-8').write(s); print('patched', f)
