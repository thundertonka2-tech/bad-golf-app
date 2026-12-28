// qa/qa_v2443_screens_dialog_titles_continue_round.js -- v2443 (overnight full test, "screens"):
//   D1  no in-app pop-up title starts with an emoji any more: "Continue your round?", "League round?", "Brag to friends"
//       (standing rule 12/03; the admin course-queue labels are not player screens and are left alone)
//   D2  "Continue your round?" (Play button with a round live): the X, the phone's Back button and a tap outside the box
//       are NOT an answer -- the box closes and nothing else opens. "No -- new round" and "Continue round" work as before.
//   D3  the title still translates (Korean) without the emoji
//   node qa/qa_v2443_screens_dialog_titles_continue_round.js golf-app.html        (fake Supabase, nothing live)
'use strict';
const fs = require('fs'), path = require('path');
const L = require('./lib_mobile.js'), { RESET, MARK_BOOT, PRE } = require('./mobile_surfaces.js');
const fails = []; let n = 0; const ok = (c, m, d) => { n++; if (!c) fails.push(m + '   ' + JSON.stringify(d === undefined ? '' : d).slice(0, 400)); };
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html'); const src = fs.readFileSync(FILE, 'utf8');
  // D1 (static): player-facing dialog titles built in script
  const EMO = /title:\s*(['"`])\s*(?:[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}])[^'"`]{0,60}\1/gu;
  const left = (src.match(EMO) || []).filter(t => !/Incomplete queue|Reject queue|Complete|In code review/.test(t));
  ok(left.length === 0, 'D1 no pop-up title starts with an emoji', left);
  ['Continue your round?', 'League round?', 'Brag to friends'].forEach(t => ok(src.includes("title: '" + t + "'"), 'D1 the title is there without its emoji: ' + t));

  const { srv, base } = await L.startServer(FILE); const b = await L.launch();
  const shut = p => p.evaluate(() => document.querySelectorAll('#incoming-invite-modal.show,#friend-request-modal.show').forEach(m => m.classList.remove('show')));
  const st = p => p.evaluate(() => { const v = id => { const e = document.getElementById(id); return !!(e && e.classList.contains('show')); }; return { confirm: v('ui-confirm-modal'), title: (document.getElementById('ui-confirm-title') || {}).textContent || '', newRound: v('new-round-confirm-modal'), panel: (document.querySelector('.panel.active') || {}).id || '', gps: document.body.classList.contains('gps-open') }; });
  // the round is loaded on this phone (as it is all day on the course), the player is on Home, and taps Play
  const ask = async p => { await p.evaluate('(async()=>{' + PRE + ' await live(); })()'); await p.evaluate('(' + RESET.toString() + ')()').catch(() => {}); await shut(p); await p.evaluate(() => { bnavCenter(); }); await p.waitForFunction(() => document.getElementById('ui-confirm-modal').classList.contains('show'), null, { timeout: 20000 }).catch(() => {}); await p.waitForTimeout(250); await shut(p); return st(p); };
  {
    const p = await L.newPage(b, base, L.VIEWPORTS.main, {}); await L.boot(p, base); await p.evaluate(MARK_BOOT);
    let s = await ask(p);
    ok(s.confirm && s.title === 'Continue your round?', 'D2 Play with a round live asks "Continue your round?" (no emoji)', s);
    // the phone's Back button
    await p.evaluate(() => { bgDismissTop(); }); await p.waitForTimeout(900); await shut(p); s = await st(p);
    ok(!s.confirm && !s.newRound && s.panel === 'panel-home' && !s.gps, 'D2 Back closes the question and nothing else opens', s);
    // a tap outside the box
    s = await ask(p); await p.evaluate(() => { const m = document.getElementById('ui-confirm-modal'); m.dispatchEvent(new MouseEvent('click', { bubbles: true })); }); await p.waitForTimeout(900); await shut(p); s = await st(p);
    ok(!s.newRound && s.panel === 'panel-home' && !s.gps, 'D2 a tap outside the box does not start a new round', s);
    if (s.confirm) await p.evaluate(() => { bgDismissTop(); });
    // "No -- new round" still starts the new-round flow
    s = await ask(p); await p.evaluate(() => document.getElementById('ui-confirm-cancel').click()); await p.waitForTimeout(1200); await shut(p); s = await st(p);
    ok(!s.confirm && (s.newRound || s.panel === 'panel-setup'), 'D2 "No -- new round" still opens the new-round flow', s);
    // "Continue round" still goes to the round
    s = await ask(p); await p.evaluate(() => document.getElementById('ui-confirm-ok').click()); await p.waitForFunction(() => (document.querySelector('.panel.active') || {}).id === 'panel-score', null, { timeout: 20000 }).catch(() => {}); s = await st(p);
    ok(!s.confirm && s.panel === 'panel-score', 'D2 "Continue round" still drops into the round', s);
    ok(!p.__errs.length, 'no page errors', p.__errs.slice(0, 3));
    await p.context().close();
  }
  {
    const p = await L.newPage(b, base, L.VIEWPORTS.small, { ls: { bg_lang: 'ko' } }); await L.boot(p, base); await p.evaluate(MARK_BOOT); await p.waitForTimeout(1200);
    const s = await ask(p); await p.waitForTimeout(600); const t = (await st(p)).title;
    ok(/[\uAC00-\uD7AF]/.test(t) && !/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u.test(t) && !/Continue/.test(t), 'D3 the title is in Korean and has no emoji', t);
    await p.context().close();
  }
  await b.close(); srv.close();
  console.log((fails.length ? fails.length + ' FAILED' : 'All passed') + ' -- ' + n + ' checks (qa_v2443_screens_dialog_titles_continue_round)'); fails.forEach(f => console.log('  - ' + f)); process.exit(fails.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
