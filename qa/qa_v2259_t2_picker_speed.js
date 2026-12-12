// qa/qa_v2259_t2_picker_speed.js -- Tyler 12/11: "I added players to a new tournament I created. It took a while for the players
// list to display completely and seemed laggy." Tournament "Add players" picker with a ~250-account field:
//   * the Friends tab paints friends at once (remembered friend set), never "everyone, then shrinks"
//   * accounts on this phone paint at once; the handicap refresh no longer holds them back
//   * a long list draws its first screenful first, the rest a beat later; network pieces repaint once
//   * a save made while the handicap refresh is still running waits for it (no stale number into the event)
//   node qa/qa_v2259_t2_picker_speed.js golf-app.html
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html');
  const b = await chromium.launch(); const fails = []; let n = 0;
  const ok = (c, name, d) => { n++; if (!c) fails.push(name + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 500) : '')); };
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }); await ctx.route(/supabase\.co/, r => r.abort());
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
  await p.goto('file://' + FILE); await p.waitForTimeout(2300); await p.addStyleTag({ content: '#edit-name-modal,#auth-modal{display:none!important}' });
  const R = await p.evaluate(async () => {
    const sleep = (ms) => new Promise(r => setTimeout(r, ms));
    const L = (i) => 'abcdefghijklmnopqrstuvwxyz'[Math.floor(i / 26) % 26] + 'abcdefghijklmnopqrstuvwxyz'[i % 26];
    const NM = (i) => 'Golfer' + L(i) + ' Test';
    const profs = []; for (let i = 0; i < 250; i++) profs.push({ id: 'u' + i, my_player: NM(i), hcp_index: 10 });
    window._rosterAllProfiles = profs; window._rosterAllProfilesAt = Date.now();
    window._rosterFriendSet = null;
    localStorage.setItem('golf:friend-set-cache', JSON.stringify([NM(1), NM(2), NM(3)].map(x => normalizeNameSegment(x))));
    localStorage.setItem('golf:roster-pick-filter', 'friends'); window._rosterPickFilter = 'friends';
    // slow network pieces
    let friendCalls = 0; bgRosterFriendSet = async () => { friendCalls++; await sleep(400); return new Set([NM(1), NM(2), NM(3)].map(x => normalizeNameSegment(x))); };
    getPlayerRoster = async () => { await sleep(300); return []; };
    let healDone = false; bgHcpHealStale = async () => { await sleep(900); profs[1].hcp_index = 22; profs[1].hcp_at = new Date(Date.now() + 5000).toISOString(); try { bgIngestSharedHcp([profs[1]]); } catch (e) {} healDone = true; return 1; };
    fetchProfiles = async () => profs;
    const added = []; t2FillOrAddPlayer = async (tid, o) => { added.push({ name: o.displayName, hcp: o.handicap, healDone }); return { id: 'x' + added.length, display_name: o.displayName, handicap: o.handicap }; };
    t2ResolveUserIdByName = async () => null; t2CanManage = () => false;
    const t = { id: '11111111-1111-4111-8111-111111111111', name: 'QA', settings: {} };
    let paints = 0; const _ih = Object.getOwnPropertyDescriptor(Element.prototype, 'innerHTML');
    const t0 = performance.now();
    openT2AddPlayerPicker(t, null, []);
    await sleep(0);
    const rows = () => document.querySelectorAll('#t2ap-rows .t2ap-row');
    const first = { n: rows().length, names: Array.from(rows()).map(r => r.getAttribute('data-name')), ms: Math.round(performance.now() - t0) };
    // tap a friend before the handicap refresh is done
    const row1 = Array.from(rows()).find(r => r.getAttribute('data-name') === 'Golferab Test'); if (!row1) return { first, dbg: friendFullName(profs[1]), allU: t2PickerUsersFromProfiles(profs).length }; row1.click();
    const tickedNow = !!row1.querySelector('.t2ap-check') && /accent/.test(row1.querySelector('.t2ap-check').getAttribute('style') || '');
    await sleep(1400);
    const afterFriends = rows().length;
    // All users: first screenful, then the rest
    document.querySelector('#t2ap-scope [data-sc="all"]').click();
    const allFirst = rows().length; await sleep(120); const allFull = rows().length;
    document.querySelector('#t2ap-x') && document.querySelector('#t2ap-x').click(); await sleep(50);
    try { document.getElementById('t2ap-ov') && document.getElementById('t2ap-ov').remove(); } catch (e) {}
    localStorage.setItem('golf:roster-pick-filter', 'friends'); window._rosterPickFilter = 'friends';
    return { first, tickedNow, afterFriends, allFirst, allFull, added, friendCalls };
  });
  if (R.dbg !== undefined) console.log('DBG', JSON.stringify(R));
  ok(R.first.n === 3 && R.first.names.join() === 'Golferab Test,Golferac Test,Golferad Test', 'Friends tab: the three friends paint on the first frame (not 250 users, then 3)', R.first);
  ok(R.tickedNow, 'a tap ticks at once', R);
  ok(R.afterFriends === 3, 'Friends tab: still the three friends after the network catches up (no jump)', R.afterFriends);
  ok(R.allFirst >= 40 && R.allFirst < 100 && R.allFull >= 250, 'All users: first screenful drawn first, the full list a beat later', { first: R.allFirst, full: R.allFull });
  ok(R.added.length === 1 && R.added[0].healDone && R.added[0].hcp === 22, 'a save made during the handicap refresh waits for it and uses the fresh number', R.added);
  ok(!errs.length, 'no page errors', errs);
  await b.close();
  console.log(fails.length ? fails.length + ' FAILED, ' + (n - fails.length) + ' passed  (qa_v2259_t2_picker_speed on ' + path.basename(FILE) + ')' : 'All ' + n + ' checks passed  (qa_v2259_t2_picker_speed on ' + path.basename(FILE) + ')');
  fails.forEach(f => console.log('  - ' + f)); process.exit(fails.length ? 1 : 0);
})();
