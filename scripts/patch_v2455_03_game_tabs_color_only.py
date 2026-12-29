#!/usr/bin/env python3
"""v2455 (Tyler 12/29, on the game tabs: "remove the boxes and circles here and just make them defined by color. The extra boxes and borders make it harder to read" / "do the same thing on all of them,
color coded instead of filled or a circle"). Every game tab: green = won / good, gold = best, red (orange in dark) = lost / behind, grey = nothing. The banker / a thrown hammer: the score under the
figure is gold. The Scores card keeps its circles and squares. Run after patch_v2455_02. Safe to run twice."""
S, E = "  .bg-gc-c { position: relative; display: flex; flex-direction: column;", "  .bg-gc-t { display: flex; flex-direction: column;"
CSS = """  /* v2455: colour only, nothing drawn round a figure */
  .bg-gc { --gc-gold: #8a5a00; } :root[data-theme="dark"] .bg-gc { --gc-gold: #fbbf24; }
  .bg-gc-c { position: relative; display: flex; flex-direction: column; align-items: center; justify-content: center; min-height: 50px; color: var(--bg-text); line-height: 1; font-variant-numeric: tabular-nums; } .bg-gc-c > span { font-size: 20px; font-weight: 800; white-space: nowrap; } .bg-gc-c small { margin-top: 5px; font-size: 12px; font-weight: 600; color: var(--bg-text-muted); } .bg-gc-c[data-st]::after { content: attr(data-st); position: absolute; top: 1px; right: 0; font-size: 18px; line-height: .6; letter-spacing: -2px; color: var(--bg-text); }
  .bg-gc-c.z { font-size: 19px; } .bg-gc-c.two > span, .bg-gc-c.mt > span { font-size: 18px; letter-spacing: -.03em; } .bg-gc-c.sm > span { font-size: 16px; letter-spacing: -.05em; } .bg-gc-c.xs > span { font-size: 12.5px; letter-spacing: -.05em; }
  .bg-gc-c.z, .bg-gc-c:is(.z, .no) > span, .bg-gc-k.z { color: var(--bg-text-muted); font-weight: 600; } .bg-gc-c.no > span { text-decoration: line-through; } .bg-gc-c.up > span, .bg-gc-k.up { color: var(--score-good); } .bg-gc-c.dn > span, .bg-gc-k.dn { color: var(--score-bad); } .bg-gc-c:is(.big, .ask) > span, .bg-gc-c.ring small, .bg-gc-k:is(.big, .ask, .ring) { color: var(--gc-gold); } .bg-gc-c.ring small { font-weight: 800; }
"""
R = [("  .bg-gc-key { display: flex; flex-wrap: wrap; gap: 6px 14px; padding: 0 4px; font-size: 13px; color: var(--bg-text-muted); } .bg-gc-key > span { display: inline-flex; align-items: center; gap: 6px; }", "  .bg-gc-key { display: flex; flex-wrap: wrap; gap: 6px 16px; padding: 0 4px; font-size: 14px; color: var(--bg-text-muted); } .bg-gc-key > span { display: inline-flex; align-items: center; gap: 6px; } .bg-gc-k { font-weight: 800; color: var(--bg-text); } .bg-gc-k.no { font-weight: 600; color: var(--bg-text-muted); text-decoration: line-through; }"),
 (" .bg-gc-key i.bg-gc-c { flex: 0 0 auto; width: 16px; height: 16px; min-height: 0; } .bg-gc-key i.bg-gc-c.z { border: 0; background: color-mix(in srgb, var(--bg-text-muted) 45%, transparent); }", ""),
 (".bg-gc-c > span { font-size: 18px; } .bg-gc-c.two > span { font-size: 15px; } .bg-gc-c.mt > span { font-size: 13px; } .bg-gc-c.sm > span { font-size: 12px; } .bg-gc-c.xs > span { font-size: 9.5px; }", ".bg-gc-c.two > span, .bg-gc-c.mt > span { font-size: 17px; } .bg-gc-c.sm > span { font-size: 14.5px; } .bg-gc-c.xs > span { font-size: 11.5px; }"),
 (".bg-gc-c > span { width: 22px; height: 22px; font-size: 15px; } .bg-gc-c.two > span { font-size: 12px; } .bg-gc-c.mt > span { font-size: 11px; } .bg-gc-c.sm > span { font-size: 10px; border-width: 1.5px; } .bg-gc-c.xs > span { font-size: 8.5px; border-width: 1px; }", ".bg-gc-c > span { font-size: 17px; } .bg-gc-c.two > span, .bg-gc-c.mt > span { font-size: 14.5px; } .bg-gc-c.sm > span { font-size: 11.5px; } .bg-gc-c.xs > span { font-size: 9px; }"),
 ("'<span><i class=\"bg-gc-c ' + k[0] + '\"></i>' + E(k[1]) + '</span>'", "'<span class=\"bg-gc-k ' + (k[0] === 'z' && /^0\\u2013/.test(k[1]) ? '' : k[0]) + '\">' + E(k[1]) + '</span>'"),
 ("T('Was the banker') : T('Hammer was thrown')]", "T('Score in gold: was the banker') : T('Score in gold: hammer was thrown')]")]
for f in ['golf-app.html', 'www/index.html']:
    s = open(f, encoding='utf-8').read()
    if '--gc-gold' in s: print('already applied:', f); continue
    assert s.count(S) == 1 and s.count(E) == 1; s = s[:s.index(S)] + CSS + s[s.index(E):]
    for o, n in R: assert s.count(o) == 1, (f, o[:70], s.count(o)); s = s.replace(o, n)
    open(f, 'w', encoding='utf-8').write(s); print('patched', f)
