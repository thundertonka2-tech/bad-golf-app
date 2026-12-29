#!/usr/bin/env python3
"""v2470 (Tyler 12/29): "Make this just Event page as one button that looks good on mobile." The tourney card's Event page row (title, small text, Open, Share / Make link) is one row button that opens the page,
the same look as Invite all players. No link yet = the organizer's first tap makes it, then opens it. Safe to run twice."""
R = [
 ("""  root.querySelectorAll('.t2wl-share').forEach(b => b.onclick = async (e) => {
    e.stopPropagation();
    const text = (b.dataset.nm || 'Our tournament') + ' \u2014 leaderboard, tee times and photos:\\n' + b.dataset.url;
    try { if (navigator.share) { await navigator.share({ text: text }); return; } } catch (x) { if (x && x.name === 'AbortError') return; }
    try { await navigator.clipboard.writeText(b.dataset.url); showToast('Link copied \u2713'); } catch (x) { showToast(b.dataset.url, 8000); }
  });
""", ""),
 ("if (b.disabled) return; b.disabled = true; b.textContent = 'Making the link\u2026';", "if (b.disabled) return; b.disabled = true; const lb = b.querySelector('span'); if (lb) lb.textContent = 'Making the link\u2026';"),
 ("b.disabled = false; b.textContent = 'Make the web link'; showToast(", "b.disabled = false; if (lb) lb.textContent = 'Event page'; showToast("),
 ("    const box = b.closest('.t2wl'); if (!box) return;\n    const tmp = document.createElement('div'); tmp.innerHTML = bgT2WebLinkStrip(t, !!box.closest('.bg-t2x'));   // v2136\n    const nb = tmp.firstElementChild; if (nb) { box.replaceWith(nb); bgT2WebLinkWire(nb.parentNode || document); }\n    showToast('Web link ready \u2713');",
  "    if (lb) lb.textContent = 'Event page'; b.disabled = false; b.classList.remove('t2wl-make'); b.classList.add('t2wl-open'); b.dataset.url = bgT2WebLinkUrl(t); bgT2WebLinkWire(b.parentNode || document);\n    showToast('Event page ready \u2713'); _bgOpenExternal(b.dataset.url);   // v2470: made, then opened, from the one tap"),
 ("bgT2WebLinkStrip(t, true) +", "bgT2WebLinkStrip(t) +"),
 ("html .bg-btn.t2-row-invite.bg-t2x-row,html[data-btnsys=\"on\"] .bg-btn.t2-row-invite.bg-t2x-row{", "html .bg-btn:is(.t2-row-invite,.t2wl-row).bg-t2x-row,html[data-btnsys=\"on\"] .bg-btn:is(.t2-row-invite,.t2wl-row).bg-t2x-row{"),
 ("<!--BGVER=v2026.11.2469-->", "<!--BGVER=v2026.11.2470-->"), ("const BG_BUILD = 'v2026.11.2469';", "const BG_BUILD = 'v2026.11.2470';")]
FN = """    const E = t2esc; return '<button type="button" class="bg-btn bg-btn--full full bg-t2x-row t2wl-row ' + (url ? 't2wl-open" data-url="' + E(url) : 't2wl-make') + '" data-tid="' + E(String(t.id)) + '">' + bgT2xIco('web') + '<span>Event page</span>' + bgT2xIco('chev', 'bg-t2x-chev') + '</button>';   // v2470: one button
  } catch (e) { return ''; }
}"""
for f in ['golf-app.html', 'www/index.html']:
    s = open(f, encoding='utf-8').read()
    if 't2wl-row' in s: print('already applied:', f); continue
    for o, n in R: assert s.count(o) == 1, (f, o[:100], s.count(o)); s = s.replace(o, n)
    s = s.replace("function bgT2WebLinkStrip(t, tile) {", "function bgT2WebLinkStrip(t) {"); a = s.index("function bgT2WebLinkStrip(t) {"); b = s.index("    _bgT2WebLinkCss();\n", a); c = s.index("\n}\n", b); assert c - b < 4500; s = s[:b] + FN + s[c + 2:]
    a = s.index("  .t2wl.bg-t2x-wl{display:flex;"); b = s.index("  html .t2wl.bg-t2x-wl .bg-btn.t2wl-b,", a); e = s.index("\n", b) + 1; keep = [l for l in s[a:e].split('\n') if l and 't2wl' not in l and 'bg-t2x-wl' not in l]; s = s[:a] + ''.join(l + '\n' for l in keep) + s[e:]
    s = s.replace('  /* v2263: 44px tap targets -- Make link / Open / Share, and Collapse on the tournament card */\n', '  /* v2263: 44px tap targets */\n')
    a = s.index('function _bgT2WebLinkCss() {'); b = s.index('\n}\n', a) + 3; assert b - a < 1500; s = s[:a] + s[b:]
    open(f, 'w', encoding='utf-8').write(s); print('patched', f, keep)
