'use strict';
/* qa_v2443_screens_crawl.js -- overnight full test (v2443): EVERY screen and EVERY button, on a phone.
   node qa/qa_v2443_screens_crawl.js <golf-app.html> --out=<dir> [--tag=name] [--only=regex] [--part=1/3] [--depth=2]
        [--role=admin|organizer|player|spectator] [--lang=es|ko|ja|zh] [--dark] [--signedout] [--demo] [--noclick] [--noaudit]
        [--sizes=main,small,...] [--resume] [--shotall] [--set=base|extra|new|all] [--noseed] [--auditfrom=1]
   --retry=<earlier jsonl> (v2484): only the buttons that run skipped, each on a freshly opened screen.
   Writes <out>/<tag>.jsonl (one line per screen / measurement / tap) and screenshots of anything wrong to <out>/shots.
   Summarise with qa/screens_v2443_report.js. See screens_v2443_lib.js for what is measured. */
const path = require('path');
const X = require('./screens_v2443_lib.js');
const arg = n => { const a = process.argv.find(x => x.startsWith('--' + n + '=')); return a ? a.slice(n.length + 3) : ''; }; const flag = n => process.argv.includes('--' + n);
(async () => {
  const file = path.resolve(process.argv[2] || 'golf-app.html');
  let extra = []; try { extra = require('./mobile_surfaces_v2443.js'); } catch (e) { if (!/Cannot find module/.test(String(e))) throw e; }
  let nu = {}; try { nu = require('./mobile_surfaces_v2477.js'); } catch (e) { if (!/Cannot find module/.test(String(e))) throw e; }   // v2477: the v2444-v2476 screens on two played tourneys
  const set = arg('set') || 'all'; const role = arg('role') || 'admin';
  let roots = [];
  if (flag('signedout') || flag('demo')) roots = (extra.SIGNED_OUT || []);
  else if (role === 'spectator') roots = (extra.SPECTATOR || []);
  else { if (set !== 'extra' && set !== 'new') roots = roots.concat(X.BASE.SURFACES); if (set !== 'base' && set !== 'new') roots = roots.concat(extra.SURFACES || []); if (set === 'new' || set === 'all') roots = roots.concat(nu.SURFACES || []); }
  const tag = arg('tag') || [role, arg('lang') || 'en', flag('dark') ? 'dark' : 'light', flag('signedout') ? 'out' : '', flag('demo') ? 'demo' : ''].filter(Boolean).join('-');
  const stats = await X.crawl({ file, out: path.resolve(arg('out') || 'screens_out'), tag, roots, only: arg('only'), part: arg('part'), depth: arg('depth') ? +arg('depth') : 2, clickDepth: arg('clickdepth') ? +arg('clickdepth') : 1,
    noClick: flag('noclick'), noAudit: flag('noaudit'), auditFrom: arg('auditfrom') ? +arg('auditfrom') : 0, breadth: flag('breadth'), retry: arg('retry') ? path.resolve(arg('retry')) : '', resume: flag('resume'), shotAll: flag('shotall'), sizes: arg('sizes') ? arg('sizes').split(',') : null,
    pre: X.BASE.PRE + (extra.PRE || '') + (nu.PRE || ''), afterBoot: extra.AFTER_BOOT || null, query: flag('demo') ? '?demo=1' : '',
    page: { seed: flag('noseed') ? '' : nu.SEED, role, lang: arg('lang') || 'en', dark: flag('dark'), signedOut: flag('signedout') || flag('demo'), demo: flag('demo'), cb: flag('cb'), insets: flag('insets') } });
  console.log(tag + ': ' + JSON.stringify(stats));
})().catch(e => { console.error('crawl failed', e); process.exit(2); });
