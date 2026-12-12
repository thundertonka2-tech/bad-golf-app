// qa_v2260_flows_nassau_name_escape.js -- a player name is text, never markup (patch flows 02). The Board's Nassau result
// line ("F=<winner> (+6) · B=... · O=...") and the Nassau game tile built from it put the winner's name on the page as HTML.
//   node qa_v2260_flows_nassau_name_escape.js golf-app.html
const H = require('./qa_v2260_flows_lib.js');
const PRE = `window.__QA_DB_HOOK=function(DB,h){DB.game_invites=[];DB.friendships=DB.friendships.filter(function(f){return f.status!=='pending'});
 var nm=['IDrive Bombs','Se\\u00e1n "Ace" O\\'Brien-<i class=qa-inj>x</i>','Tom & Jerry <b>Jr</b>','Zo\\u00eb D\\'Arcy'];
 DB.games.forEach(function(r){var g=r.data;if(!g||!g.players)return;g.players.forEach(function(p,i){if(!i)return;p.name=nm[i];p.firstName=nm[i].split(' ')[0];p.lastName=nm[i].split(' ').slice(1).join(' ');p.uid=null;});
  ['skins','wolf','ctp'].forEach(function(k){g.games[k].participantNames=nm.slice();});[g.games.nassau,g.games.nassau.instances[0]].forEach(function(x){x.pair=[nm[0],nm[1]];x.participantNames=[nm[0],nm[1]];});[g.games.match,g.games.match.instances[0]].forEach(function(x){x.pair=[nm[0],nm[2]];x.participantNames=[nm[0],nm[2]];});g.createdBy='IDrive Bombs';});};`;
H.runTest('qa_v2260_flows_nassau_name_escape', process.argv[2], { pre: PRE }, async (p, ok, H) => {
  await p.evaluate(async () => { await openRecent({ code: 'FIN1QA' }); }); await H.sleep(4000);
  await p.evaluate(() => { document.getElementById('summary-modal').classList.remove('show'); switchTab('board'); }); await H.sleep(2500);
  const R = await p.evaluate(() => { const list = document.getElementById('game-results-list'); const subs = [...list.querySelectorAll('.game-result .sub')].map(e => e.textContent).filter(t => /F=/.test(t)); return { panel: document.querySelector('.panel.active').id, inj: document.querySelectorAll('.qa-inj').length, bold: document.querySelectorAll('#panel-board .game-result b, #panel-board .bg-gt-txt b').length, line: subs[0] || '', tile: ([...document.querySelectorAll('#panel-board .bg-gt-txt')].map(e => e.textContent).find(t => /F=/.test(t)) || '') }; });
  ok(R.panel === 'panel-board' && /F=/.test(R.line), 'the Board shows the Nassau result line', R);
  ok(R.inj === 0, 'a name with <i> in it adds no element to the page', R.inj);
  ok(/F=Seán "Ace" O'Brien-<i class=qa-inj>x<\/i> \(/.test(R.line), 'the result line shows the name exactly as typed', R.line);
  ok(!R.tile || /<i class=qa-inj>x<\/i>/.test(R.tile), 'the Nassau game tile shows it as text too', R.tile);
});
