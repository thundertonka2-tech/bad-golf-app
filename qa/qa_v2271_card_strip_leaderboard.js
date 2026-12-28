// qa/qa_v2271_card_strip_leaderboard.js -- Tyler 12/12: the tournament and league cards' button strip says "Leaderboard"
// (not "Board"), and the word fits: at 320 / 360 / 390 / 430 px no strip button is cut off or wraps, and the strip stays
// inside its card. Checked in English and Spanish (the word is translated, and the translation fits too).
//   node qa/qa_v2271_card_strip_leaderboard.js golf-app.html
'use strict';
const path = require('path'), fs = require('fs');
const cands = [path.join(__dirname, 'qa_v2260_ui.js'), path.join(__dirname, '..', 'qa', 'qa_v2260_ui.js'), '/home/claude/bad-golf-app/qa/qa_v2260_ui.js'];
const UI = require(cands.find(p => fs.existsSync(p)));
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html'); const fails = []; let n = 0;
  const ok = (c, name, d) => { n++; if (!c) fails.push(name + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 500) : '')); };
  for (const lang of ['en', 'es']) for (const W of [320, 360, 390, 430]) {
    const o = await UI.open(FILE, W, false, { ls: { bg_lang: lang } }); const tag = lang + ' ' + W + 'px';
    try {
      const R = await o.p.evaluate(async () => { const W8 = ms => new Promise(r => setTimeout(r, ms)); const out = {};
        const read = (sel) => [...document.querySelectorAll(sel)].filter(s => s.offsetParent).map(strip => { const card = strip.closest('.bg-t2x') || strip.parentElement; const sr = strip.getBoundingClientRect(), cr = card.getBoundingClientRect();
          const bs0 = [...strip.querySelectorAll('button')].filter(b => b.offsetParent); const lastR = bs0.length ? bs0[bs0.length - 1].getBoundingClientRect().right : sr.right;
          return { inCard: sr.left >= cr.left - 0.5 && sr.right <= cr.right + 0.5 && lastR <= sr.right + 0.5 && document.documentElement.scrollWidth <= innerWidth + 1, btns: [...strip.querySelectorAll('button')].filter(b => b.offsetParent).map(b => { const tn = [...b.childNodes].filter(x => x.nodeType === 3 && x.nodeValue.trim())[0]; const rg = document.createRange(); if (tn) rg.selectNodeContents(tn); const tr = tn ? rg.getBoundingClientRect() : null; const br = b.getBoundingClientRect();
            return { t: (b.textContent || '').trim(), lines: tn ? rg.getClientRects().length : 0, cut: tr ? (tr.left < br.left + 0.5 || tr.right > br.right - 0.5) : false,   /* the word sits inside its tile (a tile under 44px wide has a wider invisible tap area, so scrollWidth is no use here) */ w: Math.round(br.width), h: Math.round(br.height) }; }) }; });
        try { switchTab('tourneys'); } catch (e) {} await W8(1800); document.querySelectorAll('#t2-list details').forEach(d => { d.open = true; }); await W8(300); /* v2427 (Tyler 12/26: "all tournaments should start off collapsed"): tap them open, as a player would */ for (let i = 0; i < 6; i++) { const row = document.querySelector('#t2-list .t2-collapsed-row'); if (!row) break; row.click(); await W8(800); } out.t2 = read('#t2-list .bg-evseg');
        try { switchTab('league'); } catch (e) {} await W8(1800); if (!document.querySelector('#panel-league .bg-evseg')) { const c = document.querySelector('#panel-league .bg-lgx-c, #panel-league [class*="lgx-c"]'); if (c) c.click(); await W8(1500); } out.lg = read('#panel-league .bg-evseg');
        try { out.tr = (typeof BG_I18N !== 'undefined') ? BG_I18N.t('Leaderboard') : 'Leaderboard'; } catch (e) { out.tr = '?'; }
        return out; });
      const word = lang === 'en' ? 'Leaderboard' : R.tr;
      if (lang === 'es') ok(R.tr && R.tr !== 'Leaderboard', tag + ' "Leaderboard" is translated', R.tr);
      for (const [nm, strips] of [['tournament card', R.t2], ['league card', R.lg]]) {
        ok(strips.length >= 1, tag + ' ' + nm + ': the strip is on screen', strips.length);
        ok(strips.length >= 1 && strips.every(s => s.btns.some(b => b.t === word) && !s.btns.some(b => b.t === 'Board')), tag + ' ' + nm + ': the button reads "' + word + '"', strips.map(s => s.btns.map(b => b.t).join()));
        ok(strips.length >= 1 && strips.every(s => s.inCard && s.btns.every(b => !b.cut && b.lines === 1 && b.w > 0)), tag + ' ' + nm + ': no button is cut off or wrapped, strip inside the card', strips.map(s => ({ inCard: s.inCard, b: s.btns.map(b => b.t + ':' + b.w + (b.cut ? ' CUT' : '') + (b.lines > 1 ? ' WRAP' : '')) })));
        ok(strips.length >= 1 && strips.every(s => s.btns.every(b => b.h >= 44)), tag + ' ' + nm + ': every button is at least 44px tall', strips.map(s => s.btns.map(b => b.h)));
      }
    } catch (e) { ok(false, tag + ' ran', String(e.message || e).slice(0, 200)); }
    await o.close();
  }
  console.log('qa_v2271_card_strip_leaderboard: ' + (n - fails.length) + '/' + n + ' checks passed'); fails.forEach(f => console.log('  FAIL ' + f)); process.exit(fails.length ? 1 : 0);
})().catch(e => { console.log('FATAL', e); process.exit(1); });
