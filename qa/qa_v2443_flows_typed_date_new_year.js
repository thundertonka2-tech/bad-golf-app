// qa_v2443_flows_typed_date_new_year.js -- typed dates in the tourney change box around New Year (the app's own _bgAiDate, clock faked).
//   node qa/qa_v2443_flows_typed_date_new_year.js golf-app.html
const path = require('path'); const { loadApp } = require('./app.js');
const FILE = path.resolve(process.argv[2] || 'golf-app.html'); const { ctx, qa } = loadApp(FILE); const RD = Date; let n = 0; const fails = [];
const at = iso => { const t = new RD(iso).getTime(); function D(...a) { if (!(this instanceof D)) return new RD(t).toString(); return a.length ? new RD(...a) : new RD(t); } D.prototype = RD.prototype; D.now = () => t; D.parse = RD.parse; D.UTC = RD.UTC; ctx.Date = D; };
const f = qa.fn('_bgAiDate'); const eq = (now, typed, want) => { at(now); const got = f(typed); n++; if (got !== want) fails.push('on ' + now.slice(0, 10) + ' "' + typed + '" -> ' + got + ' (want ' + want + ')'); };
// tonight, 12/27: next week's dates are next year, however they are typed
eq('2026-12-27T20:00:00', '1/3', '2027-01-03'); eq('2026-12-27T20:00:00', '1/1', '2027-01-01'); eq('2026-12-27T20:00:00', 'Jan 3', '2027-01-03'); eq('2026-12-31T23:59:00', '1/1', '2027-01-01');
// this week's and recent dates stay this year
eq('2026-12-27T20:00:00', '12/31', '2026-12-31'); eq('2026-12-27T20:00:00', '12/20', '2026-12-20'); eq('2026-12-27T20:00:00', '12/1', '2026-12-01');
// a typed year always wins; ISO untouched; nonsense refused
eq('2026-12-27T20:00:00', '1/3/26', '2026-01-03'); eq('2026-12-27T20:00:00', '1/3/2027', '2027-01-03'); eq('2026-12-27T20:00:00', '2026-01-03', '2026-01-03'); eq('2026-12-27T20:00:00', '2/30', null); eq('2026-12-27T20:00:00', '13/1', null);
// after New Year nothing changes for ordinary dates, and both forms agree
eq('2027-01-01T00:01:00', '1/3', '2027-01-03'); eq('2027-01-02T09:00:00', '12/31', '2027-12-31'); eq('2027-01-02T09:00:00', 'Dec 31', '2027-12-31'); eq('2027-06-15T09:00:00', '6/20', '2027-06-20'); eq('2027-06-15T09:00:00', '6/1', '2027-06-01');
for (const d of ['1/3', '3/15', '11/20', '12/28']) { at('2026-12-27T20:00:00'); const a = f(d), mon = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'][Number(d.split('/')[0]) - 1] + ' ' + d.split('/')[1], b = f(mon); n++; if (a !== b) fails.push('"' + d + '" and "' + mon + '" disagree: ' + a + ' vs ' + b); }
fails.forEach(x => console.log('  x ' + x)); console.log((fails.length ? 'FAIL ' : 'PASS ') + (n - fails.length) + '/' + n + '  typed dates around New Year  (' + path.basename(FILE) + ')'); process.exit(fails.length ? 1 : 0);
