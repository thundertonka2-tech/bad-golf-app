// Bad Golf v1938 -- full Splix 6's tournament test (Tyler, 10/19): a 3-player group playing
// Splix 6's as its own game, a 4-player group on 6's, the field on Quota. Checks the math
// against a hand calculation, the leaderboard units, and the settle-up document.
// Run: node tests_V1938_splix6_event_document.js
'use strict';
const vm = require('vm');
const { load } = require('./loader');
const D = require('./fixture_splix6_event.json');
const SR = require('./fixture_srsunday_20261018.json');
const results = []; let cur = '';
function section(n) { cur = n; }
function check(name, got, exp) { results.push({ section: cur, name, ok: JSON.stringify(got) === JSON.stringify(exp), got, exp }); }
function boot(d) {
  const E = load();
  vm.runInContext('supaReady=true; supaOnline=true; supa={from:()=>({})};', E);
  E.initSupabase = async () => {}; E.t2GetX = async () => ({ data: d.t }); E.t2GetPlayers = async () => d.players; E._t2TeamByNameMap = async () => null;
  E._t2FetchFieldRounds = async () => ({ data: JSON.parse(JSON.stringify(d.rounds)), error: null });
  return E;
}
const strip = h => String(h).replace(/<[^>]+>/g, ' ').replace(/&#39;|&apos;/g, "'").replace(/\s+/g, ' ');
(async () => {
  const E = boot(D);
  const r = D.rounds[0].data;
  section('Splix 6’s math (hand-checked: 4-2-0 / 3-3-0 / 4-1-1 / 2-2-2, 2 u per point over 2/hole)');
  const sub = JSON.parse(JSON.stringify(r)); sub.games = r.groupGames; sub._noGroupGames = true;
  const sp = E.calcSplixSixes(sub);
  check('points', r.players.map(p => sp.points[p.id]), [53, 34, 21]);
  check('units', r.players.map(p => sp.money[p.id]), [34, -4, -30]);
  check('6 points every hole', sp.holePoints.every(hp => hp && Object.values(hp).reduce((a, b) => a + b, 0) === 6), true);
  const pool = JSON.parse(JSON.stringify(sub)); pool.games.splixSixes = Object.assign({}, pool.games.splixSixes, { mode: 'pool', buyin: 10, value: 0 });
  check('pool, winner takes 30', r.players.map(p => E.calcSplixSixes(pool).money[p.id]), [20, -10, -10]);
  pool.games.splixSixes.payout = '8020';
  check('pool, 80/20', r.players.map(p => E.calcSplixSixes(pool).money[p.id]), [14, -4, -10]);

  section('Leaderboard units');
  const pay = await E.t2ComputeCombinedPayouts(D.t);
  const tot = {}; (pay.rows || []).forEach(x => tot[x.name] = x.net);
  check('event totals', ['Ann Able','Bob Baker','Cal Cole','Dan Dunn','Eve Ellis','Fay Ford','Gus Gray'].map(n => tot[n]), [154, -24, -50, -17, -21, -21, -21]);
  check('nets to zero', Object.values(tot).reduce((a, b) => a + b, 0), 0);
  // v2002 (matrix TOURNEY-3/4): a group's OWN game is its own "(your group)" column so it never merges into an event column.
  // v2260 QA (Tyler decision 4): on the whole-tournament breakdown the column is "(group game)" -- it is not always the viewer's group.
  const sg = (pay.byGame || []).find(b => b.key === "Splix 6's (group game)");
  check('Splix 6’s column', sg && [sg.money['ann able'], sg.money['bob baker'], sg.money['cal cole']], [34, -4, -30]);
  check('breakdown table shows it', /Splix 6's/.test(strip(E._t2BreakdownTableHtml(pay.byGame, pay.rows))), true);

  section('Settle-up document');
  const txt = await E.buildCombinedSettleUpText(D.t, pay);
  // v1952 moved the per-cart breakdown out of the SMS text (every player's net, one award list,
  // then the event page link) and onto the event page. The v1938 group label still has to
  // name the games -- it now comes from bgEventBreakdownLines / bgGroupBetRows (the Games
  // sheet + page), so assert it there and assert the text keeps the totals + award list.
  check('text carries every player\u2019s net', txt.indexOf('RESULTS') >= 0 && txt.indexOf('Ann Able') >= 0 && /FINAL STANDINGS/.test(txt), true);
  const raw = await E.loadTourneyRawRounds(D.t);
  // v2111 (Tyler, the tile look): the text version of the breakdown (bgEventBreakdownLines) is gone -- the Games sheet / event page
  // draw bgGroupBetRows through bgEventBreakdownHtml. Same facts asserted at their new source: each group names its own game and
  // carries the same three nets. Corrected in the v2442 full run (2026-12-27); before that this file crashed on the missing function.
  const gb = E.bgGroupBetRows(raw);
  const gbOne = gb.find(x => (x.games || []).indexOf("Splix 6's") >= 0) || { rows: [], games: [] };
  const gbNets = {}; gbOne.rows.forEach(r => { gbNets[r.name] = (typeof r.whole === 'number') ? r.whole : r.net; });
  check('breakdown names the group game', [gbOne.label, gbOne.games.join(', '), gbNets['Ann Able'], gbNets['Bob Baker'], gbNets['Cal Cole']], ['Group 1', "Splix 6's", 34, -4, -30]);
  check('breakdown names the other group game', gb.some(x => x.label === 'Group 2' && (x.games || []).join(', ') === "6's"), true);
  const bh = E.bgEventBreakdownHtml(pay, raw);
  check('the sheet draws both group headings with their game', /Group 1 \u2014 Splix 6(?:'|&#39;|&#x27;)s/.test(bh) && /Group 2 \u2014 6(?:'|&#39;|&#x27;)s/.test(bh), true);
  const ev = E.bgPotRowsForEvent(D.t, raw);
  // v2055 (Tyler 11/20: "it only showed Steve winning quota but did not show ... how that was broken down"): the row names the place
  // ("1st Ann Able") and the detail carries the how-it-paid lines under the original first line.
  check('image has the field Quota row', ev.map(x => [x.pot, x.winner, x.wins]), [['Quota — whole field', '1st Ann Able', 120]]);
  check('Quota detail', ev[0].detail.split('\n').slice(0, 3), ['Ann Able 32 pts (+4 vs quota) · prize pool 140', 'Pool 140 = 7 × 20 entry · winner takes all', '1st = 140 → Ann Able (+4 vs quota)']);
  const g1 = E.bgPotRowsForRound(raw[0].data);
  check('image Splix row with points', g1.map(x => [x.pot, x.winner, x.detail, x.wins]), [["Splix 6's (your group)", 'Ann Able', 'Ann 53 pts', 34]]);

  section('Sr Sunday 10/18 document now carries Quota');
  const E2 = boot(SR);
  const raw2 = await E2.loadTourneyRawRounds(SR.t);
  const q = E2.bgPotRowsForEvent(SR.t, raw2).find(x => /^Quota/.test(x.pot));
  check('Steve wins Quota +100', q && [q.winner, q.wins], ['1st Steve Miller', 100]);   // v2055: the place is named

  let pass = 0, fail = 0;
  results.forEach(x => { if (x.ok) pass++; else { fail++; console.log('FAIL [' + x.section + '] ' + x.name + '\n   got ' + JSON.stringify(x.got) + '\n   exp ' + JSON.stringify(x.exp)); } });
  console.log('v1938 splix6 event + document: ' + pass + ' passed, ' + fail + ' failed');
  process.exit(fail ? 1 : 0);
})().catch(e => { console.log('FAIL crashed', e && e.stack); process.exit(1); });
