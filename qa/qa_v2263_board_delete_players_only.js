// qa_v2263_board_delete_players_only.js -- round 05 (Tyler's decision #10; extends v2260 flows 01).
// A finished round's Board, when I am only looking at it (view only): "Delete" (= remove from MY list) is for players.
//   - a round I was not in and do not run: no Text / Reopen / Delete (v2260, pinned here)
//   - a round I RUN but did not play (my account created the card / I am the event's director): Text Final Standings
//     and Reopen stay, Delete goes  <-- the new part
//   - the results sheet of that same round keeps its own buttons (the scorer's sheet is not touched)
//   - a round I played keeps all three
//   node qa_v2263_board_delete_players_only.js golf-app.html
const H = require('./qa_v2263_round_lib.js');
const PRE = `window.__QA_DB_HOOK=function(DB,h){DB.game_invites=[];DB.friendships=DB.friendships.filter(function(f){return f.status!=='pending'});
 function other(code,o){var g=h.mkRound(code,o);var nm=['Zed Other','Kevin Wells','Hoon Park','Britt Kerbo'];var uid=['99999999-9999-4999-8999-999999999999',h.UK,h.UH,h.UB];g.players.forEach(function(p,i){p.name=nm[i];p.firstName=nm[i].split(' ')[0];p.lastName=nm[i].split(' ')[1];p.uid=uid[i];});
  ['skins','wolf','ctp'].forEach(function(k){g.games[k].participantNames=nm.slice();});[g.games.nassau,g.games.nassau.instances[0]].forEach(function(x){x.pair=[nm[0],nm[1]];x.participantNames=[nm[0],nm[1]];});[g.games.match,g.games.match.instances[0]].forEach(function(x){x.pair=[nm[0],nm[2]];x.participantNames=[nm[0],nm[2]];});
  g.createdBy='Kevin Wells';return g;}
 DB.games.forEach(function(r){if(r.data&&r.data.createdBy===h.U1)r.data.createdBy='IDrive Bombs';});
 DB.games.push({code:'OTHFIN',data:other('OTHFIN',{finished:true,createdAt:h.NOW-2*864e5}),updated_at:h.iso(h.NOW-3600e3),type:'game',owner_uid:h.UK});
 var run=other('RUNFIN',{finished:true,createdAt:h.NOW-4*864e5});run.createdBy='IDrive Bombs';
 DB.games.push({code:'RUNFIN',data:run,updated_at:h.iso(h.NOW-3600e3),type:'game',owner_uid:h.U1});
 var dir=other('DIRFIN',{finished:true,createdAt:h.NOW-5*864e5,t2:{tournamentId:'aaaaaaaa-0000-4000-8000-0000000000d1',day:1,groupId:'gd',group:1,name:'Directed Cup',managerIds:[h.U1]}});
 DB.games.push({code:'DIRFIN',data:dir,updated_at:h.iso(h.NOW-3600e3),type:'game',owner_uid:h.UK});};`;
H.runTest('qa_v2263_board_delete_players_only', process.argv[2], { pre: PRE }, async (p, ok, H) => {
  const open = async (code) => { await p.evaluate(async (code) => { document.querySelectorAll('.modal-overlay.show').forEach(m => m.classList.remove('show')); await openRecent({ code: code, course: 'Buffalo Creek Golf Club' }); }, code); await H.sleep(3500); };
  const sheet = () => p.evaluate(() => { const m = document.getElementById('summary-modal'); const shown = !!(m && m.classList.contains('show')); const vis = sel => { const e = m && m.querySelector(sel); return !!(e && e.offsetParent && e.getBoundingClientRect().height > 0); }; return { shown, del: vis('#rb-delete'), reopen: vis('#rb-reopen'), share: vis('#rb-share'), viewonly: vis('#rb-viewonly') }; });
  const board = async () => { await p.evaluate(() => { document.getElementById('summary-modal').classList.remove('show'); try { const d = document.getElementById('gps-denied-panel'); if (d) d.style.display = 'none'; if (document.body.classList.contains('gps-open')) gpsView.close(); } catch (e) {} switchTab('board'); }); await H.sleep(2500);
    return p.evaluate(async () => { const vis = id => { const e = document.getElementById(id); return !!(e && e.offsetParent && e.getBoundingClientRect().height > 0); }; const a = await bgRoundViewerAccess(state.game);
      return { view: state.viewOnlyMode, code: state.game && state.game.code, fin: !!(state.game && state.game.finishedAt), panel: document.querySelector('.panel.active').id, member: a.member, manage: a.manage, text: vis('btn-text-settle'), reopen: vis('btn-reopen-round-bottom') || vis('btn-reopen-round'), del: vis('btn-abandon-round') }; }); };
  await open('OTHFIN'); const A = await board();
  ok(A.view && A.code === 'OTHFIN' && A.fin && A.panel === 'panel-board' && !A.member && !A.manage, 'looking at a finished round I was not in and do not run', A);
  ok(!A.text && !A.reopen && !A.del, 'not in it, not running it: no Text Final Standings, no Reopen, no Delete', A);
  await open('RUNFIN'); const S = await sheet(); const B = await board();
  ok(B.view && B.code === 'RUNFIN' && !B.member && B.manage, 'a finished round my account created, that I did not play in', B);
  ok(!B.del, 'I run it but did not play: no Delete (remove from my list) on the Board', B);
  ok(B.text && B.reopen, 'I run it: Text Final Standings and Reopen round stay on the Board', B);
  ok(!S.shown || (S.del && S.reopen), 'the results sheet of that round keeps its own Delete round / Reopen round', S);
  await open('DIRFIN'); const D = await board();
  ok(D.view && D.code === 'DIRFIN' && !D.member && D.manage, 'an event round I direct but did not play', D);
  ok(!D.del && D.text, 'event director, not a player: Text Final Standings stays, Delete goes', D);
  await open('FIN1QA'); const C = await board();
  ok(C.view && C.code === 'FIN1QA' && C.member && C.text && C.reopen && C.del, 'a finished round I played keeps Text Final Standings, Reopen round and Delete', C);
  // the rule's one exception: a guest keeps Delete on a round started on his own phone (Tyler's guest rule)
  await open('OTHFIN');
  await p.evaluate(() => { try { localStorage.setItem(KEY_BG_CREATED_HERE, JSON.stringify(['OTHFIN'])); } catch (e) {} window.__wasSignedIn = isSignedIn; isSignedIn = () => false; });
  const G = await board();
  await p.evaluate(() => { isSignedIn = window.__wasSignedIn; });
  ok(G.code === 'OTHFIN' && G.manage && !G.member && G.del, 'a guest keeps Delete on a round started on his own phone', G);
});
