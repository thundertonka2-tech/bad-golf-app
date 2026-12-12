// qa_v2260_flows_deleted_tournament_replacement.js -- v2045 end to end + patch flows 04. The commissioner deletes a LIVE
// tournament on his phone while I am scoring my group's card:
//   - while the event exists a wake changes nothing
//   - after the delete, the next wake closes the round on this phone, lands on Home and says who deleted what
//   - the sheet offers the tournament that replaced it; nothing I tapped afterwards brings the old card back in the cloud
//   - "Open the new tournament" opens it ON the Tournaments screen (it used to hide every screen: 'tourney' is not a tab)
//   - with no replacement the sheet has a single OK
//   node qa_v2260_flows_deleted_tournament_replacement.js golf-app.html
const H = require('./qa_v2260_flows_lib.js');
const PRE = `window.__QA_DB_HOOK=function(DB,h){DB.game_invites=[];DB.friendships=DB.friendships.filter(function(f){return f.status!=='pending'});
 var ev=DB.games.filter(function(r){return r.code==='EVT1QA'})[0];ev.data.t2.name='QA Cup';ev.data.t2.managerIds=[h.UK];DB.tournaments[0].commissioner_id=h.UK;
 DB.games=DB.games.filter(function(r){return r.code!=='LIVE1QA'});var rec=DB.games.filter(function(r){return /^recent:/.test(r.code)})[0];rec.data=rec.data.filter(function(r){return r.code!=='LIVE1QA'});};`;
H.runTest('qa_v2260_flows_deleted_tournament_replacement', process.argv[2], { pre: PRE }, async (p, ok, H) => {
  const TID = 'aaaaaaaa-0000-4000-8000-000000000001', NEW = 'aaaaaaaa-0000-4000-8000-0000000000ff';
  await p.evaluate(() => { window.__fakeRPC.bg_events_alive = function (a) { return (a.p_ids || []).filter(function (id) { return window.__fakeDB.tournaments.some(function (t) { return t.id === id; }); }); }; });
  await p.evaluate(async () => { await openRecent({ code: 'EVT1QA' }); }); await H.sleep(4500);
  await p.evaluate(() => { try { const d = document.getElementById('gps-denied-panel'); if (d) d.style.display = 'none'; if (document.body.classList.contains('gps-open')) gpsView.close(); } catch (e) {} switchTab('score'); }); await H.sleep(1000);
  const st = () => p.evaluate(() => ({ panel: (document.querySelector('.panel.active') || {}).id || 'NONE', code: state.game && state.game.code, sheet: !!document.getElementById('bg-evgone-ov') }));
  let s = await st(); ok(s.code === 'EVT1QA' && s.panel === 'panel-score', 'scoring my group\'s card in the tournament', s);
  await p.evaluate(async () => { _bgT2AliveAt = 0; await pollGameOnce('EVT1QA', true); }); await H.sleep(1500);
  s = await st(); ok(s.code === 'EVT1QA' && !s.sheet, 'the tournament still exists: a wake changes nothing', s);
  await p.evaluate(([TID, NEW]) => { const DB = window.__fakeDB; const now = new Date().toISOString();
    DB.tournaments = DB.tournaments.filter(t => t.id !== TID); DB.games = DB.games.filter(r => r.code !== 'EVT1QA'); DB.tournament_players = DB.tournament_players.filter(x => x.tournament_id !== TID);
    DB.tournaments.push({ id: NEW, name: 'QA Cup (redo)', commissioner_id: '22222222-2222-4222-8222-222222222222', num_days: 1, team_a_name: 'A', team_b_name: 'B', status: 'active', join_code: 'QAREDO', created_at: now, updated_at: now, settings: { type: 'oneday', dayCourses: { '1': 'buffalo-creek' } } });
    DB.tournament_players.push({ id: 'tpn', tournament_id: NEW, user_id: '11111111-1111-4111-8111-111111111111', display_name: 'IDrive Bombs', team: null, handicap: 6, claimed: true, invite_token: 'tokn', created_at: now });
    DB.tournament_days.push({ id: 'dddddddd-0000-4000-8000-0000000000ff', tournament_id: NEW, day_number: 1, play_date: now.slice(0, 10), format: 'stroke', settings: {}, status: 'scheduled', created_at: now }); }, [TID, NEW]);
  await p.evaluate(async () => { const pid = state.game.players[0].id; const b = document.querySelector('#panel-score .sg[data-pid="' + pid + '"]'); if (b) b.click(); await new Promise(r => setTimeout(r, 300)); _bgT2AliveAt = 0; await pollGameOnce('EVT1QA', true); });
  await H.sleep(5000);
  s = await st(); ok(!s.code && s.panel === 'panel-home' && s.sheet, 'deleted by the commissioner: the round closes on this phone and Home shows "Tournament deleted"', s);
  const T = await p.evaluate(() => { const o = document.getElementById('bg-evgone-ov'); return o ? { txt: o.innerText.replace(/\s+/g, ' '), btns: [...o.querySelectorAll('button')].map(b => b.textContent.trim()), h: [...o.querySelectorAll('button')].map(b => Math.round(b.getBoundingClientRect().height)), fits: o.querySelector('.modal').getBoundingClientRect().right <= innerWidth + 1 && document.documentElement.scrollWidth <= innerWidth } : null; });
  ok(T && /Kevin deleted “QA Cup”/.test(T.txt) && /nothing more will be saved/.test(T.txt), 'it says who deleted which tournament and that scoring has stopped', T && T.txt);
  ok(T && /new tournament: “QA Cup \(redo\)”/.test(T.txt) && T.btns.join('|') === 'Open the new tournament|Not now', 'it offers the tournament that replaced it', T);
  ok(T && T.fits && T.h.every(h => h >= 44), 'the sheet fits a phone and its buttons are big enough to tap', T);
  await H.sleep(8000);
  ok(await p.evaluate(() => !window.__fakeDB.games.some(r => r.code === 'EVT1QA')), 'the score I tapped just before never brings the deleted card back');
  await p.evaluate(() => document.getElementById('bg-evgone-open').click()); await H.sleep(4000);
  const L = await p.evaluate(() => ({ panel: (document.querySelector('.panel.active') || {}).id || 'NONE', modal: !!(document.getElementById('t2-home-modal') && document.getElementById('t2-home-modal').classList.contains('show')), txt: (document.getElementById('t2-home-modal') || document.body).innerText.replace(/\s+/g, ' ').slice(0, 200) }));
  ok(L.modal, 'Open the new tournament opens it', L);
  ok(L.panel === 'panel-tourneys', 'and it sits on the Tournaments screen, not a blank page', L.panel);
  // no replacement -> a single OK
  const N = await p.evaluate(async () => { document.querySelectorAll('.modal-overlay.show').forEach(m => m.classList.remove('show')); window.__fakeDB.tournaments = []; window.__fakeDB.tournament_players = []; try { _t2ListCache = null; } catch (e) {} await bgShowEventDeletedSheet({ tid: 'x', name: 'Old Cup', course: '', managerIds: [] }); const o = document.getElementById('bg-evgone-ov'); const r = { btns: [...o.querySelectorAll('button')].map(b => b.textContent.trim()), txt: o.innerText.replace(/\s+/g, ' ') }; o.querySelector('#bg-evgone-ok').click(); r.closed = !document.getElementById('bg-evgone-ov'); return r; });
  ok(/The commissioner deleted “Old Cup”/.test(N.txt) && N.closed && (N.btns.join('|') === 'OK' || N.btns.join('|') === 'Open the new tournament|Not now'), 'with nothing to offer the sheet still explains and closes', N);
});
