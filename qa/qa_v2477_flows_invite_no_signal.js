'use strict';
// qa_v2477_flows_invite_no_signal.js -- an event invite and a "claim your rounds" link tapped with no signal are kept and open on the next start; a real "no" from the server still drops them.
//   node qa/qa_v2477_flows_invite_no_signal.js golf-app.html
const L = require('./qa_v2263_netguard_lib.js'), path = require('path'); const FILE = path.resolve(process.argv[2] || 'golf-app.html'); let n = 0; const fails = [], ok = (c, m, d) => { n++; if (!c) fails.push(m + '  ' + JSON.stringify(d === undefined ? '' : d).slice(0, 500)); };
(async () => { const s = await L.startServer(FILE), b = await L.launch(), cloud = L.makeCloud(), D = cloud.DB; try {
  const calls = [], orig = cloud.handle, H = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'content-type': 'application/json' };
  cloud.handle = async (route, phone) => { const q = route.request(), m = new URL(q.url()).pathname.match(/rpc\/(claim_tournament_slot|bg_claim_player)$/); if (!m || q.method() !== 'POST') return orig(route, phone);
    if (phone.net.writes === 'abort') return route.abort('failed'); const a = q.postDataJSON(); calls.push(m[1] + ' ' + (a.token || a.p_token)); const say = (st, o) => route.fulfill({ status: st, headers: H, body: JSON.stringify(o) });
    if (m[1] === 'claim_tournament_slot') return a.token === 'BAD' ? say(400, { code: 'P0001', message: 'INVALID_INVITE' }) : say(200, L.TID);
    return a.p_token === 'USED' ? say(200, { ok: false, reason: 'used' }) : say(200, { ok: true, player_name: 'Old Guest', entry: { name: 'IDrive Bombs', hcp: 6, scoreHistory: [{ gameCode: 'GST01', date: Date.now() - 9e8, course: 'Elm Fork', score: 84, money: 3 }] } }); };
  const p = await L.newPhone(b, s.base, cloud, 0, 'A'), hook = () => p.ev(() => { window.__t = []; const o = showToast; showToast = window.showToast = function (m) { __t.push(String(m)); return o.apply(this, arguments); }; window.uiConfirm = uiConfirm = async () => true; }), toasts = () => p.ev(() => { const x = __t.join(' | '); __t = []; return x; }), key = k => p.ev(k => localStorage.getItem(k), k);
  await hook();
  // ---- no signal ----
  p.net.reads = p.net.writes = 'abort';
  await p.ev(() => processPendingTjoin('TOK1')); const t1 = await toasts(); ok(/invite is kept/.test(t1) && !/fresh|fetch/i.test(t1), 'event invite, no signal: it says the invite is kept', t1); ok(await key('golf:pending-tjoin') === 'TOK1', 'event invite is kept');
  await p.ev(() => { window._pendingClaim = 'CLM1'; return maybeClaimPlayerRecord(); }); const t2 = await toasts(); ok(/invite is kept/.test(t2) && !/no longer valid/.test(t2), 'claim link, no signal: it says the link is kept', t2); ok(await key('golf:pending-claim') === 'CLM1', 'claim link is kept');
  ok(!calls.length, 'nothing reached the server'); p.net.reads = p.net.writes = 'ok';
  // ---- the app is opened again with signal: both finish by themselves ----
  await p.page.addInitScript(() => { const t = setInterval(() => { try { if (typeof uiConfirm === 'function') { window.uiConfirm = uiConfirm = async () => true; clearInterval(t); } } catch (e) {} }, 20); });
  await p.page.reload({ waitUntil: 'domcontentloaded' }); for (let i = 0; i < 25 && calls.length < 2; i++) await L.sleep(1000); await L.sleep(3000);
  ok(calls.includes('claim_tournament_slot TOK1'), 'the event invite went through on the next start', calls); ok(calls.includes('bg_claim_player CLM1'), 'the claim went through on the next start', calls);
  ok(await key('golf:pending-tjoin') === null && await key('golf:pending-claim') === null, 'and neither is asked again'); const row = (cloud.row('roster:' + L.U1).data || []).find(x => /IDrive/.test(x.name)); ok(row && (row.scoreHistory || []).some(r => r.gameCode === 'GST01'), 'the guest\'s round is on the account', row && row.scoreHistory);
  // ---- the server says no ----
  await hook(); await p.ev(() => processPendingTjoin('BAD')); const t3 = await toasts(); ok(!/invite is kept/.test(t3) && /fresh/.test(t3) && await key('golf:pending-tjoin') === null, 'a bad invite is still refused and dropped', t3);
  await p.ev(() => { window._pendingClaim = 'USED'; return maybeClaimPlayerRecord(); }); const t4 = await toasts(); ok(/already been used/.test(t4) && await key('golf:pending-claim') === null, 'a used claim link still says so', t4);
  ok(!p.pageerrors.length, 'no page errors', p.pageerrors.slice(0, 3)); } catch (e) { ok(false, 'crashed', String(e && e.stack || e)); }
  await b.close(); s.srv.close(); fails.forEach(f => console.log('  x ' + f)); console.log((fails.length ? 'FAIL ' : 'PASS ') + (n - fails.length) + '/' + n + '  invites and claim links tapped without signal'); process.exit(fails.length ? 1 : 0); })();
