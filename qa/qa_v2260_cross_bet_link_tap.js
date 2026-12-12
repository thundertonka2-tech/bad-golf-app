// qa_v2260_cross_bet_link_tap.js -- Score screen, tournament round: the "Cross bet with other groups" link has a tap
// area at least 44px tall, and the control under it keeps its own taps. Base: 36px.
//   node qa_v2260_cross_bet_link_tap.js golf-app.html
const body = async ({ ev, ok, tag }) => {
  const R = await ev(async () => { await live('EVT1QA'); window.scrollTo(0, 0); await W(300); const x = [...document.querySelectorAll('#game-banners .bg-xbet-add')].find(__mq.vis); if (!x) return null;
    const t = __mq.tapBox(x); const ban = x.closest('.turn-banner'); const nb = ban && ban.nextElementSibling; let nbOk = null; if (nb) { const b = [...nb.querySelectorAll('button')].find(__mq.vis); if (b) { b.scrollIntoView({ block: 'center' }); const r = b.getBoundingClientRect(); const h = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); nbOk = !!h && (h === b || b.contains(h)); } }
    return { t, nbOk, over: document.scrollingElement.scrollWidth > innerWidth }; });
  ok(!!R, tag + ': a tournament round shows the Cross bet link on the score screen');
  if (!R) return;
  ok(R.t.h >= 44 && R.t.w >= 44, tag + ': the link has a 44px tap area', R.t);
  ok(R.nbOk !== false, tag + ': the button below it still gets its own taps');
  ok(!R.over, tag + ': nothing drags sideways');
};
require('./_t.js')('qa_v2260_cross_bet_link_tap', [{ vp: 'main', run: body }, { vp: 'small', run: body }]);
