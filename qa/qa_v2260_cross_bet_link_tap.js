// qa_v2260_cross_bet_link_tap.js -- Score screen, tournament round: the "Cross bet with other groups" link has a tap
// area at least 44px tall, and the control under it keeps its own taps. Base: 36px.
//   node qa_v2260_cross_bet_link_tap.js golf-app.html
const body = async ({ ev, ok, tag }) => {
  const R = await ev(async () => { await live('EVT1QA'); window.scrollTo(0, 0); await W(300); const x = [...document.querySelectorAll('#game-banners .bg-xbet-add')].find(__mq.vis); if (!x) return null;
    const t = __mq.tapBox(x); const ban = x.closest('.turn-banner'); const nb = ban && ban.nextElementSibling; let nbOk = null; if (nb) { const b = [...nb.querySelectorAll('button')].find(__mq.vis); if (b) { b.scrollIntoView({ block: 'center' }); const r = b.getBoundingClientRect(); const h = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); nbOk = !!h && (h === b || b.contains(h)); } }
    const r = x.getBoundingClientRect(), o = x.parentNode.getBoundingClientRect(), k = x.textContent; const lines = Math.round((x.scrollHeight - 0) / 48); let went = null; const f = window.bgT2OpenCrossBetsFor; try { window.bgT2OpenCrossBetsFor = bgT2OpenCrossBetsFor = (a, b, c, z) => { went = z && z.from; }; x.click(); } finally { window.bgT2OpenCrossBetsFor = bgT2OpenCrossBetsFor = f; }
    return { k, tag: x.tagName, went, full: Math.abs(r.width - o.width) < 2, h: r.height, boxed: !!x.closest('.turn-banner'), t, nbOk, over: document.scrollingElement.scrollWidth > innerWidth }; });
  ok(!!R, tag + ': a tournament round shows the Cross bet link on the score screen');
  if (!R) return;
  ok(R.k === 'Add a Cross Game' && R.tag === 'BUTTON' && R.full && !R.boxed && R.h <= 52, tag + ': one full-width button, on one line, no box around it', R);
  ok(R.went === 'card', tag + ': a tap opens the cross games screen', R.went);
  ok(R.t.h >= 44 && R.t.w >= 44, tag + ': the link has a 44px tap area', R.t);
  ok(R.nbOk !== false, tag + ': the button below it still gets its own taps');
  ok(!R.over, tag + ': nothing drags sideways');
};
require('./_t.js')('qa_v2260_cross_bet_link_tap', [{ vp: 'main', run: body }, { vp: 'small', run: body }]);
