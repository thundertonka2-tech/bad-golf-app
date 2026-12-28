'use strict';
/* qa_v2443_security_score_tap_awkward_id.js -- overnight full test 2026-12-27.
   A player's id inside a round can hold a quote mark (a scheduled round makes the id from the typed name:
   John "Bubba" Smith). Before v2443 that cut the player's score buttons in half and a tap did nothing.
   Opens the live 5-player round twice -- ordinary ids, then ids with a quote and other awkward characters -- taps the
   first score button on the hole and checks the score went in for the right player both times.
   node qa/qa_v2443_security_score_tap_awkward_id.js golf-app.html        exit 0 = clean */
const L = require('./lib_mobile.js'); const { PRE } = require('./mobile_surfaces.js'); const { MARK, hostile } = require('./qa_v2443_security_text_is_text_every_screen.js');
const FILE = process.argv[2] || 'golf-app.html';
(async () => { const { srv, base } = await L.startServer(FILE); const b = await L.launch(); const bad = []; let n = 0; const ok = (c, m, d) => { n++; if (!c) bad.push(m + ' ' + JSON.stringify(d === undefined ? '' : d).slice(0, 300)); };
  for (const awkward of [false, true]) { const tag = awkward ? 'awkward ids: ' : 'ordinary ids: ';
    const page = await L.newPage(b, base, L.VIEWPORTS.main, awkward ? { ls: { 'golf:me-name': 'IDrive Bombs' + MARK } } : {}); if (awkward) await page.addInitScript(hostile, MARK); await L.boot(page, base);
    const r = await page.evaluate('(async () => {' + PRE + ` await live(); await W(600); const g = state.game, h = state.currentHole || 1, at = () => state.game.players.map(p => (state.game.scores[p.id] || [])[h - 1]); const before = at();
      const btn = [...document.querySelectorAll('#panel-score .sg[data-set]')].filter(x => x.offsetParent)[0]; let pid = null; if (btn) { const host = btn.closest('[data-pid]') || btn; pid = btn.getAttribute('data-pid') || host.getAttribute('data-pid'); btn.click(); } await W(800);
      const after = at(); return { tapped: !!btn, quote: g.players.every(p => p.id.indexOf('"') >= 0), who: g.players.findIndex(p => p.id === pid), before, after, extra: document.querySelectorAll('#panel-score [data-bgxssq]').length }; })()`).catch(e => ({ err: String(e.message).slice(0, 200) }));
    ok(!r.err && r.tapped, tag + 'the score screen opened and has a score button', r); ok(r.quote === awkward, tag + 'the round has the ids this run is about', r.quote);
    ok(r.who >= 0, tag + 'the button belongs to a player of the round', r.who); ok(r.who >= 0 && r.before[r.who] == null && r.after[r.who] != null, tag + 'the tap put a score in for that player', [r.before, r.after]);
    ok(r.after.filter((v, i) => i !== r.who && v !== r.before[i]).length === 0, tag + 'and for nobody else', [r.before, r.after]); ok(r.extra === 0, tag + 'the id stayed text', r.extra); ok(!page.__errs.length, tag + 'no page errors', page.__errs.slice(0, 2));
    await page.context().close(); }
  await b.close(); srv.close(); bad.forEach(x => console.log('  x ' + x)); console.log((bad.length ? 'FAIL ' : 'PASS ') + (n - bad.length) + '/' + n + '  (qa_v2443_security_score_tap_awkward_id on ' + FILE + ')'); process.exit(bad.length ? 1 : 0); })();
