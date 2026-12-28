'use strict';
// qa_v2448_league_half_rounds_up -- v2448 (Tyler 12/28): league balances follow "an exact half unit rounds up", the same as rounds (v2446).
//  A. the app: the league screen settles with the half-up rule and prints the server's whole figures under "Where everyone stands"
//  B. the server (LOCAL throw-away Postgres only: bash qa/setup_league_pg.sh <schema>): league_money_settle gives exactly what the app gives,
//     on made-up seasons full of exact halves; the whole figures and what the league holds add up to zero; the transfers clear everybody
//   node qa/qa_v2448_league_half_rounds_up.js golf-app.html [old]     ("old" = leave the server function as the schema has it: must fail B)
const fs = require('fs'), path = require('path'), { spawnSync } = require('child_process');
const s = fs.readFileSync(process.argv[2] || 'golf-app.html', 'utf8'), OLD = process.argv[3] === 'old';
let n = 0; const fails = [], ok = (c, m, d) => { n++; if (!c && fails.length < 12) fails.push(m + ' ' + JSON.stringify(d === undefined ? '' : d).slice(0, 400)); else if (!c) fails.push(''); };
const cut = (a, b) => { const i = s.indexOf(a), j = s.indexOf(b, i); if (i < 0 || j < 0) throw new Error('not found: ' + a); return s.slice(i, j); };
const app = new Function('window', cut('function bgWhole(v) {', '// The figure for ONE player of the set') + cut('const _bgSettleRefs =', 'function calculateSettlements(') + '\nfunction bgRuleOld(){return false;}\nreturn { bgNetsWhole, bgSettleNets };')({});
// A
const scr = cut('/* v2002 (matrix LEAGUE-3): every block', '/* Every pot, in the app');
ok((scr.match(/bgNetsWhole\([^\n]*, true\)/g) || []).length === 2, 'A the league screen settles both of its totals with the half-up rule');
const wsrc = scr.slice(scr.indexOf('let W = null;'), scr.indexOf('return members.map', scr.indexOf('let W = null;')));
const stand = (members, st) => new Function('members', 'st', 'bgNetsWhole', wsrc + '; return W;')(members, st, app.bgNetsWhole);
const M = [{ member_id: 'a', net: 12.5 }, { member_id: 'b', net: -12.5 }];
ok(JSON.stringify(stand(M, {})) === '{"a":13,"b":-13}', 'A 12.5 each way stands at 13 / -13 (no server answer)', stand(M, {}));
ok(JSON.stringify(stand([{ member_id: 'a', net: 0.5 }, { member_id: 'b', net: -10.5 }], { members: [{ member_id: 'a', whole: 1 }, { member_id: 'b', whole: -11 }] })) === '{"a":1,"b":-11}', 'A with units held by the league the server\'s whole figures are printed');
// B
const PG = (process.env.LGPG || '-h /tmp/evpg -p 5544 -U postgres lg').split(/\s+/); if (/supabase|pooler|amazonaws/i.test(PG.join(' '))) throw new Error('local database only');
const sql = q => { const r = spawnSync('psql', [...PG, '-qAtX', '-v', 'ON_ERROR_STOP=1'], { input: q, encoding: 'utf8', maxBuffer: 1 << 28 }); if (r.status) throw new Error(r.stderr.slice(0, 600)); return r.stdout; };
let pg = true; try { sql('select 1'); } catch (e) { pg = false; }
if (pg) {
  let sd = 11; const rnd = () => (sd = (sd * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff; const U = (t, i) => t + String(i).padStart(7, '0') + '-0000-4000-8000-000000000001';
  const cases = [[12.5, -12.5], [-0.5, -0.5, 1], [0.5, 0.5, -1], [12.5, -12.5, 0.5, -0.5], [7.5, -2.5, -5], [0.5, -10.5], [3.33, 3.33, 3.34, -10]];
  while (cases.length < 700) { const k = 2 + Math.floor(rnd() * 6), a = []; let sum = 0; for (let i = 0; i < k - 1; i++) { const c = rnd() < 0.75 ? Math.round((rnd() * 40 - 20)) * 50 : Math.round((rnd() * 40 - 20) * 100); a.push(c / 100); sum += c; } if (rnd() < 0.85) a.push(-sum / 100); else a.push(Math.round((rnd() * 40 - 20)) * 50 / 100); cases.push(a); }
  const fn = OLD ? '' : fs.readFileSync(path.join(__dirname, '..', 'supabase', 'v2448_league_half_rounds_up.sql'), 'utf8');
  const out = sql(`begin; ${fn}
   create or replace function public.league_is_member(p_season_id uuid) returns boolean language sql stable as 'select true';
   set local session_replication_role = replica;
   ${cases.map((a, i) => { const S = U('5', i); return a.map((v, k) => { const m = `${('6' + String(i).padStart(4, '0') + String(k).padStart(3, '0'))}-0000-4000-8000-000000000001`; return `insert into public.league_members(id,season_id,display_name,status) values('${m}','${S}','P${k}','active'); insert into public.league_money(season_id,member_id,party,kind,amount,status) values('${S}','${m}','member','skins',${v},'owed');`; }).join('') + (() => { const t = Math.round(a.reduce((x, y) => x + y, 0) * 100) / 100; return t ? `insert into public.league_money(season_id,party,kind,amount,status) values('${S}','pot','dues',${-t},'owed');` : ''; })(); }).join('\n')}
   select 'R${'|'}' || x.i || '|' || public.league_money_settle(('5' || lpad(x.i::text, 7, '0') || '-0000-4000-8000-000000000001')::uuid) from generate_series(0, ${cases.length - 1}) x(i) order by x.i; rollback;`);
  const R = out.split('\n').filter(l => l.startsWith('R|')).map(l => JSON.parse(l.split('|').slice(2).join('|'))); ok(R.length === cases.length, 'B every made-up season is settled', R.length);
  R.forEach((r, i) => { const a = cases[i], hold = Math.round(a.reduce((x, y) => x + y, 0) * 100) !== 0, w = {}, ids = r.members.map(m => m.member_id), net = {}; r.members.forEach(m => { w[m.member_id] = m.whole; net[m.member_id] = Number(m.balance); });
    if (!hold) { const e = app.bgSettleNets(net, ids.map(id => ({ id })), true); ok(ids.every(id => (e[id] || 0) === w[id]), 'B the server and the app agree', [a, ids.map(id => w[id]), ids.map(id => e[id])]); }
    ok(ids.reduce((x, id) => x + w[id], 0) + Number(r.to_the_league) === 0, 'B the whole figures and the league\'s own share add to zero', [a, w, r.to_the_league]); ok(ids.every(id => Math.abs(w[id] - net[id]) <= 1.001), 'B nobody moves more than one unit', [a, w]);
    const left = Object.assign({}, w); r.transfers.forEach(t => { left[t.from_member] += t.amount; left[t.to_member] -= t.amount; }); if (!hold) ok(ids.every(id => left[id] === 0), 'B the transfers clear everybody', [a, left]); });
  ok(R[0].members.map(m => m.whole).join() === '13,-13', 'B 12.5 each way: 13 / -13', R[0].members);
}
console.log((fails.length ? fails.length + ' FAILED of ' + n : 'All ' + n + ' checks passed') + '  (qa_v2448_league_half_rounds_up' + (pg ? '' : ', server half SKIPPED: no local database') + ')'); fails.filter(Boolean).forEach(f => console.log('  - ' + f)); process.exit(fails.length ? 1 : 0);
