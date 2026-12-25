// qa_v2400_iphone_pictures.js -- two things that only went wrong on a phone: (1) a phone with an older saved logo list draws the tourney logos by itself once the cloud answers,
// even with a leftover "unsaved" mark; (2) my own picture is not swapped for the default when the phone has not drawn it yet.  BG_WEBKIT=1 runs it in the iPhone engine.
const fs = require('fs'), path = require('path'); if (process.env.BG_WEBKIT) { const pw = require('playwright'), l = pw.webkit.launch.bind(pw.webkit); pw.chromium.launch = () => l({}); }
const J = p => 'data:image/jpeg;base64,' + fs.readFileSync(path.join(__dirname, '..', p)).toString('base64');
const ARG = { U: J('assets/event-pics/seniorsunday.jpg'), av: ['bg29', 'bg110', 'bg150', 'bg155'].map(n => J('avatars/' + n + '.jpg')) };
const run = async ({ page, ev, ok, tag, shot }) => {
  const A = await ev(async (U) => {
    const id = '3b8e22ba-151d-4431-b8c2-19b7c596f43c', K = 'golf:event-images'; let reads = 0, down = true;
    try { _bgEvCloud = null; } catch (e) {} window._eventImgs = undefined; localStorage.setItem(K, JSON.stringify({ old: 'x' })); _singletonDirty[K] = true; try { _singletonRefreshedAt[K] = 0; } catch (e) {} _bgEvpAt = 0;
    supaReady = true; supaOnline = true; const real = _bgSingletonRead; _bgSingletonRead = async c => { if (c !== 'shared:event-images') return real(c); reads++; await W(150); if (down) return { data: null, error: new Error('x') }; return { data: { data: { [id]: U } }, error: null }; };
    const o = document.createElement('div'); o.id = 'px'; o.style.cssText = 'position:fixed;inset:0;z-index:999999;background:var(--bg-canvas,#0f1720);padding:14px';
    o.innerHTML = bgRoundTileHtml({ when: '2026-12-27', course: 'SR SUNDAY INVITATIONAL 12/27', type: 't', picId: id, sched: true, others: [{ name: 'Al Ace', full: 'Al Ace' }], subHtml: bgStatusChip('scheduled') + 'Buffalo Creek', gross: '7:20', bigLabel: 'AM', bigCls: 'sm' }); document.body.appendChild(o);
    const pic = () => { const e = o.querySelector('.bg-evp-pic'); return !!(e && e.getClientRects().length && /url/.test(getComputedStyle(e).backgroundImage)); };
    await W(700); const first = pic(); down = false; let t = 0; while (!pic() && t < 9000) { await W(250); t += 250; }
    const g = await getEventImgs(); return { first, now: pic(), t, reads, stored: Object.keys(JSON.parse(localStorage.getItem(K) || '{}')).join(), dirty: !!_singletonDirty[K], g: Object.keys(g).join() }; }, ARG.U);
  ok(!A.first && A.now, tag + ' an old saved list and a failed first read: the logo still shows up by itself', A); ok(/^3b8e/.test(A.stored) && !A.dirty && /^3b8e/.test(A.g), tag + ' the phone keeps the new list', A); await shot('ph_logo_' + tag.split(' ')[1] + '.jpg');
  const B = await ev(async (av) => {
    const o = document.getElementById('px'), draw = i => { o.innerHTML = bgAvCircleHtml({ name: 'Tyler Test', avatar: av[i] }, 'bg-hk-av', 'bg-hk-av-photo', null, false); return o.querySelector('img'); }, good = i => { const m = draw(i); return !!m && m.getAttribute('src') === av[i]; };
    const P = CanvasRenderingContext2D.prototype, real = P.drawImage; const out = {};
    let left = 2; P.drawImage = function () { if (left-- > 0) return; return real.apply(this, arguments); }; draw(0); await W(1200); out.late = good(0);
    P.drawImage = function () {}; draw(1); await W(2400); out.never = good(1); P.drawImage = real; await W(300);
    const c = document.createElement('canvas'); c.width = c.height = 40; const x = c.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, 40, 40); av.push(c.toDataURL('image/jpeg')); draw(4); await W(900); out.black = good(4);
    x.clearRect(0, 0, 40, 40); av.push(c.toDataURL('image/png')); draw(5); await W(2400); out.clearPng = good(5);
    let lost = 0; for (let k = 0; k < 240; k++) { draw(k % 4); if (k % 3) await W(k % 7 * 4); } await W(2200); for (let i = 0; i < 4; i++) if (!good(i)) lost++; out.lost = lost; return out; }, ARG.av);
  ok(B.late, tag + ' a picture the phone draws late stays mine', B); ok(B.never, tag + ' a photo the check can never read stays mine', B); ok(!B.black && !B.clearPng, tag + ' a solid black or see-through picture still gets the default', B); ok(B.lost === 0, tag + ' 240 quick redraws: no picture is lost', B);
};
require('./_t.js')('qa_v2400_iphone_pictures' + (process.env.BG_WEBKIT ? ' (iPhone engine)' : ''), [{ vp: 'main', run, dark: true }, { vp: 'small', run }]);
