// qa_v2260_start_tourney_wording.js -- v2260 QA (tourney2), Tyler decision 1: every "Start tournament" button reads
// "Start tourney" (Tournaments-tab card, edit hub, setup page -- no trophy emoji), the wizard / help text says
// "Unit totals" instead of the old "Awards", "Start group" is untouched, and Spanish / Korean / Japanese / Chinese still
// translate the button (the dictionaries are keyed on the English text).
//   node qa_v2260_start_tourney_wording.js golf-app.html        (reads i18n/<lang>.json beside the html)
const U = require('./qa_v2260_ui.js'); const path = require('path'), fs = require('fs');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html'); const fails = []; let n = 0;
  const ok = (c, name, d) => { n++; if (!c) fails.push(name + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 700) : '')); };
  const EMO = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u;
  const SRC = require('fs').readFileSync(FILE, 'utf8');   // the app drops its script text after load (v2335), so source checks read the file
  const grab = async (p) => { const r0 = await p.evaluate(async (TID) => {
    const wait = ms => new Promise(r => setTimeout(r, ms)); const N = s => String(s || '').replace(/\s+/g, ' ').trim(); const out = {};
    document.querySelectorAll('.modal-overlay.show').forEach(m => m.classList.remove('show'));
    out.setup = N((document.getElementById('btn-t2-start-tourney') || {}).textContent);
    switchTab('tourneys'); await wait(2500);
    /* v2427 (Tyler 12/26: "all tournaments should start off collapsed"): tap the rows open first, as a player would */ for (let i = 0; i < 6; i++) { const row = document.querySelector('#t2-list .t2-collapsed-row'); if (!row) break; row.click(); await new Promise(r => setTimeout(r, 700)); } 
    const card = document.querySelector('#t2-list .t2-row-start'); out.card = card ? N(card.textContent) : null; out.cardH = card ? Math.round(card.getBoundingClientRect().height) : 0;
    const t = await t2Get(TID); await renderT2SettingsHub(t); await wait(1500);
    const hub = document.getElementById('t2sh-start'); out.hub = hub ? N(hub.textContent) : null;
    out.over = document.documentElement.scrollWidth - window.innerWidth;
    out.oldBtns = [...document.querySelectorAll('button, [role="button"]')].map(b => N(b.textContent)).filter(x => /start tournament/i.test(x));
    out.help = N(document.body.innerHTML).includes('<strong>Unit totals</strong> on the leaderboard shows what every pool gave'); out.helpOld = /Awards<\/strong> on the leaderboard/.test(document.body.innerHTML);
    out.lang = document.documentElement.lang || '';
    return out;
  }, U.TID); const src = SRC;
    r0.wizNew = !src.includes('Awards as its own'); /* the long prize-pool sentence itself went in the v2326 less-text pass */ r0.wizOld = /shows on \S+ Awards as its own/.test(src);
    r0.startGroup = src.includes("'Start group' + (d.grp ? ' ' + d.grp : '')") && src.includes("(canRun ? 'Start tourney' : '')") && src.includes("'\\u25B6 Start group ' + (grp.g || '?')");
    return r0; };
  // 1. English, 390 light
  { const o = await U.open(FILE, 390, false); const r = await grab(o.p);
    ok(r.setup === 'Start tourney', 'setup page: the green button reads "Start tourney"', r.setup);
    ok(!EMO.test(r.setup || ''), 'setup page: no emoji on the button', r.setup);
    ok(r.card === 'Start tourney', 'Tournaments tab: the card button reads "Start tourney"', r.card);
    ok(r.cardH >= 44, 'Tournaments tab: the button is still a full-size tap target', r.cardH);
    ok(r.hub === 'Start tourney', 'edit hub: the button reads "Start tourney"', r.hub);
    ok(!r.oldBtns.length, 'no button anywhere on these screens still says "Start tournament"', r.oldBtns);
    ok(r.wizNew && !r.wizOld, 'setup wizard prize-pool step never says Awards', [r.wizNew, r.wizOld]);
    ok(r.help && !r.helpOld, 'help page says "Unit totals on the leaderboard" (not Awards)', [r.help, r.helpOld]);
    ok(r.startGroup, '"Start group" (own group) and the details card\'s "Start tourney" are untouched');
    ok(r.over <= 0, '390: no sideways overflow', r.over); ok(!o.errs.length, '390: no page errors', o.errs); await o.close(); }
  // 2. the four dictionaries carry the new wording
  const want = { es: 'Empezar torneo', ko: '토너먼트 시작', ja: 'トーナメント開始', zh: '开始锦标赛' };
  for (const L of Object.keys(want)) { let d = null; try { d = JSON.parse(fs.readFileSync(path.join(path.dirname(FILE), 'i18n', L + '.json'), 'utf8')); } catch (e) {}
    ok(!!d && d.x['Start tourney'] === want[L], L + '.json translates "Start tourney"', d && d.x['Start tourney']);
    ok(!!d && !!d.x['Unit totals'] && d.x['Unit totals'] !== 'Unit totals', L + '.json translates "Unit totals"', d && d.x['Unit totals']);
    ok(!!d && d.n === Object.keys(d.x).length + d.p.length, L + '.json count is in step', d && d.n); }
  // 3. Spanish, 320 dark: the three buttons are translated on screen
  { const o = await U.open(FILE, 320, true, { ls: { bg_lang: 'es' } }); await o.p.waitForTimeout(1500); const r = await grab(o.p); await o.p.waitForTimeout(600);
    const r2 = await o.p.evaluate(async () => { /* v2427 (Tyler 12/26: "all tournaments should start off collapsed"): tap the rows open first, as a player would */ for (let i = 0; i < 6; i++) { const row = document.querySelector('#t2-list .t2-collapsed-row'); if (!row) break; row.click(); await new Promise(r => setTimeout(r, 700)); } const N = s => String(s || '').replace(/\s+/g, ' ').trim(); return { setup: N((document.getElementById('btn-t2-start-tourney') || {}).textContent), card: N((document.querySelector('#t2-list .t2-row-start') || {}).textContent), hub: N((document.getElementById('t2sh-start') || {}).textContent) }; });
    ok(r2.setup === want.es && r2.card === want.es && r2.hub === want.es, 'Spanish: all three buttons read "Empezar torneo"', r2);
    ok(r.over <= 0, '320 dark: no sideways overflow', r.over); ok(!o.errs.length, '320 dark: no page errors', o.errs); await o.close(); }
  console.log((fails.length ? 'FAIL' : 'PASS') + '  qa_v2260_start_tourney_wording ' + (n - fails.length) + '/' + n); fails.forEach(f => console.log('  ✗ ' + f));
  process.exit(fails.length ? 1 : 0);
})();
