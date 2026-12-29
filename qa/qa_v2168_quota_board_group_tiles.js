require('./v2453_old_standard.js');   // v2453: this suite checks the table behind the tiles through the old Standard button
// qa/qa_v2168_quota_board_group_tiles.js -- Tyler 12/2 after Bad Golf Wednesday:
//  (1) the Event Leaderboard's field Quota block as tiles; (2) a group tab's scorecard with Standard / Tiles and
//  the card's own tabs (Strokes / Units / Quota / any game tab) inside the tiles.   node qa/... golf-app.html
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html'); const SHOT = process.env.QA_SHOTS || '/tmp';
  const b = await chromium.launch(); const fails = []; let n = 0;
  const ok = (c, name, d) => { n++; if (!c) fails.push(name + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 700) : '')); };
  for (const [W, dark] of [[390, false], [320, true]]) {
    const tag = W + (dark ? ' dark' : '') + (process.env.QA_DESK ? ' desk' : '');
    const ctx = await b.newContext({ viewport: { width: W, height: 900 }, isMobile: !process.env.QA_DESK, hasTouch: !process.env.QA_DESK }); await ctx.route(/supabase\.co/, r => r.abort());
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
    await p.goto('file://' + FILE); await p.waitForTimeout(2300);
    await p.addStyleTag({ content: '#edit-name-modal,#auth-modal{display:none!important}' });
    // ---- 1. field quota board (the 12/2 numbers) ----
    const Q = await p.evaluate((dark) => {
      if (dark) document.documentElement.setAttribute('data-theme', 'dark');
      const rows = [['MC Donk', 21, 0], ['Tim Payne', 28, 0], ['Kevin Wells', 25, 0], ['Rambo', 26, 0], ['Rolo Castillo', 14, -1], ['Tyler OConnor', 24, -6], ['Heath Stanley', 20, -6], ['Robert Homan', 6, -9], ['Paul Husebo', 9, -13]]
        .map(a => ({ name: a[0], points: a[1], result: a[2] }));
      const money = {}; rows.forEach(r => { money[normalizeNameSegment(r.name)] = r.result === 0 ? 25 : -20; });
      const fq = { standings: rows, pool: 180, buyin: 20, payout: '8020', complete: true, money: money,
        perDay: [{ day: 1, N: 9, buyin: 20, payout: '8020', pool: 180, complete: true, kind: 'quota', rows: rows, places: [{ place: 1, pct: 100, share: 180, each: 45, tied: true, stat: 0, names: ['MC Donk', 'Tim Payne', 'Kevin Wells', 'Rambo'] }] }] };
      const host = document.createElement('div'); host.id = 'qa-host'; host.className = 'card'; host.style.cssText = 'position:relative;z-index:99999;margin:8px'; host.innerHTML = _t2FieldQuotaHtml(fq);
      document.body.prepend(host); window.scrollTo(0, 0);
      const t = [...host.querySelectorAll('.bg-qf-row')];
      const R = e => e.getBoundingClientRect(); const hr = R(host);
      return { n: t.length, first: t[0] && t[0].innerText.replace(/\s+/g, ' '), rk: t.map(x => (x.querySelector('.bg-gt-rk') || x.querySelector('.bg-et-pos')).textContent) /* v2182 Tyler decision Q29: the Quota pool tile's rows */,
        win: t.filter(x => x.classList.contains('is-win')).length, sum: (host.querySelector('.bg-qf-sum') || {}).innerText || '',
        units: t.map(x => (x.querySelector('.bg-gt-fqr b') || x.querySelector('.bg-fs-amt')).textContent), inside: t.every(x => R(x).right <= hr.right + 0.5 && R(x).left >= hr.left - 0.5),
        sx: document.documentElement.scrollWidth > innerWidth + 1, oldTable: /Figures on the cards/.test(host.innerText), emoji: /\u{1F3AF}/u.test(host.innerText) };
    }, dark);
    ok(Q.n === 9 && Q.rk.slice(0, 5).join() === 'T1,T1,T1,T1,5', tag + ' quota: 9 tiles, 4-way tie shown as T1', Q.rk);
    ok(Q.win === 4 && Q.units[0] === '+25' && Q.units[8] === '−20', tag + ' quota: winners marked, units big', Q.units);
    ok(/POOL\s*180/i.test(Q.sum) && /ENTRY\s*20/i.test(Q.sum) && /80\/20/.test(Q.sum) && /split 4 ways \(tied at 0\) = 45 each/.test(Q.sum), tag + ' quota: summary tile (pool, entry, pays, the split)', Q.sum);
    ok(/21 pts · quota 21/.test(Q.first) && /vs quota/i.test(Q.first), tag + ' quota: pts · quota and +/- on the tile', Q.first);
    ok(Q.inside && !Q.sx && !Q.oldTable && !Q.emoji, tag + ' quota: fits, no old table lines, no emoji', Q);
    await p.locator('#qa-host').screenshot({ path: SHOT + '/v2168_quota_' + W + (dark ? '_dark' : '') + (process.env.QA_DESK ? '_desk' : '') + '.png' });
    // ---- 2. group card: Standard / Tiles + its tabs ----
    const G = await p.evaluate(() => {
      document.getElementById('qa-host').remove();
      const pars = [4, 4, 5, 3, 4, 4, 4, 3, 4, 4, 4, 3, 4, 5, 4, 5, 3, 4], sis = [9, 11, 3, 15, 13, 1, 7, 17, 5, 8, 10, 18, 14, 12, 6, 4, 16, 2];
      const g = { code: 'QAG1', pars: pars, sis: sis, hcpRules: { pct: 100, basis: 'full', holes: 18 }, t2: { tournamentId: 'qa-t', day: 1, group: 1 },
        players: [{ id: 'a', name: 'Kevin Wells', hcp: 11 }, { id: 'b', name: 'Tyler OConnor', hcp: 6 }, { id: 'c', name: 'Rambo', hcp: 10 }],
        scores: { a: [6, 5, 5, 4, 3, 5, 4, 3, 5, 5, 5, 3, 5, 5, 5, 7, 4, 4], b: [5, 5, 6, 4, 4, 5, 6, 3, 5, 4, 4, 4, 4, 4, 5, 6, 4, 6], c: [5, 5, 5, 4, 5, 6, 5, 3, 5, 5, 4, 4, 4, 5, 4, 4, 4, 5] },
        games: { skins: { mode: 'perskin', value: 1, net: true, tieRule: 'carry', participants: ['a', 'b', 'c'] }, quota: { mode: 'pool', buyin: 10, value: 0, payout: 'winner', basis: 'auto', net: false, participants: ['a', 'b', 'c'] } }, finishedAt: 1 };
      let sc = buildRoundScorecardHtml(g); try { sc = bgMatchViewHtml(sc, g); } catch (e) {}
      const host = document.createElement('div'); host.id = 'qa-host'; host.style.cssText = 'position:relative;z-index:99999;margin:8px;background:var(--bg-surface,#fff)';
      host.innerHTML = '<div class="card bg-evgrp-sc"><h3 class="bg-sec" id="rb-sc-head">Scorecard</h3><div id="rb-scorecard">' + sc + '</div></div>';
      document.body.prepend(host); window.scrollTo(0, 0);
      try { sessionStorage.removeItem('bg_rb_sc_view'); } catch (e) {}
      const card = host.querySelector('.bg-evgrp-sc'); window.__g = g;
      bgRbTiles(card, g, null, { tabs: true });
      const tabs = [...card.querySelectorAll('#rb-sc-tiles .bg-ss-tab')].map(x => x.textContent.trim());
      return { classicTabs: [...card.querySelectorAll('caption .sc-tab')].map(x => x.dataset.mode), tabs: tabs, sw: (card.querySelector('#rb-sc-view') || {}).textContent,
        tiles: card.querySelectorAll('#rb-sc-tiles .bg-ss-card').length, classicHidden: card.querySelector('#rb-scorecard').style.display === 'none' };
    });
    ok(G.tiles === 3 && G.classicHidden && G.sw === 'Standard', tag + ' group: opens as tiles with a Standard switch', G);
    ok(G.tabs.length >= 3 && G.tabs.some(t => /Strokes/.test(t)) && G.tabs.some(t => /Units/.test(t)) && G.tabs.some(t => /Quota/.test(t)), tag + ' group: the card\'s tabs are in the tiles (Strokes, Units, Quota)', G);
    for (const mode of ['units', 'quota', 'strokes']) {
      await p.locator('#rb-sc-tiles .bg-ss-tab[data-ss-tab="' + mode + '"]').click(); await p.waitForTimeout(150);
      const S = await p.evaluate((mode) => { const c = document.querySelector('.bg-evgrp-sc'); const on = c.querySelector('#rb-sc-tiles .bg-ss-tab.is-on'); const t = c.querySelector('table.scorecard');
        return { on: on && on.dataset.ssTab, tbl: t && t.dataset.scMode, bigs: [...c.querySelectorAll('#rb-sc-tiles .bg-ss-big')].map(x => x.textContent), subs: [...c.querySelectorAll('#rb-sc-tiles .bg-ss-sub')].map(x => x.textContent) }; }, mode);
      ok(S.on === mode && S.tbl === mode && S.bigs.length === 3, tag + ' group: ' + mode + ' tab switches the tiles and the card', S);
      if (mode === 'quota') ok(S.subs.some(x => /pts/.test(x) && /quota/i.test(x)), tag + ' group: quota tab shows pts vs quota on the tiles', S.subs);
      if (mode === 'quota') { const Q = await p.evaluate(() => { const c = document.querySelector('#rb-sc-tiles .bg-ss-card [data-ss-toggle]'); c.click(); return new Promise(r => setTimeout(() => { const card = document.querySelector('#rb-sc-tiles .bg-ss-open'); const first = card && card.querySelector('.bg-ss-nine > .bg-ss-gfirst'); const nine = card && card.querySelector('.bg-ss-nine'); const kids = nine ? [...nine.children] : []; r({ gfirst: !!first, order: kids.map(k => k.className.split(' ').slice(0, 3).join('.')), quiet: !!(card && card.querySelector('.bg-ss-line-quiet')) }); }, 200)); });
        ok(Q.gfirst && Q.quiet && Q.order.indexOf('bg-ss-gfirst') < Q.order.findIndex(x => /bg-ss-line-s/.test(x)), tag + ' group: quota tab opens on the quota points row, strokes under it (v2175)', Q);
        await p.locator('.bg-evgrp-sc').screenshot({ path: SHOT + '/v2175_quota_open_' + W + (dark ? '_dark' : '') + '.png' }); }
      await p.locator('.bg-evgrp-sc').screenshot({ path: SHOT + '/v2168_grp_' + mode + '_' + W + (dark ? '_dark' : '') + (process.env.QA_DESK ? '_desk' : '') + '.png' });
    }
    await p.locator('#rb-sc-view').click(); await p.waitForTimeout(120);
    const Sd = await p.evaluate(() => { const c = document.querySelector('.bg-evgrp-sc'); return { sw: c.querySelector('#rb-sc-view').textContent, classic: c.querySelector('#rb-scorecard').style.display !== 'none', tiles: c.querySelector('#rb-sc-tiles').style.display === 'none' }; });
    ok(Sd.sw === 'Tiles' && Sd.classic && Sd.tiles, tag + ' group: Standard brings the classic card back', Sd);
    await p.locator('#rb-sc-view').click(); await p.waitForTimeout(120);
    ok(!errs.length, tag + ' no page errors', errs);
    await ctx.close();
  }
  await b.close();
  console.log((fails.length ? 'FAIL' : 'PASS') + '  qa_v2168 ' + (n - fails.length) + '/' + n); fails.forEach(f => console.log('  ✗ ' + f));
  process.exit(fails.length ? 1 : 0);
})();
