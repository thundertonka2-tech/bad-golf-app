// qa_v2443_testgaps_matrix_ratchet -- the v2002 calculation matrix (qa/v2002_matrix: ~237,000 worked-out checks on strokes, course
// handicaps, every game's units, pools, leagues and tournaments) was never in the standard run: it sits in a sub-folder nothing walks.
// By v2442 about 2% of its answers are out of date, because Tyler changed those rules later (who left the round forfeits v2015/v2336,
// a match won early pays v2419, Hammer v2407, Wolf v2408, Marks v2426, net eagle on Birdie Bump v2297, USGA scramble strokes v2403,
// greenies v2422, teams of 3 v2437). The other 98% still guard the maths. This runs all six families and compares each category with
// qa/v2002_matrix/BASELINE_v2442.json: a category may only get BETTER. One new wrong answer anywhere = red.
//   node qa/qa_v2443_testgaps_matrix_ratchet.js golf-app.html            (about 2 minutes)
//   node qa/qa_v2443_testgaps_matrix_ratchet.js golf-app.html --write    (re-record the baseline after a rule change Tyler asked for)
'use strict';
const fs = require('fs'), path = require('path'), cp = require('child_process');
const FILE = path.resolve(process.argv[2] || 'golf-app.html'), WRITE = process.argv.includes('--write');
const DIR = path.join(__dirname, 'v2002_matrix'), BASE = path.join(DIR, 'BASELINE_v2442.json');
const add = (o, k, v) => { o[k] = (o[k] || 0) + v; };
const PARSE = {
  core(t) { const c = {}; let m; const re = /^\s+[A-Z] (\w+)\s+(\d+) run\s+(\d+) pass\s+(\d+) fail/gm; while ((m = re.exec(t))) add(c, m[1], +m[4]); const T = /TOTAL (\d+) cases, (\d+) passed, (\d+) failed/.exec(t); return T && { total: +T[1], fail: +T[3], cats: c }; },
  match(t) { const c = {}; let m; const re = /^\s+(?:ok|FAIL)\s+([\w.\-]+)\s+run=\s*(\d+) fail=(\d+)/gm; while ((m = re.exec(t))) add(c, m[1], +m[3]); const T = /TOTAL: (\d+) checks, (\d+) passed, (\d+) failed/.exec(t); return T && { total: +T[1], fail: +T[3], cats: c }; },
  points(t) { const c = {}; let m; const re = /^\s+FAIL x(\d+)\s+(\w+) ::/gm; while ((m = re.exec(t))) add(c, m[2], +m[1]); const T = /checks: (\d+)\s+PASS (\d+)\s+FAIL (\d+)/.exec(t); return T && { total: +T[1], fail: +T[3], cats: c }; },
  pools(t) { const c = {}; let m; const re = /^\s{2}([A-Za-z0-9]+(?: path)?)\s+(\d+) \/\s+(\d+)\s+(?:pairs \d+)?\s*$/gm; while ((m = re.exec(t))) add(c, m[1], +m[2] - +m[3]); const T = /TOTAL CHECKS (\d+)\s+PASS (\d+)\s+FAIL (\d+)/.exec(t); return T && { total: +T[1], fail: +T[3], cats: c }; },
  tourney(t) { const c = {}; let m; const re = /^\s+- \[\d+x\] .*? :: (.*)$/gm; while ((m = re.exec(t))) add(c, m[1].replace(/\d+(\.\d+)?/g, '#').trim().slice(0, 80), 1);
    const re2 = /^\s+- \[\d+x\] (D\w+ [^:\[\n]*)$/gm; while ((m = re2.exec(t))) add(c, m[1].replace(/\d+(\.\d+)?/g, '#').trim().slice(0, 80), 1);
    const T = /(\d+) FAILED, (\d+) passed\s+\(total (\d+)\)/.exec(t) || (/All (\d+) /.exec(t) && [0, 0, 0, /All (\d+) /.exec(t)[1]]); return T && { total: +T[3], fail: +T[1], cats: c }; },
  league(t) { const c = {}; let m; const re = /^\s+(.+?) : (\d+) \/ (\d+)\s*$/gm; while ((m = re.exec(t))) if (+m[3]) add(c, m[1].trim(), +m[3]); const T = /(\d+) passed, (\d+) failed \((\d+) checks\)/.exec(t); return T && { total: +T[3], fail: +T[2], cats: c }; },
};
const now = {}, problems = []; let n = 0;
for (const fam of Object.keys(PARSE)) {
  // v2448: into a file, not a pipe -- the suites end with process.exit(), which cuts a pipe short: the first baseline held 99 of the 271 tourney lines
  // (so this test went red whenever the whole list happened to get through)
  const tmp = path.join(require('os').tmpdir(), 'matrix_' + process.pid + '_' + fam + '.txt'), fd = fs.openSync(tmp, 'w');
  cp.spawnSync(process.execPath, [path.join(DIR, fam + '.js'), FILE], { stdio: ['ignore', fd, fd], timeout: 900000 }); fs.closeSync(fd);
  const out = fs.readFileSync(tmp, 'utf8'), p = PARSE[fam](out); fs.unlinkSync(tmp);
  if (!p) { problems.push(fam + ': the suite did not finish (no totals line)   ' + out.split('\n').filter(Boolean).slice(-2).join(' | ').slice(0, 300)); continue; }
  now[fam] = p; console.log('  ' + fam.padEnd(8) + String(p.total).padStart(7) + ' checks, ' + String(p.fail).padStart(5) + ' not matching');
}
if (WRITE) { const old = fs.existsSync(BASE) ? JSON.parse(fs.readFileSync(BASE, 'utf8')) : {}; fs.writeFileSync(BASE, JSON.stringify({ note: old.note, superseded: old.superseded, families: now }, null, 1) + '\n'); console.log('baseline written: ' + BASE); process.exit(0); }
const base = JSON.parse(fs.readFileSync(BASE, 'utf8')).families; let better = 0;
for (const fam of Object.keys(PARSE)) {
  const a = now[fam], b = base[fam]; if (!a) continue; if (!b) { problems.push(fam + ': no baseline'); continue; }
  n++; if (a.total < b.total * 0.98) problems.push(fam + ': only ' + a.total + ' checks ran, the baseline ran ' + b.total + ' (part of the matrix did not run)');
  n++; if (a.fail > b.fail) problems.push(fam + ': ' + a.fail + ' answers do not match the matrix, the baseline has ' + b.fail);
  for (const k of new Set(Object.keys(a.cats).concat(Object.keys(b.cats)))) { n++; const x = a.cats[k] || 0, y = b.cats[k] || 0; if (x > y) problems.push(fam + ' / ' + k + ': ' + x + ' wrong, the baseline has ' + y); else if (x < y) better += y - x; }
}
if (better) console.log('  ' + better + ' fewer mismatches than the baseline -- re-record it with --write so the gain is kept');
console.log(problems.length ? problems.length + ' FAILED, ' + (n - problems.length) + ' passed  (matrix ratchet on ' + path.basename(FILE) + ')' : 'All ' + n + ' checks passed  (matrix ratchet: ' + Object.values(now).reduce((s, f) => s + f.total - f.fail, 0) + ' matrix answers still right, on ' + path.basename(FILE) + ')');
problems.forEach(f => console.log('  - ' + f)); process.exit(problems.length ? 1 : 0);
