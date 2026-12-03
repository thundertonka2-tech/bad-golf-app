// Screenshots for the v2182 score facelift: node qa/shots_v2182_facelift.js <golf-app.html> <outdir> <prefix> [classic]
const { chromium } = require('playwright'), path = require('path'), fs = require('fs');
const FILE = path.resolve(process.argv[2]), OUT = path.resolve(process.argv[3]), PRE = process.argv[4] || 'shot', CLASSIC = process.argv[5] === 'classic';
fs.mkdirSync(OUT, { recursive: true });
const PARS = [4, 3, 5, 3, 4, 4, 5, 4, 4, 4, 3, 4, 5, 4, 5, 3, 4, 4], SIS = [5, 7, 9, 11, 3, 1, 15, 17, 13, 6, 8, 10, 12, 4, 2, 16, 18, 14];
async function shot(b, name, vp, dark, opt) {
  const ctx = await b.newContext({ viewport: vp, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
  await ctx.route(/supabase\.co/, r => r.abort());
  const p = await ctx.newPage(); await p.goto('file://' + FILE); await p.waitForTimeout(2300);
  await p.evaluate(async ({ dark, opt, PARS, SIS, CLASSIC }) => {
    try { document.querySelectorAll('#edit-name-modal,#auth-modal').forEach(m => m.style.display = 'none'); } catch (e) {}
    if (dark) document.documentElement.setAttribute('data-theme', 'dark');
    saveGame = async () => true; try { localStorage.setItem(KEY_AUTO_ADVANCE, 'off'); localStorage.setItem('bg_classic_score', CLASSIC ? '1' : '0'); } catch (e) {}
    const nH = opt.nine ? 9 : 18;
    const players = [['Tyler', 'OConnor', 4], ['Kevin', 'Wells', 12], ['Hoon', 'Park', -2], ['Gregory', 'Jackson', 20]].map((nm, i) => ({ id: 'p' + i, name: nm[0] + ' ' + nm[1], firstName: nm[0], lastName: nm[1], hcp: nm[2], rawHcp: nm[2], baseHcp: nm[2], teeLabel: 'Blue' }));
    try { const c = document.createElement('canvas'); c.width = c.height = 48; const x = c.getContext('2d'); const gr = x.createLinearGradient(0, 0, 48, 48); gr.addColorStop(0, '#2b7a4b'); gr.addColorStop(1, '#185fa5'); x.fillStyle = gr; x.fillRect(0, 0, 48, 48); x.fillStyle = '#ffd27a'; x.beginPath(); x.arc(24, 19, 9, 0, 7); x.fill(); x.fillRect(11, 32, 26, 16); players[1].avatar = c.toDataURL('image/png'); } catch (e) {}
    const scores = {}; players.forEach(pl => { scores[pl.id] = new Array(18).fill(null); });
    const g = { code: 'SHOT1', players, scores, pars: nH === 9 ? PARS.slice(0, 9) : PARS.slice(), sis: nH === 9 ? [5, 7, 9, 3, 1, 2, 6, 8, 4] : SIS.slice(), tees: [{ label: 'Blue', rating: 72.2, slope: 127, yards: 6499 }], hcpRules: { pct: 100, basis: 'full', holes: nH }, course: 'QA', courseId: 'qa', createdAt: Date.now(), updatedAt: Date.now(), games: opt.scramble ? { scramble: { value: 1, teams: [['p0', 'p1'], ['p2', 'p3']] } } : { skins: { value: 1 } } };
    if (nH === 9) g.holes = 9;
    g.trackPutts = true; g.trackFairways = true; g.trackGirs = true;
    g.scores.p0[0] = 4; g.scores.p1[0] = 6; g.scores.p2[0] = 3; g.scores.p3[0] = 5; g.puttsData = { p0: [2], p1: [3], p2: [1] }; g.fairwaysData = { p0: [true], p1: [false] };
    if (opt.left) g.leftRound = { byId: { p3: 1 } };
    state.game = g; state.viewOnlyMode = false; state.currentHole = opt.left ? 2 : 1; switchTab('score'); state.currentHole = opt.left ? 2 : 1;
    if (opt.left) { g.scores.p0[1] = 3; g.scores.p1[1] = 2; }
    renderScoreEntry(); window.scrollTo(0, 0);
  }, { dark, opt, PARS, SIS, CLASSIC });
  await p.addStyleTag({ content: '.modal-overlay, .bottom-nav, nav.bottom-nav { display: none !important; }' });
  await p.waitForTimeout(500);
  const sel = opt.scramble ? '#panel-score' : '#score-entries';
  const el = await p.$(sel);
  await el.screenshot({ path: path.join(OUT, PRE + '_' + name + '.png') });
  await ctx.close();
}
(async () => {
  const b = await chromium.launch();
  await shot(b, '390_light', { width: 390, height: 844 }, false, {});
  await shot(b, '320_dark', { width: 320, height: 700 }, true, {});
  await shot(b, 'scramble_390', { width: 390, height: 844 }, false, { scramble: true });
  await shot(b, '9hole_390', { width: 390, height: 844 }, false, { nine: true });
  await shot(b, 'left_390', { width: 390, height: 844 }, false, { left: true });
  await shot(b, 'left_320_dark', { width: 320, height: 700 }, true, { left: true });
  await b.close(); console.log('shots ->', OUT);
})().catch(e => { console.log('CRASH', e); process.exit(1); });
