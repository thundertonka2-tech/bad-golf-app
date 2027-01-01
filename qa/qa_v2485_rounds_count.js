// qa_v2485_rounds_count.js -- Tyler 1/1/27: the stat box said 124 rounds, Your rounds said 95. The background history check must never drop a round just because the short
// Recent list does not hold it; a deleted one still goes; and Home's two numbers are the same.   node qa/<this> golf-app.html   (red on v2484)
const open = require('./qa_v2335_trip_page');
(async () => { const { browser, page, errs } = await open(process.argv[2] || 'golf-app.html'); const fails = []; let n = 0; const ok = (c, m, d) => { n++; if (!c) fails.push(m + ' ' + JSON.stringify(d)); };
  const r = await page.evaluate(async () => {
    const D = 864e5, now = Date.now(), H = Array.from({ length: 124 }, (x, i) => ({ gameCode: 'RND' + i, course: 'Cedar Hills', date: now - (i + 1) * D, gross: 75 + i % 14, differential: 6 + i % 9, complete: true, holesScored: 18, holeScores: Array(18).fill(4), money: 1, moneySource: 'settled' }));
    H.push({ gameCode: 'GONE1', course: 'Cedar Hills', date: now - 5 * D, gross: 80, complete: true, holesScored: 18, holeScores: Array(18).fill(4) }, { gameCode: 'SIMX1', course: 'Sim Games', simGames: true, sim: true, date: now - 6 * D, money: 2 });
    _authUser = { id: 'u1' }; getMeName = async () => 'Zach Cole'; const roster = [{ id: 'z', name: 'Zach Cole', firstName: 'Zach', lastName: 'Cole', scoreHistory: H }]; getPlayerRoster = async () => roster; _bgHomeRosterFresh = async () => roster;
    // 46 recent rounds, one of them set up long ago: everything newer than that and not on the list used to go
    getRecent = async () => H.slice(0, 45).map(s => ({ code: s.gameCode, createdAt: s.date, finishedAt: s.date + 1, players: 'Zach Cole' })).concat([{ code: 'RND110', createdAt: now - 111 * D, finishedAt: now - 111 * D + 1 }]);
    const t = await getSharedTombstones(); getSharedTombstones = async () => { t.rounds.add('GONE1'); return t; }; let saved = null; safeSet = async (k, v) => { if (k === KEY_PLAYER_ROSTER) saved = JSON.parse(v)[0].scoreHistory.length; return true; }; loadGame = async () => null;
    const sim = bgIsSimRound(H[125]); await _reconcileMyScoreHistoryNow(); const left = roster[0].scoreHistory.map(s => s.gameCode);
    const w = ms => new Promise(z => setTimeout(z, ms)); await renderHome(); await w(900); await renderHomeInvites(); await w(700);
    const box = /(\d+)\s*Rounds/i.exec(document.getElementById('home-my-hcp').innerText), el = document.getElementById('home-rounds-count'); const a = el.textContent, up = document.querySelectorAll('.home-invite-row[data-st="upcoming"]').length;

    return { sim, left: left.length, gone: left.includes('GONE1'), saved, box: box && box[1], a, up }; });
  ok(r.left === 125 && !r.gone, 'every real round stays, only the deleted one goes', r); ok(r.saved === 125, 'and that is what is saved', r.saved); ok(r.box === String(r.sim ? 124 : 125), 'Rounds box', r);
  ok(r.a === r.box + ' rounds' + (r.up ? ' \u00B7 ' + r.up + ' upcoming' : ''), 'Your rounds says the same number', r);
  console.log(fails.length ? 'FAIL ' + fails.join('\n  ') : 'PASS ' + n + '/' + n + '  (qa_v2485_rounds_count)', errs.slice(0, 2), JSON.stringify(r)); await browser.close(); process.exit(fails.length ? 1 : 0); })();
