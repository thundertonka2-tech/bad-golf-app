// qa/qa_v2221_banker_options_mobile.js -- Banker setup boxes: short choices + a note under each, nothing wider than the card at phone width.
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html'); const SHOT = process.env.SHOT;
  const b = await chromium.launch(); const fails = []; let n = 0; const ok = (c, name, d) => { n++; if (!c) fails.push(name + '   ' + JSON.stringify(d)); };
  for (const W of [320, 375]) {
    const ctx = await b.newContext({ viewport: { width: W, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }); await ctx.route(/supabase\.co/, r => r.abort());
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 300)));
    await p.goto('file://' + FILE); await p.waitForTimeout(2500); await p.addStyleTag({ content: '#auth-modal,#edit-name-modal{display:none!important}' });
    const R = await p.evaluate(async () => {
      const o = document.getElementById('opts-banker'); const ov = document.createElement('div'); ov.id = 'sov'; ov.style.cssText = 'position:fixed;inset:0;z-index:99999;background:var(--bg);overflow:auto;padding:12px';
      const c = document.createElement('div'); c.className = 'card'; c.style.padding = '14px'; o.style.display = 'block'; c.appendChild(o); ov.appendChild(c); document.body.appendChild(ov);
      bgBankerOptNotes();
      const ids = ['banker-mode', 'banker-birdie-double', 'banker-birdie-basis', 'banker-par3-press', 'banker-press-holes', 'banker-ctp-bank', 'banker-pays-double', 'banker-autopress'];
      const cr = c.getBoundingClientRect();
      const out = { long: [], wide: [], notes: {} };
      ids.forEach(id => { const s = document.getElementById(id); [...s.options].forEach(op => { if (op.text.length > 38) out.long.push(id + ': ' + op.text); }); const r = s.getBoundingClientRect(); if (r.right > cr.right + 1 || r.left < cr.left - 1) out.wide.push(id);
        const nt = document.querySelector('.bg-bk-optnote[data-for="' + id + '"]'); out.notes[id] = nt ? nt.textContent : null; const nr = nt && nt.getBoundingClientRect(); if (nr && nr.right > cr.right + 1) out.wide.push(id + ' note'); });
      const s = document.getElementById('banker-par3-press'); s.value = 'on'; s.dispatchEvent(new Event('change', { bubbles: true }));
      out.after = document.querySelector('.bg-bk-optnote[data-for="banker-par3-press"]').textContent;
      out.docX = document.documentElement.scrollWidth <= window.innerWidth + 1;
      document.getElementById('banker-par3-press').scrollIntoView({ block: 'center' });
      return out;
    });
    if (SHOT && W === 375) await p.screenshot({ path: SHOT + '/v2221_banker.png' });
    ok(R.long.length === 0, W + ' no choice longer than 38 characters', R.long);
    ok(R.wide.length === 0 && R.docX, W + ' no box or note wider than the card / page', R.wide);
    ok(Object.values(R.notes).every(t => t && t.length > 5), W + ' every box has its note', R.notes);
    ok(/triples/.test(R.after) && /press-back doubles/.test(R.after), W + ' the note follows the choice', R.after);
    ok(errs.length === 0, W + ' no page errors', errs);
    await ctx.close();
  }
  await b.close(); fails.forEach(f => console.log('  FAIL  ' + f));
  console.log((fails.length ? 'FAIL' : 'PASS') + '  qa_v2221_banker_options_mobile ' + (n - fails.length) + '/' + n); process.exit(fails.length ? 1 : 0);
})();
