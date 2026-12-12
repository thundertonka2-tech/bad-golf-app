// qa_v2263_setup_switch_rows.js -- round 10 (Tyler's decision #15).
// Round setup: every tick / switch row is at least 44px tall (Putts / GIRs / Fairways chips were 34, Private round 32,
// No handicaps 40, "No strokes given on par 3s" 24). The rows still toggle, and nothing gets wider than the screen.
//   node qa_v2263_setup_switch_rows.js golf-app.html        (QA_SHOTS=dir saves a picture)
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html'); const SHOT = process.env.QA_SHOTS || '';
  const b = await chromium.launch(); const fails = []; let n = 0;
  const ok = (c, name, d) => { n++; if (!c) fails.push(name + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 700) : '')); };
  for (const [W, dark] of [[390, false], [320, true]]) {
    const tag = W + (dark ? ' dark' : '');
    const ctx = await b.newContext({ viewport: { width: W, height: 844 }, isMobile: true, hasTouch: true }); await ctx.route(/supabase\.co/, r => r.abort());
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
    await p.goto('file://' + FILE); await p.waitForTimeout(2300); await p.addStyleTag({ content: '#edit-name-modal,#auth-modal{display:none!important}' });
    const R = await p.evaluate(async (dark) => {
      if (dark) document.documentElement.setAttribute('data-theme', 'dark');
      switchTab('home'); document.getElementById('btn-new-game').click(); await new Promise(r => setTimeout(r, 1500));
      try { selectCourseById('buffalo-creek'); } catch (e) {} try { setupHideCoursePicker(); } catch (e) {} await new Promise(r => setTimeout(r, 900));
      document.querySelectorAll('.modal-overlay.show').forEach(m => m.classList.remove('show'));
      const panel = document.getElementById('panel-setup');
      panel.querySelectorAll('details').forEach(d => { d.open = true; });
      // turn a few games on so their option rows are in the page
      ['game-nassau', 'game-skins', 'game-p3greenie', 'game-banker'].forEach(id => { const c = document.getElementById(id); try { if (c && !c.checked) { c.checked = true; c.dispatchEvent(new Event('change', { bubbles: true })); } } catch (e) {} });
      await new Promise(r => setTimeout(r, 600));
      const vis = e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && !!e.offsetParent; };
      const rows = []; const seen = new Set();
      panel.querySelectorAll('input[type=checkbox], input[type=radio]').forEach(cb => {
        const lab = cb.closest('label') || (cb.id ? panel.querySelector('label[for="' + cb.id + '"]') : null); if (!lab || seen.has(lab) || !vis(lab)) return; seen.add(lab);
        if (lab.classList.contains('game-toggle') || lab.closest('.game-toggle')) return;   // a game's own on/off tile is a different control
        const r = lab.getBoundingClientRect();
        rows.push({ id: cb.id || cb.name || '', h: Math.round(r.height * 10) / 10, right: r.right, txt: (lab.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 34), sel: lab.matches('#panel-setup label.track-row, #setup-hcp-block > label, #natural-boost-row > label, #hcp-rules-detail > label, #setup-unitcap-block label, #panel-setup #nassau-instances label, #panel-setup .game-options > label') });
      });
      const by = id => rows.find(x => x.id === id) || null;
      // the rows still work: tap the Putts chip and the No handicaps row
      const tog = id => { const c = document.getElementById(id); const lab = c.closest('label'); const was = c.checked; lab.click(); const now = c.checked; lab.click(); return was !== now && c.checked === was; };
      const out = { rows, named: ['track-putts', 'track-girs', 'track-fairways', 'track-penalties', 'track-sands', 'track-mulligans', 'round-private', 'hcp-no-handicaps', 'natural-boost', 'hcp-no-par3-strokes'].map(id => ({ id, h: by(id) ? by(id).h : null })),
        toggles: [tog('track-putts'), tog('hcp-no-handicaps'), tog('round-private')], over: document.documentElement.scrollWidth > document.documentElement.clientWidth + 1, vw: document.documentElement.clientWidth };
      const el = document.getElementById('track-putts'); if (el) el.closest('label').scrollIntoView({ block: 'center' });
      return out;
    }, dark);
    const targeted = R.rows.filter(x => x.sel);
    ok(R.named.every(x => x.h != null), tag + ' the ten named rows are on the screen', R.named);
    R.named.forEach(x => ok(x.h != null && x.h >= 44, tag + ' row "' + x.id + '" is 44px or taller', x));
    ok(targeted.length >= 10 && targeted.every(x => x.h >= 44), tag + ' every switch row on round setup (' + targeted.length + ') is 44px or taller', targeted.filter(x => x.h < 44));
    ok(R.toggles.every(Boolean), tag + ' the rows still switch on and off when tapped', R.toggles);
    ok(!R.over && R.rows.every(x => x.right <= R.vw + 0.5), tag + ' nothing is wider than the screen', R.rows.filter(x => x.right > R.vw + 0.5));
    ok(!errs.length, tag + ' no page errors', errs);
    if (SHOT && W === 390) await p.screenshot({ path: path.join(SHOT, 'setup_switch_rows_390.jpg'), type: 'jpeg', quality: 80 });
    await ctx.close();
  }
  await b.close();
  fails.forEach(f => console.log('  FAIL  ' + f));
  console.log(fails.length ? ('FAILED ' + (n - fails.length) + '/' + n + '  (qa_v2263_setup_switch_rows on ' + path.basename(FILE) + ')') : ('ALL ' + n + ' CHECKS PASSED  (qa_v2263_setup_switch_rows on ' + path.basename(FILE) + ')'));
  process.exit(fails.length ? 1 : 0);
})();
