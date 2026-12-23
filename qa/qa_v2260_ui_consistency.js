// qa/qa_v2260_ui_consistency.js -- v2260 QA pass, "check that our UI is the same throughout the app" (Tyler).
// Asserts the style rules the pass enforced, on every screen this file can reach without a backend:
//   A  title scale: card titles 20 / 800 on every tab (h2 AND the .bg-sec titles on Leagues / Round setup, which were
//      19 / 500); Score "Games" / "Scorecard" 20 / 800 like Board; event-leaderboard section heads 15 / 700; sheet
//      titles 17 / 700 whatever inline size they were written with.
//   B  no emoji on section titles / in-app callouts: Setup "Course" / "Players", Friends "Friends" / "Foes",
//      "Request a new course", Welcome "New to these games?", the round actions sheet labels -- and no heading on any
//      tab starts with an emoji. Share texts keep theirs (not touched here).
//   C  "Unit totals" is sentence case wherever the app prints it.
//   D  contrast floors, light and dark: Scoring-mix %, the public page's units won / lost, body + muted text on a
//      card, the primary button -- all >= 4.5:1.
//      The arrow on the blue "Enter a Past Round" buttons >= 3:1 (it was grey on blue, 1.0:1).
//   node qa/qa_v2260_ui_consistency.js golf-app.html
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
      out.arrow = [...document.querySelectorAll('button')].filter(x => /Enter a past round/.test(x.textContent) && x.querySelector('span[aria-hidden="true"]')).map(x => cr(getComputedStyle(x.querySelector('span[aria-hidden="true"]')).color, getComputedStyle(x).backgroundColor));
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
    // v2319 dropped the "New to these games?" callout from the Welcome screen: it must stay gone
    ok(R.welcome.length === 0, tag + ' B4 Welcome screen: no games callout', R.welcome);
    ok(R.heads.length === 0, tag + ' B5 no heading on any tab starts with an emoji', R.heads);
    ok(R.mix.every(v => v >= 4.5), tag + ' D1 Scoring mix % is readable (>= 4.5:1)', R.mix);
    ok(R.evp.every(v => v >= 4.5), tag + ' D2 public page units won / lost are readable (>= 4.5:1)', R.evp);
    ok(R.body >= 4.5 && R.muted >= 4.5, tag + ' D3 body and muted text on a card >= 4.5:1', { body: R.body, muted: R.muted });
    ok(R.pb >= 4.5, tag + ' D4 primary button label >= 4.5:1', R.pb);
    ok(R.arrow.length >= 2 && R.arrow.every(v => v >= 3), tag + ' D5 the arrow on the "Enter a Past Round" buttons is visible (>= 3:1)', R.arrow);
    ok(!errs.length, tag + ' no page errors', errs);
    await ctx.close();
  }
  await b.close();
  console.log(fails.length ? fails.length + ' FAILED, ' + (n - fails.length) + ' passed  (qa_v2260_ui_consistency on ' + path.basename(FILE) + ')' : 'All ' + n + ' checks passed  (qa_v2260_ui_consistency on ' + path.basename(FILE) + ')');
  fails.forEach(f => console.log('  - ' + f));
  process.exit(fails.length ? 1 : 0);
})();
// v2263 words: test-only fix -- the wording asserted above follows Tyler's decisions #25-#27 (sentence case, "Unit totals", "Leaderboard").
