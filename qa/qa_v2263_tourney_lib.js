// tests/qa_v2263_tourney_lib.js -- finds the repo's v2260 harnesses (real-app page with the fake cloud; payout-engine page)
// whether this file sits in qa/ or in the QA work folder.
const path = require('path'), fs = require('fs');
function find(name) { const c = [path.join(__dirname, name), path.join(__dirname, '..', 'qa', name), '/home/claude/bad-golf-app/qa/' + name]; const h = c.find(p => fs.existsSync(p)); if (!h) { console.log('qa_v2263_tourney_lib: cannot find ' + name); process.exit(2); } return h; }
const U = require(find('qa_v2260_ui.js'));
// small test runner
function runner(tag) { const fails = []; let n = 0; return { ok: (c, name, d) => { n++; if (!c) fails.push(name + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 600) : '')); },
  done: () => { fails.forEach(f => console.log('  ✗ ' + f)); console.log((fails.length ? 'FAIL' : 'PASS') + '  ' + tag + ' ' + (n - fails.length) + '/' + n); process.exit(fails.length ? 1 : 0); } }; }
// desktop page (mouse, no touch) on the same fake cloud
async function openDesktop(file, W, H) { const { chromium } = require('playwright'); const o = await U.open(file, 390, false); const st = await o.ctx.storageState(); const url = o.p.url();
  const ctx = await o.b.newContext({ viewport: { width: W || 1100, height: H || 850 }, isMobile: false, hasTouch: false, storageState: st });
  await ctx.route(u => !String(u).startsWith(new URL(url).origin) && !/^data:|^blob:/.test(String(u)), r => r.abort());
  await ctx.addInitScript(() => { try { const geo = { getCurrentPosition: (ok, err) => setTimeout(() => err && err({ code: 1 }), 10), watchPosition: (ok, err) => { setTimeout(() => err && err({ code: 1 }), 10); return 1; }, clearWatch: () => {} }; Object.defineProperty(navigator, 'geolocation', { get: () => geo, configurable: true }); } catch (e) {} window.alert = () => {}; window.confirm = () => true; window.prompt = () => null; window.open = () => null; });
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 300)));
  await p.goto(url, { waitUntil: 'domcontentloaded' }); await p.waitForFunction(() => typeof window.switchTab === 'function' && document.readyState === 'complete', { timeout: 60000 }).catch(() => {}); await p.waitForTimeout(3000);
  return { b: o.b, ctx, p, errs, close: o.close };
}
// Runs IN THE PAGE: one finished five-player tournament round (Kevin is under par net) and helpers that open the two
// public pages on it with no network -- the public event page (the texted event link) and the public round page.
const PUB = `
  window.__pubG = function () { const nm = ['Tyler OConnor', 'Gregory Jackson', 'Kevin Wells', 'Larry Perkins', 'Josh Varnado'], hc = [5, 8, 14, 6, 13];
    const S0 = [[5,4,6,2,4,6,4,3,4,5,3,3,6,6,4,5,3,5],[4,6,5,5,5,6,4,5,5,5,3,4,5,5,5,7,3,6],[5,4,5,4,4,5,4,3,5,4,5,3,5,5,4,6,3,5],[5,4,6,3,4,6,3,4,4,6,5,4,5,6,5,7,3,6],[5,5,7,4,5,6,5,4,5,6,5,4,4,7,6,7,3,6]];
    const g = { code: 'DIVOT68', course: 'Buffalo Creek Golf Club', players: nm.map((x, i) => ({ id: 'p' + i, name: x, firstName: x.split(' ')[0], lastName: x.split(' ')[1], hcp: hc[i], rawHcp: hc[i], teeLabel: 'Blue' })),
      pars: [4,4,5,3,4,4,4,3,4,4,4,3,4,5,4,5,3,4], sis: [9,11,3,15,13,1,7,17,5,8,10,18,14,12,6,4,16,2], tees: [{ label: 'Blue', rating: 71.2, slope: 128 }], scores: {}, games: {},
      hcpRules: { pct: 100, set: true, basis: 'full', hcp18: false, holes: 18 }, createdAt: 1765500000000, updatedAt: 1765510000000, finishedAt: 1765510000000, t2: { tournamentId: 'ev', day: 1, groupId: 'g1', group: 1, format: 'stroke' }, tourneyId: 'ev' };
    g.players.forEach((pl, i) => { g.scores[pl.id] = S0[i].slice(); }); return g; };
  window.__pubEvent = async function (tab) { const g = window.__pubG(); const wait = ms => new Promise(r => setTimeout(r, ms));
    loadTourneyRawRounds = async () => [{ data: g }]; t2ComputeCombinedPayouts = async () => null; try { bgScBackfillTeeYards = async () => {}; } catch (e) {}
    try { if (typeof bgLbClose === 'function') bgLbClose(); } catch (e) {} const old = document.getElementById('bgevp'); if (old) old.remove();
    const el = document.createElement('div'); el.id = 'bgevp'; document.body.appendChild(el);
    const S = { tid: 'ev', key: 'k', tab: tab || 'board', el: el, timer: null, inApp: false, data: { name: 'Kerbo Group - 12/12/26', num_days: 1, days: [{ day: 1, date: '2026-12-12', course: 'Buffalo Creek Golf Club' }], rounds: [g], players: [], settings: {}, photos: [] } };
    try { _bgEvpCss(); } catch (e) {} _bgEvp = S; await _bgEvpRender(false); await wait(300); return S; };
  window.__pubRound = async function () { const g = window.__pubG(); delete g.t2; delete g.tourneyId; const wait = ms => new Promise(r => setTimeout(r, ms));
    try { _bgEvp = null; } catch (e) {} const old = document.getElementById('bgevp'); if (old) old.remove();
    _bgLbLoad = async () => JSON.parse(JSON.stringify(g)); await bgLbOpen({ code: g.code, key: 'k' }); await wait(500); try { clearInterval(_bgLb.timer); } catch (e) {} return _bgLb; };
  window.__rgb = function (c) { const m = /rgba?\\(([^)]+)\\)/.exec(String(c)); return m ? m[1].split(',').map(x => parseFloat(x)) : null; };
  window.__bgOf = function (el) { for (let n = el; n; n = n.parentElement) { const c = window.__rgb(getComputedStyle(n).backgroundColor); if (c && (c.length < 4 || c[3] > 0.5)) return c; } return [255, 255, 255]; };
  window.__contrast = function (a, b) { const L = c => { const f = v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); }; const x = L(a), y = L(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
`;
// Runs IN THE PAGE: close the fake cloud's start-up pop-ups (friend request, invites) so they do not sit on the screen under test.
const CLEAR = `document.querySelectorAll('.modal-overlay.show').forEach(m => m.classList.remove('show'));`;
// the payout-engine page (the repo's v2179 tournament harness through qa_v2260_lib.js): events built in the page, no network
const E = () => require(find('qa_v2260_lib.js'));
module.exports = { U, find, runner, openDesktop, TID: U.TID, PUB, CLEAR, E };
