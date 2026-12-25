// qa_v2396_event_logos.js -- the tourney's own logo on Home / Rounds tiles, the live card, the Tournament summary, shared pictures and printouts; nothing changes without one.
const fs = require('fs'), path = require('path'); const U = 'data:image/jpeg;base64,' + fs.readFileSync(path.join(__dirname, '../assets/event-pics/seniorsunday.jpg')).toString('base64');
const run = async ({ page, ev, ok, tag, shot }) => {
  const R = await ev(async (U) => {
    const id = '3b8e22ba-151d-4431-b8c2-19b7c596f43c', no = '11111111-151d-4431-b8c2-19b7c596f43c'; window._eventImgs = {}; localStorage.removeItem('golf:event-images'); let calls = 0; _bgEvpAt = 0; _bgEvImgsCloud = async () => { calls++; await W(300); return { [id]: U, bad: 'javascript:1' }; };
    const o = document.createElement('div'); o.id = 'lg-t'; o.style.cssText = 'position:fixed;inset:0;z-index:999999;background:var(--bg-canvas,#f3f6fa);padding:14px;overflow:auto';
    const ppl = [{ name: 'Al', full: 'Al Ace' }, { name: 'Bo', full: 'Bo Birdie' }];
    o.innerHTML = bgRoundLiveCardHtml({ course: 'Buffalo Creek', type: 't', t2Id: id, tname: 'SR Sunday Invitational 12/27', sub: 'Tyler 41 · Steve 44', meName: 'Tyler', btnHtml: '<button class="bg-btn bg-btn--sm small" type="button">Resume scoring</button>' })
      + bgRoundTileHtml({ when: '2026-12-27', course: 'SR Sunday Invitational 12/27', type: 't', picId: id, sched: true, others: ppl, subHtml: bgStatusChip('scheduled') + 'Buffalo Creek · Group 1', gross: '8:10', bigLabel: 'AM', bigCls: 'sm' })
      + bgRoundTileHtml({ when: '2026-12-20', course: 'Buffalo Creek', tname: 'SR Sunday Invitational', type: 't', t2Id: id, others: ppl, gross: 84 })
      + bgRoundTileHtml({ when: '2026-12-22', course: 'Buffalo Creek', tname: 'No picture tourney', type: 't', t2Id: no, others: ppl, gross: 83 })
      + bgRoundTileHtml({ when: '2026-12-18', course: 'Buffalo Creek', others: ppl, gross: 86 }) + bgEvHeroHtml({ id: id, name: 'SR Sunday Invitational' }, 'Final') + bgEvHeroHtml({ id: no, name: 'None' }, 'Final');
    document.body.appendChild(o); const V = e => !!(e && e.getClientRects().length); const S = () => [...o.querySelectorAll('.bg-rt,.bg-rl,.bg-evhero')].map(e => ({ pic: V(e.querySelector('.bg-evp-pic')), date: V(e.querySelector('.bg-rt-date')), pd: V(e.querySelector('.bg-rt-pd')), vis: V(e) }));
    const before = S(); await W(700); const after = S(); const im = await bgEvpReady(id), none = await bgEvpReady(no);
    const over = [...o.querySelectorAll('*')].filter(e => V(e) && e.getBoundingClientRect().right > innerWidth + 1).length;
    const mk = L => buildBetsCanvas({ title: '🏆 SR Sunday Invitational 12/27 — every game', subtitle: 'Whole event · 3 groups', logo: L, potRows: [{ pot: 'Skins', winner: 'Player B', amt: 18 }], moneyRows: [{ id: 'a', name: 'Player A', net: 42 }, { id: 'b', name: 'Player B', net: -42 }], footer: 'x' }); const c1 = mk(im), c0 = mk(null);
    const g = { course: 'Buffalo Creek', t2: { tournamentId: id }, pars: Array(18).fill(4), sis: [], players: [{ id: 'a', name: 'Al Ace' }, { id: 'b', name: 'Bo Birdie' }], scores: { a: Array(18).fill(4), b: Array(18).fill(5) } }; const g0 = Object.assign({}, g, { t2: null });
    const s1 = buildScorecardCanvas(g), s0 = buildScorecardCanvas(g0), f1 = buildFieldScorecardCanvas([g], g, 'SR Sunday Invitational'), f0 = buildFieldScorecardCanvas([g0], g0, 'x'); let ex = true; try { [c1, s1, f1].forEach(c => c.toDataURL('image/png')); } catch (e) { ex = false; }
    window.__cv = [c1, s1, f1].map(c => c.toDataURL('image/jpeg', .8)); return { before, after, calls, im: !!im, none, over, grow: [c1.height > c0.height, s1.height > s0.height, f1.height > f0.height], ex }; }, U);
  const [L, A, B, N, G, H, H0] = R.after; ok(R.before.every(x => !x.pic) && R.before.slice(1, 5).every(x => x.date), tag + ' before the picture arrives the tiles look as they always have', R.before);
  ok(L.pic && A.pic && !A.date && A.pd && B.pic && !B.date && B.pd && H.pic && H.vis, tag + ' then the logo shows on the live card, the tiles and the summary, and the date moves to the words', R.after);
  ok(!N.pic && N.date && !N.pd && !G.pic && G.date && !H0.vis, tag + ' no picture, or a regular round: nothing changes', R.after); ok(R.calls === 1, tag + ' the list is read once', R.calls); ok(!R.over, tag + ' nothing runs off the side');
  ok(R.im && R.none === null && R.grow.every(Boolean) && R.ex, tag + ' it is drawn on the shared picture and both scorecards, which can still be sent', R); await shot('logos_' + tag.split(' ')[1] + '.jpg');
  if (process.argv[3] && /^main/.test(tag)) { const cv = await page.evaluate(() => window.__cv); cv.forEach((c, i) => fs.writeFileSync(path.join(process.argv[3], 'pic' + i + '.jpg'), Buffer.from(c.split(',')[1], 'base64'))); }
};
require('./_t.js')('qa_v2396_event_logos', [{ vp: 'main', arg: U, run }, { vp: 'small', dark: true, run }]);
