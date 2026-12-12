// qa/qa_v2260_code_board_prune_no_rewrite.js -- v2260 QA (code): the message board hides a thread once its last activity
// (the post or its newest reply) is 5 days old (v2204). Checks, with the phone on Chicago time:
//  * only expired threads are hidden -- a thread 1 minute inside the 5 days stays, a 9-day-old post with a reply from
//    yesterday stays, a thread with no timestamp stays, replies of kept threads are untouched; clock changes (DST) do
//    not move the cut-off
//  * opening Home does NOT re-upload the whole board just because an expired thread exists (that write could never
//    remove anything -- the save unions with the cloud copy -- it only woke every other phone)   <- red before v2260
//  * a real Delete still saves, with its delete stamp, and takes only that thread
//   node qa/qa_v2260_code_board_prune_no_rewrite.js golf-app.html
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html');
  const b = await chromium.launch(); const fails = []; let n = 0;
  const ok = (c, name, d) => { n++; if (!c) fails.push(name + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 600) : '')); };
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, timezoneId: 'America/Chicago' }); await ctx.route(/supabase\.co/, r => r.abort());
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
  await p.goto('file://' + FILE); await p.waitForTimeout(2300); await p.addStyleTag({ content: '#edit-name-modal,#auth-modal{display:none!important}' });
  const R = await p.evaluate(async () => {
    const W = ms => new Promise(r => setTimeout(r, ms));
    const MIN = 60000, H = 60 * MIN, D = 24 * H, now = Date.now();
    const mkBoard = (t) => ({ msgs: [
      { id: 'fresh', name: 'Kevin Smith', text: 'fresh', at: t - H, replies: [{ id: 'fresh-r1', name: 'Rolo', text: 'r', at: t - 30 * MIN }] },
      { id: 'old-live', name: 'Kevin Smith', text: 'old post, new reply', at: t - 9 * D, replies: [{ id: 'old-live-r1', name: 'Rolo', text: 'old', at: t - 8 * D }, { id: 'old-live-r2', name: 'Rolo', text: 'yesterday', at: t - D }] },
      { id: 'inside', name: 'Kevin Smith', text: '1 min inside', at: t - 5 * D + MIN, replies: [] },
      { id: 'outside', name: 'Kevin Smith', text: '2 min outside', at: t - 5 * D - 2 * MIN, replies: [] },
      { id: 'dead', name: 'Kevin Smith', text: '6 days', at: t - 6 * D, replies: [{ id: 'dead-r1', name: 'Rolo', text: 'r', at: t - 6 * D + H }] },
      { id: 'nostamp', name: 'Kevin Smith', text: 'legacy, no time', replies: [] },
    ], deleted: { gone1: t - D } });
    let cloud = mkBoard(now); const writes = [];
    readSharedSingleton = async (k) => (k === KEY_CREW_BOARD ? JSON.stringify(cloud) : null);
    writeSharedSingleton = async (k, v) => { if (k === KEY_CREW_BOARD) writes.push(JSON.parse(v)); return true; };
    const out = {};
    _boardPurgedAt = 0;
    const a = await loadCrewBoard(); await W(150);
    out.ids1 = a.map(m => m.id).sort(); out.replies = (a.find(m => m.id === 'old-live') || {}).replies.map(r => r.id); out.writesAfterLoad = writes.length;
    _boardPurgedAt = 0; await loadCrewBoard(); await renderHomeBoard(); await W(200);
    _boardPurgedAt = 0; await renderHomeBoard(); await W(200);
    out.writesAfter3 = writes.length;
    // a real delete still writes, with the stamp, and takes only that thread
    const before = (await loadCrewBoard()).slice(); const w0 = writes.length;
    await saveCrewBoard(before.filter(m => m.id !== 'inside'), ['inside']); await W(100);
    const w = writes[writes.length - 1] || {};
    out.delWrote = writes.length - w0; out.delIds = (w.msgs || []).map(m => m.id).sort(); out.delStamp = !!(w.deleted && w.deleted.inside); out.keptOldStamp = !!(w.deleted && w.deleted.gone1);
    // the cut-off is plain elapsed time: pin "now" just after each 2026 clock change in Chicago and around midnight
    const _dn = Date.now; out.dst = {};
    for (const [label, iso] of [['spring forward', '2026-03-08T09:30:00Z'], ['fall back', '2026-11-01T08:30:00Z'], ['midnight Chicago', '2026-12-12T06:00:30Z'], ['new year', '2027-01-01T06:00:30Z']]) {
      const t = new Date(iso).getTime(); Date.now = () => t;
      try { out.dst[label] = _boardPrune(mkBoard(t).msgs).map(m => m.id).sort().join(','); } finally { Date.now = _dn; }
    }
    return out;
  });
  const KEEP = ['fresh', 'inside', 'nostamp', 'old-live'];
  ok(JSON.stringify(R.ids1) === JSON.stringify(KEEP), 'only the two expired threads are hidden (inside / reply-refreshed / no-timestamp threads stay)', R.ids1);
  ok(JSON.stringify(R.replies) === JSON.stringify(['old-live-r1', 'old-live-r2']), 'replies of a kept thread are untouched', R.replies);
  ok(R.writesAfterLoad === 0 && R.writesAfter3 === 0, 'hiding expired threads does not re-upload the board (no save on load / on Home repaint)', { afterLoad: R.writesAfterLoad, after3: R.writesAfter3 });
  ok(R.delWrote === 1 && R.delStamp && R.keptOldStamp && JSON.stringify(R.delIds) === JSON.stringify(['fresh', 'nostamp', 'old-live']), 'a real Delete still saves once, stamped, and removes only that thread', R);
  Object.keys(R.dst).forEach(k => ok(R.dst[k] === KEEP.join(','), 'same 5-day cut-off right after: ' + k, R.dst[k]));
  ok(!errs.length, 'no page errors', errs);
  await b.close();
  console.log((fails.length ? 'FAIL' : 'PASS') + '  qa_v2260_code_board_prune_no_rewrite ' + (n - fails.length) + '/' + n); fails.forEach(f => console.log('  x ' + f));
  process.exit(fails.length ? 1 : 0);
})();
