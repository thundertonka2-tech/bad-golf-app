// qa_v2271_netguard_scheduled_rounds.js -- scheduled rounds / tee times are never written blind (patch 07).
// One shared list. Another device adds a round; B's READS fail while WRITES get through; B edits his own.
//   - the cloud list is not touched (v2270: the other device's round was dropped)   <- red before
//   - B's phone keeps his edits, list marked unsynced
//   - signal back: the retry merges and sends -> all three rounds in the cloud
//   node qa_v2271_netguard_scheduled_rounds.js golf-app.html
const path = require('path');
const L = require('./qa_v2263_netguard_lib.js');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html');
  const { srv, base } = await L.startServer(FILE); const b = await L.launch(); const fails = []; let n = 0;
  const ok = (c, name, d) => { n++; if (!c) fails.push(name + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 420) : '')); };
  const row = (g, ids, f) => ids.map(id => ((g && g[f] || {})[id] || []).slice(0, 5).map(v => v == null ? '-' : (v === true ? 'Y' : (v === false ? 'N' : v))).join('')).join(' ');
  const readsDown = (P) => { P.net.reads = 'abort'; P.net.writes = 'ok'; };   // the phone's reads fail, its writes still get through
  const lineUp = (P) => { P.net.reads = 'ok'; P.net.writes = 'ok'; };
  try {
    const cloud = L.makeCloud(); const A = await L.newPhone(b, base, cloud, 0, 'A'); const B = await L.newPhone(b, base, cloud, 1, 'B'); const ids = cloud.game('NG1QA').players.map(p => p.id);

    const code = await B.ev(async () => { await safeSet('golf:tourneys', JSON.stringify([{ id: 'sr1', name: 'Mine', at: Date.now() }]), true); return singletonRowCode('golf:tourneys'); });
    const sr = cloud.row(code); ok(!!sr && sr.data.length === 1, 'line fine: B\'s first scheduled round reaches the cloud as before', code);
    sr.data.push({ id: 'sr2', name: 'Other device', at: Date.now() });
    const snap = () => sr.data.map(x => x.id + ':' + x.name).sort().join(' | ');
    readsDown(B);
    const r1 = await B.ev(async () => safeSet('golf:tourneys', JSON.stringify([{ id: 'sr1', name: 'Mine edited', at: Date.now() }, { id: 'sr3', name: 'Mine new', at: Date.now() }]), true));
    ok(snap() === 'sr1:Mine | sr2:Other device', 'reads down, B edits his rounds: the cloud list still has the other device\'s round', snap());
    let loc = await B.ev(() => ({ ids: JSON.parse(localStorage.getItem('golf:tourneys') || '[]').map(x => x.id + ':' + x.name).join(' | '), dirty: !!_singletonDirty['golf:tourneys'] }));
    ok(r1 === false && loc.ids === 'sr1:Mine edited | sr3:Mine new' && loc.dirty === true, 'B\'s phone keeps his edits and the list is marked unsynced', { r1, loc });
    lineUp(B);
    await B.ev(async () => { if (window._bgNetGuard) { _bgNetGuard.until = 0; _bgNetGuard.wasDown = false; _bgNetGuard.fails = 0; _bgNetGuard.probing = false; } try { for (const k in _bgFlushBackoff) delete _bgFlushBackoff[k]; } catch (e) {} await flushDirtySingletons(); }); await L.sleep(500);
    ok(snap() === 'sr1:Mine edited | sr2:Other device | sr3:Mine new', 'signal back: the retry sends B\'s edits merged with the other device\'s round', snap());
    loc = await B.ev(() => ({ n: JSON.parse(localStorage.getItem('golf:tourneys') || '[]').length, dirty: !!_singletonDirty['golf:tourneys'] }));
    ok(loc.dirty === false && loc.n === 3, 'nothing left unsynced and B\'s phone has all three', loc);

    ok(!A.pageerrors.length && !B.pageerrors.length, 'no page errors', A.pageerrors.concat(B.pageerrors).slice(0, 3));
    await A.close(); await B.close();
  } catch (e) { fails.push('test crashed: ' + String(e && e.stack || e).slice(0, 500)); }
  await b.close(); srv.close();
  console.log((fails.length ? 'FAIL ' : 'PASS ') + (n - fails.length) + '/' + n + '  qa_v2271_netguard_scheduled_rounds  (' + path.basename(path.dirname(FILE)) + '/' + path.basename(FILE) + ')');
  fails.forEach(f => console.log('  x ' + f)); process.exit(fails.length ? 1 : 0);
})().catch(e => { console.error('TEST ERROR', e); process.exit(2); });
