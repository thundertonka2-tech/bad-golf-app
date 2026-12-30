#!/usr/bin/env python3
"""v2478, part 5 (Tyler 12/30, two screenshots). (a) "can we add an event page button here": the tourney's details card on Home gets the same Event page row the tourney card has.
(b) "move that [View listing] button to the tile of where we are staying": on the itinerary it sits in that stay's own tile, not in the bar at the top. The picture that is texted or saved has no gap for it. Safe to run twice."""
R = [
 ("  try { _bgT2DetGames(ev, d, t.playersList.map(p => p.name), canRun); } catch (e) {}\n  try { _bgT2DetHcps(ev, d); } catch (e) {}\n",
  """  const _evRow = () => { try {   // v2478: the Event page, under the start button
    const S = document.querySelector('#bg-rd-ov .bg-rd-sheet'); if (!S) return; S.querySelectorAll('.t2wl-row').forEach(b => b.remove()); const h = bgT2WebLinkStrip(ev), at = S.querySelector('.bg-rd-start, .bg-rd-note') || S.querySelector('.bg-rd-rows'); if (!h || !at) return;
    at.insertAdjacentHTML('afterend', h); const b = at.nextElementSibling; b.style.marginTop = '10px'; bgT2WebLinkWire(S);
  } catch (e) {} };
  _evRow();
  try { _bgT2DetGames(ev, d, t.playersList.map(p => p.name), canRun); } catch (e) {}
  try { _bgT2DetHcps(ev, d); } catch (e) {}
"""),
 ("ev.settings = full.settings; _bgT2DetGames(ev, d, _names, canRun);", "ev.settings = full.settings; _evRow(); _bgT2DetGames(ev, d, _names, canRun);"),
 ("async function _bgTxItinCanvas(D, wide) {", "async function _bgTxItinCanvas(D, wide, gap) {   // v2478: gap = room kept in a stay's tile for its View listing button (on screen only); where it goes is in canvas.bgStays\n  const SB = [];"),
 ("fp: s.kind === 'own' ? '' : (s.floor_plan || ''), floor: '',", "fp: s.kind === 'own' ? '' : (s.floor_plan || ''), floor: '', link: _bgTxSafeUrl(s.link),"),
 ("ad = wrap(s.address, 24, 500, CW - 150, 2), h = 40 + 36 + (s.dates || s.note ? 34 : 0) + ad.length * 32 + 6;", "ad = wrap(s.address, 24, 500, CW - 150, 2), gp = gap && s.link ? gap : 0, h = 40 + 36 + (s.dates || s.note ? 34 : 0) + ad.length * 32 + 6 + gp; if (gp && !dry) SB.push({ x: (L + 114) / W, y: y + h - gp - 4, link: s.link });"),
 ("c.fillStyle = '#f3f6fb'; c.fillRect(0, 0, W, H); dry = false; body(); return cv;", "c.fillStyle = '#f3f6fb'; c.fillRect(0, 0, W, H); dry = false; body(); SB.forEach(b => { b.y /= H; }); cv.bgStays = SB; return cv;"),
 (""" + _bgTxStays(id).filter(s => _bgTxSafeUrl(s.link)).map((s, i, a) => _bgTxLinkBtn(s.link, 'bg-btn--full', a.length > 1 ? (s.name || 'Lodging') : '')).join('') /* v2388 */ + '<button""", """ + '<button"""),
 ("""ov.querySelector('.bg-itin-p').appendChild(lab(cv)); document.body.appendChild(ov);
  const q = s => ov.querySelector(s);""", """const links = _bgTxStays(id).some(s => _bgTxSafeUrl(s.link)), gapOf = W => links ? Math.ceil(56 * W / Math.max(280, W === 720 ? Math.min(480, window.innerWidth) : window.innerWidth)) : 0;
  if (links) { try { const c2 = await _bgTxItinCanvas(D, 0, gapOf(720)); cv.width = cv.height = 0; cv = c2; } catch (e) {} }   // v2478: the one on screen has room for the button; the one that is texted is already made
  ov.querySelector('.bg-itin-p').appendChild(lab(cv)); document.body.appendChild(ov);
  // v2478 (Tyler 12/30): View listing sits in its own stay's tile and moves with the page
  const box = ov.querySelector('.bg-itin-p'); let now = cv, ro = null; box.style.position = 'relative'; const place = () => { if (now) box.querySelectorAll('.bg-itin-l').forEach((a, i) => { const b = (now.bgStays || [])[i]; if (!b) return; a.style.left = (now.offsetLeft + b.x * now.offsetWidth) + 'px'; a.style.top = (now.offsetTop + b.y * now.offsetHeight) + 'px'; }); };
  const seat = c => { now = c; box.querySelectorAll('.bg-itin-l').forEach(a => a.remove()); box.insertAdjacentHTML('beforeend', (c.bgStays || []).map(b => _bgTxLinkBtn(b.link, 'bg-btn--sm bg-itin-l')).join('')); place(); try { if (ro) ro.disconnect(); ro = new ResizeObserver(place); ro.observe(c); } catch (e) {} }; seat(cv);
  const q = s => ov.querySelector(s);"""),
 ("made[k] = lab(await _bgTxItinCanvas(D, k)); } zm(made[k]); on = k; }", "made[k] = lab(await _bgTxItinCanvas(D, k, gapOf(k))); } zm(made[k]); seat(made[k]); on = k; }"),
 (".bg-itin-p canvas{max-width:none !important}\n", ".bg-itin-p canvas{max-width:none !important}\nhtml #bg-itin-ov .bg-itin-p .bg-itin-l{position:absolute;width:auto !important;min-height:44px !important;height:44px !important;margin:0 !important;padding:0 16px !important;display:inline-flex;align-items:center;gap:7px;white-space:nowrap;font-size:15px !important;font-weight:700;background:#1d5fd0 !important;color:#fff !important;border:0 !important;border-radius:12px !important;text-decoration:none}\n"),
]
for f in ['golf-app.html', 'www/index.html']:
    s = open(f, encoding='utf-8', newline='').read()
    if 'const seat = c => { now = c;' in s: print('already applied:', f); continue
    for a, b in R: assert s.count(a) == 1, (f, a[:120], s.count(a)); s = s.replace(a, b)
    open(f, 'w', encoding='utf-8', newline='').write(s); print('patched', f)
