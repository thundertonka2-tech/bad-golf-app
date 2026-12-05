'use strict';
// qa/qa_v2226_round_details_tee_hcp.js -- v2226 (Tyler 12/4, option A): the round details card shows each
// player's tee and the handicap he plays off (course handicap for that tee) on a small line under the name.
const path = require('path');
const { w, bootErr, FILE } = require('./dom.js');
let fails = 0, checks = 0;
const ok = (n, c, d) => { checks++; if (!c) { fails++; console.log('  FAIL  ' + n + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 400) : '')); } else if (process.env.V) console.log('  PASS  ' + n); };
console.log('== ' + path.basename(FILE) + '   boot: ' + (bootErr ? bootErr.message : 'clean'));
const fn = n => w.__fn(n);
const html = fn('bgRoundDetailsHtml'), th = fn('_bgRdTeeHcp');
const pars = [4,4,3,5,4,4,3,4,5,4,4,3,5,4,4,3,4,5];   // par 72
const t = {
  date: '2026-12-05', time: '07:10', course: 'Test Creek', status: 'scheduled',
  playersList: [{ name: 'Larry Perkins', hcp: '7.0', tee: 'White' }, { name: 'Tyler OConnor', hcp: '4.6', tee: 'Blue' }, { name: 'Gus Gross', hcp: '9', tee: 'Blue' }, { name: 'No Tee', hcp: '12' }],
  savedConfig: { pars: pars, tees: [{ label: 'Blue', rating: 72, slope: 113 }, { label: 'White', rating: 70, slope: 113 }],
    players: [{ name: 'Larry Perkins', hcp: 7, teeLabel: 'White' }, { name: 'Tyler OConnor', hcp: 4.6, teeLabel: 'Blue' }, { name: 'Gus Gross', hcp: 9, teeLabel: 'Blue', playsGross: true }, { name: 'No Tee', hcp: 12 }],
    hcpRules: { pct: 100 }, games: {} }
};
const larry = th(t, 'Larry Perkins'), tyler = th(t, 'Tyler OConnor'), gus = th(t, 'Gus Gross'), nt = th(t, 'No Tee');
ok('Larry: White tee, course handicap 7 x 113/113 + (70 - 72) = 5', larry && larry.tee === 'White' && larry.hcp === '5', larry);
ok('Tyler: Blue tee, 4.6 rounds to 5', tyler && tyler.tee === 'Blue' && tyler.hcp === '5', tyler);
ok('plays gross shows Gross', gus && gus.hcp === 'Gross', gus);
ok('no tee picked: just the handicap', nt && !nt.tee && nt.hcp === '12', nt);
const h = html(t);
ok('card shows "White · 5" under Larry', /bg-rd-pth"><span class="bg-rd-tdot"[^>]*><\/span>White · 5</.test(h), h.slice(0, 200));
ok('card shows "HCP 12" for the player with no tee', /bg-rd-pth">HCP 12</.test(h));
const t2 = JSON.parse(JSON.stringify(t)); t2.savedConfig.hcpRules.pct = 80;
ok('an 80% allowance is applied (Larry 5 -> 4)', th(t2, 'Larry Perkins').hcp === '4', th(t2, 'Larry Perkins'));
ok('a card with only names (tournament tile) shows no tee line', !/bg-rd-pth/.test(html({ playersList: [{ name: 'Ann B' }], savedConfig: { games: {} } })));
console.log((fails ? 'FAIL' : 'PASS') + '  ' + path.basename(__filename) + ' ' + (checks - fails) + '/' + checks);
process.exit(fails ? 1 : 0);
