'use strict';
// shared loader for the qa_v2263 cross-bet engine tests: the repo's v2002 event harness (fake cloud + install),
// the same way qa/qa_v2012_event_settles_everything.js loads it.
const path = require('path'), fs = require('fs');
const QA = __dirname;
const HTML = path.resolve(process.argv[2] || path.join(QA, '..', 'golf-app.html'));
const DIR = path.join(QA, 'v2002_matrix');
const realErr = console.error, realWarn = console.warn, realLog = console.log;
function loadPrelude(file, cutMarker, names) {
  const src = fs.readFileSync(path.join(DIR, file), 'utf8');
  const cut = src.indexOf(cutMarker); if (cut < 0) throw new Error(file + ': cut marker not found');
  const body = src.slice(src.indexOf('\n', src.indexOf("'use strict'")) + 1, cut);
  const fakeProcess = { argv: [process.argv[0], path.join(DIR, file), HTML], env: Object.assign({}, process.env, { TOURNEY_FUZZ: '0' }), exit: () => {}, stdout: { write: () => true }, on: () => {} };
  const quiet = { log: () => {}, error: () => {}, warn: () => {}, info: () => {} };
  const ret = '\nreturn { ' + names.map(n => n + ': (typeof ' + n + ' !== "undefined" ? ' + n + ' : undefined)').join(', ') + ' };';
  const out = new Function('require', 'process', '__dirname', 'console', body + ret)(require, fakeProcess, DIR, quiet);
  console.error = realErr; console.warn = realWarn; console.log = realLog;
  return out;
}
const T = loadPrelude('tourney.js', '\n(async () => {', ['qa', 'F', 'HG', 'install', 'nk', 'PARS18', 'SIS18']);
let PASS = 0, FAIL = 0; const FAILS = [];
const check = (label, ok, detail) => { if (ok) PASS++; else { FAIL++; FAILS.push(label + (detail ? '\n      ' + String(detail).slice(0, 900) : '')); } return ok; };
const done = name => { console.log((FAIL ? (FAIL + ' FAILED, ' + PASS + ' passed') : ('ALL ' + PASS + ' CHECKS PASSED')) + '  (' + name + ' on ' + path.basename(HTML) + ')'); FAILS.forEach(f => console.log('  - ' + f)); process.exit(FAIL ? 1 : 0); };
module.exports = Object.assign({ HTML, check, done, clone: o => JSON.parse(JSON.stringify(o)), c2: v => Math.round((Number(v) || 0) * 100) / 100 }, T);
