// qa/qa_v2182_ui_outline_icons.js -- v2182 Tyler decision Q30: the last emoji-only icons are outline SVGs from the
// #bn2-* sprite (same stroke style as the tab bar / More sheet):
//   Score: ✏️ edit settings, 📨 share join link, 📷 album photo;  Info: the group / section icon boxes and the
//   documentation + legal links. The per-game tile icons inside the Info groups keep their game icon.
//   node qa/qa_v2182_ui_outline_icons.js golf-app.html
const { chromium } = require('playwright'), path = require('path'), fs = require('fs');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html');
  const b = await chromium.launch(); const fails = []; let n = 0;
  const ok = (c, name, d) => { n++; if (!c) fails.push(name + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 900) : '')); };
  for (const [W, dark] of [[390, false], [320, true]]) {
    const tag = W + (dark ? ' dark' : '');
    const ctx = await b.newContext({ viewport: { width: W, height: 844 }, isMobile: true, hasTouch: true }); await ctx.route(/supabase\.co/, r => r.abort());
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
    await p.goto('file://' + FILE); await p.waitForTimeout(2300); await p.addStyleTag({ content: '#edit-name-modal,#auth-modal{display:none!important}' });
    const R = await p.evaluate(async (dark) => {
      if (dark) document.documentElement.setAttribute('data-theme', 'dark');
      const W8 = ms => new Promise(r => setTimeout(r, ms));
      const EMO = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u;
      // an icon "draws" when its <use> points at a real symbol, it has a size, no fill and a visible stroke
      const icon = el => {
        const sv = el && el.querySelector('svg'); if (!sv) return { svg: false, txt: el ? el.textContent.trim() : null };
        const u = sv.querySelector('use'); const href = u && (u.getAttribute('href') || u.getAttribute('xlink:href'));
        const sym = href ? document.querySelector(href) : null; const cs = getComputedStyle(sv); const r = sv.getBoundingClientRect();
        return { svg: true, href, sym: !!(sym && sym.tagName.toLowerCase() === 'symbol' && sym.children.length), w: Math.round(r.width), h: Math.round(r.height),
          fill: cs.fill, stroke: cs.stroke, sw: parseFloat(cs.strokeWidth), emo: EMO.test(el.textContent || '') };
      };
      const draws = i => i.svg && i.sym && /^#bn2-/.test(i.href) && i.w >= 14 && i.h >= 14 && i.fill === 'none' && i.stroke !== 'none' && !/rgba\(0, 0, 0, 0\)/.test(i.stroke) && i.sw >= 1.5 && !i.emo;
      const out = {};
      // Score: the three icon buttons (made visible for the check; their show/hide rules are unchanged)
      saveGame = async () => true;
      const pars = [4,4,5,3,4,4,4,3,4,4,4,3,4,5,4,5,3,4];
      const players = ['Gregory Jackson', 'Steve Miller'].map((nm, i) => ({ id: 'p' + i, name: nm, hcp: 5, rawHcp: 5, baseHcp: 5 }));
      const g = { code: 'QA2182', players, scores: { p0: pars.map(() => null), p1: pars.map(() => null) }, pars, sis: pars.map((_, i) => i + 1), tees: [{ label: 'Blue', rating: 72, slope: 127 }], hcpRules: { pct: 100, basis: 'full', holes: 18 }, course: 'QA Course', createdAt: Date.now(), updatedAt: Date.now(), games: {} };
      state.game = g; state.currentHole = 1; state.viewOnlyMode = false; switchTab('score'); try { renderScoreEntry(); } catch (e) {} await W8(800);
      document.querySelectorAll('.modal-overlay.show').forEach(m => m.classList.remove('show'));
      out.score = {};
      for (const id of ['btn-share-join-score', 'btn-edit-settings-score', 'btn-sc-photo']) {
        const el = document.getElementById(id); if (!el) { out.score[id] = null; continue; }
        el.style.display = ''; const i = icon(el); const r = el.getBoundingClientRect();
        out.score[id] = Object.assign(i, { label: el.getAttribute('aria-label'), bw: Math.round(r.width), bh: Math.round(r.height),
          centred: i.svg ? Math.abs((el.querySelector('svg').getBoundingClientRect().left + el.querySelector('svg').getBoundingClientRect().width / 2) - (r.left + r.width / 2)) <= 3 : false });
      }
      // Info: section icon boxes, doc links, game tiles
      state.game = null; switchTab('bets'); await W8(900);
      document.querySelectorAll('.modal-overlay.show').forEach(m => m.classList.remove('show'));
      const doc = document.getElementById('doc-admin-row'); if (doc) doc.style.display = 'block';
      out.secs = [...document.querySelectorAll('#panel-bets .gg-crow-ico')].filter(e => e.offsetParent).map(e => Object.assign(icon(e), { ttl: (e.parentElement.querySelector('.t2-crow-ttl') || {}).textContent }));
      out.docs = [...document.querySelectorAll('#panel-bets a[href*=".pdf"]')].filter(e => e.offsetParent).map(a => Object.assign(icon(a), { t: a.textContent.trim() }));
      // open one group: its per-game tiles keep their game icon (not part of Q30)
      const sum = document.querySelector('#panel-bets details.gg-group > summary'); if (sum) { sum.click(); await W8(300); }
      out.tiles = { n: [...document.querySelectorAll('#panel-bets .bg-info-tile')].filter(e => e.offsetParent).length, ours: document.querySelectorAll('#panel-bets .bg-info-tile .bg-ico2').length };
      // every sprite reference in the page resolves
      out.missing = [...new Set([...document.querySelectorAll('use')].map(u => u.getAttribute('href') || u.getAttribute('xlink:href')).filter(h => h && /^#bn2?-/.test(h) && !document.querySelector(h)))];
      return out;
    }, dark);
    for (const [id, want] of [['btn-share-join-score', '#bn2-send'], ['btn-edit-settings-score', '#bn2-score'], ['btn-sc-photo', '#bn2-camera']]) {
      const s = R.score[id];
      ok(s && draws(s) && s.href === want && !s.txt, tag + ' S ' + id + ': an outline ' + want + ' icon, no emoji', s);
      ok(s && s.centred && s.bh >= 44 && s.label, tag + ' S ' + id + ': icon centred in a >=44px button that keeps its aria-label', s);
    }
    ok(R.secs.length >= 8 && R.secs.every(draws), tag + ' I1 Info: every group / section icon box is an outline sprite icon (no emoji)', R.secs);
    const map = {}; R.secs.forEach(s => { map[s.ttl] = s.href; });
    ok(map['Single games'] === '#bn2-user' && map['Team games'] === '#bn2-crew' && map['Junk'] === '#bn2-cards' && map['Extras'] === '#bn2-target' && map['Handicap rules'] === '#bn2-book' && map['How handicaps work'] === '#bn2-chart' && map['Tournaments'] === '#bn2-trophy', tag + ' I2 Info: the right icon per section', map);
    ok(R.docs.length >= 3 && R.docs.every(draws) && R.docs.some(d => d.t === 'User documentation') && !R.docs.some(d => d.t === 'Admin documentation') /* v2356: the Admin guide button was taken out */, tag + ' I3 Info: documentation / legal links lead with an outline icon, no emoji', R.docs);
    ok(R.tiles.n >= 3 && R.tiles.ours === 0, tag + ' I4 Info: the game tiles inside a group are left alone (their icon is not part of Q30)', R.tiles);
    ok(!R.missing.length, tag + ' I5 every #bn- / #bn2- sprite reference resolves', R.missing);
    ok(!errs.length, tag + ' Z no page errors', errs);
    await ctx.close();
  }
  await b.close();
  fails.forEach(f => console.log('  FAIL  ' + f));
  console.log((fails.length ? 'FAILED ' : 'PASSED ') + (n - fails.length) + '/' + n); process.exit(fails.length ? 1 : 0);
  function draws(i) { return i && i.svg && i.sym && /^#bn2-/.test(i.href) && i.w >= 14 && i.h >= 14 && i.fill === 'none' && i.stroke !== 'none' && !/rgba\(0, 0, 0, 0\)/.test(i.stroke) && i.sw >= 1.5 && !i.emo; }
})();
// v2263 words: test-only fix -- the wording asserted above follows Tyler's decisions #25-#27 (sentence case, "Unit totals", "Leaderboard").
