// qa/qa_v2443_games_screens_more_shapes.js -- the 12/03 screens suite (qa_v2179_games_screens.js: every game on the Board, the Score screen tiles,
// Unit Totals and the texted standings) replayed on the rounds it never had: 6 players, a shotgun start, back nine first, front 9 twice,
// 6 players on a nine, 6 with a leaver, 6 all tied, 6 at $0 -- at 390 and 320 wide. Same checks, same code; only the rounds change.
//   node qa/qa_v2443_games_screens_more_shapes.js golf-app.html [--verbose] [--part 1/4]
'use strict';
const fs = require('fs'), path = require('path'), Module = require('module');
const file = path.join(__dirname, 'qa_v2179_games_screens.js'); let src = fs.readFileSync(file, 'utf8');
const a = src.indexOf('const shapes = W === 390 ?'), b = src.indexOf('for (const k of keys) for (const sh of shapes)');
if (a < 0 || b < 0 || b < a) { console.log('FAILED: qa_v2179_games_screens.js no longer has the shape list this test replaces'); process.exit(1); }
const SHAPES = `const shapes = W === 390 ? [{ n: 6, finished: true, seed: 21, t: '6p fin' }, { n: 6, thru: 12, seed: 22, t: '6p thru12' }, { n: 6, holes: 9, finished: true, seed: 23, t: '6p 9h fin' }, { n: 6, finished: true, leaver: true, seed: 24, t: '6p leaver' },
        { n: 6, finished: true, tie: true, seed: 25, t: '6p all tied' }, { n: 6, finished: true, seed: 26, zero: true, t: '6p $0 fin' }, { n: 4, finished: true, seed: 27, start: 7, t: '4p shotgun 7 fin' }, { n: 4, thru: 12, seed: 28, start: 10, mode: 'b9first', t: '4p back first thru12' },
        { n: 4, finished: true, seed: 29, mode: 'f9x2', t: '4p front 9 twice' }, { n: 5, finished: true, seed: 30, start: 14, pickup: true, t: '5p shotgun 14 pickup' }]
      : [{ n: 6, finished: true, seed: 21, t: '6p fin' }, { n: 6, holes: 9, finished: true, seed: 23, t: '6p 9h fin' }, { n: 6, finished: true, tie: true, seed: 25, t: '6p all tied' }];
    `;
src = src.slice(0, a) + SHAPES + src.slice(b);
const hook = "await p.evaluate('window.__G = (' + LIB.toString() + ')();');";
if (src.indexOf(hook) < 0) { console.log('FAILED: qa_v2179_games_screens.js no longer loads the library the way this test expects'); process.exit(1); }
src = src.replace(hook, hook + ` await p.evaluate(() => { const mk0 = window.__G.mk, P = window.__G.PARS18; window.__G.mk = sh => { const g = mk0(sh); if (sh.start) g.startHole = sh.start; if (sh.mode) { g.nineMode = sh.mode; if (sh.mode === 'f9x2') { const s9 = P.slice(0, 9); g.pars = s9.concat(s9); const r9 = [5, 6, 2, 8, 7, 1, 4, 9, 3]; g.sis = r9.map(v => v * 2 - 1).concat(r9.map(v => v * 2)); } } return g; }; });`);
const m = new Module(file, module); m.filename = file; m.paths = Module._nodeModulePaths(__dirname); m._compile(src, file);
