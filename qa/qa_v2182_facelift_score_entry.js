require('./v2453_old_standard.js');   // v2453: this suite checks the table behind the tiles through the old Standard button
// qa/qa_v2182_facelift_score_entry.js -- v2182 score facelift A ("Tile card"), real Chromium, real buttons.
// Tyler: "this is a super sensitive area and the functionality is perfect right now, more just looking for a facelift."
// (1) Taps three whole rounds through the REAL score-card buttons (8-cell grid incl. OTHER via the real number pad,
//     clear-by-retap, Putts - / +, FW, manual GIR, "left the round?" with the real confirm) in the NEW look and in
//     CLASSIC mode, and requires the saved scores / putts / fairways / GIR / junk / leftRound to be byte-identical to
//     the same taps on the unpatched v2181 build (golden recorded from it: qa/fixtures/qa_v2182_facelift_golden_v2181.json).
// (2) Classic mode renders exactly v2181's score-card DOM (innerHTML compared to the golden).
// (3) Layout at 390 light / 320 dark: no overflow, every tap target >= 44px, header bubble + big score + label,
//     the Putts / FW / GIR strip inside the card; scramble, 9-hole and a player who left still render.
//   node qa/qa_v2182_facelift_score_entry.js golf-app.html
//   node qa/qa_v2182_facelift_score_entry.js <v2181 golf-app.html> --record     (writes the golden; run on the OLD build)
const { chromium } = require('playwright'), path = require('path'), fs = require('fs');
const FILE = path.resolve(process.argv[2] || 'golf-app.html');
const RECORD = process.argv.includes('--record');
const GOLD = path.join(__dirname, 'fixtures', 'qa_v2182_facelift_golden_v2181.json');

const PARS = [4, 3, 5, 3, 4, 4, 5, 4, 4, 4, 3, 4, 5, 4, 5, 3, 4, 4], SIS = [5, 7, 9, 11, 3, 1, 15, 17, 13, 6, 8, 10, 12, 4, 2, 16, 18, 14];
const VARIANTS = {
  A: { holes: 18, putts: true, fw: true, gir: true },            // GIR computed from score - putts
  B: { holes: 18, putts: false, fw: true, gir: true },           // manual GIR chip
  C: { holes: 9, putts: true, fw: true, gir: false, leave: { pid: 'p3', after: 4 } },   // 9 holes, a player leaves
};
// what each tap sequence should land as a score (independent of the build)
function plan(i, h, par) { const d = ((i * 7 + h * 5) % 10) - 2; return Math.max(1, par + d); }

async function boot(b, vp, dark) {
  const ctx = await b.newContext({ viewport: vp, isMobile: true, hasTouch: true, geolocation: { latitude: 32.93, longitude: -96.46 }, permissions: ['geolocation'] });
  await ctx.route(/supabase\.co/, r => r.abort());
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
  await p.goto('file://' + FILE); await p.waitForTimeout(2300);
  await p.evaluate((dark) => {
    try { document.querySelectorAll('#edit-name-modal,#auth-modal').forEach(m => m.style.display = 'none'); } catch (e) {}
    if (dark) document.documentElement.setAttribute('data-theme', 'dark'); else document.documentElement.removeAttribute('data-theme');
    saveGame = async () => true; try { t2Get = async () => null; t2GetX = async () => null; loadTourneyRawRounds = async () => []; loadGame = async () => null; gpsResolveMyId = () => 'p0'; } catch (e) {}
    try { localStorage.setItem(KEY_AUTO_ADVANCE, 'off'); localStorage.removeItem('bg_score_entry'); } catch (e) {}
  }, dark);
  return { ctx, p, errs };
}

async function setup(p, v, classic, extra) {
  return p.evaluate(({ v, classic, PARS, SIS, extra }) => {
    try { localStorage.setItem('bg_classic_score', classic ? '1' : '0'); } catch (e) {}
    const nH = v.holes;
    const players = [['Tyler', 'OConnor', 4], ['Kevin', 'Wells', 12], ['Hoon', 'Park', -2], ['Gregory', 'Jackson', 20]].map((nm, i) => ({ id: 'p' + i, name: nm[0] + ' ' + nm[1], firstName: nm[0], lastName: nm[1], hcp: nm[2], rawHcp: nm[2], baseHcp: nm[2], teeLabel: 'Blue' }));
    if (extra && extra.avatar) { try { const c = document.createElement('canvas'); c.width = c.height = 48; const x = c.getContext('2d'); const gr = x.createLinearGradient(0, 0, 48, 48); gr.addColorStop(0, '#2b7a4b'); gr.addColorStop(1, '#185fa5'); x.fillStyle = gr; x.fillRect(0, 0, 48, 48); x.fillStyle = '#ffd27a'; x.beginPath(); x.arc(24, 19, 9, 0, 7); x.fill(); x.fillRect(11, 32, 26, 16); players[1].avatar = c.toDataURL('image/png'); } catch (e) {} }
    const scores = {}; players.forEach(pl => { scores[pl.id] = new Array(18).fill(null); });
    const g = { code: 'FACE' + (v.holes) + (v.putts ? 'P' : '') + (v.gir ? 'G' : ''), players, scores, pars: nH === 9 ? PARS.slice(0, 9) : PARS.slice(), sis: nH === 9 ? [5, 7, 9, 3, 1, 2, 6, 8, 4] : SIS.slice(), tees: [{ label: 'Blue', rating: 72.2, slope: 127, yards: 6499 }], hcpRules: { pct: 100, basis: 'full', holes: nH }, course: 'QA', courseId: 'qa', createdAt: 1764000000000, updatedAt: 1764000000000, games: (extra && extra.scramble) ? { scramble: { value: 1, teams: [['p0', 'p1'], ['p2', 'p3']] } } : { skins: { value: 1 } } };
    if (nH === 9) g.holes = 9;
    g.trackPutts = !!v.putts; g.trackFairways = !!v.fw; g.trackGirs = !!v.gir;
    state.game = g; state.currentHole = 1; state.viewOnlyMode = false; switchTab('score'); state.currentHole = 1; renderScoreEntry();
    return true;
  }, { v, classic, PARS, SIS, extra: extra || null });
}

// Tap one whole round through the real buttons. Returns the saved data.
async function drive(p, v) {
  return p.evaluate(async ({ v, PARS }) => {
    const sleep = ms => new Promise(r => setTimeout(r, ms));
    const g = state.game; const nH = v.holes; const issues = [];
    const q = s => document.querySelector('#score-entries ' + s);
    const tap = async (sel, gap) => { const b = q(sel); if (!b) { issues.push('missing ' + sel + ' on hole ' + state.currentHole); return false; } b.click(); await sleep(gap || 40); return true; };
    const answerPrompt = async (val) => {   // the real number pad from uiPrompt
      for (let k = 0; k < 40; k++) { const inp = [...document.querySelectorAll('input')].reverse().find(x => x.offsetParent && /score|e\.g\. 9/i.test((x.placeholder || '') + (x.closest('div') ? x.closest('div').textContent : '')) ); if (inp) { inp.value = String(val); inp.dispatchEvent(new Event('input', { bubbles: true })); const ok = [...document.querySelectorAll('button')].reverse().find(bt => bt.offsetParent && bt.textContent.trim() === 'Save'); if (ok) { ok.click(); await sleep(120); return true; } } await sleep(25); }
      issues.push('no number pad'); return false;
    };
    const labels = [];
    for (let h = 1; h <= nH; h++) {
      state.currentHole = h; renderScoreEntry(); await sleep(30);
      for (let i = 0; i < 4; i++) {
        const pid = 'p' + i; const par = g.pars[h - 1];
        if (v.leave && pid === v.leave.pid && h > v.leave.after) continue;
        const d = ((i * 7 + h * 5) % 10) - 2; const n = Math.max(1, par + d);
        if ((h + i) % 7 === 0) {   // mis-tap Par, tap it again to clear, then the real score
          await tap('.score-grid button[data-set="' + par + '"][data-pid="' + pid + '"]', 420);
          await tap('.score-grid button[data-set="' + par + '"][data-pid="' + pid + '"]', 420);
        }
        if (d <= 4 && n >= par - 2) await tap('.score-grid button[data-set="' + n + '"][data-pid="' + pid + '"]', 60);
        else { const ob = q('.score-grid button[data-other="' + pid + '"]'); if (ob) { ob.click(); await answerPrompt(n); } else issues.push('no Other ' + pid + ' h' + h); }
        if (v.putts) {
          const k = (i + h) % 4;
          if (k >= 1) await tap('button[data-putt="inc"][data-pid="' + pid + '"]');
          if (k === 2) await tap('button[data-putt="inc"][data-pid="' + pid + '"]');
          if (k === 3) { await tap('button[data-putt="dec"][data-pid="' + pid + '"]'); await tap('button[data-putt="dec"][data-pid="' + pid + '"]'); await tap('button[data-putt="dec"][data-pid="' + pid + '"]'); await tap('button[data-putt="inc"][data-pid="' + pid + '"]'); }
        }
        if (v.fw && (par === 4 || par === 5)) { const t = (i * 3 + h) % 3; for (let k = 0; k < t; k++) await tap('button[data-fw-pid="' + pid + '"]'); }
        if (v.gir && !v.putts && (i + h) % 2 === 0) await tap('button[data-gir-pid="' + pid + '"]');
        await sleep(20);
        // the header label under the big score, read where it is painted (new look only)
        const lb = q('.score-entry.bgfl .bgfl-lbl') ? (() => { const v2 = document.getElementById('val-' + pid); const row = v2 && v2.closest('.score-entry'); const l = row && row.querySelector('.bgfl-lbl'); return l ? [h, pid, v2.textContent, l.textContent] : null; })() : null;
        if (lb) labels.push(lb);
      }
      if (v.leave && h === v.leave.after) {   // "left the round?" -> real confirm
        const lk = q('.bg-leave-lnk[data-leave="' + v.leave.pid + '"]'); if (!lk) issues.push('no leave link');
        else { lk.click(); for (let k = 0; k < 40; k++) { const ok = [...document.querySelectorAll('button')].reverse().find(bt => bt.offsetParent && / is out$/.test(bt.textContent.trim())); if (ok) { ok.click(); break; } await sleep(25); } await sleep(150); }
      }
    }
    await sleep(300);
    const pick = o => JSON.parse(JSON.stringify(o == null ? null : o));
    return { data: { scores: pick(g.scores), puttsData: pick(g.puttsData), fairwaysData: pick(g.fairwaysData), girData: pick(g.girData), junkData: pick(g.junkData), leftRound: pick(g.leftRound && g.leftRound.byId) }, issues, labels, bgfl: document.querySelectorAll('#score-entries .bgfl').length };
  }, { v, PARS });
}

// A fixed mid-round state, for the exact-DOM classic comparison and for layout.
async function midRound(p) {
  return p.evaluate(async () => {
    const g = state.game; g.scores.p0[0] = 4; g.scores.p1[0] = 6; g.scores.p2[0] = 3; g.puttsData = { p0: [2], p1: [3] }; g.fairwaysData = { p0: [true], p1: [false] };
    state.currentHole = 1; renderScoreEntry(); await new Promise(r => setTimeout(r, 120));
    return document.getElementById('score-entries').innerHTML;
  });
}

async function layout(p, label, ok, vp) {
  const L = await p.evaluate(() => {
    const out = { rows: [], docW: document.documentElement.scrollWidth, winW: innerWidth };
    document.querySelectorAll('#score-entries .score-entry').forEach(row => {
      const r = row.getBoundingClientRect(); const v = row.querySelector('.score-stepper .val');
      const small = []; row.querySelectorAll('.score-grid .sg, .putt-row button').forEach(b => { const br = b.getBoundingClientRect(); if (br.height < 43.5) small.push((b.className || '') + ':' + Math.round(br.height)); });
      const spill = []; row.querySelectorAll('*').forEach(el => { const er = el.getBoundingClientRect(); if (er.width && (er.right > r.right + 0.5 || er.left < r.left - 0.5) && !el.closest('.bg-leave-lnk') && !el.classList.contains('pop-dot')) spill.push(el.className || el.tagName); });
      out.rows.push({ bgfl: row.classList.contains('bgfl'), out: row.classList.contains('bgfl-out'), av: !!row.querySelector('.score-head .bgfl-av, :scope > .bgfl-av'), valPx: v ? parseFloat(getComputedStyle(v).fontSize) : 0, empty: !!(v && v.classList.contains('empty')), valColor: v ? getComputedStyle(v).color : '', lbl: !!row.querySelector('.bgfl-lbl'), puttInside: !!row.querySelector(':scope > .putt-row'), small, spill: spill.slice(0, 4), rowOverflow: row.scrollWidth > row.clientWidth + 1, right: r.right });
    });
    out.strayStrips = document.querySelectorAll('#score-entries > .putt-row').length;
    return out;
  });
  ok(L.docW <= L.winW + 1, label + ': no horizontal page overflow', [L.docW, L.winW]);
  ok(L.rows.length === 4 && L.rows.every(r => r.bgfl), label + ': all 4 player cards have the tile-card look', L.rows.map(r => r.bgfl));
  ok(L.rows.every(r => r.av && r.lbl && (r.empty ? r.valPx >= 16 : r.valPx >= 22)), label + ': header has the photo bubble, the big score (>=22px; a quiet dash when blank) and its label', L.rows.map(r => [r.av, r.lbl, r.valPx]));
  ok(L.rows.every(r => r.puttInside) && L.strayStrips === 0, label + ': Putts / FW / GIR strip is inside each card (none left outside)', { inside: L.rows.map(r => r.puttInside), stray: L.strayStrips });
  ok(L.rows.every(r => r.small.length === 0), label + ': every score button and strip button is >= 44px tall', L.rows.map(r => r.small));
  ok(L.rows.every(r => !r.rowOverflow && r.spill.length === 0 && r.right <= vp.width + 0.5), label + ': nothing spills out of a card', L.rows.map(r => r.spill));
  return L;
}

(async () => {
  const b = await chromium.launch(); const fails = []; let n = 0;
  const ok = (c, name, d) => { n++; if (!c) fails.push(name + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 600) : '')); };
  const { ctx, p, errs } = await boot(b, { width: 390, height: 844 }, false);

  if (RECORD) {
    const gold = { file: path.basename(FILE), runs: {} };
    for (const k of Object.keys(VARIANTS)) { await setup(p, VARIANTS[k], false); const R = await drive(p, VARIANTS[k]); gold.runs[k] = R.data; ok(R.issues.length === 0, 'record ' + k + ': every tap found its button', R.issues); }
    await setup(p, VARIANTS.A, false); gold.classicHtml = await midRound(p);
    fs.mkdirSync(path.dirname(GOLD), { recursive: true }); fs.writeFileSync(GOLD, JSON.stringify(gold));
    ok(errs.length === 0, 'no page errors', errs.slice(0, 3));
    console.log((fails.length ? fails.map(f => '  FAIL  ' + f).join('\n') + '\n' : '') + 'recorded golden -> ' + GOLD);
    await b.close(); process.exit(fails.length ? 1 : 0);
  }
  const gold = JSON.parse(fs.readFileSync(GOLD, 'utf8'));

  // (1) golden comparison, new look and Classic
  for (const classic of [false, true]) {
    const tag = classic ? 'Classic' : 'New look';
    for (const k of Object.keys(VARIANTS)) {
      const v = VARIANTS[k];
      await setup(p, v, classic); const R = await drive(p, v);
      ok(R.issues.length === 0, tag + ' ' + k + ': every tap found its real button', R.issues.slice(0, 5));
      ok(JSON.stringify(R.data) === JSON.stringify(gold.runs[k]), tag + ' ' + k + ': saved scores / putts / FW / GIR / junk / left-round identical to the same taps on v2181', { got: R.data, want: gold.runs[k] });
      const exp = []; for (let h = 1; h <= v.holes; h++) for (let i = 0; i < 4; i++) { if (v.leave && 'p' + i === v.leave.pid && h > v.leave.after) continue; exp.push(['p' + i, h, plan(i, h, PARS[h - 1])]); }
      const bad = exp.filter(([pid, h, s]) => R.data.scores[pid][h - 1] !== s).slice(0, 5);
      ok(bad.length === 0, tag + ' ' + k + ': every score landed as tapped (incl. OTHER via the number pad and clear-by-retap)', bad.map(([pid, h, s]) => [pid, h, s, R.data.scores[pid][h - 1]]));
      ok(classic ? R.bgfl === 0 : R.bgfl > 0, tag + ' ' + k + ': ' + (classic ? 'no tile-card classes in Classic' : 'tile cards on'), R.bgfl);
      if (!classic) {
        const NM = { '-3': 'Albatross', '-2': 'Eagle', '-1': 'Birdie', 0: 'Par', 1: 'Bogey', 2: 'Double', 3: 'Triple', 4: 'Quad' };
        const wrong = R.labels.filter(([h, pid, val, lbl]) => { const s = Number(val); const d = s - PARS[h - 1]; const want = s === 1 ? 'Ace' : (NM[d] || (d > 0 ? '+' + d : '−' + Math.abs(d))); return lbl !== want; });
        ok(R.labels.length > 0 && wrong.length === 0, tag + ' ' + k + ': the label under the big score follows every tap (no repaint needed)', { n: R.labels.length, wrong: wrong.slice(0, 4) });
      }
    }
  }
  // (2) Classic = v2181's DOM, byte for byte
  await setup(p, VARIANTS.A, true); const cls = await midRound(p);
  ok(cls === gold.classicHtml, 'Classic score buttons: the score cards render exactly v2181\'s markup', { len: [cls.length, gold.classicHtml.length] });
  ok(await p.evaluate(() => document.documentElement.classList.contains('bg-classic-score')), 'Classic mode marks <html class="bg-classic-score">');
  // the Settings switch drives it
  const sw = await p.evaluate(async () => { const el = document.getElementById('pref-classic-score'); if (!el) return null; const r = { start: el.checked }; el.click(); await new Promise(r => setTimeout(r, 150)); r.afterOff = [localStorage.getItem('bg_classic_score'), document.querySelectorAll('#score-entries .bgfl').length]; el.click(); await new Promise(r => setTimeout(r, 150)); r.afterOn = [localStorage.getItem('bg_classic_score'), document.querySelectorAll('#score-entries .bgfl').length]; el.click(); await new Promise(r => setTimeout(r, 150)); return r; });
  ok(sw && sw.start === true && sw.afterOff[0] === '0' && sw.afterOff[1] === 4 && sw.afterOn[0] === '1' && sw.afterOn[1] === 0, 'Settings > Classic score buttons switch flips the look live and stores bg_classic_score', sw);
  // stepper mode is never touched
  const st = await p.evaluate(async () => { localStorage.setItem('bg_classic_score', '0'); localStorage.setItem('bg_score_entry', 'stepper'); renderScoreEntry(); await new Promise(r => setTimeout(r, 80)); const n = document.querySelectorAll('#score-entries .bgfl').length; const s = document.querySelectorAll('#score-entries > .putt-row').length; localStorage.removeItem('bg_score_entry'); renderScoreEntry(); return [n, s]; });
  ok(st[0] === 0 && st[1] === 4, 'Stepper score entry keeps its own look (no tile-card pass)', st);

  // (3) layout 390 light
  await setup(p, VARIANTS.A, false, { avatar: true }); await midRound(p); await layout(p, '390 light', ok, { width: 390 });
  const pal = await p.evaluate(() => { const c = s => { const el = document.querySelector('#score-entries .bgfl .score-grid ' + s); return el ? getComputedStyle(el).color : ''; }; const on = document.querySelector('#score-entries .bgfl .score-grid .sg.is-on'); return { birdie: c('.sg-n.sc-birdie'), par: c('.sg:nth-child(3) .sg-n'), bogey: c('.sg-n.sc-bogey'), triple: c('.sg:nth-child(6) .sg-n'), onBg: on ? getComputedStyle(on).backgroundColor : '', onFg: on ? getComputedStyle(on.querySelector('span')).color : '', ring: getComputedStyle(document.querySelector('#score-entries .bgfl .sg-n.sc-birdie')).borderTopWidth, card: getComputedStyle(document.querySelector('#score-entries .bgfl')).borderRadius }; });
  ok(pal.birdie !== pal.par && pal.bogey !== pal.par && pal.triple !== pal.bogey && pal.ring === '0px', 'button numbers: green under par, neutral par, red over, muted triple/quad, no ringed boxes', pal);
  ok(/rgb\(24, 95, 165\)/.test(pal.onBg) && pal.onFg === 'rgb(255, 255, 255)' && pal.card === '14px', 'selected button is solid blue with white text; card radius 14px', pal);
  // a player who left: card still clean, no strip
  const left = await p.evaluate(async () => { const g = state.game; g.leftRound = { byId: { p3: 1 } }; state.currentHole = 2; renderScoreEntry(); await new Promise(r => setTimeout(r, 80)); const row = document.getElementById('val-p3').closest('.score-entry'); const r = { out: row.classList.contains('bgfl-out'), av: !!row.querySelector('.bgfl-av'), lbl: (row.querySelector('.bgfl-lbl') || {}).textContent, val: document.getElementById('val-p3').textContent, strip: !!row.querySelector('.putt-row'), back: !!row.querySelector('.bg-leave-lnk[data-return="p3"]'), w: row.scrollWidth <= row.clientWidth + 1 }; g.leftRound = null; state.currentHole = 1; renderScoreEntry(); return r; });
  ok(left.out && left.av && left.val === 'out' && left.lbl === '' && !left.strip && left.back && left.w, 'a player who left: bubble, "out", "bring back" link, no strip, fits', left);
  // scramble round: no individual cards, nothing decorated, no errors
  await setup(p, VARIANTS.A, false, { scramble: true }); const scr = await p.evaluate(() => [document.querySelectorAll('#score-entries .score-entry').length, document.querySelectorAll('#score-entries .bgfl').length]);
  ok(scr[0] === 0 && scr[1] === 0, 'scramble round: team entry only, no player cards to decorate', scr);
  // 9-hole round
  await setup(p, VARIANTS.C, false); await midRound(p); await layout(p, '390 light 9-hole', ok, { width: 390 });
  ok(errs.length === 0, 'no page errors (390 light)', errs.slice(0, 3));
  await ctx.close();

  // 320 dark
  const D = await boot(b, { width: 320, height: 700 }, true);
  await setup(D.p, VARIANTS.A, false, { avatar: true }); await midRound(D.p); await layout(D.p, '320 dark', ok, { width: 320 });
  const dk = await D.p.evaluate(() => ({ bogey: getComputedStyle(document.querySelector('#score-entries .bgfl .sg-n.sc-bogey')).color, card: getComputedStyle(document.querySelector('#score-entries .bgfl')).backgroundColor }));
  ok(dk.bogey === 'rgb(255, 140, 66)' && dk.card !== 'rgb(255, 255, 255)', 'dark mode: over-par numbers turn orange, card uses the dark surface', dk);
  ok(D.errs.length === 0, 'no page errors (320 dark)', D.errs.slice(0, 3));
  await D.ctx.close();

  console.log(fails.length ? fails.map(f => '  FAIL  ' + f).join('\n') + '\nFAILED ' + (n - fails.length) + '/' + n : 'ALL ' + n + '/' + n + ' CHECKS PASSED');
  await b.close(); process.exit(fails.length ? 1 : 0);
})().catch(e => { console.log('CRASH', e && e.stack || e); process.exit(1); });
