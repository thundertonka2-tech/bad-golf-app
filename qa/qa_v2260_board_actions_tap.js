// qa_v2260_board_actions_tap.js -- Home > Message board: Reply / Edit / Delete and the round Post button each have a
// 44px tap area, Edit and Delete do not share any of it, and the board still fits a 320px phone. Base: 24-40px.
//   node qa_v2260_board_actions_tap.js golf-app.html
const body = async ({ ev, ok, tag }) => {
  const R = await ev(async () => { switchTab('home'); await W(1500); const hb = document.getElementById('home-board'); hb.scrollIntoView({ block: 'center' }); await W(200);
    const q = s => [...hb.querySelectorAll(s)].filter(__mq.vis);
    const m = {}; for (const [k, s] of [['reply', '.bd-reply'], ['edit', '.bd-edit'], ['del', '.bg-cm-a--del'], ['post', '#home-board-post']]) m[k] = q(s).slice(0, 3).map(e => __mq.tapBox(e));
    // Edit and Delete: the middle of each word lands on that word
    const pairs = q('.bd-edit').slice(0, 3).map(e => { const d = e.nextElementSibling && e.nextElementSibling.classList.contains('bg-cm-a--del') ? e.nextElementSibling : e.parentElement.querySelector('.bg-cm-a--del'); if (!d) return null; e.scrollIntoView({ block: 'center' }); const a = e.getBoundingClientRect(), b = d.getBoundingClientRect(); const ha = document.elementFromPoint(a.left + a.width / 2, a.top + a.height / 2), hb2 = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2); const sameRow = Math.abs(a.top - b.top) < 10; return { edit: ha === e || e.contains(ha), del: hb2 === d || d.contains(hb2), apart: Math.round(b.left - a.right), overlap: sameRow && a.right > b.left + 0.5 && b.right > a.left + 0.5 }; }).filter(Boolean);
    return { m, pairs, over: document.scrollingElement.scrollWidth > innerWidth, wide: hb.scrollWidth > hb.clientWidth + 1 }; });
  for (const k of ['reply', 'edit', 'del', 'post']) { ok(R.m[k].length > 0, tag + ': the board shows ' + k, R.m[k].length); ok(R.m[k].every(x => x.w >= 44 && x.h >= 44), tag + ': ' + k + ' has a 44x44 tap area', R.m[k]); }
  ok(R.pairs.length > 0 && R.pairs.every(p => p.edit && p.del && !p.overlap), tag + ': Edit and Delete are separate targets', R.pairs);
  ok(!R.over && !R.wide, tag + ': the board does not run off the side');
};
require('./_t.js')('qa_v2260_board_actions_tap', [{ vp: 'main', run: body }, { vp: 'small', run: body }]);
