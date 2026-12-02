// qa/qa_v2161_buttons_no_emoji.js -- Tyler 12/02 ("Yes, lets do that too"): no emoji at the start of any button label,
// on every tab; the bottom nav, More sheet, icon-only buttons and game-tile icons keep theirs.
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html');
  const b = await chromium.launch(); const fails = []; let n = 0;
  const ok = (c, name, d) => { n++; if (!c) fails.push(name + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 900) : '')); };
  const ctx = await b.newContext({ viewport: { width: 390, height: 900 }, isMobile: !process.env.QA_DESK, hasTouch: !process.env.QA_DESK }); await ctx.route(/supabase\.co/, r => r.abort());
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
  await p.goto('file://' + FILE); await p.waitForTimeout(2500); await p.addStyleTag({ content: '#edit-name-modal,#auth-modal{display:none!important}' });
  const R = await p.evaluate(async () => {
    const RX = /^\s*(?:\d️?⃣|[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}])/u;
    const KEEP = (typeof _BG_BTN_KEEP !== 'undefined') ? _BG_BTN_KEEP : '.bottom-nav, .bnav-sheet, .bg-gt-ic, .bg-ss-av, .bg-sseg, .junk-chip';
    const out = {};
    for (const tab of ['home', 'rounds', 'tourneys', 'stats', 'setup', 'more', 'friends', 'player']) {
      try { switchTab(tab); } catch (e) {} await new Promise(r => setTimeout(r, 900));
      document.querySelectorAll('.modal-overlay.show').forEach(m => m.classList.remove('show'));
      await new Promise(r => setTimeout(r, 150));
      const bad = [...document.querySelectorAll('button, [role="button"]')].filter(x => x.offsetParent && !x.closest(KEEP)).map(x => (x.textContent || '').trim()).filter(t => RX.test(t) && t.replace(/^\s*\S+\s*/, '').trim().length > 0);
      out[tab] = bad.slice(0, 8);
    }
    const navEmoji = !!document.querySelector('#bottom-nav') && /[\u{1F300}-\u{1FAFF}]/u.test(document.querySelector('#bottom-nav').textContent);
    // a label written later by code
    const bb = document.createElement('button'); bb.className = 'bg-btn'; bb.textContent = '🗑️ Delete round'; document.body.appendChild(bb);
    const solo = document.createElement('button'); solo.className = 'bg-btn'; solo.textContent = '📷'; document.body.appendChild(solo);
    await new Promise(r => setTimeout(r, 150));
    return { out, navEmoji, later: bb.textContent, solo: solo.textContent };
  });
  Object.keys(R.out).forEach(tab => ok(R.out[tab].length === 0, 'A ' + tab + ': no button starts with an emoji', R.out[tab]));
  ok(R.later === 'Delete round', 'B a button added later loses its emoji', R.later);
  ok(R.solo === '📷', 'C an icon-only button keeps its icon', R.solo);
  ok(errs.length === 0, 'Z no page errors', errs);
  await b.close();
  fails.forEach(f => console.log('  FAIL  ' + f));
  console.log((fails.length ? 'FAILED ' : 'PASSED ') + (n - fails.length) + '/' + n); process.exit(fails.length ? 1 : 0);
})();
