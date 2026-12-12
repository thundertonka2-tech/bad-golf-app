// qa_v2260_tee_picker_no_zoom.js -- New round > Players: no field on the setup screen is under 16px (an iPhone zooms the
// whole page in when a smaller field gets focus). Base: the tee picker was 15px.
//   node qa_v2260_tee_picker_no_zoom.js golf-app.html
require('./_t.js')('qa_v2260_tee_picker_no_zoom', [{ vp: 'main', ls: { '__qa_no_live': '1' }, run: async ({ ev, ok, tag }) => {
  const R = await ev(async () => { await newRound(); const t = [...document.querySelectorAll('#panel-setup .tee-select')].filter(__mq.vis); return { tees: t.map(e => parseFloat(getComputedStyle(e).fontSize)), h: t.map(e => Math.round(e.getBoundingClientRect().height)), small: __mq.rule5().map(x => x.where + ' ' + x.detail), over: document.scrollingElement.scrollWidth > innerWidth }; });
  ok(R.tees.length >= 1, tag + ': the setup screen shows a tee picker per player', R.tees.length);
  ok(R.tees.every(f => f >= 16), tag + ': the tee picker text is 16px or more (no iPhone zoom on tap)', R.tees);
  ok(R.h.every(h => h >= 44), tag + ': the tee picker is still 44px tall', R.h);
  ok(R.small.length === 0, tag + ': no other field on the setup screen is under 16px', R.small);
  ok(!R.over, tag + ': the setup screen does not drag sideways');
} }]);
