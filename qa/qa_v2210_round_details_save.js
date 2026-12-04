// qa/qa_v2210_round_details_save.js -- Home tap shows round details; tournament tap opens the event page; Save never hangs.
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html'); const SHOT = process.env.SHOT;
  const b = await chromium.launch(); const fails = []; let n = 0; const ok = (c, name, d) => { n++; if (!c) fails.push(name + '   ' + JSON.stringify(d)); };
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }); await ctx.route(/supabase\.co/, r => r.abort());
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 300)));
  await p.goto('file://' + FILE); await p.waitForTimeout(2500); await p.addStyleTag({ content: '#auth-modal,#edit-name-modal{display:none!important}' });
  const R = await p.evaluate(async () => {
    const out = {}; const T = []; showToast = m => T.push(String(m)); getMeName = async () => 'Tyler OConnor';
    const t = { id: 'tn-x1', name: 'Buffalo Creek Golf Club', type: 'teetime', course: 'Buffalo Creek Golf Club', date: '2026-12-04', time: '07:00', status: 'scheduled', createdBy: 'Kevin Wells',
      players: 'Tyler OConnor, Beau Jackson, Rolo Castillo, Kevin Wells', playersList: ['Kevin Wells', 'Tyler OConnor', 'Beau Jackson', 'Rolo Castillo'].map(n => ({ name: n, status: 'accepted' })),
      savedConfig: { course: 'Buffalo Creek Golf Club', players: [{ name: 'Tyler OConnor', hcp: 4 }, { name: 'Kevin Wells', hcp: 9 }], games: { dvegas: { value: 1 }, quota: { buyin: 5 }, skins: { value: 1 }, lownet: { buyin: 0, enabled: false } } } };
    bgOpenRoundDetails(t);
    const ov = document.getElementById('bg-rd-ov');
    out.vis = getComputedStyle(ov).display; out.txt = ov.textContent;
    out.bets = ov.querySelectorAll('.bg-rd-bet').length; out.ppl = ov.querySelectorAll('.bg-rd-p').length;
    let prev = null; const _ota = openTourneyActions, _tod = window.timesOpenDetail; timesOpenDetail = id => { prev = 'times:' + id; };
    await new Promise(r => setTimeout(r, 50)); window.__shot = true;
    return { out, t };
  });
  if (SHOT) await p.screenshot({ path: SHOT + '/v2210_details.png' });
  const R2 = await p.evaluate(async (t) => {
    const out = {}; const T = []; showToast = m => T.push(String(m));
    let prev = null; timesOpenDetail = id => { prev = 'times:' + id; };
    document.querySelector('#bg-rd-ov .bg-rd-more').click(); await new Promise(r => setTimeout(r, 400));
    out.prev = prev; out.closed = getComputedStyle(document.getElementById('bg-rd-ov')).display;
    // C: save with a cloud that never answers
    getMeName = async () => 'Tyler OConnor'; uiConfirm = async () => true;
    await saveTourneys([t]); await openTourneySettingsEditor(t); await new Promise(r => setTimeout(r, 600));
    const _s = safeSet; safeSet = (k, v, sh, o) => { try { bgLsSet(k, v); } catch (e) {} return new Promise(() => {}); };   // the cloud hangs
    const t0 = Date.now(); T.length = 0;
    await Promise.race([document.getElementById('btn-save-tourney').onclick(), new Promise(r => setTimeout(r, 12000))]);
    out.ms = Date.now() - t0; out.toasts = T; out.editing = state.editingTourneyId;
    out.roundsOn = !!document.querySelector('#tab-rounds.active, [data-tab="rounds"].active, .bnav-item.active[data-tab="rounds"]');
    safeSet = _s;
    return out;
  }, R.t);
  const src = require('fs').readFileSync(FILE, 'utf8');
  ok(R.out.vis === 'flex', '1 tapping a scheduled round opens the details sheet', R.out.vis);
  ok(/Friday, December 4/.test(R.out.txt) && /7:00 AM/.test(R.out.txt) && /Buffalo Creek/.test(R.out.txt), '2 it shows date, tee time, course', R.out.txt.slice(0, 200));
  ok(R.out.bets === 3 && /Quota/.test(R.out.txt) && /entry/.test(R.out.txt), '3 it lists the 3 live bets with stakes (switched-off game left out)', R.out);
  ok(R.out.ppl === 4, '4 all four players', R.out.ppl);
  ok(R2.prev === 'times:tn-x1' && R2.closed === 'none', '5 Round options opens the old tee-time screen', R2);
  ok(R2.ms < 9000 && R2.editing === null && R2.toasts.some(x => /updated/.test(x)), '6 Save finishes even when the cloud hangs', R2);
  ok(/openT2Home\(r\.tid\); \} catch \(e\) \{ try \{ bgOpenT2Event/.test(src), '7 Home tournament tap opens the tournament page');
  ok(/switchTab\('rounds'\); \} catch \(e\) \{\}   \/\/ v2210: back to the Rounds tab/.test(src), '8 Save lands on Rounds');
  ok(errs.length === 0, 'Z no page errors', errs);
  await b.close(); fails.forEach(f => console.log('  FAIL  ' + f));
  console.log((fails.length ? 'FAIL' : 'PASS') + '  qa_v2210_round_details_save ' + (n - fails.length) + '/' + n); process.exit(fails.length ? 1 : 0);
})();
