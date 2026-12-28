// qa/qa_v2446_rules_too_few_players_greyed.js -- v2446 (Tyler 12/28): in game setup a game that needs more players is GREYED OUT
// with the reason on the tile ("Needs 4+ players -- there are 2."), it is not hidden. With enough players the same tile is a normal one.
// Also: the greyed tile cannot be ticked, the reason fits inside the tile, and the screen does not slide sideways (390 and 320 wide).
//   node qa/qa_v2446_rules_too_few_players_greyed.js golf-app.html        (real browser, no network)
'use strict';
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html'); const fails = []; let n = 0;
  const ok = (c, m, d) => { n++; if (!c) fails.push(m + (d === undefined ? '' : '   ' + JSON.stringify(d).slice(0, 300))); };
  const b = await chromium.launch({ args: ['--no-sandbox'] });
  for (const W of [390, 320]) {
    const p = await b.newPage({ viewport: { width: W, height: 844 }, isMobile: true, hasTouch: true }); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
    await p.route(/supabase\.co/, r => r.abort()); await p.goto('file://' + FILE); await p.waitForTimeout(4000);
    const R = await p.evaluate(() => {
      const out = { rows: [], wide: {} }; const NM = ['Alpha One', 'Bravo Two', 'Charlie Three', 'Delta Four', 'Echo Five', 'Foxtrot Six'];
      try { switchTab('setup'); } catch (e) {}
      const setPlayers = k => { $('players-list').innerHTML = ''; NM.slice(0, k).forEach((nm, i) => { try { addPlayerRow(nm.split(' ')[0], nm.split(' ')[1], [5, 4, 0, 9, 12, 3][i], false, true); } catch (e) {} }); try { renderParticipantPickers(); } catch (e) {} };
      for (const k of [2, 3, 4, 5, 6]) {
        setPlayers(k); try { updateGameVisibilityForPlayerCount(); } catch (e) {}
        GAME_PLAYER_MINIMUMS.forEach(m => { const cb = document.getElementById(m.id); if (!cb) return; const t = cb.closest('.game-toggle'); if (!t) return; const cs = getComputedStyle(t), why = t.querySelector('.gt-why');
          let shown = cs.display !== 'none' && cs.visibility !== 'hidden'; const r = t.getBoundingClientRect(), wr = why ? why.getBoundingClientRect() : null;
          cb.checked = false; try { cb.click(); } catch (e) {} const ticked = cb.checked; if (ticked) { cb.checked = false; }
          out.rows.push({ k, id: m.id, min: m.min, exact: !!m.exact, shown, lockedCls: t.classList.contains('locked-players'), greyCls: t.classList.contains('bg-gate-off'), opacity: Number(cs.opacity), pe: cs.pointerEvents, why: why ? why.textContent : '', disabled: cb.disabled, ticked,
            box: [Math.round(r.left), Math.round(r.right), Math.round(r.width)], whyIn: wr ? (wr.left >= r.left - 1 && wr.right <= r.right + 1 && wr.width > 0) : null, inline: t.style.display });
        });
        out.wide[k] = document.documentElement.scrollWidth - innerWidth;
      }
      return out; });
    const tag = W + ': '; let grey = 0, open = 0;
    ok(R.rows.length >= 60, tag + 'the setup screen has its game boxes', R.rows.length);
    // a tile that is not on the setup screen at all (a retired game: hidden even with enough players) is not this rule's business
    const never = new Set(R.rows.filter(r => (r.exact ? r.k === r.min : r.k >= r.min) && !r.lockedCls && !r.shown).map(r => r.id)); ok(never.size <= 2, tag + 'at most a retired tile or two is off the screen for another reason', [...never]);
    for (const r of R.rows) { if (never.has(r.id)) continue; const lab = tag + r.id.slice(5) + ' with ' + r.k + ' players';
      const plain = r.exact ? r.k === r.min : r.k >= r.min;      // what the player-count rule alone says (in an ordinary round)
      if (!plain) { grey++;
        ok(r.shown && r.inline !== 'none', lab + ': needs more players, so it is greyed out -- NOT hidden', r);
        ok(r.lockedCls && r.greyCls && r.opacity < 0.75 && r.opacity >= 0.45, lab + ': drawn greyed (and still readable)', r);
        ok(/^Needs (exactly )?\d+\+? players — there (is|are) \d+\.$/.test(r.why) && r.why.indexOf(String(r.min)) > 0 && r.why.indexOf(' ' + r.k + '.') > 0, lab + ': the reason is on the tile', r.why);
        ok(r.disabled && !r.ticked && r.pe === 'none', lab + ': it cannot be ticked', r);
        if (r.box[2] > 0) { ok(r.whyIn === true, lab + ': the reason fits inside the tile', r); ok(r.box[0] >= -1 && r.box[1] <= W + 1, lab + ': the tile is inside the phone', r.box); }
      } else if (!r.lockedCls) { open++; ok(!/Needs .* players — there/.test(r.why), lab + ': enough players, no "needs players" note', r.why); ok(r.shown, lab + ': enough players, the tile is shown', r); }
    }
    ok(grey >= 20 && open >= 40, tag + 'both kinds were seen', { grey, open });
    Object.keys(R.wide).forEach(k => ok(R.wide[k] <= 1, tag + 'the setup screen does not slide sideways with ' + k + ' players', R.wide[k]));
    ok(!errs.length, tag + 'no page errors', errs.slice(0, 3));
    await p.close();
  }
  await b.close();
  console.log((fails.length ? fails.length + ' FAILED, ' + (n - fails.length) + ' passed' : 'All ' + n + ' checks passed') + '  (qa_v2446_rules_too_few_players_greyed on ' + path.basename(FILE) + ')'); fails.slice(0, 40).forEach(f => console.log('  - ' + f)); process.exit(fails.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
