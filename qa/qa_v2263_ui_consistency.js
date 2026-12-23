// qa/qa_v2263_ui_consistency.js -- v2263 "look" build (Tyler 12/12: take every recommendation). Extends
// qa_v2260_ui_consistency.js: sections A-D are that test unchanged (title scale, no emoji titles, "Unit totals",
// contrast floors); the new sections are the approved look items:
//   E  #19 Profile titles are 20 / 800 like every other tab (19 under 375px); #20 Stats card titles are bold titles,
//      not the small CAPITALS label (a small label lower inside a card stays a label)
//   F  #22 dark mode: every selected fill that carries white text (chips, segments, TEMP, my chat bubble, ticks, the
//      selected score, inline-painted fills) clears 4.5:1 through ONE variable (--bg-brand-fill = #2f6fb0); blue TEXT on a
//      dark card keeps 4.5:1 (the root blue is not darkened); blue words on the blue tint and the white pills on the
//      live card clear 4.5:1 too
//   G  the remaining faint text: tab-bar "i", past days on Tee times, bubble colours, badge pips / progress, the
//      "Scheduled" pill, Hole-by-Hole red cells, the empty-score dash, Add-a-friend status words, un-ticked players
//   H  #23 "Decline" on Friend request / Game invite is the neutral secondary button, not the red one
//   I  #17 phone sideways: the tab bar is icons-only and shorter, tabs keep 44px, labels stay for screen readers
//   J  #18 the Leaderboard tab strip is 44px tall
//   K  #21 sheet header on the sheets this file can open without a backend: title left, one boxed X top-right that
//      closes the sheet; Back still closes it; the tournament setup title is left / 17 / 700
//      (every sheet in the app is swept by qa_v2263_sheet_headers.js)
//   node qa/qa_v2263_ui_consistency.js golf-app.html
const { chromium } = require('playwright'), path = require('path'), fs = require('fs');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html');
  const SRC = fs.readFileSync(FILE, 'utf8');
  const b = await chromium.launch(); const fails = []; let n = 0;
  const ok = (c, name, d) => { n++; if (!c) fails.push(name + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 700) : '')); };
  // ---- C (source): the section name is "Unit totals" ----
  const code = SRC.replace(/<!--[\s\S]*?-->/g, ' ').replace(/\/\*[\s\S]*?\*\//g, ' ').replace(/(^|[\s;{}(),])\/\/[^\n]*/g, '$1');
  const badCase = (code.match(/Unit Totals|UNIT TOTALS|Units Totals|Units totals/g) || []);
  ok(badCase.length === 0, 'C1 "Unit totals" is sentence case everywhere in the app text', badCase.slice(0, 5));
  // ---- B (source): the tagged titles ----
  ok(/_BG_TITLE_SEL = '[^']*\.bg-sec[^']*\.bg-ttl-x/.test(SRC), 'B0 the tidy pass covers .bg-sec and .bg-ttl-x titles');
  for (const [W, dark] of [[390, false], [320, true]]) {
    const tag = W + (dark ? ' dark' : ' light');
    const ctx = await b.newContext({ viewport: { width: W, height: 844 }, isMobile: true, hasTouch: true }); await ctx.route(/supabase\.co/, r => r.abort());
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
    await p.goto('file://' + FILE); await p.waitForTimeout(2300); await p.addStyleTag({ content: '#edit-name-modal,#auth-modal{display:none!important}' });
    const R = await p.evaluate(async (dark) => {
      document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light');
      const W8 = ms => new Promise(r => setTimeout(r, ms)); const out = {};
      const EMO = /(?:\d️?⃣|[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B50}\u{2B05}-\u{2B07}\u{2139}])/u;
      const fsw = e => { const cs = getComputedStyle(e); return [parseFloat(cs.fontSize), parseInt(cs.fontWeight)]; };
      const lum = c => { const m = String(c).match(/\d+(\.\d+)?/g).slice(0, 3).map(Number).map(v => v / 255).map(v => v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)); return 0.2126 * m[0] + 0.7152 * m[1] + 0.0722 * m[2]; };
      const cr = (a, c) => { const x = lum(a), y = lum(c); return Math.round((Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05) * 100) / 100; };
      const mk = (parent, html) => { const d = document.createElement('div'); d.innerHTML = html; const el = d.firstElementChild; parent.appendChild(el); return el; };
      // ---- A: title scale ----
      out.h2 = []; out.sec = [];
      for (const tab of ['home', 'rounds', 'tourneys', 'league', 'stats', 'setup', 'crew', 'bets', 'times', 'badges', 'courses']) {
        try { switchTab(tab, { skipActivePrompt: true }); } catch (e) {} await W8(350);
        const pn = document.querySelector('.panel.active'); if (!pn) continue;
        pn.querySelectorAll('h2').forEach(h => { const [s, w] = fsw(h); if (!h.closest('.modal-overlay') && (s !== (innerWidth < 375 ? 19 : 20) || w !== 800)) out.h2.push(tab + ': ' + (h.textContent || '').trim().slice(0, 30) + ' ' + s + '/' + w); });
        pn.querySelectorAll('.bg-sec').forEach(h => { const [s, w] = fsw(h); if (!h.closest('.setup-nocourse #setup-card-course') && (s !== (innerWidth < 375 ? 19 : 20) || w !== 800)) out.sec.push(tab + ': ' + (h.textContent || '').trim().slice(0, 30) + ' ' + s + '/' + w); });
      }
      const lgSec = mk(document.getElementById('panel-league'), '<div class="bg-sec">Matches</div>'); out.lgSec = fsw(lgSec); lgSec.remove();
      // ---- E: Profile + Stats titles ----
      try { switchTab('profile', { skipActivePrompt: true }); } catch (e) {} await W8(350);
      out.prof = [...document.querySelectorAll('#panel-profile > .card > h2, #panel-profile > .card > h3, #panel-profile > details.card > summary, #panel-profile .bg-prof-h')].filter(h => h.getClientRects().length).map(h => (h.textContent || '').trim().slice(0, 24) + ' ' + fsw(h).join('/'));
      const stc = mk(document.getElementById('panel-stats'), '<div><div class="card"><h3 style="margin-top:0;margin-bottom:2px">Accuracy Trends</h3><p>x</p><h3>Putts by round</h3></div><div class="card bg-mix"><div class="bg-mix-hd"><div><h3 style="margin:0">Scoring Mix</h3></div></div></div><div class="card"><div class="bg-hbh-hd"><div><h3 style="margin:0">Hole-by-Hole</h3></div></div></div></div>');
      try { switchTab('stats', { skipActivePrompt: true }); } catch (e) {} await W8(250);
      out.statsT = [...stc.querySelectorAll('h3')].map(h => (h.textContent || '').trim() + ' ' + fsw(h).join('/') + ' ' + getComputedStyle(h).textTransform); stc.remove();
      out.statsReal = [...document.querySelectorAll('#panel-stats .card > h3:first-child')].filter(h => h.getClientRects().length).map(h => (h.textContent || '').trim().slice(0, 24) + ' ' + fsw(h).join('/') + ' ' + getComputedStyle(h).textTransform);
      out.scoreH3 = [...document.querySelectorAll('#score-games-section > h3, #score-tab-scorecard-section > h3')].map(h => (h.textContent || '').trim() + ' ' + fsw(h).join('/'));
      const sheet = mk(document.body, '<div class="modal-overlay show" id="qa-sheet"><div class="modal"><h2 style="margin:0 0 4px;font-size:19px">Printables</h2><div><h2 style="margin:0;font-size:18px">Game Totals</h2></div><h2>Plain</h2><div class="bg-info-modal-head"><h2 class="bg-info-modal-title">Banker</h2></div><div id="evlb-body"><h3 style="margin:6px 0 0">Cup standings</h3><h3 style="margin:14px 0 4px;font-size:15px">Unit totals</h3></div></div></div>');
      await W8(120);
      out.sheetH2 = [...sheet.querySelectorAll('h2')].map(h => fsw(h).join('/')); out.evlbH3 = [...sheet.querySelectorAll('#evlb-body > h3')].map(h => fsw(h).join('/')); sheet.remove();
      // ---- B: emoji ----
      const t1 = mk(document.body, '<div class="bg-ttl-x">\u{1F608} Foes</div>'), t2 = mk(document.getElementById('panel-setup'), '<div class="bg-sec"><span class="bg-sec-ico">⛳</span>Course</div>'), t3 = mk(document.body, '<div class="bg-ttl-x">\u{1F3C6}</div>');
      await W8(200); out.tidy = [t1.textContent, t2.textContent, t3.textContent, getComputedStyle(t2.querySelector('.bg-sec-ico')).display]; t1.remove(); t2.remove(); t3.remove();
      out.setupSec = [...document.querySelectorAll('#panel-setup .bg-sec')].map(e => (e.textContent || '').replace(/\s+/g, ' ').trim()).filter(t => EMO.test(t));
      try { openCourseRequestModal(); await W8(400); const ov = document.getElementById('course-req-ov'); out.req = ov ? (ov.querySelector('.bg-ttl-x') || {}).textContent || 'NO TITLE CLASS' : 'no sheet'; if (ov) ov.remove(); } catch (e) { out.req = 'ERR ' + e; }
      const wm = document.getElementById('welcome-modal'); out.welcome = wm ? [...wm.querySelectorAll('div')].filter(d => /New to these games/.test(d.textContent) && d.children.length === 0).map(d => d.textContent.trim()) : [];
      out.heads = [];
      for (const tab of ['home', 'rounds', 'tourneys', 'league', 'stats', 'setup', 'crew', 'profile', 'bets', 'times', 'badges', 'courses']) {
        try { switchTab(tab, { skipActivePrompt: true }); } catch (e) {} await W8(300);
        const pn = document.querySelector('.panel.active'); if (!pn) continue;
        pn.querySelectorAll('h1, h2, h3, h4, summary, .bg-sec, .bg-ttl-x').forEach(h => { if (h.closest(typeof _BG_BTN_KEEP !== 'undefined' ? _BG_BTN_KEEP : '.bottom-nav')) return; const c = h.cloneNode(true); c.querySelectorAll('.gg-crow-ico, .t2-crow-img, .bg-gt-ic, .bg-ss-av').forEach(x => x.remove()); const t = (c.textContent || '').replace(/\s+/g, ' ').trim(); if (t.replace(new RegExp(EMO.source + '\\uFE0F?', 'gu'), '').trim() && new RegExp('^' + EMO.source, 'u').test(t)) out.heads.push(tab + ': ' + t.slice(0, 40)); });
      }
      // ---- D: contrast ----
      switchTab('home'); await W8(200);
      const card = mk(document.getElementById('panel-home'), '<div class="card"><div class="bg-mix-grid"><div class="bg-mix-t" style="--c:var(--st-g1)"><small>Birdie</small><b>2</b><em>4%</em></div><div class="bg-mix-t" style="--c:var(--st-r1)"><small>Double+</small><b>9</b><em>27%</em></div></div><p id="qa-body">Body</p><p id="qa-muted" class="help-text">Muted</p><button class="bg-btn bg-btn--primary primary" id="qa-pb">Save</button></div>');
      await W8(150);
      const surf = getComputedStyle(card).backgroundColor;
      out.mix = [...card.querySelectorAll('.bg-mix-t')].map(t => cr(getComputedStyle(t.querySelector('em')).color, getComputedStyle(t).backgroundColor));
      out.body = cr(getComputedStyle(card.querySelector('#qa-body')).color, surf); out.muted = cr(getComputedStyle(card.querySelector('#qa-muted')).color, surf);
      const pb = card.querySelector('#qa-pb'); out.pb = cr(getComputedStyle(pb).color, getComputedStyle(pb).backgroundColor); card.remove();
      out.arrow = [...document.querySelectorAll('button')].filter(x => /Enter a past round/i.test(x.textContent) && x.querySelector('span[aria-hidden="true"]')).map(x => cr(getComputedStyle(x.querySelector('span[aria-hidden="true"]')).color, getComputedStyle(x).backgroundColor));
      // ---- effective contrast of an element's own text: ancestors' opacity + every translucent layer under it ----
      const P = s => { const m = String(s).match(/rgba?\(([^)]+)\)/); if (!m) return null; const p = m[1].split(/[,\s/]+/).filter(Boolean).map(Number); return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 }; };
      const over = (t, b2) => ({ r: t.r * t.a + b2.r * (1 - t.a), g: t.g * t.a + b2.g * (1 - t.a), b: t.b * t.a + b2.b * (1 - t.a), a: 1 });
      const L2 = c => { const m = [c.r, c.g, c.b].map(v => v / 255).map(v => v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)); return 0.2126 * m[0] + 0.7152 * m[1] + 0.0722 * m[2]; };
      const bgUnder = el => { const st = []; for (let e = el; e && e.nodeType === 1; e = e.parentElement) { const cs = getComputedStyle(e); const bi = cs.backgroundImage;
          if (bi && /gradient/.test(bi)) { const stops = (bi.match(/rgba?\([^)]+\)/g) || []).map(P).filter(Boolean); if (stops.length) { const a = stops.reduce((s, x) => ({ r: s.r + x.r, g: s.g + x.g, b: s.b + x.b, a: s.a + x.a }), { r: 0, g: 0, b: 0, a: 0 }), k = stops.length; st.push({ r: a.r / k, g: a.g / k, b: a.b / k, a: a.a / k }); } }
          const c = P(cs.backgroundColor); if (c && c.a > 0) { st.push(c); if (c.a >= 0.99) break; } }
        let o = P(getComputedStyle(document.body).backgroundColor) || { r: 255, g: 255, b: 255, a: 1 }; if (!o.a) o = { r: 255, g: 255, b: 255, a: 1 }; for (let i = st.length - 1; i >= 0; i--) o = over(st[i], o); return o; };
      const ecr = el => { if (!el) return 0; let op = 1; for (let e = el; e && e.nodeType === 1; e = e.parentElement) op *= parseFloat(getComputedStyle(e).opacity); const B = bgUnder(el); const f0 = P(getComputedStyle(el).color); const f = over(Object.assign({}, f0, { a: f0.a * op }), B); const x = L2(f), y = L2(B); return Math.round((Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05) * 100) / 100; };
      const hexOf = el => { const c = P(getComputedStyle(el).backgroundColor); return '#' + [c.r, c.g, c.b].map(v => Math.round(v).toString(16).padStart(2, '0')).join(''); };
      // ---- F: selected fills under white text ----
      const fx = mk(document.getElementById('panel-home'), '<div class="card" id="qa-fx">'
        + '<span class="hcp-temp-badge" data-q="TEMP badge">TEMP</span>'
        + '<div class="bg-rt-chips"><button class="bg-btn bg-rt-chip is-on" data-q="Home / Rounds filter chip (selected)">All</button></div>'
        + '<div class="bg-cm bg-cm--me"><div class="bg-cm-col"><div class="bg-cm-bub" data-q="my chat bubble">Thanks</div></div></div>'
        + '<div id="crew-sort-chips"><button class="bg-btn bg-btn--chip bg-sortchip active" data-q="Friends sort chip (selected)">Units</button></div>'
        + '<div id="rb-sc-tiles"><button class="bg-btn bg-btn--chip bg-ss-tab is-on" data-q="scorecard Strokes / Units tab (selected)">Strokes</button></div>'
        + '<div id="opts-ctp"><button class="bg-btn ctp-mode-btn on" data-q="CTP pay mode (selected)">Pay each hole</button></div>'
        + '<div class="t2-wiz-dots"><button class="bg-btn t2-wiz-dot done cur" data-q="setup step dot (current)">1</button></div>'
        + '<div class="bg-tw is-today"><span class="bg-tw-date" data-q="Tee times: today"><span class="bg-tw-mon" data-q="Tee times: today month">DEC</span></span></div>'
        + '<button class="bg-si-num bg-si-on" data-q="Fix the card: picked number">9</button>'
        + '<label class="bg-xb-pl on"><span class="bg-xb-pl-ck" data-q="cross-bet player tick">✓</span></label>'
        + '<div class="roster-check" data-q="add-players tick (painted inline)" style="width:24px;height:24px;border:2px solid var(--accent);background:var(--accent);color:#fff">✓</div>'
        + '<button class="bg-btn bg-btn--seg evlb-tab" data-q="Leaderboard tab (selected, painted inline)" style="background:var(--accent);color:#fff;border:1px solid var(--accent)">Tournament</button>'
        + '<button class="bg-btn bg-btn--full full t2-open-round" data-q="Join now (painted inline)" style="background:var(--accent);color:#fff;border:none">Join now</button>'
        + '<span data-q="count pill (painted inline)" style="background:var(--accent);color:#fff;border-radius:999px;padding:3px 11px">1 player</span>'
        + '<div class="participant-chip bg-avtoggle active"><span class="bg-av" data-q="ticked player bubble">IB</span></div>'
        + '<div id="t2ap-scope"><button class="bg-btn bg-btn--sm small primary" data-q="Friends / All users switch (selected)">Friends</button></div>'
        + '<div id="edit-profile-avatar-qa" class="crew-avatar" data-q="initials bubble (default blue)">IB</div>'
        + '<div id="score-entries"><div class="score-entry score-entry--grid bgfl"><div class="score-grid"><button class="sg is-on" data-q="selected score on the score card"><span class="sg-n">4</span><small data-q="selected score label">Par</small></button></div></div></div>'
        + '<span id="qa-bluetext" style="color:var(--accent)">blue words on a card</span>'
        + '<span class="bg-rt-date"><span class="bg-rt-mon" id="qa-mon">DEC</span></span><span class="bg-wolf-tag" id="qa-wolf">Captain</span><details class="bg-rules"><summary id="qa-rules">How it works</summary></details>'
        + '<div class="bg-rl"><span class="bg-rl-pill" id="qa-live">LIVE</span><span class="bg-rl-p"><span class="bg-rl-pn" id="qa-pn">You</span><span class="bg-rl-ps" id="qa-ps">30</span></span></div>'
        + '<span class="bg-pill" id="qa-redpill" style="font-size:10px;background:var(--bg-danger,#c2402f);color:#fff">off by 0</span>'
        + '</div>');
      await W8(150);
      out.fills = [...fx.querySelectorAll('[data-q]')].map(e => [e.getAttribute('data-q'), ecr(e), hexOf(e)]);
      out.blueText = ecr(fx.querySelector('#qa-bluetext')); out.tint = ['qa-mon', 'qa-wolf', 'qa-rules'].map(i => ecr(fx.querySelector('#' + i))); out.live = ['qa-live', 'qa-pn', 'qa-ps'].map(i => ecr(fx.querySelector('#' + i))); out.redpill = ecr(fx.querySelector('#qa-redpill'));
      out.fillVar = getComputedStyle(document.documentElement).getPropertyValue('--bg-brand-fill').trim(); out.accentVar = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim();
      fx.remove();
      // ---- G: the remaining faint text ----
      const g = mk(document.getElementById('panel-home'), '<div class="card" id="qa-g">'
        + '<span class="bdg-coin on"><span class="bdg-pip" id="qa-pip1" style="background:#2f9e4f;min-width:14px;height:12px;font-size:10px">×2</span><span class="bdg-pip" id="qa-pip2" style="background:#d9534f">×2</span></span>'
        + '<span class="bgb-al-pr" id="qa-pr1" style="color:#7c5cbf">4 / 10</span><span class="bgb-al-pr" id="qa-pr2" style="color:#1f8a8a">2 / 5</span>'
        + '<span class="bg-pill bg-pill-sched" id="qa-sched">Scheduled</span>'
        + '<div class="bg-hbh-c is-r"><b id="qa-hbh">5.0</b></div>'
        + '<div class="af-static" style="opacity:0.7"><span id="qa-af1" style="font-size:12px;font-weight:600;color:var(--accent)">✓ Friends</span><span id="qa-af2" style="font-size:12px;font-weight:600;color:var(--text-muted)">Pending</span></div>'
        + '<div id="score-entries"><div class="score-entry score-entry--grid bgfl"><div class="score-stepper"><div class="val empty" id="qa-dash">—</div></div></div></div>'
        + '<div class="participant-chip bg-avtoggle"><span class="bg-av off" id="qa-avoff">KW</span></div>'
        + '<div class="bg-ss-nine"><span class="bg-ss-mark bg-ss-bir" id="qa-bir">2</span></div>'
        + '<div class="gps-hole-card"><div class="fmb-top par3"><div class="cell"><div class="lbl" id="qa-par3">FRONT</div></div></div></div>'
        + '</div>');
      const tw = mk(document.getElementById('panel-times'), '<div class="times-wk-day bg-tw is-past" id="qa-tw"><div class="times-wk-dh"><span class="bg-tw-date"><span class="bg-tw-mon">DEC</span><span class="bg-tw-dnum">6</span></span><span class="bg-tw-wd"><span class="bg-tw-wdn">Sunday</span><span class="bg-tw-sub"><span class="bg-tw-md">Dec 6 · </span>No tee times</span></span></div></div>');
      const sp = mk(document.getElementById('setup-card-players') || document.getElementById('panel-setup'), '<div class="player-row" id="qa-pr"><div class="pr-head"><span class="pr-chev">▾</span></div></div>');
      const showP = id => { const pn = document.getElementById(id); const was = pn.style.display; pn.style.display = 'block'; return () => { pn.style.display = was; }; };
      await W8(120);
      out.faint = {}; ['qa-pip1', 'qa-pip2', 'qa-pr1', 'qa-pr2', 'qa-sched', 'qa-hbh', 'qa-af1', 'qa-af2', 'qa-dash', 'qa-avoff', 'qa-bir', 'qa-par3'].forEach(i => { out.faint[i] = ecr(g.querySelector('#' + i)); });
      { const un = showP('panel-times'); out.past = [...tw.querySelectorAll('.bg-tw-mon, .bg-tw-dnum, .bg-tw-wdn, .bg-tw-sub, .bg-tw-md')].map(e => [e.className, ecr(e)]); un(); }
      { const un = showP('panel-setup'); const cv = sp.querySelector('.pr-chev'); out.chev = cv.closest('#setup-card-players') ? ecr(cv) : null; un(); }
      { const i = document.querySelector('#bottom-nav .bnav-info'); out.navI = i ? [ecr(i), parseFloat(getComputedStyle(i).fontSize), Math.round(i.getBoundingClientRect().width)] : null; }
      g.remove(); tw.remove(); sp.remove();
      // ---- H: Decline is the neutral secondary button ----
      { const ghost = mk(document.body, '<button class="bg-btn bg-btn--ghost" style="position:fixed;left:-999px">Cancel</button>'), red = mk(document.body, '<button class="bg-btn bg-btn--danger" style="position:fixed;left:-999px">Delete</button>');
        const sty = e => { const cs = getComputedStyle(e); return cs.backgroundColor + '|' + cs.color + '|' + cs.borderTopColor; };
        out.decline = ['incoming-invite-modal', 'friend-request-modal'].map(id => { const m = document.getElementById(id); m.classList.add('show'); const bt = m.querySelector('#incoming-invite-decline, #friend-request-ignore'); const r = { id: bt.id, cls: bt.className, same: sty(bt) === sty(ghost), red: sty(bt) === sty(red), h: Math.round(bt.getBoundingClientRect().height) }; m.classList.remove('show'); return r; });
        ghost.remove(); red.remove(); }
      // ---- J: Leaderboard tab strip ----
      { const seg = on => 'flex:0 0 auto;padding:7px 12px;font-weight:700;font-size:13px;border-radius:999px;white-space:nowrap;line-height:1.2;touch-action:manipulation;' + (on ? 'background:var(--accent);color:#fff;border:1px solid var(--accent)' : 'background:var(--surface);color:var(--text);border:1px solid var(--border)');
        const st = mk(document.getElementById('panel-home'), '<div class="evlb-tabs" style="display:flex;gap:6px;flex-wrap:nowrap;overflow-x:auto;overflow-y:hidden;touch-action:pan-x;margin:0 -4px 12px;padding:2px 4px 6px;scrollbar-width:none"><button class="bg-btn bg-btn--seg evlb-tab" style="' + seg(true) + '">Tournament</button><button class="bg-btn bg-btn--seg evlb-tab" style="' + seg(false) + '">Group 1</button></div>');
        await W8(80); const r = st.getBoundingClientRect(); out.strip = { h: Math.round(r.height), tabs: [...st.querySelectorAll('.evlb-tab')].map(e => { const q = e.getBoundingClientRect(); return [Math.round(q.height), Math.round((q.top + q.height / 2) - (r.top + r.height / 2))]; }), scrollsDown: st.scrollHeight > st.clientHeight + 1 }; st.remove(); }
      // ---- K: sheet header on the sheets this file can open ----
      out.sheets = []; out.sheetX = typeof window._bgSheetXFix === 'function';
      const topX = (ov) => { const box = ov.querySelector('.modal, .bdg-sheet'); if (!box) return []; const br = box.getBoundingClientRect(); return [...ov.querySelectorAll('button')].filter(x => x.getClientRects().length).filter(x => { const r = x.getBoundingClientRect(); return (x.classList.contains('bg-shx') || /^[✕✖×]$/.test((x.textContent || '').trim())) && r.top - br.top < 76 && (r.left + r.width / 2) > (br.left + br.width / 2); }); };
      const isOpen = ov => ov.isConnected && (ov.classList.contains('modal-overlay') ? ov.classList.contains('show') : getComputedStyle(ov).display !== 'none');
      const sheetCheck = async (name, openFn, getOv) => { const r = { name }; try { await openFn(); await W8(450); const ov = getOv(); if (!ov || !isOpen(ov)) { r.err = 'did not open'; out.sheets.push(r); return; }
          const box = ov.querySelector('.modal, .bdg-sheet'), br = box.getBoundingClientRect(); const xs = topX(ov); r.nX = xs.length;
          if (xs[0]) { const q = xs[0].getBoundingClientRect(); r.x = [Math.round(q.width), Math.round(q.height), Math.round(br.right - q.right), Math.round(q.top - br.top)]; r.mine = xs[0].classList.contains('bg-shx'); r.txt = xs[0].textContent; r.hit = (() => { const e = document.elementFromPoint(q.left + q.width / 2, q.top + q.height / 2); return !!(e && (e === xs[0] || xs[0].contains(e))); })(); }
          const h = [...box.querySelectorAll('h2, .t2-wiz-title')].filter(e => e.getClientRects().length)[0]; if (h) { const rg = document.createRange(); rg.selectNodeContents(h); const t = rg.getBoundingClientRect(); r.title = [(h.textContent || '').trim().slice(0, 22), getComputedStyle(h).textAlign, fsw(h).join('/'), Math.round(t.top - br.top)]; if (xs[0]) { const q = xs[0].getBoundingClientRect(); r.under = t.right > q.left - 2 && t.bottom > q.top && t.top < q.bottom; } }
          if (xs[0]) { xs[0].click(); await W8(450); r.xCloses = !isOpen(ov); }
          if (isOpen(ov)) { ov.classList.remove('show'); } await openFn(); await W8(450); const ov2 = getOv(); if (ov2 && isOpen(ov2)) { try { bgDismissTop(); } catch (e) {} await W8(450); r.back = !isOpen(ov2); if (isOpen(ov2)) { ov2.classList.remove('show'); if (!ov2.classList.contains('modal-overlay')) ov2.style.display = 'none'; } }
        } catch (e) { r.err = String(e).slice(0, 120); } out.sheets.push(r); };
      try { switchTab('home', { skipActivePrompt: true }); } catch (e) {} await W8(200);
      document.querySelectorAll('.modal-overlay.show').forEach(m => { m.classList.remove('show'); try { m._bgIsGate = false; } catch (e) {} });   // the name / sign-in pop-ups this file hides would be 'the top sheet' for Back
      const byId = id => () => document.getElementById(id), show = id => async () => { document.getElementById(id).classList.add('show'); };
      for (const id of ['about-modal', 'contact-modal', 'improve-modal', 'add-course-modal']) await sheetCheck(id, show(id), byId(id));
      { let res = 'pending'; await sheetCheck('uiConfirm', async () => { res = 'pending'; uiConfirm('Finish the round with the scores entered so far?', { title: 'Blank holes', okLabel: 'Finish', cancelLabel: 'Go back' }).then(v => { res = v; }); }, byId('ui-confirm-modal')); await W8(100); out.confirmRes = res; }
      await sheetCheck('round details (bottom sheet)', async () => { bgOpenRoundDetails({ id: 'tn-qa', name: 'Buffalo Creek Golf Club', type: 'teetime', course: 'Buffalo Creek Golf Club', date: new Date(Date.now() + 864e5).toISOString().slice(0, 10), time: '07:00', status: 'scheduled', createdBy: 'Kevin Wells', players: 'A, B', playersList: [{ name: 'A B', status: 'accepted' }], savedConfig: { course: 'Buffalo Creek Golf Club', players: [{ name: 'A B', hcp: 4 }], games: {} } }); }, byId('bg-rd-ov'));
      { const hm = document.getElementById('t2-home-modal'); const body = document.getElementById('t2-home-body'); const keep = body.innerHTML; body.innerHTML = '<div class="t2-wiz-title">Handicap rules</div><div class="small-text" style="color:var(--text-muted);text-align:center;margin-bottom:8px">Step 4 of 16</div>'; hm.classList.add('show'); await W8(200);
        const t = body.querySelector('.t2-wiz-title'), st = t.nextElementSibling, x = document.getElementById('t2-home-close'); out.wiz = { title: fsw(t).join('/'), ta: getComputedStyle(t).textAlign, step: getComputedStyle(st).textAlign, x: [Math.round(x.getBoundingClientRect().width), Math.round(x.getBoundingClientRect().height), parseFloat(getComputedStyle(x).fontSize)], nX: topX(hm).length };
        hm.classList.remove('show'); body.innerHTML = keep; }
      for (const id of ['incoming-invite-modal', 'friend-request-modal']) { const m = document.getElementById(id); m.classList.add('show'); await W8(200); (out.noX = out.noX || []).push([id, topX(m).length]); m.classList.remove('show'); }
      try { _bgEvpCss(); } catch (e) {}
      const ev = mk(document.body, '<div id="bgevp"><div class="evp-wrap"><div class="evp-card"><div class="evp-urow"><span class="v pos">+95</span><span class="v neg">−25</span></div></div></div></div>'); await W8(120);
      const evBg = getComputedStyle(ev.querySelector('.evp-card')).backgroundColor, evBg2 = /rgba\(0, 0, 0, 0\)/.test(evBg) ? getComputedStyle(ev).backgroundColor : evBg;
      out.evp = [cr(getComputedStyle(ev.querySelector('.pos')).color, evBg2), cr(getComputedStyle(ev.querySelector('.neg')).color, evBg2)]; ev.remove();
      return out;
    }, dark);
    const big = W < 375 ? '19/800' : '20/800';
    ok(R.h2.length === 0, tag + ' A1 every tab card title (h2) is ' + big, R.h2);
    ok(R.sec.length === 0, tag + ' A2 Round setup section titles (.bg-sec) are ' + big + ' too', R.sec);
    ok(R.lgSec.join('/') === big, tag + ' A3 a League card title ("Matches", "Standings"...) is ' + big, R.lgSec);
    ok(R.scoreH3.length === 2 && R.scoreH3.every(t => / 20\/800$/.test(t)), tag + ' A4 Score "Games" / "Scorecard" are 20 / 800, same as Board', R.scoreH3);
    ok(R.sheetH2.every(t => t === '17/700'), tag + ' A5 sheet titles are 17 / 700 whatever inline size they carry', R.sheetH2);
    ok(R.evlbH3.every(t => t === '15/700'), tag + ' A6 event leaderboard section heads are all 15 / 700', R.evlbH3);
    ok(R.tidy[0] === 'Foes' && R.tidy[1] === 'Course' && R.tidy[3] === 'none' && R.tidy[2] === '\u{1F3C6}', tag + ' B1 a tagged title loses its leading emoji (an emoji-only one keeps it)', R.tidy);
    ok(R.setupSec.length === 0, tag + ' B2 Round setup titles carry no emoji', R.setupSec);
    ok(R.req === 'Request a new course', tag + ' B3 "Request a new course" has no emoji', R.req);
    // B4 (the Welcome callout) is gone: the welcome pop-up itself was taken out of the app after v2263, so there is nothing to check (v2358)
    ok(R.heads.length === 0, tag + ' B5 no heading on any tab starts with an emoji', R.heads);
    ok(R.mix.every(v => v >= 4.5), tag + ' D1 Scoring mix % is readable (>= 4.5:1)', R.mix);
    ok(R.evp.every(v => v >= 4.5), tag + ' D2 public page units won / lost are readable (>= 4.5:1)', R.evp);
    ok(R.body >= 4.5 && R.muted >= 4.5, tag + ' D3 body and muted text on a card >= 4.5:1', { body: R.body, muted: R.muted });
    ok(R.pb >= 4.5, tag + ' D4 primary button label >= 4.5:1', R.pb);
    ok(R.arrow.length >= 2 && R.arrow.every(v => v >= 3), tag + ' D5 the arrow on the "Enter a Past Round" buttons is visible (>= 3:1)', R.arrow);
    // ---- E ----
    ok(R.prof.length >= 4 && R.prof.every(t => t.endsWith(W < 360 ? ' 18/800' : ' ' + big)), tag + ' E1 #19 Profile titles are ' + (W < 360 ? '18/800 (one size, longest row on one line)' : big + ' like every other tab'), R.prof);
    ok(R.statsT[0] === 'Accuracy Trends ' + big + ' none' && R.statsT[2] === 'Scoring Mix ' + big + ' none' && R.statsT[3] === 'Hole-by-Hole ' + big + ' none', tag + ' E2 #20 Stats card titles are bold titles (' + big + ', not CAPITALS)', R.statsT);
    ok(/ 12\/600 uppercase$/.test(R.statsT[1]), tag + ' E3 a small label lower inside a Stats card stays a small label', R.statsT[1]);
    ok(R.statsReal.every(t => t.endsWith(' ' + big + ' none')), tag + ' E4 the Stats cards on screen follow', R.statsReal);
    // ---- F ----
    const lowF = R.fills.filter(f => f[1] < 4.5);
    ok(lowF.length === 0, tag + ' F1 #22 white text on every selected fill >= 4.5:1', lowF);
    if (dark) { const notFill = R.fills.filter(f => !/label$/.test(f[0]) && !/month$/.test(f[0]) && f[2] !== '#2f6fb0'); ok(notFill.length === 0, tag + ' F2 #22 every selected fill uses the one approved dark blue #2f6fb0', notFill);
      ok(R.fillVar.toLowerCase() === '#2f6fb0', tag + ' F3 #22 the shared variable --bg-brand-fill is #2f6fb0 in dark', R.fillVar);
      ok(R.accentVar.toLowerCase() === '#3f8fd6', tag + ' F4 the root blue (--accent) is unchanged, so blue text keeps its contrast', R.accentVar); }
    ok(R.blueText >= 4.5, tag + ' F5 blue words on a card >= 4.5:1', R.blueText);
    ok(R.tint.every(v => v >= 4.5), tag + ' F6 blue words on the blue tint (date box, Captain tag, How it works) >= 4.5:1', R.tint);
    ok(R.live.every(v => v >= 4.5), tag + ' F7 the white pills on the live-round card >= 4.5:1', R.live);
    ok(R.redpill >= 4.5, tag + ' F8 white on a red inline pill >= 4.5:1', R.redpill);
    // ---- G ----
    const lowG = Object.keys(R.faint).filter(k => R.faint[k] < 4.5).map(k => [k, R.faint[k]]);
    ok(lowG.length === 0, tag + ' G1 badge pips / progress, Scheduled pill, Hole-by-Hole red, friend status, empty-score dash, un-ticked player, birdie mark, GPS par-3 header >= 4.5:1', lowG);
    ok(R.past.every(p => p[1] >= 4.5), tag + ' G2 past days on Tee times >= 4.5:1', R.past);
    ok(R.chev === null || R.chev >= 3, tag + ' G3 the setup player-row arrow >= 3:1', R.chev);
    ok(R.navI && R.navI[0] >= 4.5 && R.navI[1] === 10 && R.navI[2] === 15, tag + ' G4 the tab-bar "i" >= 4.5:1, same size as before (10px in a 15px dot)', R.navI);
    // ---- H ----
    ok(R.decline.length === 2 && R.decline.every(d => d.same && !d.red && !/bg-btn--danger/.test(d.cls) && d.h >= 44), tag + ' H1 #23 Decline (Game invite, Friend request) is the neutral secondary button, not red', R.decline);
    // ---- J ----
    ok(R.strip.h === 44 && R.strip.tabs.every(t => t[0] === 36 && Math.abs(t[1]) <= 1) && !R.strip.scrollsDown, tag + ' J1 #18 the Leaderboard tab strip is 44px tall, 36px pills centred', R.strip);
    // ---- K ----
    ok(R.sheetX, tag + ' K0 the sheet-header pass is installed');
    const badS = R.sheets.filter(s => s.err || s.nX !== 1 || !s.x || s.x[0] < 44 || s.x[1] < 44 || s.x[2] < 0 || s.x[2] > 28 || s.x[3] > 40 || !s.hit || !s.xCloses || !s.back || s.under || (s.mine && s.txt !== ''));
    ok(R.sheets.length === 6 && badS.length === 0, tag + ' K1 #21 each sheet has one boxed X top-right (44 x 44) that closes it, Back closes it, the title is clear of the X', badS.length ? badS : R.sheets.length);
    const badT = R.sheets.filter(s => s.title && s.title[3] < 60 && !/about/.test(s.name) && !/bottom sheet/.test(s.name) && (!/^(start|left)$/.test(s.title[1]) || s.title[2] !== '17/700'));
    ok(badT.length === 0, tag + ' K2 #21 sheet titles are on the left, 17 / 700', badT);
    ok(R.confirmRes === false, tag + ' K3 the X on a question pop-up answers the same as its Cancel button', R.confirmRes);
    ok(R.wiz.title === '17/700' && /^(start|left)$/.test(R.wiz.ta) && /^(start|left)$/.test(R.wiz.step) && R.wiz.x[0] === 44 && R.wiz.x[1] === 44 && R.wiz.x[2] === 17 && R.wiz.nX === 1, tag + ' K4 #21 tournament setup step: title left 17 / 700, the standard X', R.wiz);
    ok(R.noX.every(a => a[1] === 1), tag + ' K5 Game invite / Friend request have one X = "not now" (v2274, Tyler 12/12)', R.noX);
    ok(!errs.length, tag + ' no page errors', errs);
    await ctx.close();
  }
  // ---- I: #17 phone turned sideways ----
  {
    const nav = async (w, h) => { const ctx = await b.newContext({ viewport: { width: w, height: h }, isMobile: true, hasTouch: true }); await ctx.route(/supabase\.co/, r => r.abort()); const p = await ctx.newPage(); await p.goto('file://' + FILE); await p.waitForTimeout(2300); await p.addStyleTag({ content: '#edit-name-modal,#auth-modal{display:none!important}' });
      const r = await p.evaluate(() => { const n = document.getElementById('bottom-nav'); const nr = n.getBoundingClientRect(); const items = [...n.querySelectorAll('.bnav-item, .bnav-logo')].map(e => { const q = e.getBoundingClientRect(); const l = e.querySelector('.bn2-lbl, .lbl'); const lr = l ? l.getBoundingClientRect() : null; return { w: Math.round(q.width), h: Math.round(q.height), inBar: q.top >= nr.top - 1 && q.bottom <= nr.bottom + 1, lbl: l ? (l.textContent || '').trim() : '', lblBox: lr ? Math.round(lr.width) * Math.round(lr.height) : 0, lblShown: !!(l && getComputedStyle(l).display !== 'none' && getComputedStyle(l).visibility !== 'hidden'), icon: !!e.querySelector('svg') }; });
        return { navH: Math.round(nr.height), bottom: Math.round(innerHeight - nr.bottom), items, pad: parseFloat(getComputedStyle(document.querySelector('.app')).paddingBottom), overflow: document.documentElement.scrollWidth > innerWidth + 1, padL: getComputedStyle(n).paddingLeft, padB: getComputedStyle(n).paddingBottom }; });
      await ctx.close(); return r; };
    const port = await nav(390, 844), land = await nav(844, 390), tab = await nav(1024, 768);
    ok(port.navH >= 60 && port.items.every(i => i.lblBox > 40), 'I0 upright phone: the tab bar keeps its labels (unchanged)', { navH: port.navH });
    ok(land.navH <= 50 && land.navH < port.navH - 20, 'I1 #17 sideways phone: the tab bar is shorter (' + port.navH + ' -> ' + land.navH + 'px)', land.navH);
    ok(land.items.length === 5 && land.items.every(i => i.lblBox <= 1 && i.icon), 'I2 #17 sideways phone: icons only, no labels on screen', land.items.map(i => [i.lbl, i.lblBox]));
    ok(land.items.every(i => i.lbl && i.lblShown), 'I3 #17 the tab names are still there for screen readers', land.items.map(i => [i.lbl, i.lblShown]));
    ok(land.items.every(i => i.w >= 44 && i.h >= 44 && i.inBar), 'I4 #17 every tab keeps a 44 x 44 tap area inside the bar', land.items.map(i => [i.w, i.h, i.inBar]));
    ok(land.bottom === 0 && !land.overflow && land.pad >= land.navH && land.pad < port.pad, 'I5 #17 the bar sits on the bottom edge, the page gap shrinks with it, nothing slides sideways', { bottom: land.bottom, pad: land.pad, navH: land.navH });
    ok(tab.navH === port.navH && tab.items.every(i => i.lblBox > 40), 'I6 a tablet on its side keeps the full tab bar', { navH: tab.navH });
    ok(/@media \(orientation: landscape\) and \(max-height: 500px\) \{\s*\.bottom-nav \{[^}]*env\(safe-area-inset-bottom/.test(SRC) && /\.bottom-nav \{[^}]*padding: 8px calc\(4px \+ env\(safe-area-inset-right/.test(SRC), 'I7 #17 the notch / home-indicator insets are still added (bottom in the sideways rule, left / right from the base rule)');
  }
  // ---- source checks ----
  ok(!/'#b5602b'|'#1f8a3b'/.test((SRC.match(/(?:const|var) pal = \[[^\]]+\]/g) || []).join(' ')) && (SRC.match(/(?:const|var) pal = \[[^\]]+\]/g) || []).length >= 2, 'G5 the two bubble colours that were under 4.5:1 (green 4.41, orange 4.49) are replaced in both palettes');
  ok(!/bg-btn--danger[^"']*fr-decline/.test(SRC), 'H2 #23 the Decline beside a request in the Friends list is not the red button');
  ok((SRC.match(/--bg-brand-fill:\s*#2f6fb0/g) || []).length === 1, 'F9 #22 the darker blue is set once, on one shared variable');
  await b.close();
  console.log(fails.length ? fails.length + ' FAILED, ' + (n - fails.length) + ' passed  (qa_v2263_ui_consistency on ' + path.basename(FILE) + ')' : 'All ' + n + ' checks passed  (qa_v2263_ui_consistency on ' + path.basename(FILE) + ')');
  fails.forEach(f => console.log('  - ' + f));
  process.exit(fails.length ? 1 : 0);
})();
