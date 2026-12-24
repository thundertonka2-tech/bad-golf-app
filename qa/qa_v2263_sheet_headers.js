// qa/qa_v2263_sheet_headers.js -- v2263 look #21 (Tyler 12/12): "One sheet header pattern everywhere (title left, boxed X
// top-right)". Opens every sheet / pop-up the seeded account can reach (fake Supabase, nothing live) and checks, per sheet:
//   H1  exactly one X, in the top-right corner of the sheet, at least 44 x 44
//   H2  the title is on the left (not centred) and does not run under the X; sheet titles are 17 / 700
//       (art-led splash pop-ups -- About, Welcome, Drink smart, the avatar picker, a badge -- keep their centred art)
//   H3  a real tap on the X closes the sheet
//   H4  Back / Escape (bgDismissTop) closes the sheet
//   H5  a tap on the backdrop closes the sheet exactly where it did in v2262 (list below), and nowhere new
//   H6  the injected X carries no text, so Back still presses the sheet's own Cancel / Close / Done
// A question pop-up with no way out but an answer ("What brings you here?") has no X by design.
//   node qa/qa_v2263_sheet_headers.js golf-app.html [--only=regex] [--part=1/3] [--record=file.json] [--shots=dir]
// Needs look_lib.js + look_scen.js beside it, the repo's qa/ui_v2014/fake_supabase.js and www/lib (set BG_REPO if moved).
'use strict';
const { chromium } = require('playwright'), path = require('path'), fs = require('fs');
const L = require('./look_lib.js'), SCEN = require('./look_scen.js');
const arg = (k) => { const a = process.argv.find(x => x.startsWith('--' + k + '=')); return a ? a.slice(k.length + 3) : null; };
const SHEETS = ['profile:edit', 'profile:avatar-picker', 'rounds:details-sheet', 'rounds:past-round-modal', 'rounds:summary-sheet', 'setup:active-round-prompt', 'setup:roster-picker', 'score:ctp-sheet', 'finish:flow', 'bets-breakdown',
  'tourney:create', 'tourney:home-edit', 'tourney:hub', 'tourney:leaderboard', 'tourney:carts', 'tourney:event-page', 'tourney:summary', 'tourney:oneday', 'tourney:add-player-picker', 'bets:info-modal', 'crew:profile', 'inbox', 'badges:detail',
  'stats:rounds-list', 'courses:request', 'courses:add', 'round:when', 'score:penalty-kind', 'score:wolf-pick', 'score:si-fix', 'crew:add-friend', 'crew:bet-history', 'crew:roster-cleanup', 'rounds:actions-sheet', 'tourney:legacy-modal',
  'tourney:xbets-editor', 'tourney:group-bets', 'tourney:tee-times', 'tourney:hcp-rules', 'tourney:printables', 'tourney:trip', 'tourney:paid', 'tourney:sponsors', 'tourney:flights', 'tourney:add-player', 'tourney:identity',
  'tourney:join-requests', 'tourney:shotgun', 'league:board-modal', 'league:summary-modal', 'static:about-modal', 'static:contact-modal', 'static:improve-modal', 'static:invite-friends-modal', 
  'static:claim-player-modal', 'static:edit-name-modal', 'static:cart-disclaimer-modal', 'static:nine-picker-modal', 'signedout:auth', 'home:invite-modal', 'home:friend-request-modal'];
const NO_X = ['round:intent'];   // v2358: Game invite and Friend request now have an X ("Not now"), the Welcome pop-up is gone           // questions: answer is the only way out (unchanged)
const CENTRED_ART = ['static:about-modal', 'static:welcome-modal', 'static:cart-disclaimer-modal', 'profile:avatar-picker', 'badges:detail', 'signedout:auth'];
const SYNTH_OWN = ['static:claim-player-modal'];   // shown here without its opener, so its OWN X has no handler yet (same on v2262): position checks only
const BIG_TITLE = ['bets:info-modal', 'home:invite-modal', 'home:friend-request-modal' /* v2358: a small caps line over the big name */, 'tourney:create', 'rounds:details-sheet', 'score:si-fix', 'courses:request', 'signedout:auth'];   // step hero / bottom sheets: left + X, their own size
// measured on v2262 with this same script (--record): which sheets close on a backdrop tap, and on Back
const BASE = {"profile:edit":{"back":true,"backdrop":true},"profile:avatar-picker":{"back":true,"backdrop":true},"rounds:details-sheet":{"back":true,"backdrop":true},"rounds:past-round-modal":{"back":true,"backdrop":false},"rounds:summary-sheet":{"back":true,"backdrop":true},"setup:active-round-prompt":{"back":true,"backdrop":true},"setup:roster-picker":{"back":true,"backdrop":false},"score:ctp-sheet":{"back":true,"backdrop":false},"finish:flow":{"back":true,"backdrop":true},"bets-breakdown":{"back":true,"backdrop":true},"tourney:create":{"back":true,"backdrop":false},"tourney:home-edit":{"back":true,"backdrop":false},"tourney:hub":{"back":true,"backdrop":false},"tourney:leaderboard":{"back":true,"backdrop":true},"tourney:carts":{"back":true,"backdrop":true},"tourney:event-page":{"back":true,"backdrop":true},"tourney:summary":{"back":true,"backdrop":true},"tourney:oneday":{"back":true,"backdrop":false},"tourney:add-player-picker":{"back":true,"backdrop":true},"bets:info-modal":{"back":true,"backdrop":true},"crew:profile":{"back":true,"backdrop":true},"inbox":{"back":true,"backdrop":true},"badges:detail":{"back":true,"backdrop":true},"stats:rounds-list":{"back":true,"backdrop":true},"courses:request":{"back":true,"backdrop":false},"courses:add":{"back":true,"backdrop":true},"round:when":{"back":true,"backdrop":false},"score:penalty-kind":{"back":true,"backdrop":false},"score:wolf-pick":{"back":true,"backdrop":true},"score:si-fix":{"back":true,"backdrop":true},"crew:add-friend":{"back":true,"backdrop":true},"crew:bet-history":{"back":true,"backdrop":true},"crew:roster-cleanup":{"back":true,"backdrop":true},"rounds:actions-sheet":{"back":true,"backdrop":true},"tourney:legacy-modal":{"back":true,"backdrop":true},"tourney:xbets-editor":{"back":true,"backdrop":true},"tourney:group-bets":{"back":true,"backdrop":true},"tourney:tee-times":{"back":true,"backdrop":true},"tourney:hcp-rules":{"back":true,"backdrop":true},"tourney:printables":{"back":true,"backdrop":true},"tourney:trip":{"back":true,"backdrop":true},"tourney:paid":{"back":true,"backdrop":true},"tourney:sponsors":{"back":true,"backdrop":false},"tourney:flights":{"back":true,"backdrop":true},"tourney:add-player":{"back":true,"backdrop":true},"tourney:identity":{"back":true,"backdrop":true},"tourney:join-requests":{"back":true,"backdrop":true},"tourney:shotgun":{"back":true,"backdrop":true},"league:board-modal":{"back":true,"backdrop":true},"league:summary-modal":{"back":true,"backdrop":true},"static:about-modal":{"back":true,"backdrop":true},"static:contact-modal":{"back":true,"backdrop":true},"static:improve-modal":{"back":true,"backdrop":true},"static:invite-friends-modal":{"back":true,"backdrop":false},"static:welcome-modal":{"back":true,"backdrop":false},"static:claim-player-modal":{"back":false,"backdrop":false},"static:edit-name-modal":{"back":false,"backdrop":false},"static:cart-disclaimer-modal":{"back":true,"backdrop":false},"static:nine-picker-modal":{"back":false,"backdrop":false},"signedout:auth":{"back":true,"backdrop":true}};

const TOP = function () {
  const vis = e => { if (!e) return false; const r = e.getBoundingClientRect(); const cs = getComputedStyle(e); return r.width > 0 && r.height > 0 && cs.display !== 'none' && cs.visibility !== 'hidden'; };
  const c = [...document.querySelectorAll('.modal-overlay.show, .bdg-ov, .bg-si-ov, #stat-rounds-ov, #course-req-ov')].filter(vis);
  if (!c.length) return null;
  let top = c[0], tz = -1; c.forEach(e => { const z = parseInt(getComputedStyle(e).zIndex, 10) || 0; if (z >= tz) { tz = z; top = e; } });
  document.querySelectorAll('[data-qa-top]').forEach(e => e.removeAttribute('data-qa-top')); top.setAttribute('data-qa-top', '1');
  const box = top.querySelector('.modal, .bdg-sheet, .bg-si-sheet') || top.firstElementChild || top; const br = box.getBoundingClientRect();
  const xs = [...top.querySelectorAll('button, [role="button"]')].filter(vis).filter(b => { const t = (b.textContent || '').trim(), r = b.getBoundingClientRect(); const mark = b.classList.contains('bg-shx') || /^[✕✖×]$/.test(t);
    return mark && !/remove|delete/i.test((b.getAttribute('aria-label') || '') + (b.getAttribute('title') || '')) && r.top - br.top < 76 && r.top - br.top > -8 && (r.left + r.width / 2) > (br.left + br.width / 2); })
    .map(b => { const r = b.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: Math.round(r.width), h: Math.round(r.height), left: r.left, mine: b.classList.contains('bg-shx'), txt: (b.textContent || ''), fs: parseFloat(getComputedStyle(b).fontSize), right: Math.round(br.right - r.right), top: Math.round(r.top - br.top) }; });
  const hd = [...box.querySelectorAll('h2, .t2-wiz-title, .bdg-sheet-name, .bg-ttl-x, .bg-si-ttl, h3')].filter(vis)[0]; let H = null;
  if (hd) { const rg = document.createRange(); rg.selectNodeContents(hd); const tr = rg.getBoundingClientRect(), cs = getComputedStyle(hd); H = { t: (hd.textContent || '').trim().slice(0, 40), fs: parseFloat(cs.fontSize), fw: parseInt(cs.fontWeight, 10), ta: cs.textAlign, top: Math.round(tr.top - br.top), tLeft: Math.round(tr.left - br.left), tRight: tr.right, tBottom: tr.bottom, tTop: tr.top }; }
  return { id: top.id || '', sig: (top.id || '') + '.' + String(top.className).split(/\s+/)[0], n: c.length, xs, hd: H, box: { l: br.left, t: br.top, r: br.right, b: br.bottom }, vw: innerWidth, vh: innerHeight };
};
const OPEN = function () { const e = document.querySelector('[data-qa-top]'); if (!e || !e.isConnected) return false; const cs = getComputedStyle(e), r = e.getBoundingClientRect(); return cs.display !== 'none' && cs.visibility !== 'hidden' && r.width > 0 && r.height > 0 && (e.classList.contains('modal-overlay') ? e.classList.contains('show') : true); };

(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html'); const only = arg('only') ? new RegExp(arg('only')) : null; const REC = arg('record'), SHOTS = arg('shots');
  if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });
  const { srv, base } = await L.startServer(FILE);
  const LAUNCH = () => chromium.launch({ executablePath: fs.existsSync('/usr/bin/google-chrome') ? '/usr/bin/google-chrome' : undefined, args: ['--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage'] });
  let b = await LAUNCH();   // v2358: one browser for all 60 sheets ran out of memory half way and every later sheet read as a failure: a new one every 12 sheets, or when it is gone
  const fails = []; let n = 0; const ok = (c, name, d) => { n++; if (!c) fails.push(name + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 400) : '')); };
  const rec = {}; let pages = {};
  const pageFor = async (s) => { const k = s.signedOut ? 'so' : 'in'; if (!pages[k]) pages[k] = await L.newPage(b, base, { width: 390, height: 844, signedOut: !!s.signedOut }); return pages[k]; };
  const open = async (p, s, fresh) => { if (fresh) await L.boot(p, base); try { await Promise.race([p.evaluate('(async () => { try { ' + s.body + ' } catch (e) {} })()'), new Promise(r => setTimeout(r, 25000))]); } catch (e) {} await p.waitForTimeout(250);
    if (!/^home:/.test(s.name)) await p.evaluate(() => { ['friend-request-modal', 'incoming-invite-modal'].forEach(i => { const m = document.getElementById(i); if (m) m.classList.remove('show'); }); });   // the seeded request pops up by itself over whatever is open
    return p.evaluate(TOP); };
  const reopen = async (p, s, id) => { let t = await open(p, s, false); if (!t || t.id !== id) t = await open(p, s, true); return t; };
  const PART = (arg('part') || '1/1').split('/').map(Number); let seen = 0;   // --part=1/3 runs a third of the list
  for (const [at, name] of SHEETS.concat(NO_X).entries()) {
    if (only && !only.test(name)) continue;
    if (at % PART[1] !== PART[0] - 1) continue;
    if (!b.isConnected() || (seen && seen % 12 === 0)) { try { await b.close(); } catch (e) {} b = await LAUNCH(); pages = {}; }
    seen++;
    const s = SCEN.find(x => x.name === name); if (!s) { ok(false, name + ' scenario missing'); continue; }
    let p; const f0 = fails.length, n0 = n;
    for (let go = 0; go < 2; go++) try {   // a browser that died is started again and the sheet gets one more go
      p = await pageFor(s); let t = await open(p, s, true);
      if (!t) { ok(false, name + ' the sheet did not open'); break; }
      const r = rec[name] = { id: t.id, x: t.xs.length, mine: !!(t.xs[0] && t.xs[0].mine) };
      if (SHOTS) await p.screenshot({ path: path.join(SHOTS, name.replace(/[^a-z0-9]+/gi, '_') + '.png') });
      if (NO_X.includes(name)) { ok(t.xs.length === 0, name + ' a question pop-up keeps no X (nothing for it to press)', t.xs); break; }
      // H1
      ok(t.xs.length === 1, name + ' H1 exactly one X in the top-right corner', { found: t.xs.length, sheet: t.sig });
      const x = t.xs[0];
      if (x) {
        ok(x.w >= 44 && x.h >= 44, name + ' H1 the X is at least 44 x 44', [x.w, x.h]);
        ok(x.right >= 0 && x.right <= 28 && x.top <= 40, name + ' H1 the X sits in the corner', { right: x.right, top: x.top });
        if (x.mine) ok(x.txt === '', name + ' H6 the added X has no text of its own (Back keeps pressing the sheet\'s own closer)', x.txt);
      }
      // H2
      if (t.hd && t.hd.top < 76 && !CENTRED_ART.includes(name)) {
        ok(/^(start|left|-webkit-auto)$/.test(t.hd.ta), name + ' H2 the title is on the left', t.hd);
        if (!BIG_TITLE.includes(name)) ok(t.hd.fs === 17 && t.hd.fw === 700, name + ' H2 the title is 17 / 700', [t.hd.t, t.hd.fs, t.hd.fw]);
        if (x) ok(!(t.hd.tRight > x.left - 2 && t.hd.tBottom > x.y - x.h / 2 && t.hd.tTop < x.y + x.h / 2), name + ' H2 the title does not run under the X', { titleRight: Math.round(t.hd.tRight), xLeft: Math.round(x.left) });
      }
      // H3 a real tap on the X
      if (x && !SYNTH_OWN.includes(name)) { await p.mouse.click(x.x, x.y); await p.waitForTimeout(650); const still = await p.evaluate(OPEN); r.xCloses = !still; ok(!still, name + ' H3 a tap on the X closes the sheet'); }
      // H4 Back / Escape
      t = await reopen(p, s, r.id);
      if (!t || t.id !== r.id) ok(false, name + ' could not reopen for the Back check');
      else if (!SYNTH_OWN.includes(name)) { await p.evaluate(() => { try { bgDismissTop(); } catch (e) {} }); await p.waitForTimeout(450); const still = await p.evaluate(OPEN); r.back = !still; ok(!still || (BASE[name] && BASE[name].back === false), name + ' H4 Back closes the sheet'); }
      // H5 backdrop
      t = await reopen(p, s, r.id);
      if (!t || t.id !== r.id) ok(false, name + ' could not reopen for the backdrop check');
      else {
        const pt = t.box.t > 14 ? [t.vw / 2, Math.max(3, t.box.t / 2)] : (t.box.l > 8 ? [t.box.l / 2, t.vh / 2] : (t.vh - t.box.b > 14 ? [t.vw / 2, (t.vh + t.box.b) / 2] : null));
        if (pt) { await p.mouse.click(pt[0], pt[1]); await p.waitForTimeout(450); const still = await p.evaluate(OPEN); r.backdrop = !still;
          if (BASE[name] && typeof BASE[name].backdrop === 'boolean') ok(r.backdrop === BASE[name].backdrop, name + ' H5 a backdrop tap ' + (BASE[name].backdrop ? 'still closes the sheet' : 'still does not close the sheet (as in v2262)'), { now: r.backdrop }); }
        else r.backdrop = null;
      }
      console.log((fails.length ? '  ' : '  ') + name.padEnd(30), JSON.stringify(r));
      break;
    } catch (e) { if (!go && /closed|crash/i.test(String(e && e.message))) { fails.length = f0; n = n0; try { await b.close(); } catch (e3) {} b = await LAUNCH(); pages = {}; continue; } ok(false, name + ' crashed: ' + String(e && e.message || e).slice(0, 160)); try { for (const k in pages) await pages[k].context().close(); } catch (e2) {} pages = {}; }
  }
  await b.close(); srv.close();
  if (REC) fs.writeFileSync(REC, JSON.stringify(rec, null, 1));
  console.log(fails.length ? fails.length + ' FAILED, ' + (n - fails.length) + ' passed  (qa_v2263_sheet_headers on ' + path.basename(FILE) + ')' : 'All ' + n + ' checks passed  (qa_v2263_sheet_headers on ' + path.basename(FILE) + ')');
  fails.forEach(f => console.log('  - ' + f));
  process.exit(fails.length ? 1 : 0);
})().catch(e => { console.log('FATAL', e); process.exit(1); });
