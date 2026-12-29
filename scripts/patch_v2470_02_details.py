#!/usr/bin/env python3
"""v2470, part 2 (Tyler 12/29): a tourney's Details shows, per day, the course, the games and the groups with their players. That is it (v2470_details.js). Run after part 1. Safe to run twice."""
import os
JS = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'v2470_details.js'), encoding='utf-8').read()
CSS = """  /* v2470: a tourney's Details */
  .bg-dt-h{margin:0 0 12px}.bg-dt-d{margin-top:8px;background:var(--bg-surface);border:1px solid var(--bg-border);border-radius:14px;box-shadow:0 1px 3px rgba(0,0,0,.08);overflow:hidden}
  .bg-dt-s{display:flex;align-items:center;gap:12px;padding:12px;min-height:44px;box-sizing:border-box}summary.bg-dt-s{list-style:none;cursor:pointer}summary.bg-dt-s::-webkit-details-marker{display:none}
  .bg-dt-m{flex:1 1 auto;min-width:0;display:flex;flex-direction:column;gap:2px;font-size:14px;color:var(--bg-text-muted);overflow-wrap:break-word}.bg-dt-m b{font-size:16px;color:var(--bg-text)}
  .bg-dt-s .t2-grp-caret{flex:0 0 auto;opacity:.6;transition:transform .15s}.bg-dt-d[open] > .bg-dt-s .t2-grp-caret{transform:rotate(180deg)}
  .bg-dt-b{padding:0 12px 12px}.bg-dt-b h3{margin:10px 0 8px;font-size:15px}.bg-dt-b .bg-pot-hs{margin-top:4px}.bg-dt-no{margin:0;font-size:14px;color:var(--bg-text-muted)}
  .bg-dt-g{border:1px solid var(--bg-border);border-radius:12px;padding:10px 12px}.bg-dt-g + .bg-dt-g{margin-top:8px}.bg-dt-gh{display:flex;align-items:center;gap:10px;margin-bottom:10px;font-size:15px}.bg-dt-gh > b{flex:1 1 auto;min-width:0;overflow-wrap:anywhere}.bg-dt-lg{flex:0 0 auto;display:flex}
  .bg-dt-ps{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,128px),1fr));gap:10px}.bg-dt-p{display:flex;align-items:center;gap:8px;min-width:0;font-size:14px;font-weight:600;line-height:1.25}.bg-dt-p > span:last-child{min-width:0;overflow-wrap:break-word}.bg-dt-p .bg-ss-av{width:30px;height:30px;flex:0 0 auto;font-size:11px}
  .bg-dt-tm{display:flex;align-items:center;gap:8px;margin:12px 0 8px;font-size:14px}.bg-dt-gh + .bg-dt-tm,.bg-dt-tm:first-child{margin-top:0}
"""
for f in ['golf-app.html', 'www/index.html']:
    s = open(f, encoding='utf-8').read()
    if 'bgT2DetailsHtml(' in s: print('already applied:', f); continue
    def cut(s, a0, b0, new, lim):
        assert s.count(a0) == 1, (f, a0[:80], s.count(a0)); a = s.index(a0); b = s.index(b0, a); assert b - a < lim, b - a; return s[:a] + new + s[b:]
    s = cut(s, "    let h = '<h2 style=\"margin:0 0 2px\">' + t2esc(t.name) + '</h2>';\n    h += '<div class=\"small-text\" style=\"color:var(--text-muted);margin-bottom:10px\">' + (t2IsGroup(t)", "    h += '<div class=\"actions\" style=\"margin-top:14px\"><button id=\"t2sum-close\"", "    let h = bgT2DetailsHtml(t, players, days, _sGrpByDay, _sMemByGrp);   // v2470\n", 9000)
    a = s.index("async function openT2Summary(t) {"); b = s.index("\n}\n", a); F = s[a:b]
    for o in ["  const od = t2NoSides(t);   // v2460\n", "  const nm = p => t2esc(p ? p.display_name.split(/\\s+/)[0] : '?');\n", "    const pById = {}; players.forEach(p => pById[p.id] = p);\n"]: assert F.count(o) == 1, o; F = F.replace(o, '')
    i = F.index("  const hc = p => ("); F = F[:i] + F[F.index("\n", i) + 1:]
    s = s[:a] + JS + F + s[b:]
    L = s.split('\n'); s = '\n'.join(l for l in L if not (l.startswith('  .bg-t2sum-') or l.startswith('  /* v2263: tournament summary pop-up') or l.startswith('  details.bg-t2sum-day')))
    s = s.replace('.bg-pot-fold > summary .t2-grp-caret,.bg-t2sum-day > summary .t2-grp-caret{', '.bg-pot-fold > summary .t2-grp-caret{').replace('.bg-pot-fold[open] > summary .t2-grp-caret,.bg-t2sum-day[open] > summary .t2-grp-caret{', '.bg-pot-fold[open] > summary .t2-grp-caret{')
    assert s.count("  .t2-day-ctp{margin-top:10px}\n") == 1; s = s.replace("  .t2-day-ctp{margin-top:10px}\n", CSS + "  .t2-day-ctp{margin-top:10px}\n")
    assert 'bg-t2sum' not in s, s[s.index('bg-t2sum') - 80:][:200]
    open(f, 'w', encoding='utf-8').write(s); print('patched', f)
