// qa_v2260_par_hcp_chips_tap.js -- Score screen: the Par / SI pencil chips under the hole number have a 44px-tall tap
// area; the hole arrows beside them keep their own taps. Base: 24px.
//   node qa_v2260_par_hcp_chips_tap.js golf-app.html
const body = async ({ ev, ok, tag }) => {
  const R = await ev(async () => { await live(); window.scrollTo(0, 0); await W(200);
    const chips = ['cur-par-fix', 'cur-si-fix'].map(id => document.getElementById(id)).filter(e => e && __mq.vis(e) && !e.classList.contains('bg-si-ro'));
    const t = chips.map(c => Object.assign({ id: c.id }, __mq.tapBox(c))); window.scrollTo(0, 0); await W(100);
    const arrows = ['prev-hole', 'next-hole'].map(id => { const b = document.getElementById(id); if (!b) return null; const r = b.getBoundingClientRect(); const h = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return !!h && (h === b || b.contains(h)); });
    const gpsBtn = [...document.querySelectorAll('#panel-score button')].find(b => /^(Back to )?GPS$/.test(b.textContent.trim())); let gpsOk = null; if (gpsBtn) { const r = gpsBtn.getBoundingClientRect(); const h = document.elementFromPoint(r.left + r.width / 2, r.top + 6); gpsOk = !!h && (h === gpsBtn || gpsBtn.contains(h)); }
    return { t, arrows, gpsOk }; });
  ok(R.t.length === 2, tag + ': the Par and SI chips are on the score screen', R.t);
  ok(R.t.every(x => x.h >= 44 && x.w >= 44), tag + ': each chip has a tap area of at least 44x44', R.t);
  ok(R.t.every(x => x.boxH <= 28), tag + ': the chips look the same size as before', R.t);
  ok(R.arrows.every(a => a === true), tag + ': the previous / next hole arrows still get their own taps', R.arrows);
  ok(R.gpsOk !== false, tag + ': the top edge of the GPS button still belongs to the GPS button');
};
require('./_t.js')('qa_v2260_par_hcp_chips_tap', [{ vp: 'main', run: body }, { vp: 'small', run: body }]);
