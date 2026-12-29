#!/usr/bin/env python3
"""v2473, part 4. Tyler 12/29: "we need to add a tv board tile right under the event page, make it look like the event page tile". The tournament card gets a TV board row under Event page, same tile; a tap opens the board in the app. Not shown while a quick-setup event's links are locked. Run after v2473c. Safe to run twice."""
R = [
 ("bg-btn:is(.t2-row-invite,.t2wl-row).bg-t2x-row", "bg-btn:is(.t2-row-invite,.t2wl-row,.t2tv-row).bg-t2x-row", 2),
 ("const BG_T2X_ICO = {\n", "const BG_T2X_ICO = {\n  tv: '<rect x=\"3\" y=\"5\" width=\"18\" height=\"12\" rx=\"2\"/><path d=\"M8 21h8M12 17v4\"/>',\n", 1),
 ("      bgT2WebLinkStrip(t) +   // v1867", "      bgT2WebLinkStrip(t) + bgT2TvRowHtml(t) +   // v2473: TV board right under it // v1867", 1),
 ("function bgT2WebLinkStrip(t) {\n", "// v2473: the TV board, a row like Event page's. Opens in the app; its own Share TV link button is on the board.\nfunction bgT2TvRowHtml(t) {\n  try { if (!t || !t.id || bgT2LinksLocked(t)) return ''; return '<button type=\"button\" class=\"bg-btn bg-btn--full full bg-t2x-row t2tv-row\" data-tid=\"' + t2esc(String(t.id)) + '\">' + bgT2xIco('tv') + '<span>TV board</span>' + bgT2xIco('chev', 'bg-t2x-chev') + '</button>'; } catch (e) { return ''; }\n}\nfunction bgT2WebLinkStrip(t) {\n", 1),
 ("  try { bgT2WebLinkWire(document.getElementById('t2-list')); } catch (e) {}   // v1867\n", "  try { bgT2WebLinkWire(document.getElementById('t2-list')); } catch (e) {}   // v1867\n  document.querySelectorAll('#t2-list .t2tv-row').forEach(b => b.onclick = e => { e.stopPropagation(); const t = _byId[b.dataset.tid]; if (t) bgTvOpen({ t: t }); });   // v2473\n", 1),
]
for f in ['golf-app.html', 'www/index.html']:
    s = open(f, encoding='utf-8').read()
    if 'function bgT2TvRowHtml' in s: print('already applied:', f); continue
    for a, b, n in R: assert s.count(a) == n, (f, a[:90], s.count(a)); s = s.replace(a, b)
    open(f, 'w', encoding='utf-8').write(s); print('patched', f)
