// qa_v2260_flows_board_view_only.js -- Tyler's rule: "Only players in a round may text standings / reopen / delete; everyone
// else (admin included) is view-only." (patch flows 01)
//   - app admin opens a FINISHED round he was not in: the Board shows no Text Final Standings / Reopen round / Delete,
//     and bgCanReopenRound says no
//   - app admin watching a LIVE round he is not in: no Text Final Standings
//   - a finished round he DID play: all three are still there
//   node qa_v2260_flows_board_view_only.js golf-app.html
const H = require('./qa_v2260_flows_lib.js');
const PRE = `window.__QA_DB_HOOK=function(DB,h){DB.game_invites=[];DB.friendships=DB.friendships.filter(function(f){return f.status!=='pending'});
 function other(code,o){var g=h.mkRound(code,o);var nm=['Zed Other','Kevin Wells','Hoon Park','Britt Kerbo'];var uid=['99999999-9999-4999-8999-999999999999',h.UK,h.UH,h.UB];g.players.forEach(function(p,i){p.name=nm[i];p.firstName=nm[i].split(' ')[0];p.lastName=nm[i].split(' ')[1];p.uid=uid[i];});
  ['skins','wolf','ctp'].forEach(function(k){g.games[k].participantNames=nm.slice();});[g.games.nassau,g.games.nassau.instances[0]].forEach(function(x){x.pair=[nm[0],nm[1]];x.participantNames=[nm[0],nm[1]];});[g.games.match,g.games.match.instances[0]].forEach(function(x){x.pair=[nm[0],nm[2]];x.participantNames=[nm[0],nm[2]];});
  g.createdBy='Kevin Wells';return g;}
 DB.games.push({code:'OTHFIN',data:other('OTHFIN',{finished:true,createdAt:h.NOW-2*864e5}),updated_at:h.iso(h.NOW-3600e3),type:'game',owner_uid:h.UK});
 DB.games.push({code:'OTHLIVE',data:other('OTHLIVE',{thru:5,createdAt:h.NOW-3600e3}),updated_at:h.iso(h.NOW-30e3),type:'game',owner_uid:h.UK});
 DB.games.forEach(function(r){if(r.data&&r.data.createdBy===h.U1)r.data.createdBy='IDrive Bombs';});};`;
H.runTest('qa_v2260_flows_board_view_only', process.argv[2], { pre: PRE }, async (p, ok, H) => {
  const board = async (code) => { await p.evaluate(async (code) => { document.querySelectorAll('.modal-overlay.show').forEach(m => m.classList.remove('show')); await openRecent({ code: code, course: 'Buffalo Creek Golf Club' }); }, code); await H.sleep(3500);
    await p.evaluate(() => { document.getElementById('summary-modal').classList.remove('show'); try { const d = document.getElementById('gps-denied-panel'); if (d) d.style.display = 'none'; if (document.body.classList.contains('gps-open')) gpsView.close(); } catch (e) {} switchTab('board'); }); await H.sleep(2500);
    return p.evaluate(async () => { const vis = id => { const e = document.getElementById(id); return !!(e && e.offsetParent && e.getBoundingClientRect().height > 0); }; return { admin: isAdmin(), view: state.viewOnlyMode, code: state.game && state.game.code, panel: document.querySelector('.panel.active').id, text: vis('btn-text-settle'), reopen: vis('btn-reopen-round-bottom') || vis('btn-reopen-round'), del: vis('btn-abandon-round'), can: await bgCanReopenRound(state.game) }; }); };
  const A = await board('OTHFIN');
  ok(A.admin && A.view && A.code === 'OTHFIN' && A.panel === 'panel-board', 'an app admin is reading a finished round he was not in', A);
  ok(!A.text, 'not in the round: no Text Final Standings on the Board', A);
  ok(!A.reopen && A.can === false, 'not in the round: no Reopen round, admin or not', A);
  ok(!A.del, 'not in the round: no Delete', A);
  const B = await board('OTHLIVE');
  ok(B.view && B.code === 'OTHLIVE' && !B.text && !B.reopen && !B.del, 'spectating a live round: nothing to text, reopen or delete', B);
  const C = await board('FIN1QA');
  ok(C.view && C.code === 'FIN1QA' && C.text && C.reopen && C.del && C.can === true, 'a finished round I played keeps Text Final Standings, Reopen round and Delete', C);
});
