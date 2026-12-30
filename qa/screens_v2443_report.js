'use strict';
/* screens_v2443_report.js -- boils the crawler's JSON lines (qa_v2443_screens_crawl.js) down to a list a person can read.
   node qa/screens_v2443_report.js <out dir or .jsonl files...> [--json=file] [--kind=r1,dead,...] [--max=40]
   Groups every finding by (kind, which control) and lists the screens / sizes it was seen on. */
const fs = require('fs'), path = require('path');
const ALLOW = require('./mobile_allow.js');
const arg = n => { const a = process.argv.find(x => x.startsWith('--' + n + '=')); return a ? a.slice(n.length + 3) : ''; };
const files = []; process.argv.slice(2).filter(a => !a.startsWith('--')).forEach(a => { if (fs.statSync(a).isDirectory()) fs.readdirSync(a).filter(f => f.endsWith('.jsonl')).forEach(f => files.push(path.join(a, f))); else files.push(a); });
const G = {}; const cnt = { places: 0, failedPlaces: 0, audits: 0, clicks: 0, dead: 0, clickErr: 0, links: 0, skipped: 0, newScreens: 0, backOk: 0, backBad: 0, roots: 0 };
const placeNames = new Set(), sigs = new Set(); const perPlace = {};
const norm = w => String(w || '').replace(/#[\w-]*\d{3,}[\w-]*/g, '#N').replace(/\.(active|on|sel|selected|open|show|is-[\w-]+|cur|bg-gt-open)\b/g, '');
const add = (kind, key, ex) => { const k = kind + ' :: ' + key; const g = G[k] = G[k] || { kind, key, n: 0, where: new Set(), ex: [] }; g.n++; g.where.add(ex.at); if (g.ex.length < 3) g.ex.push(ex); (perPlace[ex.place] = perPlace[ex.place] || {})[kind] = ((perPlace[ex.place] || {})[kind] || 0) + 1; };
const PHONE = { small: 1, se: 1, main: 1, large: 1 };
const SMALL_OK = /ui-confirm-modal|ui-prompt|bnav-sheet|game-help-popover|bg-units-pop|toast|bdg-pop|bg-update|avatar-zoom|score-celebrate|fun-popup|roland|sip-chip|cap-reminder|gps-overlay/;   // menus, questions, popovers, splash art: not "pop-up sheets"
for (const f of files) {
  const tag = path.basename(f, '.jsonl');
  for (const line of fs.readFileSync(f, 'utf8').split('\n')) {
    if (!line) continue; let o; try { o = JSON.parse(line); } catch (e) { continue; }
    if (o.t === 'place') { if (o.failed) { cnt.failedPlaces++; add('could-not-reopen', o.name.split(' > ').slice(-1)[0], { place: o.name, at: tag + ' ' + o.name, detail: o.failed }); continue; } cnt.places++; placeNames.add(tag + '|' + o.name); if (o.sig) sigs.add(o.sig); if (o.depth === 0) cnt.roots++;
      if (o.opener) add(o.soft ? 'opener-threw(soft)' : 'opener-threw', o.name, { place: o.name, at: tag + ' ' + o.name, detail: o.opener });
      if (o.sheetExpected && !o.sig && o.depth === 0) add(o.soft ? 'sheet-did-not-open(soft)' : 'sheet-did-not-open', o.name, { place: o.name, at: tag + ' ' + o.name });
      (o.errs || []).forEach(e => add('error-on-open', e.slice(0, 110), { place: o.name, at: tag + ' ' + o.name, detail: e })); }
    else if (o.t === 'audit') {
      Object.keys(o.sizes).forEach(sz => { const r = o.sizes[sz]; cnt.audits++; const at = tag + ' ' + o.place + ' @' + sz; const ex = (x, extra) => Object.assign({ place: o.place, at, label: x.label, detail: x.detail, shot: r.shot }, extra || {});
        if (r.crash) { add('audit-crash', r.crash.slice(0, 80), { place: o.place, at }); return; }
        r.r1.forEach(x => add('r1 ' + x.kind + (PHONE[sz] ? '' : ' (' + sz + ')'), norm(x.where || x.detail), ex(x)));
        if (PHONE[sz] && !o.adminTool) r.r3.forEach(x => add('r3 small tap', norm(x.where), ex(x)));
        if (sz === 'land' && o.tier === 1) r.r3.forEach(x => add('r3 small tap (sideways, course screens)', norm(x.where), ex(x)));
        r.r5.forEach(x => add('r5 field under 16px', norm(x.where), ex(x)));
        r.r6.forEach(x => add('r6 ' + x.kind + (PHONE[sz] ? '' : ' (' + sz + ')'), norm(x.where), ex(x)));
        (r.r2 || []).forEach(x => { if (PHONE[sz]) add('r2 ' + x.kind, norm(x.where) + ' "' + (x.kind === 'text-overlaps-text' ? '' : (x.label || '').slice(0, 24)) + '"', ex(x)); });
        const x = r.x || {};
        if (PHONE[sz]) { (x.full || []).forEach(z => { if (!SMALL_OK.test(o.sig || '')) add(x.mfull ? 'pop-up marked full-screen is not' : 'pop-up not full screen', norm((o.sig || '').split(' | ')[0]), ex(z)); });
          (x.closeX || []).forEach(z => { if (!SMALL_OK.test(o.sig || '')) add('pop-up without a top-right X', norm((o.sig || '').split(' | ')[0]), ex(z)); }); }
        if (sz === 'main') (x.btnEmoji || []).forEach(z => add('button text starts with an emoji', (z.label || '').slice(0, 30), ex(z)));
        (x.blankX || []).forEach(z => add('button that shows nothing', norm(z.where), ex(z))); if (PHONE[sz]) (x.escape || []).forEach(z => add('text runs out of its tile', norm(z.where), ex(z)));
        if (sz === 'main') { (x.emoji || []).forEach(z => add('emoji leads a title / emoji-only button', (z.label || '').slice(0, 30), ex(z)));
          (x.bet || []).forEach(z => add('betting word', (z.detail || '') + ' :: ' + (z.label || '').slice(0, 50), ex(z)));
          (x.nest || []).forEach(z => add('button inside a button', norm(z.where), ex(z)));
          (x.raw || []).forEach(z => add('raw value on screen', z.label, ex(z)));
          (x.dupId || []).forEach(z => add('two overlays with one id', z.label, ex(z)));
          (x.eng || []).forEach(z => add('english in another language', (z.label || '').slice(0, 60), ex(z))); }
      });
      (o.contrastDark || []).forEach(x => add('dark: low contrast', norm(x.where), { place: o.place, at: tag + ' ' + o.place, label: x.label, detail: x.detail, shot: o.darkShot }));
      (o.contrastLight || []).forEach(x => add('light: low contrast', norm(x.where), { place: o.place, at: tag + ' ' + o.place, label: x.label, detail: x.detail }));
      if (o.kb) (o.kb.bad || []).forEach(x => add('field hidden by the keyboard', norm(x.where), { place: o.place, at: tag + ' ' + o.place, label: x.label, detail: x.detail, shot: o.kbShot }));
    } else if (o.t === 'click') {
      if (o.link) { cnt.links++; continue; } if (o.skipped) { cnt.skipped++; add('tap skipped: ' + o.skipped, o.coveredBy ? norm(o.where) : (o.label || '').slice(0, 40), { place: o.place, at: tag + ' ' + o.place, label: o.label, detail: o.coveredBy ? 'under ' + o.coveredBy : '' }); continue; }
      cnt.clicks++; const at = tag + ' ' + o.place; const ex = { place: o.place, at, label: o.label, detail: o.on || o.where, shot: o.shot };
      if (o.dead) { cnt.dead++; add(o.sel ? 'dead button (already selected: fine)' : 'dead button', norm(o.where) + ' "' + (o.label || '').slice(0, 30) + '"', ex); }
      if (o.errs && o.errs.length) { cnt.clickErr++; o.errs.forEach(e => add('error after a tap', e.slice(0, 120), Object.assign({}, ex, { detail: e + '  <- ' + o.label }))); }
      if (o.covered) add('button covered by something', norm(o.where), Object.assign({}, ex, { detail: 'under ' + o.covered }));
      if (o.newScreen) cnt.newScreens++;
      if (o.back) { if (o.back === 'ok') cnt.backOk++; else { cnt.backBad++; add('Back: ' + o.back.replace(/\(.*/, ''), norm((o.to || '').split(' | ')[0]), Object.assign({}, ex, { detail: o.back + ' after "' + o.label + '" -> ' + o.to })); } }
      if (o.navigated) add('tap took the page away', norm(o.where), ex);
      if (o.dialog) add('browser alert / confirm used', String(o.dialog[1] || '').slice(0, 60), ex);
    } else if (o.t === 'note') add('note', (o.msg || '').slice(0, 90), { place: o.place || '', at: tag + ' ' + (o.place || '') });
  }
}
const only = arg('kind') ? arg('kind').split(',') : null; const max = +(arg('max') || 40);
const groups = Object.values(G).filter(g => !only || only.some(k => g.kind.includes(k))).sort((a, b) => a.kind < b.kind ? -1 : a.kind > b.kind ? 1 : b.where.size - a.where.size);
console.log('files: ' + files.length + '   screens visited: ' + cnt.places + ' (' + sigs.size + ' distinct sheets, ' + cnt.roots + ' listed + ' + (cnt.places - cnt.roots) + ' found by tapping)   measurements: ' + cnt.audits + '   taps: ' + cnt.clicks + ' (dead ' + cnt.dead + ', with errors ' + cnt.clickErr + ', links ' + cnt.links + ', skipped ' + cnt.skipped + ')   Back checks: ' + cnt.backOk + ' ok / ' + cnt.backBad + ' not');
let lastKind = '';
for (const g of groups) { if (g.kind !== lastKind) { const n = groups.filter(x => x.kind === g.kind); console.log('\n=== ' + g.kind + '  (' + n.length + ' different, ' + n.reduce((a, x) => a + x.where.size, 0) + ' sightings)'); lastKind = g.kind; g._i = 0; }
  const i = groups.filter(x => x.kind === g.kind).indexOf(g); if (i >= max) { if (i === max) console.log('   ... more'); continue; }
  const e = g.ex[0]; console.log('  - ' + g.key + '\n      x' + g.where.size + '  e.g. [' + [...g.where].slice(0, 3).join(' ; ') + ']' + (e.label ? '  "' + String(e.label).slice(0, 40) + '"' : '') + (e.detail ? '  (' + String(e.detail).slice(0, 150) + ')' : '') + (e.shot ? '  shot:' + e.shot : '')); }
if (arg('json')) fs.writeFileSync(arg('json'), JSON.stringify({ cnt, groups: groups.map(g => ({ kind: g.kind, key: g.key, n: g.where.size, where: [...g.where].slice(0, 12), ex: g.ex })) }));
