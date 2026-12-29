'use strict';
// qa/qa_v2443_events_event_page_hidden_player.js -- the public event page's server function (supabase/v2443_event_page_hidden_player_scrub.sql): a player who turned
// "Show me on public event pages" off is not named anywhere in what the page is sent (cards, player list, game lists, cross games, notes) and no account id of his is in it;
// everybody else is untouched; a tourney where nobody has it off is sent exactly as before; a wrong key gets nothing. Made-up names.
// Needs a LOCAL Postgres holding a copy of the server functions and tables: EVPG = psql arguments (default: -h /tmp/evpg_ev -p 5546 -U postgres ev). Never the live database.
// Everything runs in one transaction that is rolled back. No local copy = exit 2 (skipped, not passed).
const { spawnSync } = require('child_process'); const ARGS = (process.env.EVPG || '-h /tmp/evpg_ev -p 5546 -U postgres ev').split(' ');
if (/supabase|pooler|amazonaws/i.test(ARGS.join(' '))) throw new Error('local database only');
const U = n => '00000000-0000-4000-a443-' + String(n).padStart(12, '0'), TID = U(1), KEY = 'QAKEY2443ABCDEF', J = o => "'" + JSON.stringify(o).replace(/'/g, "''") + "'::jsonb";
const NM = ['Ann Reed', 'Bob Cole', 'Cal Nash', 'Deb Ortiz'], HIDE = 1;   // Bob turns the switch off
const P = NM.map((n, i) => ({ id: 'p' + i, name: n, hcp: 5 + i, uid: U(10 + i) })), sc = P.reduce((o, p, i) => { o[p.id] = Array(18).fill(4 + (i % 2)); return o; }, {});
const game = { code: 'QA2443G1', tourneyId: TID, t2: { tournamentId: TID, day: 1, group: 1, managerIds: [U(10), U(11)] }, players: P, scores: sc, pars: Array(18).fill(4), acceptedBy: [U(10), U(11)], finishPush: { byUid: U(11), at: 1 }, finishedAt: 1,
  games: { ctp: { fieldOnly: true, participantNames: NM, fieldNames: NM }, nassau: { pair: [NM[0], NM[1]], instances: [{ pair: [NM[0], NM[1]], participantNames: [NM[0], NM[1]] }] } }, groupGames: { wolf: { participantNames: NM } },
  settledMoney: { at: 1, net: { p0: 5, p1: -5, p2: 0, p3: 0 }, note: 'corrected for bob cole on hole 4' } };
const settings = { pageKey: KEY, type: 'oneday', dayGames: { 1: { ctp: { holes: [3], participantNames: NM } } }, groupGames: { g1: { wolf: { participantNames: NM } } }, eventPools: { lowNet: { players: NM } },
  crossBets: { 1: { xb1: { names: [NM[0], NM[1]], by: NM[1], byUid: U(11), value: 5 }, xb2: { names: [NM[2], NM[3]], by: NM[2], byUid: U(12), value: 5 } } } };
const sqlText = hide => 'begin; set local session_replication_role = replica;\n'
  + 'insert into auth.users(id) values ' + P.map(p => "('" + p.uid + "')").join(',') + ' on conflict do nothing;\n'
  + 'insert into public.profiles(id, display_name, my_player, public_events) values ' + P.map((p, i) => "('" + p.uid + "','" + p.name + "','" + p.name + "'," + !(hide && i === HIDE) + ')').join(',') + ';\n'
  + "insert into public.tournaments(id, name, num_days, status, commissioner_id, settings) values ('" + TID + "','QA v2443',1,'active','" + U(10) + "'," + J(settings) + ');\n'
  + "insert into public.tournament_days(id, tournament_id, day_number, play_date, format) values ('" + U(2) + "','" + TID + "',1,'2027-01-02','stroke');\n"
  + "insert into public.tournament_groups(id, day_id, group_number, game_code) values ('" + U(3) + "','" + U(2) + "',1,'QA2443G1');\n"
  + 'insert into public.tournament_players(id, tournament_id, user_id, display_name, handicap) values ' + P.map((p, i) => "('" + U(20 + i) + "','" + TID + "','" + p.uid + "','" + p.name + "'," + p.hcp + ')').join(',') + ';\n'
  + 'insert into public.tournament_group_members(id, group_id, tournament_player_id, slot) values ' + P.map((p, i) => "('" + U(30 + i) + "','" + U(3) + "','" + U(20 + i) + "'," + (i + 1) + ')').join(',') + ';\n'
  + "insert into public.games(code, type, data) values ('QA2443G1','game'," + J(game) + ');\n'
  + "select 'OUT1' || coalesce(public.bg_event_page('" + TID + "','" + KEY + "')::text, 'null');\nselect 'OUT2' || coalesce(public.bg_event_page('" + TID + "','" + KEY + "x')::text, 'null');\nselect 'OUT3' || coalesce(public.bg_event_page('" + TID + "', null)::text, 'null');\nrollback;";
function run(hide) { const r = spawnSync('psql', [...ARGS, '-qAt', '-v', 'ON_ERROR_STOP=1'], { input: sqlText(hide), encoding: 'utf8', maxBuffer: 1 << 26 }); if (r.error || (r.status && /could not connect|No such file|does not exist/i.test(r.stderr) && !/ERROR:\s+(relation|function|column)/.test(r.stderr))) { console.log('qa_v2443_events_event_page_hidden_player: no local Postgres copy (set EVPG) -- skipped, not passed'); process.exit(2); } if (r.status) throw new Error(r.stderr.slice(0, 600));
  const o = {}; r.stdout.split('\n').forEach(l => { const m = /^OUT(\d)(.*)$/.exec(l); if (m) o[m[1]] = m[2]; }); return o; }
let n = 0; const fails = [], ok = (c, m, d) => { n++; if (!c) fails.push(m + ' ' + JSON.stringify(d === undefined ? '' : d).slice(0, 300)); };
const A = run(false), B = run(true), a = JSON.parse(A[1]), b = JSON.parse(B[1]), hid = NM[HIDE], huid = P[HIDE].uid;
ok(A[2] === 'null' && A[3] === 'null' && B[2] === 'null', 'a wrong or missing key gets nothing', [A[2].slice(0, 20), A[3].slice(0, 20)]);
ok(a.players.length === 4 && a.rounds[0].players.length === 4 && a.game_settings.crossBets[1].xb1 && a.rounds[0].games.nassau && a.rounds[0].acceptedBy.length === 2, 'nobody hidden: everything is sent as before', a.players.length);
ok(!new RegExp(hid, 'i').test(B[1]), 'hidden player: his name is nowhere in what the page is sent', (B[1].match(new RegExp('.{40}' + hid + '.{20}', 'i')) || [])[0]);
ok(B[1].indexOf(huid) < 0, 'nor his account id', (B[1].match(new RegExp('.{40}' + huid)) || [])[0]);
ok(b.players.length === 3 && b.rounds[0].players.length === 3 && b.days[0].groups[0].players.length === 3, 'he is off the player list, the card and the tee sheet', [b.players.length, b.rounds[0].players.length]);
const XB = b.game_settings.crossBets[1].xb1, MASK = NM.map(x => x === hid ? 'Private player' : x), masked = l => [JSON.stringify(MASK), JSON.stringify(NM.filter(x => x !== hid))].includes(JSON.stringify(l));   // v2446 / v2448 (Tyler 12/28): his games stay, he reads "Private player"
ok(XB && XB.names[0] === NM[0] && XB.names[1] === 'Private player' && !!b.game_settings.crossBets[1].xb2, 'a cross game he is in stays, against "Private player"; the others are untouched', b.game_settings.crossBets[1]);
ok([b.game_settings.dayGames[1].ctp.participantNames, b.game_settings.eventPools.lowNet.players, b.rounds[0].groupGames.wolf.participantNames].every(masked), 'game lists keep everybody else, in order (he is left out or "Private player")', b.game_settings.dayGames[1].ctp.participantNames);
ok(!('note' in b.rounds[0].settledMoney) && b.rounds[0].settledMoney.net.p0 === 5, 'a note that names him is dropped, the numbers stay', b.rounds[0].settledMoney);
ok(JSON.stringify(b.rounds[0].acceptedBy) === JSON.stringify([U(10)]) && JSON.stringify(b.rounds[0].t2.managerIds) === JSON.stringify([U(10)]) && !('byUid' in b.rounds[0].finishPush), 'housekeeping lists lose only his id', [b.rounds[0].acceptedBy, b.rounds[0].finishPush]);
ok(NM.filter(x => x !== hid).every(x => B[1].includes(x)) && JSON.stringify(b.rounds[0].scores) === JSON.stringify(a.rounds[0].scores) && b.name === a.name && JSON.stringify(b.days[0].date) === JSON.stringify(a.days[0].date), 'everybody else and the scores are untouched');
console.log(fails.length ? 'FAIL ' + (n - fails.length) + '/' + n + '\n  - ' + fails.join('\n  - ') : 'PASS ' + n + '/' + n + '  (qa_v2443_events_event_page_hidden_player)'); process.exit(fails.length ? 1 : 0);
