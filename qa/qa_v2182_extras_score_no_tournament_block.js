// qa/qa_v2182_extras_score_no_tournament_block.js -- Tyler 12/03: "remove the Tournament status block on the Score screen"
// (Tournament / Quota (whole field): -6 vs quota · #6 of 9 · Pool 180 · −20 / Full standings & awards). The game tiles
// below already show it. Tournament round (real 9-player Bad Wednesday day) and a casual round with every status game.
//   node qa/qa_v2182_extras_score_no_tournament_block.js golf-app.html     (QA_SHOTS=dir for the screenshots)
const { chromium } = require('playwright'), path = require('path'), fs = require('fs');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html'); const SHOT = process.env.QA_SHOTS || '/tmp';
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
      const N = s => String(s || '').replace(/\s+/g, ' ').trim();
      const TID = '521f7c21-5f55-45e4-8d8b-4005a9d54dcf';
      const T = { id: TID, name: EV.name, num_days: 1, status: 'active', settings: EV.settings, commissioner_id: 'u0' };
      const rows = EV.rounds.map(r => ({ code: r.data.code, data: r.data, updated_at: r.updated_at }));
      saveGame = async () => true; t2Get = async () => T; t2GetX = async () => ({ ok: true, data: T }); t2GetPlayers = async () => []; loadTourneyRawRounds = async () => rows; loadGame = async c => (rows.find(r => r.code === c) || {}).data || null;
      getMeName = async () => 'Tyler OConnor'; gpsResolveMyId = () => 'g1b'; try { _t2RefreshCrossGpsCache = async () => {}; } catch (e) {}
      const read = () => ({ block: !!document.getElementById('t2-tourney-summary-link'), banners: N(document.getElementById('game-banners').innerText),
        tiles: [...document.querySelectorAll('#score-game-tiles .bg-gt-name')].map(e => N(e.textContent)), lb: !!([...document.querySelectorAll('#panel-score button')].find(x => /View leaderboard/.test(x.textContent))) });
      const out = {};
      for (const code of ['PINE27'].concat(rows.map(r => r.code).filter(c => c !== 'PINE27'))) {
        const g = JSON.parse(JSON.stringify(rows.find(r => r.code === code).data)); delete g.finishedAt;
        state.game = g; state.currentHole = 14; state.viewOnlyMode = false; state._scoreResumeAsked = true; window._bgStatusBanners = false;
        switchTab('score'); renderScoreEntry(); try { bgFieldLive(g); } catch (e) {} await new Promise(r => setTimeout(r, 1300));
        document.querySelectorAll('.modal-overlay.show').forEach(m => m.classList.remove('show'));
        out[code] = read();
      }
      // the switch that brings the retired boxes back still builds the block (nothing lost)
      state.game = rows.find(r => r.code === 'PINE27').data; window._bgStatusBanners = true; renderScoreEntry(); await new Promise(r => setTimeout(r, 1200)); out.on = read(); window._bgStatusBanners = false;
      // casual round: every game that had a text status box
      const g2 = JSON.parse(JSON.stringify(rows.find(r => r.code === 'PINE27').data)); delete g2.t2; delete g2.finishedAt; g2.code = 'CAS' + Date.now();
      const ids = g2.players.map(x => x.id), nms = g2.players.map(x => x.name), P = { participants: ids, participantNames: nms };
      g2.games = { quota: Object.assign({ mode: 'perpoint', net: true, basis: 'auto', value: 1, buyin: 0, payout: 'winner' }, P), stableford: Object.assign({ mode: 'perpoint', net: true, value: 1, buyin: 0, payout: 'winner' }, P), skins: Object.assign({ mode: 'perskin', value: 5, buyin: 0, tieRule: 'carry', require: 'none', hcpPct: 100 }, P), stroke: Object.assign({ buyin: 5, net: true, hcpPct: 100 }, P) };
      state.game = g2; renderScoreEntry(); await new Promise(r => setTimeout(r, 900)); out.casual = read();
      state.game = rows.find(r => r.code === 'PINE27').data; renderScoreEntry(); await new Promise(r => setTimeout(r, 900)); window.scrollTo(0, 0);
      return out;
    }, { EV, dark });
    const codes = Object.keys(R).filter(k => k !== 'on' && k !== 'casual');
    ok(codes.length >= 3 && codes.every(c => !R[c].block && !/whole field|vs quota|Full standings/i.test(R[c].banners)), tag + ' no Tournament block on any group\'s Score screen', codes.map(c => [c, R[c].block, R[c].banners.slice(0, 80)]));
    ok(R.PINE27.tiles[0] === 'Quota pool' && R.PINE27.tiles.length >= 2, tag + ' the game tiles are all still there (Quota pool first)', R.PINE27.tiles);
    ok(R.PINE27.lb, tag + ' View leaderboard is still on the Score screen', R.PINE27);
    ok(/Cross game with other groups/.test(R.PINE27.banners), tag + ' the cross-bet action link (not a status block) stays', R.PINE27.banners);
    ok(R.on.block, tag + ' _bgStatusBanners still brings the old block back', R.on);
    ok(!R.casual.block && R.casual.banners === '' && ['Quota', 'Stableford', 'Skins'].every(x => R.casual.tiles.some(t => t.indexOf(x) === 0)), tag + ' casual round: no text status above the tiles', R.casual);
    await p.screenshot({ path: SHOT + '/v2182_score_no_tournament_block_' + W + (dark ? '_dark' : '') + '.png' });
    ok(errs.length === 0, tag + ' no page errors', errs);
    await ctx.close();
  }
  await b.close();
  fails.forEach(f => console.log('  FAIL  ' + f));
  console.log(fails.length ? ('FAILED ' + (n - fails.length) + '/' + n) : ('ALL ' + n + '/' + n + ' CHECKS PASSED'));
  process.exit(fails.length ? 1 : 0);
})();
