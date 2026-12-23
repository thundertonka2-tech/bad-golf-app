'use strict';
// v2352: a player's name is shown as plain text on every friends / message screen; + the friends rows' layout.  node qa/qa_v2352_screens_names_are_text.js golf-app.html [shotdir]
const L = require('./lib_mobile.js'); const FILE = process.argv[2] || 'golf-app.html', DIR = process.argv[3];
(async () => { const { srv, base } = await L.startServer(FILE); const b = await L.launch(); const bad = []; let n = 0; const ok = (c, m, d) => { n++; if (!c) bad.push(m + ' ' + JSON.stringify(d === undefined ? '' : d).slice(0, 400)); };
  for (const [vp, dark] of [['main', false], ['small', true]]) { const p = await L.newPage(b, base, L.VIEWPORTS[vp], { dark });
    await p.addInitScript(() => { let v; Object.defineProperty(window, 'supabase', { configurable: true, get: () => v, set: x => { v = x; try { const D = window.__fakeDB, me = '11111111-1111-4111-8111-111111111111'; const evil = '<img/src="x"onerror="window.__pwn=true"> <img/src="x"onerror="window.__pwn=true">';
      ['a', 'b', 'c', 'd'].forEach((k, i) => { const id = 'eeeeeeee-1111-4000-8000-00000000000' + k; D.profiles.push({ id, display_name: evil, my_player: evil, role: 'user', created_at: new Date().toISOString() });
        if (i < 3) D.friendships.push({ id: 'ev' + k, requester: i === 1 ? me : id, addressee: i === 1 ? id : me, status: i === 2 ? 'accepted' : 'pending', created_at: new Date().toISOString() }); }); } catch (e) {} } }); });
    await L.boot(p, base); if (dark) await p.evaluate(() => document.documentElement.setAttribute('data-theme', 'dark'));
    const step = async (name, f) => { await p.evaluate(f).catch(e => bad.push(name + ' threw ' + e.message.slice(0, 120))); await L.sleep(1300); const r = await p.evaluate(() => { const x = window.__pwn; window.__pwn = false; return [!!x, document.querySelectorAll('img[src="x"]').length]; }); ok(!r[0] && !r[1], vp + ' ' + name, r); if (DIR) await p.screenshot({ path: DIR + '/' + vp + '_' + name + '.png' }); };
    await step('home', () => switchTab('home')); await step('friends', () => { switchTab('crew'); });
    const fr = await p.evaluate(() => { const r = [...document.querySelectorAll('.fr-accept,.fr-cancel')].map(x => x.parentElement); return { n: r.length, txt: r[0].innerText.replace(/\s+/g, ' '), cut: r.filter(x => { const s = x.querySelector('.bg-fr-t span') || x.querySelector('.small-text'); return s.scrollWidth > s.clientWidth + 1; }).length, av: r.every(x => x.querySelector('.bg-fr-av')) }; });
    ok(fr.n >= 2 && fr.av && (vp === 'small' || !fr.cut), vp + ' request rows: bubble, note readable', fr);
    await step('add', () => openAddFriend());
    const af = await p.evaluate(() => { const r = document.querySelector('.af-row'), s = r && r.lastElementChild; if (!r) return []; return [getComputedStyle(s).color, getComputedStyle(r).color, !!r.querySelector('.bg-fr-av')]; }); ok(af[0] === af[1] && af[2], vp + ' + Add is readable', af);
    await step('inbox', () => { document.querySelectorAll('.modal-overlay.show').forEach(e => e.classList.remove('show')); return bgOpenInbox(); });
    await step('profile', () => { bgDismissTop(); return openCrewProfile('<img/src="x"onerror="window.__pwn=true"> <img/src="x"onerror="window.__pwn=true">', 'eeeeeeee-1111-4000-8000-00000000000d'); });
    await step('stats', () => { bgDismissTop(); switchTab('stats'); }); await step('roster picker', async () => { switchTab('setup', { skipActivePrompt: true }); await openRosterPicker(); });
    ok(!p.__errs.length, vp + ' no page errors', p.__errs); await p.context().close(); }
  await b.close(); srv.close(); bad.forEach(x => console.log('  x ' + x)); console.log((bad.length ? 'FAIL ' : 'PASS ') + (n - bad.length) + '/' + n); process.exit(bad.length ? 1 : 0); })();
