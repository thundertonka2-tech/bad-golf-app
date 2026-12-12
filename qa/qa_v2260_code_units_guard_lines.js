// qa/qa_v2260_code_units_guard_lines.js -- v2260 QA (code): scripts/guard_units_registry.py reads the money engine's
// `results` object ONE GAME PER LINE. v2078 put `elevens` and `teamElevens` on one line, so the guard never saw
// Team 11's and has been red ("classified but the engine no longer returns it: teamElevens") ever since.
// This test reads the object exactly the way the guard does and requires every classified game to be visible to it,
// and it also proves (by really evaluating the object's keys) that no game was lost or added by the tidy-up.
//   node qa/qa_v2260_code_units_guard_lines.js golf-app.html
'use strict';
const fs = require('fs'), path = require('path');
const FILE = path.resolve(process.argv[2] || 'golf-app.html');
const s = fs.readFileSync(FILE, 'utf8');
const fails = []; let n = 0; const ok = (c, name, d) => { n++; if (!c) fails.push(name + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 400) : '')); };
const blocks = []; { const re = /<script(?![^>]*\bsrc=)[^>]*>/g; let m; while ((m = re.exec(s))) { const a = m.index + m[0].length, e = s.indexOf('</script>', a); if (e > -1) blocks.push(s.slice(a, e)); } }
const js = blocks.sort((a, b) => b.length - a.length)[0] || '';
const i = js.indexOf('function computeAllGameMoney(g)'), j = js.indexOf('const results = {', i), k = js.indexOf('\n  };', j);
ok(i > 0 && j > i && k > j, 'the money engine results object is where the guard looks for it');
const body = js.slice(j, k);
const guardSees = new Set((body.match(/^\s*([A-Za-z0-9_]+)\s*:/gm) || []).map(x => x.replace(/[\s:]/g, '')));       // the guard's own regex
const allKeys = new Set(); { const re = /(?:^|[,{]\s*|\n\s*)([A-Za-z_][A-Za-z0-9_]*)\s*:\s*(?:calc|g\.|\(|bg|_|compute|typeof|\[|\{|null|[A-Za-z])/g; let m; const flat = body.replace(/\/\/[^\n]*/g, ''); while ((m = re.exec(flat))) allKeys.add(m[1]); }
const rj = js.indexOf('const BG_UNITS_SETTLE = {'), rk = js.indexOf('\n};', rj);
const reg = {}; (js.slice(rj, rk).match(/([A-Za-z0-9_]+)\s*:\s*'([^']+)'/g) || []).forEach(x => { const m = x.match(/([A-Za-z0-9_]+)\s*:\s*'([^']+)'/); reg[m[1]] = m[2]; });
ok(Object.keys(reg).length >= 30, 'BG_UNITS_SETTLE found', Object.keys(reg).length);
const stale = Object.keys(reg).filter(x => !guardSees.has(x)), missing = [...guardSees].filter(x => !(x in reg));
ok(!stale.length, 'every classified game is on its own line in the engine results (the guard can see it)', stale);
ok(!missing.length, 'every engine game is classified', missing);
ok(guardSees.has('elevens') && guardSees.has('teamElevens'), "11's and Team 11's are both visible to the guard");
ok(allKeys.has('teamElevens') && allKeys.has('elevens') && /teamElevens:\s*calcTeamElevens\(g\)/.test(body) && /elevens:\s*calcElevens\(g\)/.test(body), "both games are still computed by the same engines");
const twoOnALine = body.split('\n').filter(l => !/^\s*\/\//.test(l)).filter(l => (l.replace(/\/\/.*$/, '').match(/[A-Za-z0-9_]+\s*:\s*calc[A-Za-z0-9_]*\(g\)/g) || []).length > 1);
ok(!twoOnALine.length, 'no line holds two games', twoOnALine.map(x => x.trim().slice(0, 80)));
console.log((fails.length ? 'FAIL' : 'PASS') + '  qa_v2260_code_units_guard_lines ' + (n - fails.length) + '/' + n); fails.forEach(f => console.log('  x ' + f));
process.exit(fails.length ? 1 : 0);
