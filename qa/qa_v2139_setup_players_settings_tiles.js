// qa/qa_v2139_setup_players_settings_tiles.js -- Tyler 12/01: round setup players and settings as tiles.
// Player tiles (circle, full name, Plays / tees line, arrows + Remove), Holes 18 / Front 9 / Back 9 + More,
// Handicap basis and % as switches driving the real controls, Private round switch, tracking chips.
//   node qa/qa_v2139_setup_players_settings_tiles.js golf-app.html
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html');
  const b = await chromium.launch(); const fails = []; let n = 0;
  const ok = (c, name, d) => { n++; if (!c) fails.push(name + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 900) : '')); };
  for (const [W, dark] of [[390, false], [320, true]]) {
    const tag = W + 'px' + (dark ? ' dark' : '');
    const ctx = await b.newContext({ viewport: { width: W, height: 1400 }, isMobile: !process.env.QA_DESK, hasTouch: !process.env.QA_DESK }); await ctx.route(/supabase\.co/, r => r.abort());
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
    await p.goto('file://' + FILE); await p.waitForTimeout(2300); await p.addStyleTag({ content: '#edit-name-modal,#auth-modal{display:none!important}' });
    const A = await p.evaluate(async (dark) => { if (dark) document.documentElement.setAttribute('data-theme', 'dark');
      const bc = COURSE_LIBRARY.find(c => /^Buffalo Creek Golf Club/i.test(c.name)); localStorage.setItem(KEY_MY_HOME_COURSE, JSON.stringify({ id: bc.id, name: bc.name }));
      getMeName = async () => 'Tyler OConnor'; getRecent = async () => [];
      try { await window.openFreshSetupForm(); } catch (e) { switchTab('setup'); }
      await new Promise(r => setTimeout(r, 1500));
      document.querySelectorAll('#players-list .player-row').forEach(r => r.remove());
      addPlayerRow('Tyler', 'OConnor', 4.1); addPlayerRow('Kevin', 'Wells', 14.2);
      getCurrentTees = () => [{ label: 'Gold', yards: 7078, rating: 74, slope: 135 }, { label: 'Blue', yards: 6600, rating: 72, slope: 130 }, { label: 'White', yards: 6100, rating: 70, slope: 125 }];
      try { bgEnhancePlayerRows(); renderPlayerTeeSelects(); bgEnhancePlayerRows(); } catch (e) {}
      await new Promise(r => setTimeout(r, 1000));
      const N = s => String(s || '').replace(/\s+/g, ' ').trim(); const vis = e => !!(e && getComputedStyle(e).display !== 'none' && e.getBoundingClientRect().height > 0);
      const rows = [...document.querySelectorAll('#players-list .player-row')];
      const r0 = rows[0];
      const info = { n: rows.length, radius: parseFloat(getComputedStyle(r0).borderTopLeftRadius), av: !!r0.querySelector('.pr-av .bg-ss-av'), nm: N(r0.querySelector('.pr-name').textContent), nmW: getComputedStyle(r0.querySelector('.pr-name')).fontWeight,
        meta: N(r0.querySelector('.pr-meta').textContent), tee: (() => { const t = r0.querySelector('.tee-select'); if (!t) return null; const c = document.createElement('canvas').getContext('2d'); const cs = getComputedStyle(t); c.font = cs.fontWeight + ' ' + cs.fontSize + ' ' + cs.fontFamily; const txt = t.options[t.selectedIndex].text; return { txt, need: Math.ceil(c.measureText(txt).width) + 46, w: Math.round(t.getBoundingClientRect().width), rowW: Math.round(r0.getBoundingClientRect().width), top: Math.round(t.getBoundingClientRect().top), nameBottom: Math.round(r0.querySelector('.name-row').getBoundingClientRect().bottom) }; })(), up: !!r0.querySelector('.reorder-up svg'), rm: N(r0.querySelector('.player-remove-top').textContent), emoji: /[▲▼×]/.test(r0.innerText) };
      r0.querySelector('.reorder-down').click(); await new Promise(r => setTimeout(r, 200));
      info.order = [...document.querySelectorAll('#players-list .player-row .first-name')].map(i => i.value);
      // holes
      const ev = []; document.getElementById('nine-mode').addEventListener('change', () => ev.push(document.getElementById('nine-mode').value));
      const seg = s => [...document.querySelectorAll('.bg-sseg.' + s + ' .bg-sseg-b')];
      info.holes = seg('bg-sseg-holes').map(x => N(x.textContent)); info.holesOn = seg('bg-sseg-holes').filter(x => x.classList.contains('is-on')).map(x => x.dataset.v);
      info.selHidden0 = !vis(document.getElementById('nine-mode'));
      seg('bg-sseg-holes').find(x => x.dataset.v === 'front9').click(); await new Promise(r => setTimeout(r, 100));
      info.afterFront = { v: document.getElementById('nine-mode').value, ev: ev.slice(), on: seg('bg-sseg-holes').filter(x => x.classList.contains('is-on')).map(x => x.dataset.v) };
      seg('bg-sseg-holes').find(x => x.dataset.v === 'more').click(); await new Promise(r => setTimeout(r, 100));
      info.moreSel = vis(document.getElementById('nine-mode'));
      document.getElementById('setup-holes-field').dataset.more = ''; document.getElementById('nine-mode').value = 'f9x2'; bgSetupSegSync();
      info.loaded = { on: seg('bg-sseg-holes').filter(x => x.classList.contains('is-on')).map(x => x.dataset.v), sel: vis(document.getElementById('nine-mode')) };
      document.getElementById('nine-mode').value = 'all18'; bgSetupSegSync();
      // basis
      seg('bg-sseg-basis').find(x => x.dataset.v === 'lowest').click(); info.basis = document.getElementById('hcp-basis').value; info.basisSel = vis(document.getElementById('hcp-basis'));
      seg('bg-sseg-basis').find(x => x.dataset.v === 'full').click();
      // pct
      info.pctSlider0 = vis(document.getElementById('hcp-pct'));
      seg('bg-sseg-pct').find(x => x.dataset.v === '80').click(); await new Promise(r => setTimeout(r, 100));
      info.pct = { v: document.getElementById('hcp-pct').value, lbl: N(document.getElementById('hcp-pct-label').textContent) };
      seg('bg-sseg-pct').find(x => x.dataset.v === 'custom').click(); info.customSlider = vis(document.getElementById('hcp-pct'));
      document.getElementById('hcp-pct').closest('.field').dataset.custom = ''; document.getElementById('hcp-pct').value = 65; bgSetupSegSync();
      info.pct65 = { on: seg('bg-sseg-pct').filter(x => x.classList.contains('is-on')).map(x => x.dataset.v), slider: vis(document.getElementById('hcp-pct')) };
      // private + tracking
      const pv = document.querySelector('#setup-private-block .track-row'); pv.click(); await new Promise(r => setTimeout(r, 50));
      const _sw = pv.querySelector('.tk-sw'); const _kb = (() => { const a = _sw.getBoundingClientRect(); const cs = getComputedStyle(_sw, '::after'); const m = new DOMMatrix(cs.transform === 'none' ? undefined : cs.transform); return { right: a.left + parseFloat(cs.left) + m.m41 + parseFloat(cs.width), trackRight: a.right }; })();
      info.priv = { knob: _kb, ck: document.getElementById('round-private').checked, lbl: N(pv.textContent), sw: getComputedStyle(pv.querySelector('.tk-sw')).display, emoji: /🔒/.test(pv.textContent) };
      pv.click();
      const tp = document.getElementById('track-putts').closest('.track-row'); tp.click(); await new Promise(r => setTimeout(r, 50));
      info.track = { ck: document.getElementById('track-putts').checked, bg: getComputedStyle(tp).backgroundColor };
      tp.click();
      const card = document.getElementById('setup-card-players').getBoundingClientRect();
      info.clip = [...document.querySelectorAll('#setup-card-players *')].filter(e => { const q = e.getBoundingClientRect(); return q.width && e.offsetParent && (q.right > card.right + 1 || q.left < card.left - 1); }).map(e => e.className || e.id || e.tagName).slice(0, 5);
      info.over = document.documentElement.scrollWidth > innerWidth + 1;
      return info;
    }, dark);
    ok(A.n === 2 && A.radius >= 12 && A.av && A.nm === 'Tyler OConnor' && A.nmW === '700' && /^HCP 4\.1/.test(A.meta), 'A1 ' + tag + ' player tile: circle, full name in bold, HCP line', A);
    ok(A.tee && /yds/.test(A.tee.txt) && A.tee.w >= A.tee.need && A.tee.w >= A.tee.rowW - 40 && A.tee.top >= A.tee.nameBottom, 'A1b ' + tag + ' tee box has its own full-width line, nothing cut off', A.tee);
    ok(A.up && A.rm === 'Remove' && !A.emoji, 'A2 ' + tag + ' arrows and Remove are icon buttons (no ▲ ▼ ×)', A);
    ok(A.order.join() === 'Kevin,Tyler', 'A3 ' + tag + ' the down arrow still moves the player', A.order);
    ok(A.holes.join() === '18,Start 10,Front 9,Back 9,More' && A.holesOn.join() === 'all18' && A.selHidden0, 'B1 ' + tag + ' Holes: 18 / Front 9 / Back 9 / More, dropdown tucked away', A);
    ok(A.afterFront.v === 'front9' && A.afterFront.ev.includes('front9') && A.afterFront.on.join() === 'front9', 'B2 ' + tag + ' Front 9 sets the real Holes control and fires its change', A.afterFront);
    ok(A.moreSel && A.loaded.on.join() === 'more' && A.loaded.sel, 'B3 ' + tag + ' More (or a loaded round on another option) shows the full list', A);
    ok(A.basis === 'lowest' && !A.basisSel, 'C1 ' + tag + ' Off the low sets the handicap basis', A);
    ok(!A.pctSlider0 && A.pct.v === '80' && /80%/.test(A.pct.lbl) && A.customSlider && A.pct65.on.join() === 'custom' && A.pct65.slider, 'C2 ' + tag + ' % quick picks set the slider; Custom (or 65%) shows it', A);
    ok(A.priv.knob.right <= A.priv.knob.trackRight, 'D1b ' + tag + ' switched on, the knob stays inside the switch', A.priv.knob);
    ok(A.priv.ck && A.priv.lbl === 'Private round' && A.priv.sw === 'block' && !A.priv.emoji, 'D1 ' + tag + ' Private round is a switch row', A.priv);
    ok(A.track.ck && A.track.bg !== 'rgba(0, 0, 0, 0)', 'D2 ' + tag + ' tracking chips still toggle', A.track);
    ok(!A.clip.length && !A.over, 'D3 ' + tag + ' nothing runs off the card', A.clip);
    ok(errs.length === 0, 'Z ' + tag + ' no page errors', errs);
    await ctx.close();
  }
  await b.close();
  fails.forEach(f => console.log('  FAIL  ' + f));
  console.log(fails.length ? ('FAILED ' + (n - fails.length) + '/' + n) : ('ALL ' + n + '/' + n + ' CHECKS PASSED'));
  process.exit(fails.length ? 1 : 0);
})();
