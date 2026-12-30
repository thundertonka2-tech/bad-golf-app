// qa/qa_v2179_ui_no_emoji_titles_buttons.js -- v2179 overnight UI audit. Tyler: "no emoji on buttons or section titles".
// Fails if any visible button label or h1-h4 / <summary> / section title on the main screens carries an emoji
// (anywhere in a title; leading in a button label -- icon-only buttons, game-tile icon circles, player bubbles,
// badges and the bottom nav keep theirs), plus a few dark-mode contrast and a11y spot checks from the same audit.
// v2182 Tyler decision Q37: in-app callout lines (⚠️ duplicates, 🔒 LOCKED, 🥇 Champion, 🏁 every day finished, 🔁 Most
// mulligans, 👑 scorekeeper, 💧 Sips, admin ✅/❌ sweep banners) carry no leading emoji -- E (runtime) and F (source) --
// while share texts and the shared picture keep theirs (G).
//   node qa/qa_v2179_ui_no_emoji_titles_buttons.js golf-app.html
const { chromium } = require('playwright'), path = require('path'), fs = require('fs');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html');
  const EV = JSON.parse(fs.readFileSync(path.join(__dirname, 'fixtures/badwed_1202_event.json'), 'utf8'));
  const b = await chromium.launch(); const fails = []; let n = 0;
  const ok = (c, name, d) => { n++; if (!c) fails.push(name + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 900) : '')); };
  for (const [W, dark] of [[390, false], [320, true]]) {
    const tag = W + (dark ? ' dark' : '');
    const ctx = await b.newContext({ viewport: { width: W, height: 844 }, isMobile: true, hasTouch: true }); await ctx.route(/supabase\.co/, r => r.abort());
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
    await p.goto('file://' + FILE); await p.waitForTimeout(2300); await p.addStyleTag({ content: '#edit-name-modal,#auth-modal{display:none!important}' });
    const R = await p.evaluate(async ({ EV, dark }) => {
      if (dark) document.documentElement.setAttribute('data-theme', 'dark');
      const W8 = ms => new Promise(r => setTimeout(r, ms));
      const EMO = /(?:\d️?⃣|[\u{1F300}-\u{1FAFF}\u{2600}-\u{2712}\u{2719}-\u{27BF}\u{2B50}\u{2B05}-\u{2B07}\u{2139}])/u;
      const KEEP = (typeof _BG_BTN_KEEP !== 'undefined' ? _BG_BTN_KEEP : '.bottom-nav') + ', .bdg-emo, [class*="bgb-"]';
      const vis = e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && (!e.checkVisibility || e.checkVisibility({ checkVisibilityCSS: true })); };
      const scan = (where) => {
        const out = [];
        document.querySelectorAll('h1, h2, h3, h4, summary, .bg-info-modal-title, .t2-wiz-title, .course-list-group-label, .t2-bets-heading-tourney, .t2-bets-heading-group').forEach(h => {
          if (!vis(h) || h.closest(KEEP)) return; const _c = h.cloneNode(true); _c.querySelectorAll('.gg-crow-ico, .t2-crow-img, .bg-gt-ic, .bg-ss-av').forEach(x => x.remove()); const t = (_c.textContent || '').replace(/\s+/g, ' ').trim();   // an icon in its own icon box (the tile pattern) is not a title emoji
          if (t && EMO.test(t.replace(/[✓✕▸▾▴▲▼]/g, ''))) out.push(where + ' title: ' + t.slice(0, 60));
        });
        document.querySelectorAll('button, [role="button"]').forEach(x => {
          if (!vis(x) || x.closest(KEEP)) return; const t = (x.textContent || '').replace(/\s+/g, ' ').trim();
          if (new RegExp('^' + EMO.source, 'u').test(t) && t.replace(new RegExp(EMO.source + '\\uFE0F?', 'gu'), '').trim()) out.push(where + ' button: ' + t.slice(0, 60));
        });
        return out;
      };
      const closeAll = () => document.querySelectorAll('.modal-overlay.show').forEach(m => m.classList.remove('show'));
      saveGame = async () => true; const bad = [];
      for (const tab of ['home', 'rounds', 'tourneys', 'stats', 'setup', 'crew', 'profile', 'bets', 'times', 'badges', 'courses']) {
        try { switchTab(tab); } catch (e) {} await W8(700); closeAll(); await W8(120); bad.push(...scan(tab));
      }
      // Info modal title (built at runtime from the tile)
      try { switchTab('bets'); await W8(500); const t = [...document.querySelectorAll('#panel-bets button')].filter(x => x.offsetParent)[0]; if (t) { t.click(); await W8(400); bad.push(...scan('info-modal')); } closeAll(); } catch (e) {}
      // a live round: Score + Board
      const T = { id: '521f7c21-5f55-45e4-8d8b-4005a9d54dcf', name: EV.name, num_days: 1, status: 'active', settings: EV.settings, commissioner_id: 'u0' };
      const rows = EV.rounds.map(r => ({ code: r.data.code, data: JSON.parse(JSON.stringify(r.data)), updated_at: r.updated_at }));
      t2Get = async () => T; t2GetX = async () => ({ ok: true, data: T }); t2GetPlayers = async () => []; loadTourneyRawRounds = async () => rows; loadGame = async c => (rows.find(r => r.code === c) || {}).data || null;
      gpsResolveMyId = () => 'g1b'; try { _t2FetchFieldSkinMap = async () => ({}); _t2RefreshCrossGpsCache = async () => {}; } catch (e) {}
      const g = rows.find(r => r.code === 'PINE27').data; state.game = g; state.currentHole = 10; state.viewOnlyMode = false;
      switchTab('score'); renderScoreEntry(); await W8(1200); closeAll(); bad.push(...scan('score'));
      switchTab('board'); renderBoard(); await W8(1000); bad.push(...scan('board'));
      // a heading written later by code loses its emoji; an emoji-only one keeps it
      const h = document.createElement('h3'); h.textContent = '🎲 Games later'; document.body.appendChild(h);
      const h2 = document.createElement('h2'); h2.textContent = '🏆'; document.body.appendChild(h2); await W8(150);
      // dark mode: the white TOURNEY tag on the live card keeps readable text
      let tagC = null; try { const d = document.createElement('div'); d.className = 'bg-rl bg-rl--t'; d.innerHTML = '<span class="bg-rl-tag">TOURNEY</span>'; document.body.appendChild(d); await W8(400); const _t = getComputedStyle(d.firstChild); tagC = [_t.color, _t.backgroundColor]; d.remove(); } catch (e) {}
      // GPS "not mapped" title on the dark panel
      const gt = document.getElementById('gps-setup-title'); const gtc = gt ? getComputedStyle(gt).color : null;
      // v2182 Q37: the admin sweep banners and the Sips / scorekeeper style callouts start with words, not an emoji
      const lead = new RegExp('^' + EMO.source, 'u'); const callouts = [];
      try { _bgSweepDone('TX', 'ok'); callouts.push(document.querySelector('#bg-sweep-ov > div').textContent.trim()); _bgSweepFail('TX', 3, 'x'); callouts.push(document.querySelector('#bg-sweep-ov > div').textContent.trim()); document.getElementById('bg-sweep-ov').remove(); } catch (e) { callouts.push('ERR ' + e); }
      const calloutBad = callouts.filter(t => lead.test(t) || /^ERR/.test(t));
      return { bad, later: h.textContent, solo: h2.textContent, tagC, gtc, callouts, calloutBad };
    }, { EV, dark });
    ok(R.bad.length === 0, tag + ' A: no emoji in any title or at the start of any button label on the main screens', R.bad.slice(0, 20));
    ok(R.later === 'Games later' && R.solo === '🏆', tag + ' B: a title added later loses its emoji; an emoji-only one keeps it', [R.later, R.solo]);
    /* v2369: the live card is no longer solid blue (12/20), so the tag is green on dark green; what matters is that it reads */
    const _cr = (a, b) => { const L = c => { const v = c.match(/[\d.]+/g).slice(0, 3).map(x => { x /= 255; return x <= .03928 ? x / 12.92 : Math.pow((x + .055) / 1.055, 2.4); }); return .2126 * v[0] + .7152 * v[1] + .0722 * v[2]; }, x = L(a), y = L(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
    ok(R.tagC && _cr(R.tagC[0], R.tagC[1]) >= 4.5, tag + ' C: the TOURNEY tag on the live card is easy to read (4.5:1 or better)', R.tagC);
    ok(R.gtc === 'rgb(123, 182, 232)', tag + ' D: GPS "not mapped" title reads on the dark panel', R.gtc);
    ok(R.callouts.length === 2 && !R.calloutBad.length && /^TX SWEEP COMPLETE$/.test(R.callouts[0]), tag + ' E: the admin sweep banners start with words, not ✅ / ❌ (v2182 Q37)', R.callouts);
    ok(!errs.length, tag + ' Z: no page errors', errs);
    await ctx.close();
  }
  await b.close();
  // v2182 Q37 -- F: the in-app callouts are written without their leading emoji; G: the share texts / shared picture keep theirs
  { const SRC = fs.readFileSync(FILE, 'utf8');
    const OLDC = ['">⚠️ \' + dupes.length', '">🔒 \' + esc(nm) + \' is LOCKED', '">🔁 Most mulligans: ', '">🥇 Champion: ', '">🏁 Every day is finished', '">👑 You\\\'re the scorekeeper',
      '">💧 Sips · hole', '">💧 Sips this hole', '">✅ \'+st+\' SWEEP COMPLETE', '">❌ \'+st+\' sweep FAILED', "title.textContent = '✅ DONE — '"];
    const left = OLDC.filter(x => SRC.indexOf(x) >= 0);
    ok(!left.length, 'F: no in-app callout starts with its old emoji (v2182 Q37)', left);
    const NEWC = ['Most mulligans: ${', '">Champion: \' + nm(st.champion)', '">You\\\'re the scorekeeper — Group', '">Every day is finished — see the E', '">\'+st+\' SWEEP COMPLETE'];
    ok(NEWC.every(x => SRC.indexOf(x) >= 0), 'F2: the callouts are still there, just without the emoji', NEWC.filter(x => SRC.indexOf(x) < 0));
    ok(SRC.indexOf("title = ((t && t.name) || 'Tournament') + ' — every game'") >= 0 /* v2462: patch_v2462_01 took this one's trophy off on purpose; the pairings picture keeps its own */ && SRC.indexOf("ctx.fillText('🏆 ' + (tourneyName") >= 0, 'G: the shared picture keeps its emoji titles'); }
  fails.forEach(f => console.log('  FAIL  ' + f));
  console.log((fails.length ? 'FAILED ' : 'PASSED ') + (n - fails.length) + '/' + n); process.exit(fails.length ? 1 : 0);
})();
