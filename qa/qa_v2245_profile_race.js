// qa/qa_v2245_profile_race.js -- Tyler 12/06: Friends -> Tommy's card, close, open my own card -> mine shows,
// then Tommy's flashes back, then mine again. A late load / background heal of an older card must never draw
// over the card that is open now.   node qa/qa_v2245_profile_race.js golf-app.html
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html');
  const b = await chromium.launch(); const fails = []; let n = 0;
  const ok = (c, name, d) => { n++; if (!c) fails.push(name + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 500) : '')); };
  const ctx = await b.newContext({ viewport: { width: 390, height: 860 }, isMobile: true, hasTouch: true }); await ctx.route(/supabase\.co/, r => r.abort());
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
  await p.goto('file://' + FILE); await p.waitForTimeout(2300);
  await p.addStyleTag({ content: '#edit-name-modal,#auth-modal{display:none!important}' });
  const R = await p.evaluate(`(async () => {
    const wait = ms => new Promise(r => setTimeout(r, ms));
    const rd = (code, i, gross) => ({ gameCode: code, date: Date.now() - i * 864e5, course: 'Buffalo Creek Golf Club', gross, slope: 125, rating: 71.2, pars: Array(18).fill(4), complete: true, holeScores: Array(18).fill(5), money: 10, differential: 12 });
    const me = { name: 'Tyler OConnor', firstName: 'Tyler', lastName: 'OConnor', scoreHistory: [rd('MINE1', 1, 81), rd('MINE2', 2, 83)] };
    const tom = { name: 'Tommy Hall', firstName: 'Tommy', lastName: 'Hall', scoreHistory: [rd('TOM1', 1, 95), rd('TOM2', 2, 97)] };
    _authUser = { id: 'me', email: 'qa@x' }; isSignedIn = () => true; supa = null; getMeName = async () => 'Tyler OConnor';
    getPlayerRoster = async () => [me, tom]; fetchProfiles = async () => []; getRecent = async () => [];
    let slowLoad = 0;
    mergedPlayerHistory = async (pl) => { if (slowLoad && /Tommy/.test(pl.name)) await wait(slowLoad); return pl.scoreHistory; };
    // background heal: Tommy's rounds take 1.2s to load, mine 2.4s; each "finds a change" so it re-renders
    loadGame = async (c) => { await wait(/^TOM/.test(c) ? 1200 : 2400); return { code: c, finishedAt: 1, players: [{ id: 'x', name: 'x' }], scores: {} }; };
    archiveScoresFromRound = async () => {};
    window._crewHealedCodes = new Set();
    const who = () => { const t = (document.getElementById('crew-profile-body') || {}).textContent || ''; const m = document.getElementById('crew-profile-modal'); return (m && m.classList.contains('show') ? '' : 'closed:') + (/Tommy/.test(t) ? 'Tommy' : (/Tyler/.test(t) ? 'Tyler' : '?')); };
    const out = {};
    // 1) the reported sequence
    await openCrewProfile('Tommy Hall'); out.a0 = who();
    await wait(150); document.getElementById('crew-profile-modal').classList.remove('show');
    await openCrewProfile('Tyler OConnor'); out.a1 = who();
    const seen = []; for (let i = 0; i < 30; i++) { await wait(100); seen.push(who()); }
    out.aSeen = seen;
    // 2) Tommy's first load is slow; I open mine before it lands
    window._crewHealedCodes = new Set(['TOM1', 'TOM2', 'MINE1', 'MINE2']);
    document.getElementById('crew-profile-modal').classList.remove('show');
    slowLoad = 900; const pT = openCrewProfile('Tommy Hall'); await wait(100);
    await openCrewProfile('Tyler OConnor'); await pT; await wait(300); out.b = who();
    return out;
  })()`);
  ok(R.a0 === 'Tommy' && R.a1 === 'Tyler', 'Tommy opens, then my card opens', [R.a0, R.a1]);
  ok(R.aSeen.every(w => w === 'Tyler'), 'my card stays mine for 3s -- Tommy never flashes back', R.aSeen.join(' '));
  ok(R.b === 'Tyler', 'a slow-loading older card never draws over the newer one', R.b);
  ok(!errs.length, 'no page errors', errs);
  await b.close();
  console.log(fails.length ? fails.length + ' FAILED, ' + (n - fails.length) + ' passed  (qa_v2245_profile_race on ' + path.basename(FILE) + ')' : 'All ' + n + ' checks passed  (qa_v2245_profile_race on ' + path.basename(FILE) + ')');
  fails.forEach(f => console.log('  - ' + f));
  process.exit(fails.length ? 1 : 0);
})();
