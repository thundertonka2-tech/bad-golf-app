// qa_v2260_section_headers_tap.js -- fold-open section headers have a 44px-tall tap area on a phone, nothing moves,
// and a tap 18px above / below the middle of the header still opens it. Base: 18-26px.
//   node qa_v2260_section_headers_tap.js golf-app.html
const body = async ({ ev, ok, tag }) => {
  const R = await ev(async () => {
    const out = []; const look = async (sel) => { for (const s of [...document.querySelectorAll(sel)].filter(__mq.vis)) { const d = s.parentElement; const was = d.open; const t = __mq.tapBox(s); const r = s.getBoundingClientRect();
      const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2 - Math.min(20, r.height / 2 + 8)); let toggled = false; if (hit) { hit.click(); await W(60); toggled = d.open !== was; if (toggled) { s.click(); await W(60); } }
      out.push({ id: d.id || d.className, h: t.h, boxH: t.boxH, toggled }); } };
    switchTab('profile'); await W(1200); await look('#panel-profile details.card > summary');
    switchTab('stats'); await W(1300); await look('#panel-stats details.card > summary');
    await live(); state.currentHole = 12; renderScoreEntry(); await W(500); await look('#banker-player-bets details.bg-bk-help > summary');
    // a switch inside an opened section must still take its own taps
    switchTab('profile'); await W(900); const c = document.getElementById('crew-prefs-card'); let sw = null; if (c) { c.open = true; await W(200); const i = c.querySelector('input[type=checkbox]'); if (i) { i.scrollIntoView({ block: 'center' }); const r = (i.closest('label') || i).getBoundingClientRect(); const h = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); sw = !!h && !h.closest('summary'); } }
    return { out, sw, over: document.scrollingElement.scrollWidth > innerWidth };
  });
  ok(R.out.length >= 6, tag + ': found the section headers on Profile, Stats and the Banker panel', R.out.length);
  const low = R.out.filter(x => x.h < 43);
  ok(low.length === 0, tag + ': every section header has a tap area at least 44px tall', low);
  ok(R.out.every(x => x.toggled), tag + ': a tap near the top edge of the tap area opens the section', R.out.filter(x => !x.toggled));
  ok(R.out.every(x => x.boxH <= 44), tag + ': the headers themselves did not get taller (no layout change)', R.out.map(x => x.boxH));
  ok(R.sw !== false, tag + ': a switch inside an open section still gets its own tap');
  ok(!R.over, tag + ': nothing drags sideways');
};
require('./_t.js')('qa_v2260_section_headers_tap', [{ vp: 'main', run: body }, { vp: 'small', run: body }]);
