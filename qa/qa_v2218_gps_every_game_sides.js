'use strict';
// qa/qa_v2218_gps_every_game_sides.js -- v2218: every game shows on the GPS screen, on the right side.
//   whole group / tournament -> RIGHT (its own bubble, or a chip in #gps-rs-mm)
//   part of the card, 1v1 matches, cross bets, CTP + Greenies -> LEFT chips
//   node qa/qa_v2218_gps_every_game_sides.js [golf-app.html|www/index.html]
const path = require('path');
const { w, doc, bootErr, FILE, SRC } = require('./dom.js');
let fails = 0, checks = 0;
const ok = (n, c, d) => { checks++; if (!c) { fails++; console.log('  FAIL  ' + n + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 500) : '')); } else if (process.env.V) console.log('  PASS  ' + n); };
console.log('== ' + path.basename(FILE) + '   boot: ' + (bootErr ? bootErr.message : 'clean'));
const fn = n => w.__fn(n);
const PARS = [4,4,5,3,4,4,4,3,4,4,4,3,4,5,4,5,3,4], SIS = [9,11,3,15,13,1,7,17,5,8,10,18,14,12,6,4,16,2];
const N = [['Tyler','OConnor',4],['Kevin','Wells',9],['Rolo','Castillo',18],['Beau','Jackson',16]];
const RB = fn('BG_GPS_RIGHT_BUBBLE_KEYS');
const mkG = (key, part) => {
  const players = N.map((n,i)=>({id:'p'+i,name:n[0]+' '+n[1],firstName:n[0],lastName:n[1],hcp:n[2],rawHcp:n[2],baseHcp:n[2],teeLabel:'Blue'}));
  const scores = {}; players.forEach((p,i)=>{scores[p.id]=PARS.map((par,h)=>h<5?par+[0,1,2,1][i]:null);});
  const g = {code:'AUD',players,scores,pars:PARS.slice(),sis:SIS.slice(),tees:[{label:'Blue',rating:72.2,slope:127}],hcpRules:{pct:100,basis:'full',hcp18:true,holes:18},course:'X',courseId:'x',createdAt:1,updatedAt:1,games:{}};
  const ids = part ? ['p0','p1'] : players.map(p=>p.id);
  g.games[key] = { value:1, buyin:5, net:true, participants: ids, participantNames: ids.map(i=>players.find(p=>p.id===i).name), teamA:['p0','p1'], teamB:['p2','p3'], holes:[4,8,12,17], matches:[{a:['p0'],b:['p1']}] };
  return g;
};
const S = fn('state');
const split = (g) => { let res=null; try { res = fn('_liveMoneyView')(g, fn('computeAllGameMoney')(g)); } catch(e){} let st=[]; try { st = fn('gpsMyStatuses')(g,res,'p0')||[]; } catch(e){} try { fn('bgQuotaSideChips')(g,'p0').forEach(s=>st.push(s)); } catch(e){} return fn('bgGpsSplitChips')(g,res,'p0',st); };
const keys = Object.keys(fn('BG_GAME_LABELS')).filter(k => k !== 'quotaMore');
ok('41 games to check', keys.length === 41, keys.length);
const TEAM = ['teamQuota', 'teamElevens'];
keys.forEach(k => {
  [false, true].forEach(part => {
    const g = mkG(k, part); S.game = g; S.currentHole = 4;
    const sp = split(g);
    const mine = s => s.gk === k || ((k === 'match' || k === 'matchPlay') && (s.gk === 'match' || s.gk === 'matchPlay'));
    const L = sp.left.filter(mine), R = sp.right.filter(mine), bub = RB.indexOf(k) >= 0;
    let good, why;
    if (part) {
      if (TEAM.indexOf(k) >= 0) { good = bub; why = 'team game keeps its bubble'; }
      else { good = L.length > 0 && R.length === 0; why = 'part of the card -> left chip, nothing right'; }
    } else if (k === 'ctp' || k === 'p3greenie') { good = L.length > 0 && R.length === 0; why = 'CTP/Greenies stay left'; }
    else if (k === 'match' || k === 'matchPlay') { good = L.length > 0 && R.length === 0; why = 'Match Play is a 1v1 -> left'; }
    else if (bub) { good = L.length === 0 && R.length === 0; why = 'right bubble shows it, no left copy'; }
    else { good = R.length > 0 && L.length === 0; why = 'whole group -> right chip'; }
    ok(k + (part ? ' (part of card)' : ' (whole group)') + ': ' + why, good, { L: L.map(s => s.text), R: R.map(s => s.text) });
  });
});
// part-group bubble games: the bubble is hidden on the screen
{
  const g = mkG('stableford', true); S.game = g;
  const b = doc.getElementById('gps-stableford-bubble'); b.style.display = 'block';
  fn('bgGpsHidePartialBubbles')(g);
  ok('a part-group Stableford hides its right bubble', b.style.display === 'none');
  const g2 = mkG('stableford', false); b.style.display = 'block'; fn('bgGpsHidePartialBubbles')(g2);
  ok('a whole-group Stableford keeps it', b.style.display === 'block');
}
// right chip column paints
{
  const g = mkG('skins', false); S.game = g; const sp = split(g);
  fn('_bgPaintRightChips')(sp.right);
  const box = doc.getElementById('gps-rs-mm');
  ok('right chips paint into #gps-rs-mm inside the right stack', box && box.parentNode && box.parentNode.id === 'gps-right-stack' && box.querySelectorAll('.gps-mm').length === sp.right.length && sp.right.length > 0, box && box.innerHTML.slice(0, 200));
}
// every chip in the builder carries its game
{
  const a = SRC.indexOf('function gpsMyStatuses(g, res, myId) {'), b = SRC.indexOf('\nfunction ', a + 10);
  ok('every chip in gpsMyStatuses is tagged with its game (gk)', a > 0 && SRC.slice(a, b).indexOf('out.push({ label') < 0);
}
ok('left column runs the split and paints the right chips', /bgGpsSplitChips\(g, res, myId, statuses\)/.test(SRC) && /_bgPaintRightChips\(_rightChips\)/.test(SRC));
console.log((fails ? 'FAIL' : 'PASS') + '  qa_v2218_gps_every_game_sides ' + (checks - fails) + '/' + checks);
process.exit(fails ? 1 : 0);
