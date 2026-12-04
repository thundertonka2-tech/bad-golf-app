// qa/qa_v2209_phone_fixes.js -- round avatar picker, Quota bet 2 bubbles, Custom fits, scheduled tiles carry photos.
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html');
  const b = await chromium.launch(); const fails = []; let n = 0; const ok = (c, name, d) => { n++; if (!c) fails.push(name + '   ' + JSON.stringify(d)); };
  const ctx = await b.newContext({ viewport: { width: 375, height: 812 }, isMobile: true, hasTouch: true }); await ctx.route(/supabase\.co/, r => r.abort());
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 300)));
  await p.goto('file://' + FILE); await p.waitForTimeout(2500); await p.addStyleTag({ content: '#auth-modal,#edit-name-modal{display:none!important}' });
  const R = await p.evaluate(async () => {
    const out = {};
    // 1 avatar picker cells are round squares
    getMeName = async () => 'Tyler OConnor';
    await bgOpenAvatarPicker();
    const c = document.querySelector('#bg-avatar-pick-ov .bg-av-cell'); const r = c.getBoundingClientRect(); const cs = getComputedStyle(c);
    const im = c.querySelector('img').getBoundingClientRect();
    out.cell = { w: Math.round(r.width), h: Math.round(r.height), rad: cs.borderTopLeftRadius, pad: cs.paddingLeft, iw: Math.round(im.width), ih: Math.round(im.height) };
    bgCloseAvatarPicker();
    // 4 Quota bet 2 uses the participant bubbles + Select all
    const list = document.getElementById('players-list'); list.innerHTML = '';
    [['Tyler', 'OConnor', 4], ['Beau', 'Jackson', 15.7], ['Rolo', 'Castillo', 18], ['Kevin', 'Wells', 9]].forEach(x => addPlayerRow(x[0], x[1], x[2], false, true));
    state.quotaExtras = [{ names: ['Tyler OConnor'], mode: 'pool', buyin: 0 }]; renderQuotaExtras();
    const card = document.querySelector('.bg-qx-card');
    out.chips = card.querySelectorAll('.participant-chip.bg-qx-p').length; out.avs = card.querySelectorAll('.participant-chip .bg-av').length;
    card.querySelector('.bg-qx-all').click(); out.afterAll = state.quotaExtras[0].names.length;
    document.querySelector('.bg-qx-card .bg-qx-p[data-n="Kevin Wells"]').click(); out.afterOne = state.quotaExtras[0].names.length;
    // 5 Custom fits
    try { bgSetupSegSync(); } catch (e) {}
    const cb = document.querySelector('.bg-sseg-pct .bg-sseg-b[data-v="custom"]');
    out.custom = cb ? { sw: cb.scrollWidth, cw: cb.clientWidth, vis: cb.offsetParent !== null } : null;
    // 2/3 scheduled tiles: full names give the tile its people
    const ppl = bgRtPeopleFromList('Tyler OConnor, Beau Jackson, Rolo Castillo, Kevin Wells');
    out.ppl = ppl.map(x => x.full);
    const html = bgRoundTileHtml({ when: '2026-12-04', course: 'Buffalo Creek', others: ppl, subHtml: bgStatusChip('scheduled'), gross: '7:00', bigLabel: 'AM', bigCls: 'sm', sched: true });
    const d = document.createElement('div'); d.innerHTML = html; out.tileAvs = d.querySelectorAll('.bg-rt-av').length; out.tileBig = (d.querySelector('.bg-rt-gn') || {}).textContent;
    return out;
  });
  ok(Math.abs(R.cell.w - R.cell.h) <= 1 && R.cell.rad === '50%' && R.cell.pad === '0px' && Math.abs(R.cell.iw - R.cell.ih) <= 1, '1 avatar cells are round, picture not squashed', R.cell);
  ok(R.chips === 4 && R.avs === 4, '4 Quota bet 2 shows photo bubbles for all 4', R);
  ok(R.afterAll === 4 && R.afterOne === 3, '4b Select all + tap toggle work', R);
  ok(R.custom && R.custom.sw <= R.custom.cw + 1, '5 Custom fits its switch', R.custom);
  ok(R.ppl.length === 4 && R.ppl[0] === 'Tyler OConnor' && R.tileAvs === 4 && R.tileBig === '7:00', '2/3 scheduled tile: 4 people circles + tee time', R);
  const src = require('fs').readFileSync(FILE, 'utf8');
  ok(/_whoFull = _who;/.test(src) && /bgRtPeopleFromList\(_whoFull\)/.test(src), '3 Rounds tab uses full names for photos');
  ok(/r\.kind === 'scheduled' && r\.tourney\) \{   \/\/ v2209/.test(src), '2 Home scheduled rows use the tile');
  ok(errs.length === 0, 'Z no page errors', errs);
  await b.close(); fails.forEach(f => console.log('  FAIL  ' + f));
  console.log((fails.length ? 'FAIL' : 'PASS') + '  qa_v2209_phone_fixes ' + (n - fails.length) + '/' + n); process.exit(fails.length ? 1 : 0);
})();
