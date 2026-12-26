// qa_v2414_delete_team_message.js -- a "From the Bad Golf team" conversation can be deleted from the player's Messages: asks first, a failed save keeps it, a newer team reply brings it back.
const run = dark => async ({ page, ev, ok, tag, shot }) => {
  await ev(async d => { document.documentElement.setAttribute('data-theme', d ? 'dark' : 'light');
    const now = Date.now(); window.__row = { id: 77, message: 'Logo request:\nA snowman', created_at: new Date(now - 9e6).toISOString(), replied_at: new Date(now).toISOString(), user_hidden_to: null, replies: [{ at: now - 5000, by_name: 'Pat Nash', text: 'Sure thing, check the avatars.' }] };
    window.__rpc = []; window.__down = 1; const rpc = supa.rpc.bind(supa);
    supa.rpc = (n, a) => { if (n !== 'bg_feedback_user_hide') return rpc(n, a); __rpc.push(a); if (window.__down) return Promise.resolve({ error: { message: 'x' } }); return Promise.resolve({ data: true }); };
    _bgInboxBusy = true; await W(1500); _bgInboxItems = [{ kind: 'fb-reply', unread: true, at: now, title: 'The Bad Golf team replied to your message', sub: 'Sure', act: 'fbthread', fbRow: __row }, { kind: 'board', unread: false, at: 1, title: 'Lee replied to your post', sub: 'x' }];
    bgFbShowThread(__row); await W(400); }, dark);
  const g = await page.evaluate(() => { const b = document.querySelector('.fbt-del'), r = b.getBoundingClientRect(), h = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return { h: r.height, l: r.left, r: r.right, b: r.bottom, vh: innerHeight, vw: innerWidth, hit: h === b || b.contains(h), t: b.textContent }; });
  ok(g.h >= 44 && g.l >= 0 && g.r <= g.vw && g.hit && g.t === 'Delete message', tag + ': the Delete button shows and can be pressed', g); await shot('del_' + (dark ? 'dark' : 'light') + '.jpg');
  const open = () => page.evaluate(() => !!document.querySelector('.fbt-del'));
  await page.tap('.fbt-del'); await page.waitForTimeout(500); await shot('del_ask_' + (dark ? 'dark' : 'light') + '.jpg');
  await page.tap('#ui-confirm-cancel'); await page.waitForTimeout(400);
  ok(await open() && await page.evaluate(() => !__rpc.length), tag + ': Cancel keeps it');
  await page.waitForTimeout(1200); await page.tap('.fbt-del'); await page.waitForTimeout(400); await page.tap('#ui-confirm-ok'); await page.waitForTimeout(600);
  ok(await open() && await page.evaluate(() => __rpc.length === 1 && _bgInboxItems.length === 2 && !document.querySelector('.fbt-del').disabled), tag + ': no signal: it stays, and can be tried again');
  await page.evaluate(() => { window.__down = 0; }); await page.waitForTimeout(1200); await page.tap('.fbt-del'); await page.waitForTimeout(400); await page.tap('#ui-confirm-ok'); await page.waitForTimeout(600);
  ok(!(await open()) && await page.evaluate(() => __rpc[1].p_id === 77 && __rpc[1].p_through === __row.replies[0].at && _bgInboxItems.length === 1 && _bgInboxItems[0].kind === 'board'), tag + ': deleted: window closes, only that row goes');
  const c = await ev(async () => { const from = supa.from.bind(supa); const u = _authUser; if (!u) _authUser = { id: 'u1' };
    supa.from = t => { if (t !== 'feedback') return from(t); const q = { then: (a, b) => Promise.resolve({ data: [__row], error: null }).then(a, b) }; ['select', 'eq', 'not', 'order', 'limit', 'is', 'in', 'gte'].forEach(k => q[k] = () => q); return q; };
    const n = async () => (await bgCollectInbox()).filter(x => x.kind === 'fb-reply').length; const o = {};
    o.stale = await n(); _bgFbHiddenTo = {}; o.shown = await n(); __row.user_hidden_to = __row.replies[0].at; o.saved = await n(); __row.replies.push({ at: Date.now(), by_name: 'Pat Nash', text: 'One more thing' }); o.newer = await n(); return o; });
  ok(c.stale === 0 && c.shown === 1 && c.saved === 0 && c.newer === 1, tag + ': stays gone after a reload, a new reply from the team brings it back', c);
};
require('./_t.js')('qa_v2414_delete_team_message', [{ vp: 'small', run: run(true) }, { vp: 'main', run: run(false) }]);
