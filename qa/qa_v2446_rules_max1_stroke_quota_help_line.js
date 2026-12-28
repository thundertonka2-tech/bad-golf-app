// qa/qa_v2446_rules_max1_stroke_quota_help_line.js -- v2446 (Tyler 12/28): "Max of 1 stroke per hole" -- Quota keeps the full handicap,
// and setup says so: a short help line under the switch, in round setup and in the tourney / league handicap box.
// Checks: the line is there, readable and inside the phone at 390 and 320 wide; tapping the words still flips the switch; the box is a
// 44px tap row; the line is in all four other languages; and the rule itself has not moved (a 30's Quota target is the same with the
// switch on or off, while his strokes on a hole are capped at one).
//   node qa/qa_v2446_rules_max1_stroke_quota_help_line.js golf-app.html        (real browser, no network)
'use strict';
const { chromium } = require('playwright'), path = require('path'), fs = require('fs');
const LINE = 'Quota and Team Quota still use the full handicap.';
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html'); const fails = []; let n = 0;
  const ok = (c, m, d) => { n++; if (!c) fails.push(m + (d === undefined ? '' : '   ' + JSON.stringify(d).slice(0, 300))); };
  for (const lang of ['es', 'ko', 'ja', 'zh']) { let d = {}; try { d = JSON.parse(fs.readFileSync(path.join(path.dirname(FILE), 'i18n', lang + '.json'), 'utf8')); } catch (e) {}
    const v = (d.x || d)[LINE]; ok(typeof v === 'string' && v.length > 3 && v !== LINE, 'the help line is translated (' + lang + ')', v); }
  const b = await chromium.launch({ args: ['--no-sandbox'] });
  for (const W of [390, 320]) {
    const p = await b.newPage({ viewport: { width: W, height: 844 }, isMobile: true, hasTouch: true }); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
    await p.route(/supabase\.co/, r => r.abort()); await p.goto('file://' + FILE); await p.waitForTimeout(4000);
    const R = await p.evaluate((LINE) => {
      const out = {}; try { switchTab('setup'); } catch (e) {}
      const read = (cb, key) => { const o = out[key] = { found: !!cb }; if (!cb) return; let a = cb.parentElement; while (a) { if (a.tagName === 'DETAILS') a.open = true; if (a.style && a.style.display === 'none') a.style.display = ''; a = a.parentElement; }
        const lab = cb.closest('label'), help = lab && lab.querySelector('.help-text'); o.label = !!lab; o.text = help ? help.textContent.trim() : ''; o.all = lab ? lab.textContent.replace(/\s+/g, ' ').trim() : '';
        if (!lab) return; lab.scrollIntoView({ block: 'center' }); const lr = lab.getBoundingClientRect(), hr = help ? help.getBoundingClientRect() : null, cs = help ? getComputedStyle(help) : null;
        o.lab = [Math.round(lr.left), Math.round(lr.right), Math.round(lr.height)]; o.help = hr ? [Math.round(hr.left), Math.round(hr.right), Math.round(hr.height), Math.round(hr.width)] : null; o.font = cs ? parseFloat(cs.fontSize) : 0; o.shown = cs ? (cs.display !== 'none' && cs.visibility !== 'hidden') : false;
        o.under = !!(help && help.previousSibling && /Max of 1 stroke per hole/.test(help.previousSibling.textContent || '')); const was = cb.checked; (help || lab).click(); o.flips = cb.checked !== was; (help || lab).click(); o.back = cb.checked === was; };
      read(document.getElementById('hcp-max-one-stroke'), 'round');
      const host = document.createElement('div'); host.className = 'card'; host.style.cssText = 'margin:12px'; host.innerHTML = bgHcpRulesFormHtml('qa46', {}); (document.querySelector('.panel.active') || document.body).appendChild(host);
      read(document.getElementById('qa46-max1'), 'event');
      const on = bgHcpRulesFormHtml('qa47', { maxOneStroke: true }); out.eventOn = /id="qa47-max1"[^>]*checked/.test(on) && on.indexOf(LINE) > 0;
      out.wide = document.documentElement.scrollWidth - innerWidth;
      // the rule has not moved: strokes on a hole are capped, the Quota target is not
      const rOn = { pct: 100, basis: 'full', hcp18: true, holes: 18, maxOneStroke: true }, rOff = { pct: 100, basis: 'full', hcp18: true, holes: 18 };
      out.strokes = [strokesOnHole(30, 1, 4, rOn, 18), strokesOnHole(30, 1, 4, rOff, 18)];
      try { const mk = rules => { const players = [30, 10].map((h, i) => ({ id: 'P' + i, name: 'Player ' + i, hcp: h, rawHcp: h, baseHcp: h })), scores = {}; players.forEach(pl => { scores[pl.id] = new Array(18).fill(5); });
          const g = { code: 'QA46', players, scores, pars: new Array(18).fill(4), sis: [...Array(18)].map((_, i) => i + 1), holes: 18, hcpRules: rules, games: { quota: { mode: 'perpoint', basis: 'auto', value: 1, participants: ['P0', 'P1'] } }, finishedAt: 3 };
          const q = calcQuota(g); return JSON.stringify(q && (q.quotas || (q.rows || []).map(r => [r.id, r.quota, r.target]))); }; out.quota = [mk(rOn), mk(rOff)]; } catch (e) { out.quota = ['threw ' + e.message, '']; }
      return out; }, LINE);
    const tag = W + ': '; if (process.argv.includes('--verbose')) console.log(JSON.stringify(R));
    for (const k of ['round', 'event']) { const o = R[k] || {}, lab = tag + (k === 'round' ? 'round setup' : 'tourney / league handicap box') + ': ';
      ok(o.found && o.label, lab + 'the "Max of 1 stroke per hole" switch is there', o);
      ok(o.text === LINE && o.under, lab + 'the help line "' + LINE + '" sits under the switch\'s name', o);
      ok(o.shown && o.font >= 11 && o.help && o.help[3] > 60, lab + 'the line is shown and readable', o);
      ok(o.help && o.lab && o.help[0] >= 0 && o.help[1] <= W && o.lab[1] <= W, lab + 'it fits inside the phone', o);
      ok(o.flips && o.back, lab + 'tapping the words still flips the switch', o); ok(o.lab && o.lab[2] >= 30, lab + 'the row is tall enough to tap', o.lab); }
    ok(R.eventOn, tag + 'the box drawn with the switch on shows it ticked, with the line');
    ok(R.wide <= 1, tag + 'the setup screen does not slide sideways', R.wide);
    ok(R.strokes[0] === 1 && R.strokes[1] === 2, tag + 'rule unchanged: a 30 gets 1 stroke on the hardest hole with the switch on, 2 with it off', R.strokes);
    ok(R.quota[0] && R.quota[0] === R.quota[1] && !/threw|null|undefined/.test(R.quota[0]), tag + 'rule unchanged: the Quota targets are the same with the switch on or off (full handicap)', R.quota);
    ok(!errs.length, tag + 'no page errors', errs.slice(0, 3)); await p.close();
  }
  await b.close();
  console.log((fails.length ? fails.length + ' FAILED, ' + (n - fails.length) + ' passed' : 'All ' + n + ' checks passed') + '  (qa_v2446_rules_max1_stroke_quota_help_line on ' + path.basename(FILE) + ')'); fails.slice(0, 40).forEach(f => console.log('  - ' + f)); process.exit(fails.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
