// qa_v2475: the trip itinerary names each day's main game and shows handicaps by the names (made-up names).   node ... golf-app.html
const U = require('./qa_v2260_ui.js'), path = require('path');
(async () => { const x = await U.open(path.resolve(process.argv[2] || 'golf-app.html'), 390, false), p = x.p; let n = 0; const fails = [], ok = (c, m, d) => { n++; if (!c) fails.push(m + ' ' + JSON.stringify(d === undefined ? '' : d).slice(0, 400)); };
  const run = (o) => p.evaluate(async o => {
    const two = o.two, S = { sides: 2, teamA: 'Reds', teamB: 'Blues', dayGames: { 1: { stroke: { value: 5 } }, 2: { ctp: { value: 5 } } } }; if (two) S.dayMatchType = { 1: 'rydercup', 2: 'altshot', 3: 'scramble' };
    const real = bgT2IsTwoTeam; bgT2IsTwoTeam = () => two;
    const T = { id: 'aaaaaaaa-1111-4111-8111-111111111111', name: 'Cup', settings: S }, N = ['Al Birch', 'Bo Cedar', 'Maximilian Featherstonehaugh', 'Di Elm'], H = [12, -1.4, 6.9, null];
    BG_TRIPS.list = [{ id: 'TR', name: 'Trip', start_date: '2028-06-03', end_date: '2028-06-06', tournament_id: o.none ? null : T.id, vehicles: [], admins: [], canceled_days: { 3: { at: 1 } } }];
    BG_TRIPS.members.TR = N.map((q, i) => ({ id: 'm' + i, tp_id: i === 0 ? 'p0' : null, display_name: i === 0 ? 'Big Al' : q, status: 'in', user_id: null })); BG_TRIPS.expenses.TR = []; BG_TRIPS.payments.TR = []; BG_TRIPS.tourneys[T.id] = T;
    t2GetPlayers = async () => { if (o.fail) throw new Error('offline'); return N.map((q, i) => ({ id: 'p' + i, display_name: q, handicap: H[i] })); }; t2GetDays = async () => { if (o.fail) throw new Error('offline'); return [1, 2, 3].map(d => ({ day_number: d, format: 'singles' })); };
    bgTxTeeLoad = async () => [1, 2, 3].map(d => ({ day: d, date: '2028-06-0' + (d + 2), course: 'Course ' + d, groups: [{ n: 1, time: '08:00', players: N.map(q => ({ name: q, uid: null })) }] }));
    const t = [], f = CanvasRenderingContext2D.prototype.fillText; CanvasRenderingContext2D.prototype.fillText = function (s, a) { const w = this.measureText(s).width; t.push([String(s), this.textAlign === 'right' ? a : this.textAlign === 'center' ? a + w / 2 : a + w]); return f.apply(this, arguments); };
    const D = _bgTxData('TR'), M = await _bgTxItinModel(D); await _bgTxItinCanvas(D, o.wide || undefined); CanvasRenderingContext2D.prototype.fillText = f; bgT2IsTwoTeam = real;
    return { games: M.days.map(d => (d.rows.find(r => /Course/.test(r.title)) || {}).game), txt: t.map(q => q[0]), right: Math.max(...t.map(q => q[1])), hcp: M.hcp };
  }, o);
  for (const wide of [0, 1600]) { const r = await run({ two: true, wide }), W = wide || 720;
    ok(r.games[0] === 'Ryder Cup' && r.games[1] === 'Alternate shot' && r.games[2] === '', 'the match type of each day, none on a canceled one', r.games); ok(r.txt.includes('Ryder Cup') && r.txt.includes('Alternate shot') && !r.txt.some(q => /Scramble/.test(q)), 'drawn', r.txt);
    ok(r.txt.includes('(12)') && r.txt.includes('(+1.4)') && r.txt.includes('(6.9)'), 'handicaps by the names in the tee times', r.txt); ok(r.txt.includes('HCP 12') && r.txt.includes('HCP +1.4') && !r.txt.some(q => /—|null|NaN|undefined|HCP $|\(\)/.test(q)), "Who's in, by player id too; nothing for no handicap", r.txt); ok(r.right <= W, 'nothing off the picture', r.right); }
  let r = await run({ two: false }); ok(r.games[0] === 'Stroke play' && r.games[1] === '', 'one-side tourney: its own format, and a side game alone is not the main game', r.games);
  r = await run({ two: true, fail: true }); ok(r.games[0] === 'Ryder Cup' && r.txt.includes('Course 1') && !r.txt.some(q => /HCP/.test(q)), 'players unreadable: the picture still comes, without handicaps', r.txt);
  r = await run({ none: true }); ok(!r.txt.some(q => /HCP|Ryder/.test(q)), 'a trip with no tourney is unchanged', r.txt);
  if (x.errs && x.errs.length) fails.push('page errors ' + x.errs.slice(0, 3)); console.log((fails.length ? 'FAIL ' : 'PASS ') + n + (fails.length ? '\n' + fails.join('\n') : '')); process.exit(fails.length ? 1 : 0); })();
