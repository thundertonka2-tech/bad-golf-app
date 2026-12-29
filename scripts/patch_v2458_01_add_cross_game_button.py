#!/usr/bin/env python3
"""v2458 (Tyler 12/29, on the Score screen's "Cross game with other groups — Match · Nassau · ..." line): "change this to Add a Cross Game, make it a button and keep it in line and good for mobile users". Safe to run twice."""
R = [
 ('/* v2260 mobile QA: 44px tap strip on the tournament "Cross bet with other groups" link (touch only) */\n@media (pointer: coarse) {\n  .bg-xbet-add { display: inline-block; position: relative; }\n  .bg-xbet-add::after { content: ""; position: absolute; left: 0; right: 0; top: 50%; height: 100%; min-height: 44px; transform: translateY(-50%); }\n}\n', 'html .bg-btn.bg-xbet-add { display: flex; align-items: center; justify-content: center; width: 100%; min-height: 48px; margin: 10px 0 12px; }   /* v2458: Add a Cross Game, a plain button with no box around it */\n'),
 ("    const d = document.createElement('div');\n    d.className = 'turn-banner bg-cross-banner';\n    d.innerHTML = '<span role=\"button\" tabindex=\"0\" class=\"bg-xbet-add\" style=\"cursor:pointer;font-weight:600;color:var(--accent)\">Cross game with other groups — Match · Nassau · Stroke play · Quota</span>';   // v2054: the one Cross bets screen\n    banners.appendChild(d);\n    d.querySelector('.bg-xbet-add').onclick = ",
  "    const d = document.createElement('button'); d.type = 'button'; d.className = 'bg-btn bg-btn--ghost bg-btn--full bg-xbet-add'; d.textContent = 'Add a Cross Game';   // v2458\n    banners.appendChild(d);\n    d.onclick = "),
 ("from your own round with <em>Cross game with other groups</em>", "from your own round with <em>Add a Cross Game</em>"),
 # Tyler 12/29: "what is this? This was supposed to be pool game." It is one pool, best team takes it (_t2ComputeFieldCartTeam); the line on the team tile never said so
 ("  const bits = [val > 0 ? bgBkAmt(val) + ' <span>per player</span>' : '<span>no units</span>'];\n  if (k === 'teamLowball') bits",
  "  const bits = [val > 0 ? bgBkAmt(val) + ' <span>per player</span>' : '<span>no units</span>'];\n  if (evt && val > 0) { const inN = L.reduce((s, x) => s + x.team.length, 0); bits.unshift('<b class=\"bg-1t-pool\"><span>Pool</span>' + (many && k !== 'scramble' ? ' ' + bgBkAmt(val * (L.done ? inN : Math.max(inN, Number(cfg._t2fieldCount) || 0))) : '') + '</b>'); if (k !== 'scramble') bits.push('<span>best team takes it</span>'); }   // v2458\n  if (k === 'teamLowball') bits"),
 ("<!--BGVER=v2026.11.2457-->", "<!--BGVER=v2026.11.2458-->"), ("const BG_BUILD = 'v2026.11.2457';", "const BG_BUILD = 'v2026.11.2458';")]
for f in ['golf-app.html', 'www/index.html']:
    s = open(f, encoding='utf-8').read()
    if "d.textContent = 'Add a Cross Game'" in s: print('already applied:', f); continue
    for o, n in R: assert s.count(o) == 1, (f, o[:90], s.count(o)); s = s.replace(o, n)
    open(f, 'w', encoding='utf-8').write(s); print('patched', f)
