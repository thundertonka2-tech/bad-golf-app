// qa_v2263_chat_five_day_rule.js -- Tyler 12/12: tournament chat gets "the same rule" as the message board:
// messages older than 5 days are removed. Server side = migrations/04 (bg_t2chat_prune, nightly). App side, here:
//  * the tournament chat shows only the last 5 days (a message with no time stays, like the board) <- red on the base
//  * it shows that on open, after a live update and after you send; an all-old chat reads "No messages yet"
//  * the phone never deletes on save: posting keeps every stored message, so the "already announced" records
//    (bird:/lp:/ctp:/lead: ids) of an event in progress survive and a repeat announcement is still ignored
//  * a phone that read the chat just before the nightly clean-up cannot write the old messages back
//  * the clean-up itself fires no notification; a new post after it still does
//  * a round REOPENED more than 5 days after it was played does not announce its old birdies again     <- red on the base
//    (typed chat still goes; a live round and a round reopened inside 5 days announce as before)
//  * league chat (same rows, its own feed) is not changed
//   node qa_v2263_chat_five_day_rule.js golf-app.html
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html');
  const b = await chromium.launch(); const fails = []; let n = 0;
  const ok = (c, name, d) => { n++; if (!c) fails.push(name + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 500) : '')); };
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }); await ctx.route(/supabase\.co/, r => r.abort());
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
  await p.goto('file://' + FILE); await p.waitForTimeout(2300);
  await p.addStyleTag({ content: '#edit-name-modal,#auth-modal{display:none!important}' });
  const R = await p.evaluate(async () => {
    const now = Date.now(), D = 86400000, wait = ms => new Promise(r => setTimeout(r, ms));
    const out = {};
    // ---- a stand-in server: the games table with the app's compare-and-swap semantics + live updates ----
    const ROWS = {}, subs = []; let tick = 0, hook = null; const writes = [];
    const iso = () => new Date(Date.now() + (++tick)).toISOString();
    const fire = code => subs.filter(s => s.filter === 'code=eq.' + code).forEach(s => { try { s.cb({ new: { code: code, data: JSON.parse(JSON.stringify(ROWS[code].data)) } }); } catch (e) {} });
    const put = (code, data) => { ROWS[code] = { data: data, updated_at: iso() }; };
    const serverPrune = code => { ROWS[code] = { data: ROWS[code].data.filter(m => !(m.ts > 0 && m.ts < Date.now() - 5 * D)), updated_at: iso() }; fire(code); };
    const run = st => {
      if (st.table !== 'games') return { data: null, error: { message: 'offline' } };
      const code = st.filt.code;
      if (!st.op) { const r = ROWS[code]; return { data: r ? { data: JSON.parse(JSON.stringify(r.data)), updated_at: r.updated_at } : null, error: null }; }
      if (hook) { const h = hook; hook = null; h(); }
      if (st.op === 'insert') { const c = st.payload.code; if (ROWS[c]) return { data: null, error: { message: 'duplicate key' } }; ROWS[c] = { data: st.payload.data, updated_at: st.payload.updated_at }; writes.push(c); fire(c); return { data: null, error: null }; }
      if (st.op === 'update') { const r = ROWS[code]; if (!r || (('updated_at' in st.filt) && r.updated_at !== st.filt.updated_at)) return { data: [], error: null };
        r.data = st.payload.data; r.updated_at = st.payload.updated_at; writes.push(code); fire(code); return { data: [{ code: code }], error: null }; }
      if (st.op === 'upsert') { const c = st.payload.code; ROWS[c] = { data: st.payload.data, updated_at: st.payload.updated_at }; writes.push(c); fire(c); return { data: null, error: null }; }
      return { data: null, error: { message: 'unsupported' } };
    };
    const from = table => { const st = { table: table, op: null, filt: {}, payload: null };
      const q = { select() { return q; }, eq(k, v) { st.filt[k] = v; return q; }, maybeSingle() { return q; }, limit() { return q; }, order() { return q; }, in() { return q; },
        insert(pl) { st.op = 'insert'; st.payload = pl; return q; }, update(pl) { st.op = 'update'; st.payload = pl; return q; }, upsert(pl) { st.op = 'upsert'; st.payload = pl; return q; },
        then(f, r) { return Promise.resolve().then(() => run(st)).then(f, r); } };
      return q; };
    supa = { from: from, rpc: () => Promise.resolve({ data: null, error: { message: 'offline' } }),
      channel: () => { const ch = { on(ev, opts, cb) { subs.push({ filter: opts && opts.filter, cb: cb, ch: ch }); return ch; }, subscribe() { return ch; } }; return ch; },
      removeChannel: ch => { for (let i = subs.length - 1; i >= 0; i--) if (subs[i].ch === ch) subs.splice(i, 1); },
      auth: { getSession: async () => ({ data: { session: null } }) } };
    _authUser = { id: 'u-me', email: 'tyler@x.com' }; getMeName = async () => 'Tyler OConnor';
    try { t2CanManage = () => false; } catch (e) {}
    const sys = (id, ts, body, extra) => Object.assign({ id: id, ts: ts, kind: 'system', event: 'birdie', body: body }, extra || {});
    const chat = (id, ts, body) => ({ id: id, ts: ts, kind: 'chat', author: 'Kevin Wells', body: body });
    const feedTxt = tid => [...document.querySelectorAll('#t2chat-feed-' + tid + ' > div')].map(d => { const k = d.querySelector('[data-noi18n]'); return (k ? k.textContent : d.textContent).trim(); });
    const host = tid => document.body.insertAdjacentHTML('beforeend', '<div class="t2chat-host" id="t2chat-host-' + tid + '" style="display:none"></div>');

    // ---- 1. the feed shows the last 5 days ----
    put('t2chat-T1', [
      sys('bird:R1|3|p1', now - 9 * D, 'OLD birdie 9d', { code: 'R1', who: 'Kevin Wells' }),
      chat('c-old', now - 8 * D, 'OLD chat 8d'),
      chat('c-edge-out', now - 5 * D - 120000, 'OLD 5d 2m'),
      chat('c-edge-in', now - 5 * D + 60000, 'NEW 4d 23h 59m'),
      sys('bird:R2|7|p2', now - 3600000, 'NEW birdie 1h', { code: 'R2' }),
      chat('c-new', now - 600000, 'NEW chat 10m'),
      { id: 'c-notime', kind: 'chat', author: 'Legacy', body: 'NOTIME legacy' }
    ]);
    host('T1'); await t2ChatToggle('T1', { id: 'T1' }); await wait(60);
    out.open = feedTxt('T1');
    // a live update from another phone repaints with the same rule
    ROWS['t2chat-T1'].data.push(chat('c-live', Date.now(), 'NEW live update')); ROWS['t2chat-T1'].updated_at = iso(); fire('t2chat-T1'); await wait(40);
    out.live = feedTxt('T1');
    // typing a message: it shows, the old ones stay hidden, and NOTHING stored is dropped by the save
    const before = ROWS['t2chat-T1'].data.length;
    document.getElementById('t2chat-inp-T1').value = 'NEW typed by me'; document.getElementById('t2chat-send-T1').click(); await wait(250);
    out.sent = feedTxt('T1'); out.storedBefore = before; out.storedAfter = ROWS['t2chat-T1'].data.length;
    out.oldStillStored = ROWS['t2chat-T1'].data.filter(m => /^OLD/.test(m.body)).length;
    // the "already announced" record still works: a second phone announcing the same old birdie is ignored
    const r5 = await t2ChatPost('T1', { id: 'bird:R1|3|p1', code: 'R1', kind: 'system', event: 'birdie', body: 'REPEAT of the 9d birdie' });
    out.repeat = { ret: r5, stored: ROWS['t2chat-T1'].data.length, hasRepeat: ROWS['t2chat-T1'].data.some(m => /REPEAT/.test(m.body)) };
    await t2ChatToggle('T1', { id: 'T1' });   // close

    // ---- 2. an all-old chat reads as empty ----
    put('t2chat-T2', [sys('bird:Z|1|p1', now - 20 * D, 'OLD a'), chat('z2', now - 19 * D, 'OLD b')]);
    host('T2'); await t2ChatToggle('T2', { id: 'T2' }); await wait(60);
    out.emptyTxt = (document.getElementById('t2chat-feed-T2').textContent || '').trim(); out.emptyRows = feedTxt('T2').filter(t => /OLD/.test(t)).length;
    await t2ChatToggle('T2', { id: 'T2' });

    // ---- 3. a phone that read the chat just before the nightly clean-up cannot write the old messages back ----
    put('t2chat-T3', Array.from({ length: 400 }, (_, i) => sys('bird:Q|' + i + '|p1', now - 30 * D + i, 'OLD ' + i)));
    hook = () => serverPrune('t2chat-T3');                 // the server job lands between this phone's read and its save
    const r3 = await t2ChatPost('T3', { author: 'Tyler OConnor', body: 'NEW after clean-up', kind: 'chat' });
    out.race = { ret: r3, stored: ROWS['t2chat-T3'].data.length, bodies: ROWS['t2chat-T3'].data.map(m => m.body).slice(0, 3) };

    // ---- 4. notifications: the clean-up fires nothing; a new post after it still does ----
    const shown = []; bgTourneyNotify = (body, m) => { shown.push((m && m.id) || body); }; try { window.bgTourneyNotify = bgTourneyNotify; } catch (e) {}
    try { bgGetT2Notif = () => true; } catch (e) {}
    put('t2chat-T4', [sys('bird:N|1|p9', now - 7 * D, 'OLD n1', { who: 'Josh Varnado' }), sys('lead:1:0:josh varnado', now - 7 * D + 5, 'OLD lead', { event: 'lead', day: 1, leader: 'josh varnado' }), sys('bird:N|9|p9', now - 3600000, 'NEW n9', { who: 'Josh Varnado' })]);
    await t2NotifSubscribe('T4'); await wait(30);
    serverPrune('t2chat-T4'); await wait(80);
    out.notifAfterPrune = shown.slice();
    ROWS['t2chat-T4'].data.push(sys('bird:N|12|p9', Date.now(), 'NEW n12', { who: 'Josh Varnado' })); ROWS['t2chat-T4'].updated_at = iso(); fire('t2chat-T4'); await wait(120);
    out.notifAfterPost = shown.slice();
    try { t2NotifUnsubscribe(); } catch (e) {}

    // ---- 5. a round reopened 5+ days later does not announce its old birdies again ----
    const round = (code, tid, extra) => Object.assign({ code: code, course: 'Buffalo Creek Golf Club', t2: { tournamentId: tid, day: 1 }, pars: [4, 4, 3, 5, 4, 4, 3, 5, 4, 4, 4, 3, 5, 4, 4, 3, 5, 4],
      players: [{ id: 'p1', name: 'Kevin Wells' }, { id: 'p2', name: 'Tyler OConnor' }], scores: { p1: [3, 4, 3], p2: [4, 4, 3] } }, extra || {});
    const tryRound = async (g, tid) => { put('t2chat-' + tid, []); try { _t2ChatBirdieKeys.clear(); } catch (e) {} state.game = g; state.viewOnlyMode = false;
      bgT2PostHoleBirdies(g, 1); await wait(200); return ROWS['t2chat-' + tid].data.map(m => m.id); };
    out.reopenedOld = await tryRound(round('OLD1', 'T5', { createdAt: now - 9 * D, firstScoreAt: now - 9 * D + 600000, reopenedAt: now - 60000 }), 'T5');
    const lp = await t2ChatPost('T5', { id: 'lp:OLD1|lp|p1|30|6', code: 'OLD1', kind: 'system', event: 'longputt', body: 'putt' });
    const typed = await t2ChatPost('T5', { author: 'Tyler OConnor', body: 'fixing a score', kind: 'chat' });
    out.reopenedOldMore = { lp: lp, typed: typed, stored: ROWS['t2chat-T5'].data.map(m => m.kind) };
    out.liveRound = await tryRound(round('LIVE1', 'T6', { createdAt: now - 3600000, firstScoreAt: now - 3000000 }), 'T6');
    out.reopenedRecent = await tryRound(round('REC1', 'T7', { createdAt: now - 2 * D, firstScoreAt: now - 2 * D, reopenedAt: now - 60000 }), 'T7');
    out.oldNotReopened = await tryRound(round('SLOW1', 'T8', { createdAt: now - 9 * D, firstScoreAt: now - 9 * D }), 'T8');
    state.game = null;

    // ---- 6. league chat keeps its own feed, unchanged ----
    document.body.insertAdjacentHTML('beforeend', '<div id="lgchat-feed-S1"></div>');
    try { lgChatFeed('S1', [chat('l1', now - 40 * D, 'LEAGUE old')]); out.league = document.getElementById('lgchat-feed-S1').textContent; } catch (e) { out.league = 'ERR ' + e.message; }

    out.helper = (typeof t2ChatFresh === 'function') ? t2ChatFresh([null, { ts: 0, body: 'a' }, { body: 'b' }, { ts: now - 6 * D, body: 'c' }, { ts: String(now - 1000), body: 'd' }]).map(m => m.body).join('') : null;
    out.ttl = (typeof T2CHAT_TTL_MS !== 'undefined' && typeof BOARD_TTL_MS !== 'undefined') ? [T2CHAT_TTL_MS, BOARD_TTL_MS] : null;
    return out;
  });
  const has = (a, re) => a.some(t => re.test(t));
  ok(R.open.length === 4 && !has(R.open, /^OLD/) && has(R.open, /NEW 4d 23h 59m/) && has(R.open, /NEW birdie 1h/) && has(R.open, /NEW chat 10m/) && has(R.open, /NOTIME/),
    'opening the chat shows only the last 5 days (3 older messages hidden; 1 minute inside 5 days and the one with no time stay)', R.open);
  ok(R.live.length === 5 && !has(R.live, /^OLD/) && has(R.live, /NEW live update/), 'a live update repaints with the same rule', R.live);
  ok(R.sent.length === 6 && !has(R.sent, /^OLD/) && has(R.sent, /NEW typed by me/), 'after sending, your message shows and the old ones stay hidden', R.sent);
  ok(R.storedAfter === R.storedBefore + 1 && R.oldStillStored === 3, 'sending drops nothing that is stored (the server is the only one that deletes)', { before: R.storedBefore, after: R.storedAfter, old: R.oldStillStored });
  ok(R.repeat.ret === true && R.repeat.stored === R.storedAfter && !R.repeat.hasRepeat, 'a repeat of an already-announced birdie (same id, hidden but stored) is still ignored', R.repeat);
  ok(/No messages yet/.test(R.emptyTxt) && R.emptyRows === 0, 'a chat with only old messages reads "No messages yet" (existing wording)', { txt: R.emptyTxt, rows: R.emptyRows });
  ok(R.race.ret === true && R.race.stored === 1 && /NEW after clean-up/.test(R.race.bodies[0]), 'a phone that read 400 old messages just before the clean-up saves ONLY its new message (no 400 come back)', R.race);
  ok(R.notifAfterPrune.length === 0, 'the nightly clean-up fires no notification on a phone in the event', R.notifAfterPrune);
  ok(R.notifAfterPost.length === 1 && R.notifAfterPost[0] === 'bird:N|12|p9', 'a new birdie after the clean-up still notifies, once', R.notifAfterPost);
  ok(R.reopenedOld.length === 0, 'a round reopened 9 days after it was played does NOT announce its old birdie again', R.reopenedOld);
  ok(R.reopenedOldMore.lp === false && R.reopenedOldMore.typed === true && R.reopenedOldMore.stored.join() === 'chat', '...nor its long putt; a typed message from that phone still goes', R.reopenedOldMore);
  ok(R.liveRound.length === 1 && /^bird:LIVE1\|1\|p1$/.test(R.liveRound[0]), 'a round being played today announces its birdie as before', R.liveRound);
  ok(R.reopenedRecent.length === 1, 'a round reopened inside 5 days announces as before', R.reopenedRecent);
  ok(R.oldNotReopened.length === 1, 'an old round that was never reopened (still open) announces as before (the server keeps its records)', R.oldNotReopened);
  ok(/LEAGUE old/.test(R.league || ''), 'league chat is not changed (its own feed still shows an old message)', R.league);
  ok(R.helper === 'abd', 'the 5-day test keeps a message with no time and drops only timed ones older than 5 days', R.helper);
  ok(R.ttl && R.ttl[0] === R.ttl[1] && R.ttl[0] === 5 * 86400000, 'tournament chat and message board use the same 5 days', R.ttl);
  ok(errs.length === 0, 'no page errors', errs);
  await b.close();
  console.log((fails.length ? 'FAIL ' : 'PASS ') + (n - fails.length) + '/' + n + '  qa_v2263_chat_five_day_rule');
  fails.forEach(f => console.log('  x ' + f)); process.exit(fails.length ? 1 : 0);
})().catch(e => { console.error('TEST ERROR', e); process.exit(2); });
