#!/usr/bin/env node
'use strict';
/* qa/run_everything.js -- runs EVERY test in the repo against the build that is checked out, one line per run.

   From the repo root:
     node qa/run_everything.js                 # everything, on golf-app.html AND www/index.html
     node qa/run_everything.js --list          # only print what would run
     ONLY='qa_v24' node qa/run_everything.js   # only the runs whose id matches the regex
     SKIP='phone_audit' ...                    # leave some out
     KIND=node|browser|guard|py|mjs|harness    # one kind only (comma separated list allowed)
     TARGETS=golf|www|both (default both)      # which file(s) for the suites that take a path
     JOBS=2 (default 1)                        # how many runs at once; never more than BROWSERS (default 1) browser suites
     TIMEOUT=900 (seconds, default)            # per run; a run in LONG (below) gets LONG_TIMEOUT (default 3600)
     RERUN='FAIL,TIMEOUT,NODEP'                # run again the ids that have one of these results (default: skip anything already recorded)
     RERUN=ALL                                 # forget the results file and start again
     OUT=/path/results.tsv  LOGS=/path/logs    # where results and per-run logs go (default: qa/_run_everything/)
     PLAYWRIGHT_BROWSERS_PATH=/dir               # a folder with chromium AND webkit (the '+iphone-engine' runs use webkit)
     ARCHIVE=1                                 # also run the historic batteries listed as "archive" in qa/run_everything_extra.json (known out of date)
     LGPG='-h /tmp/evpg -p 5544 -U postgres lg'  # the LOCAL Postgres copy the league-server suites use (see qa/setup_league_pg.sh)

   It is RESUMABLE: every finished run is appended to the results file at once, and a second start skips what is there.
   Results file columns (tab separated):  id  kind  target  result  exit  seconds  asserts_passed  asserts_failed  note
   result: PASS (exit 0) | FAIL | TIMEOUT | NODEP (exit 2 = a dependency is missing = NOT a pass).
   Exit code: 0 when every run in this start (and every earlier recorded one in scope) passed, else 1.

   Also needs the App Store build for the mixed-build suites (qa_v2352_events_* / qa_v2352_games_left_as_played compare old phone + new phone):
   its golf-app.html at /home/claude/appstore/golf-app.html (git show <v2341 commit>:golf-app.html, repo folders symlinked beside it).
   v2480: the App Store build is v2465 since 12/30. The v2341 file stays there for the old-rules suites; run the qa_v2352_events_* / _games_* ones once more by hand with the v2465 file as 2nd argument.
   qa_v2479_real_rules_* and qa_v2480_real_rules_* need the local copy of the live rules (qa/real_rules/lib.js); OLD=<v2465 golf-app.html> for the App Store phone.
   Needs: node 18+, python3, playwright + chromium (NODE_PATH), jsdom (NODE_PATH or JSDOM_DIR), psql for the league-server suites.
   What it does NOT do: it never writes golf-app.html / www/index.html, never talks to the live database on purpose
   (suites named in NETWORK below read public pages / the live schema snapshot; they are listed, not hidden). */
const fs = require('fs'), path = require('path'), { spawn } = require('child_process');
const ROOT = path.resolve(__dirname, '..'), QA = __dirname;
const env = process.env;
const OUT = path.resolve(env.OUT || path.join(QA, '_run_everything', 'results.tsv'));
const LOGS = path.resolve(env.LOGS || path.join(path.dirname(OUT), 'logs'));
const TIMEOUT = +(env.TIMEOUT || 900), LONG_TIMEOUT = +(env.LONG_TIMEOUT || 3600);
const JOBS = Math.max(1, +(env.JOBS || 1)), BROWSERS = Math.max(1, +(env.BROWSERS || 1));
const TARGETS = env.TARGETS || 'both';
const FILES = { golf: 'golf-app.html', www: 'www/index.html' };

// ---- what is NOT a test (libraries other tests load, one-off tools, old patchers) -------------------------------
const NOT_TESTS = new Set(['app.js', 'dom.js', '_t.js', '_ev_lib.js', 'lib_mobile.js', 'look_lib.js', 'look_scen.js', 'mobile_allow.js', 'mobile_audit_page.js',
  'mobile_surfaces.js', 'audit_round.js', 'harness_globals.js', 'v1998_lib.js', 'v1998_rounds.js', 'check_build.js', 'qa_v2352_events_league_srv.js', 'run_everything.js']);
// ---- suites that need a 2nd argument ----------------------------------------------------------------------------
const ARG2 = {
  'qa_crossmatch_closeout_v1945.js': 'qa/fixture_kerbo_crossmatch_2026-10-24.json',
  'qa_group_eventskins_v1949.js': 'qa/fixture_kerbo_fieldskins_2026-10-24.json',
  'qa_v2432_games_sheet_logo.js': 'qa/fixtures/v2432_logos.json',   // four stand-in logo shapes (wide / square / tall / dark); the author's own file was never committed
};
// ---- suites with their own argument order / needs ---------------------------------------------------------------
// qa_v2427_trip_money_app_vs_server: <rounds> <html>; talks to the local Postgres copy on -h /tmp -p 5544 (qa/setup_league_pg.sh links the socket there) and writes /tmp/pg/q.sql
// the three :8790 suites take a SCREENSHOT FOLDER as their first argument (the page comes from BG_URL), never the html path
const SHOTS = path.join(LOGS, 'shots'); const shot = f => t => ({ cmd: ['node', 'qa/' + f, SHOTS] });
const CMD = { 'qa_v2393_event_pictures.js': shot('qa_v2393_event_pictures.js'), 'qa_v2402_logo_cutout.js': shot('qa_v2402_logo_cutout.js'), 'qa_v2439_tourney_logos.js': shot('qa_v2439_tourney_logos.js'),
  'qa_v2427_trip_money_app_vs_server.js': t => ({ cmd: ['node', 'qa/qa_v2427_trip_money_app_vs_server.js', '300', FILES[t]], env: { PGDATABASE: 'lg' }, pg: true }) };
// ---- suites known to run a long time (play every game, sheet headers, wording, phone audit ...) ----------------
const LONG = /matrix_ratchet|games_matrix|screens_crawl|junk_games|phone_audit|mobile_audit|play_every|every_game|sheet_header|wording|all_team_games|full_test|fulltest|_all_|league_flow|league_team|events_league|trips_full/i;
// ---- suites that read something over the network (public pages / live read-only) -------------------------------
const NETWORK = /officialbadgolf\.com|supabase\.co/;

const src = f => { try { return fs.readFileSync(f, 'utf8'); } catch (e) { return ''; } };
function localReqs(file, seen = new Set()) {           // every local file a test loads, transitively
  const s = src(file); const out = [];
  for (const m of s.matchAll(/require\(\s*['"](\.{1,2}\/[^'"]+)['"]\s*\)/g)) {
    let p = path.resolve(path.dirname(file), m[1]); if (!/\.(js|json|cjs)$/.test(p)) p += '.js';
    if (!seen.has(p) && fs.existsSync(p)) { seen.add(p); out.push(p, ...localReqs(p, seen)); }
  }
  return out;
}
function describe(file) {
  const all = [file, ...localReqs(file)].filter(f => /\.(c?js)$/.test(f)).map(src).join('\n');
  return { browser: /require\(\s*['"][^'"]*playwright[^'"]*['"]\s*\)|puppeteer|chromium\.launch|webkit\.launch/.test(all), jsdom: /require\(\s*['"]jsdom['"]\s*\)/.test(all),
    pg: /qa_v2352_events_league_srv|spawnSync\(\s*'psql'/.test(all), takesPath: /process\.argv\[2\]/.test(all), network: NETWORK.test(src(file)) };
}
const PW_WK = env.PW_WEBKIT_PATH || ['/home/claude/overnight/work/regression/pw-webkit', env.PLAYWRIGHT_BROWSERS_PATH, '/opt/pw-browsers'].find(d => d && fs.existsSync(d) && fs.readdirSync(d, { withFileTypes: false }).some(x => /^webkit-/.test(x)) ) || '';   // PW_WEBKIT_PATH = a playwright browsers folder that holds webkit AND chromium
const runs = [];
const add = (id, kind, target, cmd, opt = {}) => runs.push(Object.assign({ id, kind, target, cmd }, opt));
const targets = takes => (!takes ? ['golf'] : TARGETS === 'both' ? ['golf', 'www'] : [TARGETS]);

// 1. guards and static checks
add('guard:check_build', 'guard', 'both', ['node', 'qa/check_build.js', 'golf-app.html', 'www/index.html']);
add('guard:stale_base', 'guard', 'both', ['bash', 'scripts/guard_stale_base.sh']);
for (const g of ['guard_button_inline', 'guard_i18n', 'guard_units_registry', 'guard_merge_registry']) add('guard:' + g, 'guard', 'both', ['python3', 'scripts/' + g + '.py']);
for (const t of targets(true)) add('guard:bg_query_lint@' + t, 'guard', t, ['python3', 'qa/bg_query_lint.py', FILES[t]]);
add('guard:npm_test', 'guard', 'both', ['npm', 'test', '--silent']);
// 2. python tests + the scripts/qa harness
for (const f of fs.readdirSync(QA).filter(f => /^test_.*\.py$/.test(f)).sort()) add('py:' + f, 'py', 'golf', ['python3', 'qa/' + f]);
add('harness:scripts/qa/run.py', 'harness', 'golf', ['python3', 'scripts/qa/run.py']);
// 3. read-contract suites
for (const f of fs.readdirSync(QA).filter(f => /\.mjs$/.test(f)).sort()) for (const t of targets(true)) add(f + '@' + t, 'mjs', t, ['node', 'qa/' + f, FILES[t]]);
// The public group / league stats page suites test the BUILT marketing site: their argument is the build folder. We build it once
// (node site/build-site.mjs) with an empty course list unless SITE_COURSES=<courses.json> is given; nothing is fetched.
const SITE_DIR = path.join(path.dirname(OUT), 'site_dist'); const isSite = f => /site\/build-site\.mjs --out <dir>/.test(src(path.join(QA, f)));
function buildSite() { const cj = env.SITE_COURSES || path.join(path.dirname(OUT), 'courses_empty.json'); fs.mkdirSync(SITE_DIR, { recursive: true }); if (!env.SITE_COURSES) fs.writeFileSync(cj, '{"courses":[]}');
  const r = require('child_process').spawnSync('node', ['site/build-site.mjs', '--out', SITE_DIR, '--courses', cj], { cwd: ROOT, encoding: 'utf8' }); if (r.status) console.log('site build failed: ' + String(r.stderr).split('\n').slice(0, 3).join(' | ')); }
// 4. every qa/*.js test (a file that another qa file loads with require() is a library, not a test)
// -- unless it says it can also run on its own (require.main === module).  Files another file reads as text (the fake clouds) count too.
const LIBS = new Set(); for (const f of fs.readdirSync(QA).filter(f => /\.js$/.test(f))) { const s = src(path.join(QA, f));
  for (const m of s.matchAll(/require\(\s*['"]\.\/([^'"]+?)(?:\.js)?['"]\s*\)/g)) LIBS.add(m[1] + '.js');
  for (const m of s.matchAll(/__dirname,\s*'((?:qa|test)[A-Za-z0-9_]+_lib\.js)'/g)) if (m[1] !== f) LIBS.add(m[1]); }
for (const f of [...LIBS]) if (/require\.main\s*===\s*module/.test(src(path.join(QA, f)))) LIBS.delete(f);
for (const f of fs.readdirSync(QA).filter(f => /^(qa_|test_|tests_).*\.js$/.test(f) && !NOT_TESTS.has(f) && !LIBS.has(f)).sort()) {
  const d = describe(path.join(QA, f));
  for (const t of targets(d.takesPath)) {
    const cmd = ['node', 'qa/' + f]; if (d.takesPath || t === 'golf') cmd.push(FILES[t]); if (ARG2[f]) cmd.push(ARG2[f]);
    if (isSite(f)) { if (t === 'golf') add(f + '@golf', 'browser', 'golf', ['node', 'qa/' + f, SITE_DIR], { site: true }); continue; }
    const sp = CMD[f] ? CMD[f](t) : null;
    add(f + '@' + t, d.browser ? 'browser' : 'node', t, sp ? sp.cmd : cmd, { long: LONG.test(f), pg: d.pg || !!(sp && sp.pg), network: d.network, jsdom: d.jsdom, env: sp ? sp.env : null });
  }
  // the suites that can also run in the iPhone engine (BG_WEBKIT=1) get one more run there, on golf-app.html
  if (/BG_WEBKIT/.test(src(path.join(QA, f))) && TARGETS !== 'www') add(f + '@golf+iphone-engine', 'browser', 'golf', CMD[f] ? CMD[f]('golf').cmd : ['node', 'qa/' + f, FILES.golf].concat(ARG2[f] ? [ARG2[f]] : []), { long: LONG.test(f), env: { BG_WEBKIT: '1', PLAYWRIGHT_BROWSERS_PATH: PW_WK } });
}
// 5. older harnesses kept in sub-folders (each is self-contained; see qa/README.md and the folder's own notes)
const EXTRA = require('./run_everything_extra.json');
// entries marked "archive" are historic one-off batteries known to be out of date (the reason is beside each one in the json); ARCHIVE=1 runs them too
for (const e of EXTRA.filter(e => !e.archive || env.ARCHIVE === '1')) for (const t of targets(!!e.takesPath)) add(e.id + (e.takesPath ? '@' + t : ''), e.kind || 'harness', e.takesPath ? t : 'golf', e.cmd.map(a => a === '{FILE}' ? FILES[t] : a), { long: !!e.long, cwd: e.cwd, pg: !!e.pg });

// ---- filters ----------------------------------------------------------------------------------------------------
let list = runs;
if (env.ONLY) { const re = new RegExp(env.ONLY); list = list.filter(r => re.test(r.id)); }
if (env.SKIP) { const re = new RegExp(env.SKIP); list = list.filter(r => !re.test(r.id)); }
if (env.KIND) { const k = env.KIND.split(','); list = list.filter(r => k.includes(r.kind)); }
if (TARGETS !== 'both') list = list.filter(r => r.target === TARGETS || r.target === 'both');
if (process.argv.includes('--list')) { fs.writeSync(1, list.map(r => [r.id, r.kind, r.target, r.long ? 'long' : '', r.pg ? 'pg' : '', r.cmd.join(' ')].join('\t')).join('\n') + '\n' + list.length + ' runs\n'); process.exit(0); }

// ---- results file -----------------------------------------------------------------------------------------------
fs.mkdirSync(path.dirname(OUT), { recursive: true }); fs.mkdirSync(LOGS, { recursive: true }); fs.mkdirSync(SHOTS, { recursive: true });
const HEAD = 'id\tkind\ttarget\tresult\texit\tseconds\tasserts_passed\tasserts_failed\tnote\n';
if (env.RERUN === 'ALL' || !fs.existsSync(OUT)) fs.writeFileSync(OUT, HEAD);
const done = new Map();
for (const l of src(OUT).split('\n').slice(1)) { const c = l.split('\t'); if (c[0]) done.set(c[0], c); }   // the LAST line for an id wins
const rerun = new Set((env.RERUN || '').split(',').filter(Boolean));
const todo = list.filter(r => { const d = done.get(r.id); return !d || rerun.has(d[3]) || rerun.has('ALL'); });

function counts(out) {                                    // best effort: the house styles the suites print
  let p = '', f = ''; let m;
  const last = re => { let x = null; for (const y of out.matchAll(re)) x = y; return x; };
  if ((m = last(/All (\d+) (?:checks|assertions|tests) passed/gi))) { p = +m[1]; f = 0; }
  if ((m = last(/(\d+) FAILED, (\d+) passed/g))) { f = +m[1]; p = +m[2]; }
  else if ((m = last(/(\d+) passed, (\d+) failed/gi))) { p = +m[1]; f = +m[2]; }
  else if ((m = last(/(\d+)\s*\/\s*(\d+) (?:checks |assertions |tests )?(?:passed|pass|ok)\b/gi))) { p = +m[1]; f = +m[2] - +m[1]; }
  else if (p === '' && (m = last(/\b(\d+) (?:checks|assertions|tests|passed)\b[^\n]*?\b(\d+) (?:failed|failures|fail)\b/gi))) { p = +m[1]; f = +m[2]; }
  else if (p === '' && (m = last(/\bPASS(?:ED)?\b[: ]+(\d+)\b[^\n]*\bFAIL(?:ED)?\b[: ]+(\d+)/gi))) { p = +m[1]; f = +m[2]; }
  else if (p === '') { const ok = (out.match(/^\s*(?:ok|PASS|✓|✔)\b/gim) || []).length, bad = (out.match(/^\s*(?:not ok|FAIL|✗|✘|x )\b/gim) || []).length; if (ok || bad) { p = ok; f = bad; } }
  return [p, f];
}
const NODE_PATH = [env.NODE_PATH, env.JSDOM_DIR, '/home/claude/overnight/work/regression/deps/node_modules', '/home/claude/.npm-global/lib/node_modules', '/usr/local/lib/node_modules_global', path.join(ROOT, 'node_modules')].filter(Boolean).join(':');
// one folder holding chromium AND webkit (playwright install chromium webkit); the iPhone-engine runs need webkit
const PW_PATH = PW_WK || env.PLAYWRIGHT_BROWSERS_PATH || '/opt/pw-browsers';   // some suites launch webkit themselves, so every run gets the folder that has both engines when there is one
function runOne(r) {
  return new Promise(res => {
    const log = path.join(LOGS, r.id.replace(/[^A-Za-z0-9._@-]/g, '_') + '.log'); const t0 = Date.now(); let out = ''; let killed = false;
    const ch = spawn('nice', ['-n', '5', ...r.cmd], { cwd: r.cwd ? path.join(ROOT, r.cwd) : ROOT, env: Object.assign({}, env, { NODE_PATH, PLAYWRIGHT_BROWSERS_PATH: PW_PATH, BG_HTML: path.join(ROOT, FILES[r.target] || FILES.golf), BG_URL: 'http://127.0.0.1:8790/' + (FILES[r.target] || FILES.golf) }, r.env || {}), detached: true, stdio: ['ignore', 'pipe', 'pipe'] });
    const cap = d => { if (out.length < 4e6) out += d; }; ch.stdout.on('data', cap); ch.stderr.on('data', cap);
    const lim = (r.long ? LONG_TIMEOUT : TIMEOUT) * 1000;
    const tm = setTimeout(() => { killed = true; try { process.kill(-ch.pid, 'SIGKILL'); } catch (e) {} }, lim);
    ch.on('error', e => { out += '\nspawn error: ' + e.message; });
    ch.on('close', code => {
      clearTimeout(tm); fs.writeFileSync(log, out); const secs = Math.round((Date.now() - t0) / 1000);
      const [p, f] = counts(out); const result = killed ? 'TIMEOUT' : code === 0 ? 'PASS' : (code === 127 || /(swiftc|swift): not found/.test(out)) ? 'NODEP' : code === 2 && /needs |not installed|Cannot find module|skipped, not passed|local database|could not connect|No such file or directory.*s\.PGSQL/i.test(out) ? 'NODEP' : 'FAIL';
      const note = result === 'PASS' ? '' : (out.split('\n').filter(l => /FAIL|Error|error|✗|not ok|needs|cannot|timeout/i.test(l)).slice(0, 2).join(' | ') || out.trim().split('\n').slice(-1)[0] || '').replace(/[\t\r\n]+/g, ' ').slice(0, 300);
      const row = [r.id, r.kind, r.target, result, code == null ? '' : code, secs, p, f, note];
      fs.appendFileSync(OUT, row.join('\t') + '\n'); done.set(r.id, row.map(String));
      console.log((result + '       ').slice(0, 8) + (secs + 's').padStart(6) + '  ' + r.id + (p !== '' ? '  (' + p + ' ok' + (f ? ', ' + f + ' failed' : '') + ')' : '') + (note ? '  -- ' + note.slice(0, 140) : ''));
      res();
    });
  });
}
// a few suites (event pictures, logo cut-out, tourney logos ...) open the app at http://127.0.0.1:8790/golf-app.html: serve the repo there while we run
function staticServer() { return new Promise(res => { const MT = { html: 'text/html', js: 'text/javascript', json: 'application/json', png: 'image/png', jpg: 'image/jpeg', webp: 'image/webp', svg: 'image/svg+xml', css: 'text/css' };
  const srv = require('http').createServer((q, r) => { const f = path.join(ROOT, path.normalize(decodeURIComponent(q.url.split('?')[0])).replace(/^([/\\]|\.\.)+/, '')); fs.readFile(f, (e, b) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': MT[f.split('.').pop()] || 'application/octet-stream' }); r.end(b); }); });
  srv.on('error', () => res(null)); srv.listen(8790, '127.0.0.1', () => res(srv)); }); }
(async () => {
  if (todo.some(r => r.site)) buildSite();
  const SRV = todo.some(r => /127\.0\.0\.1:8790/.test(src(path.join(ROOT, r.cmd[1] || '')))) ? await staticServer() : null;
  console.log('Bad Golf: run everything -- ' + list.length + ' runs in scope, ' + (list.length - todo.length) + ' already recorded, ' + todo.length + ' to do.  results: ' + OUT);
  const T0 = Date.now(); let i = 0, browsers = 0; const active = new Set();
  await new Promise(resolve => {
    const pump = () => {
      while (active.size < JOBS) {
        const RR = /real_rules/, k = todo.findIndex((r, n) => n >= 0 && !r._s && (r.kind !== 'browser' || browsers < BROWSERS) && !(RR.test(r.id) && todo.some(z => z._s && !z._e && RR.test(z.id))));   // v2482: the real-rules suites share one database: one at a time
        if (k < 0) break;
        const r = todo[k]; r._s = 1; i++; if (r.kind === 'browser') browsers++;
        const p = runOne(r).then(() => { r._e = 1; active.delete(p); if (r.kind === 'browser') browsers--; pump(); }); active.add(p);
      }
      if (!active.size && todo.every(r => r._s)) resolve();
    };
    pump();
  });
  const by = {}; list.forEach(r => { const d = done.get(r.id); const k = d ? d[3] : 'NOT RUN'; by[k] = (by[k] || 0) + 1; });
  console.log('\nTOTAL in scope ' + list.length + ': ' + Object.keys(by).sort().map(k => k + ' ' + by[k]).join(', ') + '   (' + Math.round((Date.now() - T0) / 60000) + ' min this start)');
  list.forEach(r => { const d = done.get(r.id); if (d && d[3] !== 'PASS') console.log('  ' + d[3] + '  ' + r.id + '  ' + (d[8] || '').slice(0, 160)); });
  if (SRV) SRV.close();
  process.exit(Object.keys(by).every(k => k === 'PASS') ? 0 : 1);
})();
