#!/usr/bin/env python3
"""v2476. Tyler 12/29: "when I went to the trip then itinerary there was no way to go back to where I was." The itinerary fills the screen and its Close button is parked off screen, leaving only the small round X that other code adds. It now has its own Back button, top left, always there; it leaves the trip underneath exactly as it was. Also: "Nothing planned yet" sat outside its card on the two-column page. Safe to run twice."""
R = [
 ('aria-label="Itinerary"><h2>Itinerary</h2><div class="bg-itin-w">', 'aria-label="Itinerary"><div class="bg-itin-h"><button type="button" class="bg-btn bg-btn--ghost bg-itin-bk"><span aria-hidden="true">\\u2039</span><span>Back</span></button><h2>Itinerary</h2></div><div class="bg-itin-w">'),
 ("q('.bg-itin-x').onclick = () => ov.remove(); ov.onclick", "q('.bg-itin-x').onclick = q('.bg-itin-bk').onclick = () => ov.remove(); ov.onclick"),
 ("  html #bg-itin-ov .bg-itin h2{margin:0 !important;padding:8px 16px 14px !important}\n", "  html #bg-itin-ov .bg-itin-h{display:flex;align-items:center;gap:12px;padding:0 64px 10px 16px}   /* v2476: a Back button of its own */\n  html #bg-itin-ov .bg-itin h2{margin:0 !important;padding:0 !important}\n  html #bg-itin-ov .bg-itin-bk{width:auto !important;flex:0 0 auto;min-height:44px !important;margin:0 !important;padding:0 16px 0 12px !important;display:inline-flex;align-items:center;gap:7px;font-size:16px !important;white-space:nowrap}\n  html #bg-itin-ov .bg-itin-bk span:first-child{font-size:24px;line-height:1;margin-top:-3px}\n"),
 ("text(bgT('Nothing planned yet'), W / 2, y + 58,", "text(bgT('Nothing planned yet'), L + CW / 2, y + 58,"),
]
for f in ['golf-app.html', 'www/index.html']:
    s = open(f, encoding='utf-8').read()
    if 'bg-itin-bk' in s: print('already applied:', f); continue
    for a, b in R: assert s.count(a) == 1, (f, a[:100], s.count(a)); s = s.replace(a, b)
    assert s.count('v2026.11.2475') == 2; s = s.replace('v2026.11.2475', 'v2026.11.2476')
    open(f, 'w', encoding='utf-8').write(s); print('patched', f)
