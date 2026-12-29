// qa/qa_v2263_no_ui_emoji_sentence_case.js -- v2263 words (Tyler's decisions #25 / #26 / #27, 12/12).
// Boots the real app (fake Supabase, no network) and walks every screen in qa_v2263_words_scen.js at 390px wide,
// once in English and once in Spanish. It fails on:
//   E  an emoji in on-screen UI text (buttons, titles, hints, callouts, labels, placeholders) outside the documented
//      allow-list below (KEEP_SEL / KEEP_TEXT);
//   T  a Title Case heading or button (English walk) outside the exception list (NAMES: game / format / pool names,
//      brands, proper nouns, numbered labels such as "Day 1");
//   N  a retired name on screen: "Game Totals", an "Awards" heading, "Start tournament";
//   S  the old literals still being in the file (source check -- cheap and exact);
//   I  a changed fragment falling back to English in es / ko / ja / zh (qa_v2263_words_fragments.json).
//   node qa/qa_v2263_no_ui_emoji_sentence_case.js golf-app.html [--report out.json] [--only regex] [--lang en|es] [--shots dir]
// The dictionaries under test are the i18n/<lang>.json beside the html (www/index.html -> www/i18n).
'use strict';
const http = require('http'), fs = require('fs'), path = require('path'); const { chromium } = require('playwright');
const cands = [path.join(__dirname, 'ui_v2014', 'fake_supabase.js'), path.join(__dirname, '..', 'qa', 'ui_v2014', 'fake_supabase.js'), '/home/claude/bad-golf-app/qa/ui_v2014/fake_supabase.js'];
const hit = cands.find(p => fs.existsSync(p)); if (!hit) { console.log('cannot find ui_v2014/fake_supabase.js'); process.exit(2); }
const REPO = path.resolve(path.dirname(hit), '..', '..'); const FAKE = fs.readFileSync(hit, 'utf8');
const SCEN = require('./qa_v2263_words_scen.js');
const FRAG = JSON.parse(fs.readFileSync(path.join(__dirname, 'qa_v2263_words_fragments.json'), 'utf8'));
const argv = process.argv.slice(2); const opt = (k) => { const i = argv.indexOf(k); return i >= 0 ? argv[i + 1] : null; };
const FILE = path.resolve(argv[0] && !argv[0].startsWith('--') ? argv[0] : 'golf-app.html');
const ONLY = opt('--only') ? new RegExp(opt('--only')) : null, LANGS = opt('--lang') ? [opt('--lang')] : ['en', 'es'], REPORT = opt('--report'), SHOTS = opt('--shots');
const K = Number(process.env.QA_K || 0.22);            // wait scale for the walk
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'application/javascript', '.css': 'text/css', '.json': 'application/json', '.jpg': 'image/jpeg', '.png': 'image/png', '.svg': 'image/svg+xml', '.webp': 'image/webp' };

// ------------------------------------------------------------------------------------------------------------------
// The documented allow-list: where an emoji is KEPT on purpose.
// ------------------------------------------------------------------------------------------------------------------
const KEEP_SEL = [
  '[data-keep-icon], .bg-gicon-w, .bg-gicon-fb, .bg-gt-ic',   // game icon art and its emoji fallback (v2183)
  '.junk-chip, .bg-info-tile',                                 // junk / side-game chips: the emoji IS the chip (Sandy, Snake, sips of water...)
  '[class*="bdg"], [class*="bgb-"]',                           // badges: badge art / names
  '[class*="-wx"], [class*="wind"], [class*="weather"]',       // weather read-outs
  '.emoji-pick, [class*="emoji"], [class*="react"]',           // emoji pickers and reactions
  'option',                                                    // native pick-lists cannot hold an icon (team dots in a <select>)
  '.bg-si-pen',                                                // the small text pencil on the Par / SI chips (a glyph, not an emoji)
  '#panel-admin, [id^="adm-"], [class*="adm-"]',               // Admin tools wait for the admin split
  '[data-noi18n-user], .bd-msg, .bd-reply, .bd-thread, [class*="chat-msg"], [class*="t2-msg"], .bg-gn-msg, .bg-gn-kick',   // player-typed text, chat / feed and notification rows
  '#panel-bets summary',                                       // Info tab: each section's icon is read from its own summary
  '#welcome-modal p',                                          // the welcome pop-up's two sign-off lines (marketing copy, not a control)
  '.animal-pick, label[for^="animal-"]',                       // Animals game: the animal IS the option
].join(', ');
const KEEP_TEXT = [
  /chip\b/i,                 // help text that points at a chip by the emoji it really carries ("tap the (drop) chip")
  /bubble on the GPS/,       // ... or at a GPS bubble
];

function serve(file) { const here = path.dirname(file); return new Promise(res => { const srv = http.createServer((req, rs) => { const u = decodeURIComponent(req.url.split('?')[0].split('#')[0]);
  if (/\/lib\/supabase\.min\.js$/.test(u)) { rs.writeHead(200, { 'content-type': MIME['.js'] }); rs.end(FAKE); return; }
  let fp = (u === '/' || u === '/golf-app.html' || u === '/index.html') ? file : path.join(here, u);
  if (fp !== file && !(fs.existsSync(fp) && fs.statSync(fp).isFile())) fp = path.join(REPO, u);
  fs.stat(fp, (e, st) => { if (e || !st.isFile()) { rs.writeHead(404); rs.end('nf'); return; } rs.writeHead(200, { 'content-type': MIME[path.extname(fp).toLowerCase()] || 'application/octet-stream' }); fs.createReadStream(fp).pipe(rs); }); });
  srv.listen(0, '127.0.0.1', () => res({ srv, base: 'http://127.0.0.1:' + srv.address().port })); }); }

async function newPage(b, base, lang, signedOut) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1 });
  await ctx.route(u => !String(u).startsWith(base) && !/^data:|^blob:/.test(String(u)), r => r.abort());
  await ctx.addInitScript((a) => {
    try { window.__BG_SIGNED_OUT = !!a.signedOut; window.__QA_K = a.K;
      if (!sessionStorage.getItem('__qa')) { sessionStorage.setItem('__qa', '1'); localStorage.setItem('bg_theme', 'light'); localStorage.setItem('bg_lang', a.lang);
        if (!a.signedOut) { const ls = { 'golf:has-signed-in': '1', 'golf:me-name': 'IDrive Bombs', 'golf:me-name-uid': '11111111-1111-4111-8111-111111111111', 'golf:auth-uid-last': '11111111-1111-4111-8111-111111111111', 'golf:welcome-seen-v1': '1', 'golf:getstarted-seen-v1': '1', 'golf:pro-badge-seen-v1': '1', 'golf:photo-onboard-seen-v1': '1', 'golf:homecourse-onboard-seen-v1': '1', 'golf:my-home-course': JSON.stringify({ id: 'buffalo-creek', name: 'Buffalo Creek Golf Club', city: 'Heath', st: 'TX' }) };
          Object.keys(ls).forEach(k => localStorage.setItem(k, ls[k])); } } } catch (e) {}
    try { const geo = { getCurrentPosition: (ok, err) => setTimeout(() => err && err({ code: 1 }), 10), watchPosition: (ok, err) => { setTimeout(() => err && err({ code: 1 }), 10); return 1; }, clearWatch: () => {} }; Object.defineProperty(navigator, 'geolocation', { get: () => geo, configurable: true }); } catch (e) {}
    window.alert = () => {}; window.confirm = () => false; window.prompt = () => null; window.open = () => null;
    try { navigator.share = () => Promise.reject(new Error('qa')); } catch (e) {}
  }, { lang, signedOut: !!signedOut, K });
  const p = await ctx.newPage(); p.__errs = []; p.on('pageerror', e => p.__errs.push(String(e && e.message || e).slice(0, 200)));
  return p;
}
async function boot(p, base, lang) {
  await p.goto(base + '/golf-app.html', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await p.waitForFunction(() => typeof window.switchTab === 'function' && document.readyState === 'complete', null, { timeout: 60000 }).catch(() => {});
  if (lang !== 'en') await p.waitForFunction(() => window.BG_I18N ? !!BG_I18N.c : (typeof BG_I18N !== 'undefined' && !!BG_I18N.c), null, { timeout: 20000 }).catch(() => {});
  await p.waitForTimeout(600);
  await p.evaluate(() => { ['incoming-invite-modal', 'friend-request-modal'].forEach(id => { const m = document.getElementById(id); if (m) m.classList.remove('show'); }); window.__qaBase = new Set([...document.body.children]); });
}
// between two screens on the same page load: close what the last one opened
function CLEAN() {
  try { document.querySelectorAll('.modal-overlay.show').forEach(m => m.classList.remove('show')); } catch (e) {}
  try { if (typeof gpsView !== 'undefined' && gpsView && gpsView.isOpen && gpsView.isOpen()) gpsView.close(); } catch (e) {}
  try { [...document.body.children].forEach(c => { if (window.__qaBase && !window.__qaBase.has(c) && !/^(SCRIPT|STYLE|LINK)$/.test(c.tagName)) c.remove(); }); } catch (e) {}
  try { document.body.classList.remove('bg-modal-lock', 'gps-open'); document.documentElement.classList.remove('bg-modal-lock'); window.scrollTo(0, 0); } catch (e) {}
}

// ------------------------------------------------------------------------------------------------------------------
// In the page: what is on screen right now that breaks a rule.
// ------------------------------------------------------------------------------------------------------------------
function EXTRACT(a) {
  const EMO = /(?:\d️?⃣|[\u{1F000}-\u{1FAFF}\u{2600}-\u{2604}\u{2607}-\u{270D}\u{270F}-\u{2712}\u{2719}-\u{27A3}\u{27A5}-\u{27BF}\u{2B50}\u{2B05}-\u{2B07}\u{2B1B}\u{2B1C}\u{2139}\u{231A}\u{231B}\u{23E9}-\u{23FA}])/u;   // not: check / cross marks, stars, the text pencil, plain arrows
  const KEEP_TEXT = a.keepText.map(s => new RegExp(s[0], s[1]));
  const vis = e => { if (!e || !e.getBoundingClientRect) return false; const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && (!e.checkVisibility || e.checkVisibility({ checkVisibilityCSS: true, checkOpacity: true })); };
  const sig = e => { const c = (typeof e.className === 'string' ? e.className : '').trim().split(/\s+/).filter(Boolean).slice(0, 3).join('.'); return e.tagName.toLowerCase() + (e.id ? '#' + e.id : '') + (c ? '.' + c : ''); };
  const path3 = e => { const x = []; for (let n = e, i = 0; n && n.nodeType === 1 && i < 4; n = n.parentElement, i++) x.unshift(sig(n).slice(0, 44)); return x.join(' > '); };
  const txt = e => (e.innerText || e.textContent || '').replace(/\s+/g, ' ').trim();
  const out = { emoji: [], title: [], names: [] };
  const tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null); let n;
  while ((n = tw.nextNode())) {
    const raw = n.nodeValue; if (!raw || !raw.trim()) continue; const e = n.parentElement; if (!e || /^(SCRIPT|STYLE|NOSCRIPT|TITLE)$/.test(e.tagName) || !vis(e)) continue;
    const t = raw.replace(/\s+/g, ' ').trim();
    if (/Game Totals|Start tournament/i.test(t)) out.names.push({ text: t.slice(0, 80), path: path3(e) });
    if (/^Awards\b/.test(t) && e.closest('h1,h2,h3,h4,.evp-sec,[class*="title"],[class*="-hd"]')) out.names.push({ text: t.slice(0, 80), path: path3(e) });
    if (!EMO.test(t)) continue;
    if (e.closest(a.keepSel)) continue;
    const blk = e.closest('p,li,div,label,button,td') || e; if (KEEP_TEXT.some(r => r.test(txt(blk)))) continue;
    out.emoji.push({ where: e.closest('button,[role="button"],.bg-btn') ? 'button' : e.closest('h1,h2,h3,h4,summary,[class*="title"],.bg-sec') ? 'title' : 'text', text: t.slice(0, 90), path: path3(e) });
  }
  document.querySelectorAll('input[placeholder], textarea[placeholder]').forEach(e => { if (vis(e) && EMO.test(e.placeholder) && !e.closest(a.keepSel)) out.emoji.push({ where: 'placeholder', text: e.placeholder.slice(0, 90), path: path3(e) }); });
  if (a.lang === 'en') {
    const NAMES = a.names.slice().sort((x, y) => y.length - x.length); const LABEL = /^(Day|Group|Week|Hole|Team|Flight|Step|Par|Cart|Round|Tee|Front|Back|Top|Rd|Wk|Season|Match|Game|Nine|Division|Heat|Seed|Rank|Flt|No\.?|Course|Side|Pair|Slot|Level)$/;
    const own = el => [...el.childNodes].filter(x => x.nodeType === 3).map(x => x.nodeValue).join(' ').replace(/\s+/g, ' ').trim();
    const seen = new Set();
    document.querySelectorAll('h1,h2,h3,h4,summary,button,[role="button"],[role="tab"],.bg-btn,a.btn,.bg-sec,.bg-prof-h,.t2c-h,.evp-sec,.t2-wiz-title,.bg-info-modal-title,.modal-title').forEach(e => {
      if (!vis(e) || e.closest('[data-noi18n]') || e.closest(a.keepSel) || e.closest(a.titleSkip)) return;
      // a control's label = its own text; a control built from several pieces (a row, a tile) is read piece by piece
      const parts = []; const o = own(e); if (o) parts.push(o); else e.querySelectorAll('*').forEach(c => { if (parts.length < 12 && vis(c) && !c.closest('[data-noi18n]')) { const oc = own(c); if (oc) parts.push(oc); } });
      parts.forEach(t => { if (!t || t.length > 70 || seen.has(t)) return; seen.add(t);
      let s = ' ' + t + ' '; NAMES.forEach(nm => { s = s.split(nm).join(' \u0001 '); });
      const w = s.trim().split(/\s+/); const bad = [];
      for (let i = 1; i < w.length; i++) {
        const x = w[i].replace(/^[("“'‘\[]+|[)"”'’\]:,.!?…]+$/g, ''); if (!/^[A-Z][a-z]/.test(x)) continue;
        const prev = w[i - 1]; if (/[.:!?—–·|›\/(+&✓✕-]$/.test(prev) || !/[A-Za-z\u0001]/.test(prev)) continue;           // a new segment starts here (also after a number: "76 Gross")
        const next = (w[i + 1] || '').replace(/[^A-Za-z0-9]/g, ''); if (LABEL.test(x) && /^(\d+[a-z]*|[A-L]|[IVX]+)$/.test(next)) continue;   // "Day 1", "Team A"
        if (/^(I|I’m|I'm|OK|Mon|Tue|Wed|Thu|Fri|Sat|Sun|Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday|January|February|March|April|May|June|July|August|September|October|November|December|Jan|Feb|Mar|Apr|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec)$/.test(x)) continue;
        bad.push(x);
      }
      if (bad.length) out.title.push({ text: t, bad: bad.join(' '), path: path3(e) });
      }); });
  }
  return out;
}
// game / format / pool names, brands and proper nouns that keep their capitals (the exception list), plus the test data's own names
const NAMES = ['Bad Golf App', 'Bad Golf', 'Bad Golfers', 'America', 'Better Times', 'GHIN', 'USGA', 'Apple Watch', 'Apple', 'Google', 'Android', 'App Store', 'Google Play', 'iPhone', 'OpenStreetMap', 'Esri', 'World Handicap System', 'Handicap Index', 'Privacy Policy', 'Terms of Service',
  'Nassau', 'Skins', 'Lone Wolf', 'Blind Lone Wolf', 'Wolf', 'Captain', 'Dynamic Vegas', 'Daytona Vegas', 'Dyn. Vegas', 'Vegas', 'Banker', 'Hammer', 'Snake', 'Junk', 'Par 3 Greenie', 'Greenie', 'Sandy', 'Barkie', 'Polie', 'Arnie', 'Chip-In', 'Rolo', 'GIR', 'Hero Tax',
  "Splix 6's", "6's", 'Round Robin', 'Sixes', 'Niners', 'Stableford', 'Team Stableford', 'Quota', 'Team Quota', 'Scramble', 'Shamble', 'Best Ball', 'Team Best Ball', 'Team Low Ball', 'Team Lowball', 'Team low ball', 'Low Ball', 'High & Low', 'Hot Potato', 'Animals', 'Umbrella', 'Marks',
  'Pot of Gold', 'Birdie Bump', 'Bingo Bango Bongo', 'Ryder Cup', 'Match Play', 'Match play', 'Stroke Play', 'Stroke play', 'Team Match Play', 'Team match play', 'Team Match', 'Combo Score', 'Long Drive', 'Long Putt', 'Closest to the Pin', 'Closest to Pin', 'CTP', 'Huckle', 'Huckles', 'Snowman', 'Iron Man',
  'Tournament Skins', 'Tournament Nassau', 'Tournament Long Putt', 'Fewest Putts Pool', 'Fewest Putts', 'GIR Pool', 'Long Putt Pool', 'Low Net Pool', 'Low Net', 'Most GIRs Pool', 'Best Ball Pool', 'Sim Games', 'Alternate Shot', 'Alt Shot', 'Alt. Shot', 'Auto Press', 'Press', 'Blitz', 'Bag Tags', '4 Man Scramble', '2 Man Scramble', "Team 11's", "11's",
  'The Turn', 'Add a Cross Game' /* Tyler's own wording, v2458 */, 'Do the Dance', 'Gorilla', 'Shark', 'Camel', 'Jackal', 'Dolphin', 'Crab',
  'Pro', 'Board', 'Leaderboard', 'Rounds', 'Friends', 'Stats', 'Profile', 'Info', 'League', 'Tourney', 'Courses', 'Home', 'Score', 'Setup', 'GPS', 'More', 'Settings', 'Notifications', 'Location', 'English', 'Español', 'Standard', 'Tiles',
  // the fake data's own names (courses, players, events)
  'Buffalo Creek Golf Club', 'Buffalo Creek', 'Rockwall GC', 'Rockwall', 'Heath', 'Texas', 'IDrive Bombs', 'IDrive', 'Kevin Wells', 'Kevin', 'Hoon Park', 'Hoon', 'Britt Kerbo', 'Britt', 'Paul Copioli', 'QA Cup', 'QA One Day', 'Bombers', 'Slicers', 'Tuesday Night QA', 'Fall 2026', 'Blue', 'White', 'Saturday game', 'Tyler'];
const TITLE_SKIP = '#panel-admin, [id^="adm-"], [class*="adm-"], .bottom-nav, .bnav-sheet, .course-row, [class*="course-list"], .bg-ss-av, option';

(async () => {
  const SRC = fs.readFileSync(FILE, 'utf8'); const fails = []; let n = 0;
  const ok = (c, name, d) => { n++; if (!c) fails.push(name + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 900) : '')); };
  // ---- S: the old literals are gone from the file ----
  const code = SRC.replace(/<!--[\s\S]*?-->/g, ' ');
  [['>⭐ Friends<', 'Friends filter'], ['>➕ Add a player', 'Add a player'], ['➕ Cross bet with other groups', 'Cross bet link'], ['>📊 Copy to GHIN<', 'Copy to GHIN'], ['> 🌐 Public —', 'Public radio'], ['placeholder="🔎', 'Friends search hint'], ['placeholder=\\"🔍', 'Users search hint'], ['placeholder="🔍', 'Users search hint (static)'],
    ["'✅ Finish sent", 'Finish sent'], ['marked 🏠', 'home / away line'], ['🏆 Field leaders', 'Field leaders'], ["'🏆 Tournament Long Putt", 'Tournament Long Putt label'], ["'🏌️ Long Putt (", 'Long Putt label'], ['\\ud83d\\udccf Measure<', 'Measure button'], ['\\ud83e\\udd1d Tied at', 'Tied at line'],
    ['>Scheduled Rounds<', 'Scheduled rounds'], ['Enter a Past Round', 'Enter a past round'], ['>Find a Friend ', 'Find a friend'], ['>Game Totals<', 'Game Totals button / title'], ["'Game Totals'", 'Game Totals fallback'], ['"evp-sec">Awards', 'Awards heading'], ['>Start tournament<', 'Start tournament'], ['>+ New tournament</button>', '+ New tourney'], ['>Text Final Standings<', 'Text final standings']]
    .forEach(([lit, name]) => ok(code.indexOf(lit) < 0, 'S  old text is gone: ' + name, lit));
  ok(/function bgWIco\(/.test(SRC) && /function t2TeamDotHtml\(/.test(SRC), 'S  outline icon + team dot helpers are in the build');

  const { srv, base } = await serve(FILE); const b = await chromium.launch({ args: ['--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage'] });
  const report = {}; const list = SCEN.filter(s => !ONLY || ONLY.test(s.name)); const t00 = Date.now();
  for (const lang of LANGS) {
    const rep = report[lang] = { screens: 0, errs: [], emoji: {}, title: {}, names: {} }; const pages = {};
    let since = 0;
    for (const s of list) {
      const key = s.signedOut ? 'so' : 'in';
      try {
        if (!pages[key]) { pages[key] = await newPage(b, base, lang, s.signedOut); await boot(pages[key], base, lang); since = 0; }
        const p = pages[key];
        if (since >= 8 || p.__dirty) { await boot(p, base, lang); since = 0; p.__dirty = false; }
        since++;
        let err = null;
        try { await Promise.race([p.evaluate('(async () => { window.__qaErr = null; try { ' + s.body + ' } catch (e) { window.__qaErr = String(e && e.message || e); } return window.__qaErr; })()').then(e => { err = e; }), new Promise(r => setTimeout(() => { err = err || 'timeout'; r(); }, 9000))]); } catch (e) { err = String(e.message || e).slice(0, 160); }
        await p.waitForTimeout(140);
        const ex = await p.evaluate(EXTRACT, { lang, keepSel: KEEP_SEL, keepText: KEEP_TEXT.map(r => [r.source, r.flags]), names: NAMES, titleSkip: TITLE_SKIP });
        if (SHOTS && (process.env.SHOT_ALL || ex.emoji.length || ex.title.length || ex.names.length)) { try { fs.mkdirSync(SHOTS, { recursive: true }); await p.screenshot({ path: path.join(SHOTS, lang + '_' + s.name.replace(/[^a-z0-9]+/gi, '_') + '.jpg'), type: 'jpeg', quality: 70 }); } catch (e) {} }
        rep.screens++; if (err) rep.errs.push(s.name + ': ' + err);
        ['emoji', 'title', 'names'].forEach(kind => ex[kind].forEach(it => { const k2 = it.text + ' @ ' + it.path.split(' > ').pop(); (rep[kind][k2] = rep[kind][k2] || { it, screens: [] }).screens.push(s.name); }));
        if (err === 'timeout' || /^(score|board|finish|bets-breakdown|lb-page|setup|tourney:public)/.test(s.name)) p.__dirty = true; else await p.evaluate(CLEAN);
      } catch (e) { rep.errs.push(s.name + ': CRASH ' + String(e.message || e).slice(0, 120)); try { if (pages[key]) await pages[key].context().close(); } catch (e2) {} pages[key] = null; }
    }
    // ---- I: the changed fragments are translated (asked of the app's own translator, all four languages) ----
    if (lang === 'es' && pages.in) {
      try { await boot(pages.in, base, lang);
        const miss = await pages.in.evaluate(async (frag) => { const out = {}; const W8 = ms => new Promise(r => setTimeout(r, ms));
          for (const L of ['es', 'ko', 'ja', 'zh']) { try { if (L !== BG_I18N.lang) { BG_I18N.preload(L); for (let i = 0; i < 80 && !BG_I18N._byLang[L]; i++) await W8(100); } } catch (e) {}
            out[L] = frag.filter(k => { try { const t = BG_I18N.tIn(L, k); return t === k || t == null; } catch (e) { return true; } }); if (L !== BG_I18N.lang && !BG_I18N._byLang[L]) out[L] = ['(dictionary did not load)']; }
          return out; }, FRAG.translated);
        ['es', 'ko', 'ja', 'zh'].forEach(L => ok((miss[L] || ['?']).length === 0, 'I  ' + L + ': every changed fragment is translated (' + FRAG.translated.length + ' checked)', (miss[L] || []).slice(0, 6)));
        rep.i18nMiss = miss;
      } catch (e) { ok(false, 'I  translation check ran', String(e.message || e).slice(0, 200)); }
    }
    for (const k of Object.keys(pages)) { try { if (pages[k]) await pages[k].context().close(); } catch (e) {} }
    const E = Object.values(rep.emoji), T = Object.values(rep.title), N = Object.values(rep.names);
    ok(rep.screens >= Math.min(list.length, 100) || !!ONLY, 'W  ' + lang + ': the walk reached the screens (' + rep.screens + ' of ' + list.length + ')', rep.errs.slice(0, 4));
    ok(E.length === 0, 'E  ' + lang + ': no emoji in on-screen UI text outside the allow-list (' + E.length + ' found)', E.slice(0, 12).map(x => x.it.where + ': ' + x.it.text + ' [' + x.screens[0] + ']'));
    if (lang === 'en') ok(T.length === 0, 'T  en: no Title Case heading or button outside the exception list (' + T.length + ' found)', T.slice(0, 14).map(x => x.it.text + ' {' + x.it.bad + '} [' + x.screens[0] + ']'));
    ok(N.length === 0, 'N  ' + lang + ': no retired name on screen ("Game Totals", "Awards" heading, "Start tournament")', N.slice(0, 8).map(x => x.it.text + ' [' + x.screens[0] + ']'));
  }
  await b.close(); srv.close();
  if (REPORT) fs.writeFileSync(REPORT, JSON.stringify(report, null, 1));
  console.log('qa_v2263_no_ui_emoji_sentence_case: ' + (n - fails.length) + '/' + n + ' checks passed   (' + Object.keys(report).map(L => L + ' ' + report[L].screens + ' screens').join(', ') + ', ' + Math.round((Date.now() - t00) / 1000) + 's)');
  fails.forEach(f => console.log('  FAIL ' + f));
  process.exit(fails.length ? 1 : 0);
})().catch(e => { console.log('FATAL', e); process.exit(1); });
