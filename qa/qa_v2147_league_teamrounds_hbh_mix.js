// qa/qa_v2147_league_teamrounds_hbh_mix.js -- Tyler 12/02, four screenshots:
//   1 the league card on More > Leagues: "clean this up and give it the new look and feel ... the spacing is all
//     messed up making this way bigger than it needs to be"
//   2 "We need support all games with these tiles" -- a scramble round on the Rounds tab read as teams
//   3 Stats > Hole-by-Hole "just needs updated to the new look and feel"
//   4 Stats > Scoring Mix "more modern and use the apps colors and styles"
// Real Chromium, 390 light / 320 dark. QA_DESK=1 runs it as a desktop browser with no touch.
//   node qa/qa_v2147_league_teamrounds_hbh_mix.js golf-app.html
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html');
  const b = await chromium.launch(); const fails = []; let n = 0;
  const ok = (c, name, d) => { n++; if (!c) fails.push(name + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 900) : '')); };
  const SUF = process.env.QA_DESK ? '_desk' : '';
  for (const [W, dark] of [[390, false], [320, true]]) {
    const tag = W + 'px' + (dark ? ' dark' : '') + (process.env.QA_DESK ? ' desk' : '');
    const ctx = await b.newContext({ viewport: { width: W, height: 900 }, isMobile: !process.env.QA_DESK, hasTouch: !process.env.QA_DESK }); await ctx.route(/supabase\.co/, r => r.abort());
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
    await p.goto('file://' + FILE); await p.waitForTimeout(2300);
    await p.addStyleTag({ content: '#edit-name-modal,#auth-modal{display:none!important}' });

    // ---------- 1. League card ----------
    await p.evaluate(async (dark) => {
      if (dark) document.documentElement.setAttribute('data-theme', 'dark');
      _authUser = { id: 'me' }; isSignedIn = () => true; try { localStorage.setItem(KEY_ME, 'Tyler OConnor'); localStorage.removeItem('golf:lg:collapsed'); } catch (e) {}
      const SEASONS = [
        { id: 's1', name: 'Season 1', status: 'planning', schedule_mode: 'weekly', start_date: '2026-12-08', settings: { competition_mode: 'field', base_holes: 18, weeks: 12, money: { weekly: { skins: { on: true, amount: 5 }, ctp: { on: true, amount: 2 } } } }, league_id: 'L1', created_by: 'me', leagues: { name: 'Buffalo Creek Wednesday Night League', logo: null } },
        { id: 's2', name: 'Fall', status: 'complete', schedule_mode: 'weekly', start_date: '2026-09-02', settings: { competition_mode: 'h2h', base_holes: 9, weeks: 8 }, league_id: 'L2', created_by: 'me', leagues: { name: 'Thursday Nine', logo: null } },
        { id: 's3', name: 'Spring', status: 'active', schedule_mode: 'weekly', start_date: '2026-03-04', settings: { competition_mode: 'h2h', base_holes: 18, weeks: 10 }, league_id: 'L3', created_by: 'x', leagues: { name: 'Old League', logo: null } } ];
      const WEEKS = [{ id: 'w1', season_id: 's1', week_number: 1, status: 'scheduled', date: '2026-12-09', course_id: 'c1', format_config: {} }];
      const q = (data) => { const o = { select() { return o; }, order() { return o; }, in() { return o; }, eq() { return o; }, then(r, j) { return Promise.resolve({ data, error: null }).then(r, j); } }; return o; };
      supa = { from(t) { return q(t === 'league_weeks' ? WEEKS : []); },
        rpc(fn) { if (fn === 'league_roster') return Promise.resolve({ data: [{ id: 'm1', user_id: 'me', role: 'commissioner', display_name: 'Tyler OConnor', status: 'active' }, { id: 'm2', user_id: 'u2', role: 'player', display_name: 'Kevin Wells' }], error: null });
          return Promise.resolve({ data: [], error: null }); } };
      _bgRead = async (mk, label) => (/renderLeague/.test(String(label)) ? { ok: true, data: SEASONS.map(x => Object.assign({}, x)) } : { ok: true, data: [] });
      try { lgAutoOpenAndSweep = () => {}; } catch (e) {}
      try { lgEnterTab(); } catch (e) {}
      window._lgShut = { s3: 1 }; window._lgExpanded = { s1: true, s2: true };   // v2151: leagues open collapsed
      await Promise.race([renderLeague(), new Promise(r => setTimeout(r, 6000))]); await new Promise(r => setTimeout(r, 400));
    }, dark);
    const L = await p.evaluate(() => {
      const N = s => String(s || '').replace(/\s+/g, ' ').trim(); const IT = e => N(e && (e.innerText != null ? e.innerText : e.textContent)); const host = document.getElementById('league-body'); const hr = host.getBoundingClientRect();
      const RX = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{23F1}\u{2B50}]/u;
      const emo = c => { const hits = [...c.querySelectorAll('*')].filter(e => e.offsetParent && [...e.childNodes].some(t => t.nodeType === 3 && RX.test(t.textContent))).map(e => N(e.textContent).slice(0, 40)); return hits.length ? hits.join(' | ') : false; };
      const cards = [...host.querySelectorAll('.bg-lgx')];
      const one = c => { const hd = c.querySelector('.lg-row.bg-t2x-hd'); const r = hd.getBoundingClientRect();
        return { h: Math.round(r.height), radius: parseFloat(getComputedStyle(hd).borderTopLeftRadius), border: getComputedStyle(hd).borderTopColor,
          mon: N((hd.querySelector('.bg-rt-mon') || {}).textContent), day: N((hd.querySelector('.bg-rt-day') || {}).textContent), dateBg: getComputedStyle(hd.querySelector('.bg-rt-date') || hd).backgroundColor,
          nm: N(hd.querySelector('.bg-t2x-nm').textContent), nmLines: Math.round(hd.querySelector('.bg-t2x-nm > span:last-child').getBoundingClientRect().height / parseFloat(getComputedStyle(hd.querySelector('.bg-t2x-nm')).lineHeight)),
          when: N(((hd.querySelector('.bg-t2x-when') || {}).textContent || '').replace(/^(planning|complete|active)/, '')), pill: N((hd.querySelector('.bg-pill') || {}).textContent), shut: !!hd.querySelector('span.lg-row-shut svg'),
          strip: [...c.querySelectorAll('.bg-evseg button')].map(x => ({ t: N(x.textContent), svg: !!x.querySelector('svg.bg-t2x-ico') })),
          rows: [...c.querySelectorAll('.bg-lgx-r')].map(x => ({ cls: [...x.classList].find(k => /^lg-row-/.test(k)), t: N(x.textContent), h: Math.round(x.getBoundingClientRect().height), svg: x.querySelectorAll('svg').length })),
          edit: !!c.querySelector('.lg-row-edit'), wk: (() => { const w = c.querySelector('.bg-lgx-wk'); return w ? { t: N(w.textContent), pill: N((w.querySelector('.bg-pill') || {}).textContent), radius: parseFloat(getComputedStyle(w).borderTopLeftRadius) } : null; })(),
          emoji: emo(c), clip: [...c.querySelectorAll('*')].filter(e => { const q = e.getBoundingClientRect(); return q.width && (q.right > hr.right + 1 || q.left < hr.left - 1); }).length,
          total: Math.round(c.getBoundingClientRect().height) }; };
      const coll = [...host.querySelectorAll('.lg-collapsed-row')].map(x => ({ tile: x.classList.contains('bg-t2t'), radius: parseFloat(getComputedStyle(x).borderTopLeftRadius), t: N(x.textContent), date: N((x.querySelector('.bg-rt-day') || {}).textContent), emoji: emo(x) }));
      return { cards: cards.map(one), coll, over: document.documentElement.scrollWidth > innerWidth + 1 };
    });
    const A = L.cards.find(c => /Wednesday/.test(c.nm)) || {}, D = L.cards.find(c => /Thursday/.test(c.nm)) || {};
    ok(L.cards.length === 2 && A.radius >= 12 && A.mon === 'DEC' && A.day === '8' && (m => m && (+m[1] - +m[2]) > 40)(String(A.border).match(/rgb\((\d+), (\d+)/)), 'L1 ' + tag + ' league header is a red tile with the start date block', A);
    ok(A.nm === 'Buffalo Creek Wednesday Night League' && A.when === 'Season 1 · Everyone posts · 18 holes · 12 weeks' && A.pill === 'planning' && A.shut, 'L2 ' + tag + ' full name, one season line, status, fold caret', A);
    ok(A.h <= (W === 320 ? 140 : 122), 'L3 ' + tag + ' the header is compact (was a tall wrapped column)', A.h);
    ok(A.strip.length === 5 && A.strip.every(s => s.svg) && A.strip.map(s => s.t).join() === 'Details,Leaderboard,Chat,Edit,Delete', 'L4 ' + tag + ' icon tiles with line icons', A.strip);
    ok(!A.edit && A.rows.map(r => r.cls).join() === 'lg-row-players,lg-row-total,lg-row-photos' && A.rows.every(r => r.h >= 50 && r.svg === 2), 'L5 ' + tag + ' Update players / Standings / Photos are tile rows; no duplicate Edit settings', A.rows);
    ok(A.wk && /^Week 1/.test(A.wk.t) && A.wk.pill === 'scheduled' && /(?:Pots|Pools): Skins 5 · CTP 2/.test(A.wk.t) && A.wk.radius >= 12, 'L6 ' + tag + ' the week is a tile with a status pill', A.wk);
    ok(!A.emoji && !D.emoji, 'L7 ' + tag + ' no emoji left on the cards', [A.emoji, D.emoji]);
    ok(D.pill === 'complete' && D.rows.map(r => r.cls).join() === 'lg-row-total,lg-row-photos' && D.mon === 'SEP', 'L8 ' + tag + ' a finished league: same header + Standings / Photos tiles', D);
    ok(L.coll.length === 1 && L.coll[0].tile && L.coll[0].radius >= 12 && /Old League/.test(L.coll[0].t) && L.coll[0].date === '4' && !L.coll[0].emoji, 'L9 ' + tag + ' a shut league is a tile row with the date block', L.coll);
    ok(A.clip === 0 && D.clip === 0 && !L.over, 'L10 ' + tag + ' nothing runs off the screen', { a: A.clip, d: D.clip, over: L.over });
    await p.evaluate(() => { const c = document.querySelector('.bg-lgx'); if (c) c.scrollIntoView(); window.scrollBy(0, -10); });
    if (W === 390) await p.screenshot({ path: '/tmp/v2147_league' + SUF + '.png', fullPage: false }).catch(() => {});
    if (W === 320) await p.screenshot({ path: '/tmp/v2147_league320' + SUF + '.png', fullPage: false }).catch(() => {});
    // the caret still folds the card; the header still opens the league
    const F = await p.evaluate(async () => { let opened = null; lgOpenSeason = (id) => { opened = id; }; const hd = document.querySelector('.bg-lgx .lg-row'); hd.querySelector('.bg-t2x-nm').click(); const o1 = opened;
      hd.querySelector('.lg-row-shut').click(); await new Promise(r => setTimeout(r, 500)); return { o1, shut: !!(window._lgShut && window._lgShut[hd.dataset.id]) }; });
    ok(F.o1 === 's1' && F.shut, 'L11 ' + tag + ' header opens the league, caret folds it', F);

    // ---------- 2. Team rounds ----------
    const T = await p.evaluate(() => {
      const N = s => String(s || '').replace(/\s+/g, ' ').trim(); const IT = e => N(e && (e.innerText != null ? e.innerText : e.textContent));
      bgMyNames = () => ['Tyler OConnor', 'Tyler'];
      const host = document.createElement('div'); host.className = 'panel'; host.id = 'qa-host'; host.style.cssText = 'display:block;padding:12px;background:var(--bg-page,#fff)';
      document.body.prepend(host); document.querySelectorAll('.panel:not(#qa-host)').forEach(x => x.style.display = 'none');
      const mk = (o) => { const d = document.createElement('div'); d.innerHTML = bgRoundTileHtml(Object.assign({ when: '2026-11-28', course: 'Buffalo Creek' }, o)); host.appendChild(d.firstElementChild); return host.lastElementChild; };
      const rd = (el) => ({ big: N((el.querySelector('.bg-rt-gn') || {}).textContent), lbl: N((el.querySelector('.bg-rt-gl') || {}).textContent), av: el.querySelectorAll('.bg-rt-av').length, pn: N((el.querySelector('.bg-rt-pn') || {}).textContent), sub: N((el.querySelector('.bg-rt-sub') || {}).textContent), chip: !!el.querySelector('.bg-rt-sub .bg-chip') });
      const line4 = '4 Man Scramble · Tyler, Frank, Chris, Kevin 58';
      const oth4 = bgRtOthersFromLine(line4);
      const t4 = rd(mk({ others: oth4, subHtml: escapeHtml(line4) }));
      const line2 = '2 Man Scramble · Tyler & Tar 66 · Steve & Gregory 64';
      const t2 = rd(mk({ others: bgRtOthersFromLine(line2), subHtml: bgStatusChip('imported') + escapeHtml(line2) + escapeHtml(' · Not in HCP') }));
      const line0 = 'Tyler & Tar 66 · Steve & Gregory 64';
      const oth0 = bgRtOthersFromLine(line0);
      const t0 = rd(mk({ others: oth0, subHtml: escapeHtml(line0) }));
      const lineS = 'Best Ball · Doughboys 71 · Gold Diggers 69';
      const tS = rd(mk({ subHtml: escapeHtml(lineS) }));
      const plain = 'Tyler 80 · Steve 85 · Gregory 88';
      const tP = rd(mk({ gross: 80, others: bgRtOthersFromLine(plain), subHtml: '' }));
      const live = document.createElement('div'); live.innerHTML = bgRoundLiveCardHtml({ course: 'Buffalo Creek', sub: '2 Man Scramble · Tyler & Tar 30 · Steve & Gregory 31' }); host.appendChild(live.firstElementChild);
      const L2 = host.lastElementChild;
      return { oth4, oth0, t4, t2, t0, tS, tP, live: { big: N((L2.querySelector('.bg-rl-bn') || {}).textContent), lbl: N((L2.querySelector('.bg-rl-bl') || {}).textContent), grid: L2.querySelectorAll('.bg-rl-p').length } };
    });
    ok(T.oth4 === null && T.t4.big === '58' && T.t4.lbl === 'Team' && T.t4.av === 3 && T.t4.pn === 'Frank · Chris · Kevin' && T.t4.sub === '4 Man Scramble', 'T1 ' + tag + ' 4-man scramble: team score big, teammates as circles', T.t4);
    ok(T.t2.big === '66' && T.t2.lbl === 'Team' && T.t2.av === 1 && T.t2.pn === 'Tar' && T.t2.chip && /2 Man Scramble · vs Steve & Gregory 64 · Not in HCP$/.test(T.t2.sub), 'T2 ' + tag + ' 2-man scramble: my team big, the other team under the course, chip kept', T.t2);
    ok(T.oth0 === null && T.t0.big === '66' && T.t0.av === 1 && /vs Steve & Gregory 64/.test(T.t0.sub), 'T3 ' + tag + ' a team line with no game name is read as teams too (not people named "Tyler & Tar")', T.t0);
    ok(!T.tS.big && /Best Ball · Doughboys 71 · Gold Diggers 69/.test(T.tS.sub), 'T4 ' + tag + ' named teams I am not on: no big number, both teams listed', T.tS);
    ok(T.tP.big === '80' && T.tP.lbl === 'Gross' && T.tP.av === 2 && T.tP.pn === 'Steve 85 · Gregory 88', 'T5 ' + tag + ' a stroke round is unchanged', T.tP);
    ok(T.live.big === '30' && T.live.lbl === 'Team so far' && T.live.grid === 0, 'T6 ' + tag + ' live team round: my team score on the blue card', T.live);

    // ---------- 3. Hole-by-Hole ----------
    const H = await p.evaluate(async () => {
      const N = s => String(s || '').replace(/\s+/g, ' ').trim(); const IT = e => N(e && (e.innerText != null ? e.innerText : e.textContent)); const host = document.getElementById('qa-host'); host.innerHTML = '<div id="stats-holebyhole"></div><div id="qa-mix"></div>';
      document.querySelectorAll('#stats-holebyhole').forEach(x => { if (!host.contains(x)) x.id = 'x-hbh'; });
      _hbhLibPars = async () => null; _hbhCourse = null;
      const pars = [4, 4, 3, 5, 4, 4, 3, 5, 4, 4, 4, 3, 5, 4, 4, 3, 5, 4];
      const r1 = [4, 5, 3, 6, 5, 4, 4, 5, 6, 4, 5, 3, 6, 5, 4, 3, 5, 5], r2 = [3, 5, 4, 5, 5, 4, 4, 6, 5, 5, 4, 3, 5, 5, 5, 3, 6, 4];
      const hist = [{ courseId: 'c1', course: 'Buffalo Creek', date: '2026-11-01', holeScores: r1, pars }, { courseId: 'c1', course: 'Buffalo Creek', date: '2026-11-08', holeScores: r2, pars }, { courseId: 'c2', course: 'Heath Golf', date: '2026-10-01', holeScores: r1.slice(0, 9).concat(new Array(9).fill(null)), pars }];
      renderHoleByHole(hist); await new Promise(r => setTimeout(r, 300));
      const c = host.querySelector('.bg-hbh'); const hr = host.getBoundingClientRect();
      const sel = c.querySelector('#hbh-course');
      const out = { sub: N(c.querySelector('#hbh-sub').textContent), sel: !!sel, selR: sel ? parseFloat(getComputedStyle(sel).borderTopLeftRadius) : 0, tiles: c.querySelectorAll('.bg-hbh-c').length, nines: [...c.querySelectorAll('.bg-hbh-nh')].map(IT),
        sum: [...c.querySelectorAll('.bg-hbh-st')].map(IT), heat: ['is-g', 'is-y', 'is-r'].map(k => c.querySelectorAll('.bg-hbh-c.' + k).length), first: IT(c.querySelector('.bg-hbh-c')),
        table: !!c.querySelector('table'), emoji: /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u.test(c.textContent), clip: [...c.querySelectorAll('*')].filter(e => { const q = e.getBoundingClientRect(); return q.width && (q.right > hr.right + 1 || q.left < hr.left - 1); }).length,
        cellW: Math.round(c.querySelector('.bg-hbh-c').getBoundingClientRect().width), over: [...c.querySelectorAll('.bg-hbh-c')].some(x => x.scrollWidth > x.clientWidth + 1) };
      sel.value = 'c2'; sel.onchange(); await new Promise(r => setTimeout(r, 300));
      out.sub2 = N(c.querySelector('#hbh-sub').textContent); out.tiles2 = c.querySelectorAll('.bg-hbh-c').length;
      sel.value = 'c1'; sel.onchange(); await new Promise(r => setTimeout(r, 300));
      return out;
    });
    ok(H.sub === 'Buffalo Creek · 2 rounds' && H.sel && H.selR >= 10 && !H.table && !H.emoji, 'H1 ' + tag + ' tile card: course line under the title, picker as a tile, no table, no emoji', H);
    ok(H.tiles === 18 && H.nines.length === 2 && /^Front 9 Par 36 · Avg/.test(H.nines[0]) && /^Back 9 Par 36/.test(H.nines[1]) && H.first === '1 3.5 P4 B3', 'H2 ' + tag + ' a tile per hole, nine headers with totals', H);
    ok(H.sum.length === 3 && /Avg score .* vs par/.test(H.sum[0]) && /^#\d+ Toughest \+/.test(H.sum[1]) && /^#\d+ Your best/.test(H.sum[2]) && H.heat[0] + H.heat[1] + H.heat[2] > 0, 'H3 ' + tag + ' summary tiles + heat colours', { sum: H.sum, heat: H.heat });
    ok(H.sub2 === 'Heath Golf · 1 round' && H.tiles2 === 9, 'H4 ' + tag + ' switching course updates the line; a nine-hole set shows one nine', H);
    ok(H.clip === 0 && !H.over && H.cellW >= 24, 'H5 ' + tag + ' nine across fits without clipping', { clip: H.clip, over: H.over, w: H.cellW });
    await p.locator('#qa-host .bg-hbh').screenshot({ path: '/tmp/v2147_hbh_' + W + SUF + '.png' }).catch(() => {});

    // ---------- 4. Scoring Mix ----------
    const M = await p.evaluate(() => {
      const N = s => String(s || '').replace(/\s+/g, ' ').trim(); const IT = e => N(e && (e.innerText != null ? e.innerText : e.textContent)); const host = document.getElementById('qa-mix');
      const hist = [{ gross: 84, complete: true, date: 1, scoreMix: { eagle: 0, birdie: 2, par: 8, bogey: 6, dbl: 2, holes: 18 } }, { gross: 88, complete: true, date: 2, scoreMix: { eagle: 1, birdie: 1, par: 7, bogey: 7, dbl: 2, holes: 18 } }];
      let html = ''; try { html = buildStatsInsights(hist); } catch (e) { return { err: String(e) }; }
      host.innerHTML = html; const c = host.querySelector('.bg-mix'); if (!c) return { none: true };
      const hr = host.getBoundingClientRect();
      const tiles = [...c.querySelectorAll('.bg-mix-t')].map(x => ({ t: IT(x), top: getComputedStyle(x, '::before').backgroundColor, h: Math.round(x.getBoundingClientRect().height) }));
      const segs = [...c.querySelectorAll('.bg-mix-bar span')].map(x => ({ w: Math.round(x.getBoundingClientRect().width), bg: getComputedStyle(x).backgroundColor, r: parseFloat(getComputedStyle(x).borderTopLeftRadius) }));
      return { big: IT(c.querySelector('.bg-mix-hd .bg-t2x-big')), sub: N(c.querySelector('.bg-mix-sub').textContent), title: N(c.querySelector('h3').textContent), tiles, segs, emoji: /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u.test(c.textContent),
        clip: [...c.querySelectorAll('*')].filter(e => { const q = e.getBoundingClientRect(); return q.width && (q.right > hr.right + 1 || q.left < hr.left - 1); }).length, wrap: [...c.querySelectorAll('.bg-mix-t small')].some(x => x.scrollWidth > x.clientWidth + 1) };
    });
    ok(M && !M.err && !M.none && M.title === 'Scoring mix' && M.big === '53% Par or better' && M.sub === '36 holes played' && !M.emoji, 'M1 ' + tag + ' title, holes, par-or-better big, no emoji', M);
    ok(M.tiles && M.tiles.length === 5 && M.tiles.map(t => t.t).join('|') === 'Eagle+ 1 3%|Birdie 3 8%|Par 15 42%|Bogey 13 36%|Double+ 4 11%', 'M2 ' + tag + ' a tile per result with count and %', M.tiles);
    ok(M.segs && M.segs.length === 5 && M.segs.every(s => s.r >= 5) && new Set(M.segs.map(s => s.bg)).size === 5 && M.segs[2].w > M.segs[0].w * 5, 'M3 ' + tag + ' rounded segmented bar, five distinct app colours', M.segs);
    ok(M.tiles.every(t => t.top && t.top !== 'rgba(0, 0, 0, 0)') && M.clip === 0 && !M.wrap, 'M4 ' + tag + ' coloured tile tops, fits with no clipping', { tiles: M.tiles, clip: M.clip, wrap: M.wrap });
    await p.locator('#qa-mix .bg-mix').screenshot({ path: '/tmp/v2147_mix_' + W + SUF + '.png' }).catch(() => {});
    await p.locator('#qa-host').screenshot({ path: '/tmp/v2147_stats_' + W + SUF + '.png' }).catch(() => {});

    ok(errs.length === 0, 'Z ' + tag + ' no page errors', errs);
    await ctx.close();
  }
  await b.close();
  fails.forEach(f => console.log('  FAIL  ' + f));
  console.log((fails.length ? 'FAILED ' : 'PASSED ') + (n - fails.length) + '/' + n);
  process.exit(fails.length ? 1 : 0);
})();
// v2263 words: test-only fix -- the wording asserted above follows Tyler's decisions #25-#27 (sentence case, "Unit totals", "Leaderboard").
// v2271 words: test-only fix -- the card strip reads "Leaderboard" (Tyler 12/12).
