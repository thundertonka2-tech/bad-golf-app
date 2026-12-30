'use strict';
/* mobile_checks_v2443.js -- extra in-page helpers for the v2443 "every screen, every button" pass (overnight full test).
   Installed after mobile_audit_page.js (needs window.__mq). Exposes window.__mx:
     layerSig()   a name for the thing on top (sheet id + its title), so the same sheet is only visited once
     list()       every tappable in the current scope (buttons, links, onclick, role=button, cursor:pointer rows)
     click(i)     tap number i from the last list(); reports whether something else is lying over it
     snap()       a fingerprint of "what the screen is doing" -- compared before / after a tap
     extra(o)     the house-rule checks the v2260 audit does not make: full-screen pop-up, X at the top, dark contrast,
                  leading emoji in titles, betting words, nested buttons, leaked English (other languages), raw keys */
module.exports = function installChecksV2443() {
  if (window.__mx) return;
  const mq = window.__mq, vis = mq.vis, where = mq.where, label = mq.label;
  const hash = s => { let h = 5381; for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return h; };
  const titleOf = el => { if (!el) return ''; const t = el.querySelector('h1,h2,h3,.modal-title,.bg-sh-title,.bg-sheet-title,.bgtx-h,.bgtx-title,[class*="-title"],[class*="-hd"] b,strong'); return t && vis(t) ? (t.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 44) : ''; };
  const layerSig = () => { const t = mq.topLayer(); if (!t) return ''; const ti = titleOf(t); const base = t.id ? t.tagName.toLowerCase() + '#' + t.id : (where(t) + (ti ? '' : ' ~' + (t.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 24))); return base + ' | ' + ti; };
  const scopeRoots = () => mq.scope();
  const TAP = 'button, a[href], [onclick], [role=button], [role=tab], [role=switch], [role=menuitem], summary, [data-action], [data-act], [tabindex="0"], input[type=checkbox], input[type=radio], label';
  const interactiveAnc = el => { let p = el.parentElement; while (p && p !== document.body) { if (p.matches(TAP) && p.tagName !== 'LABEL') return p; p = p.parentElement; } return null; };
  let ELS = [];
  const coverOf = (el) => { const r = el.getBoundingClientRect(); const cx = r.left + r.width / 2, cy = r.top + r.height / 2; if (cx < 0 || cy < 0 || cx >= innerWidth || cy >= innerHeight) return null; const hit = document.elementFromPoint(cx, cy); if (!hit || hit === el || el.contains(hit) || hit.contains(el)) return ''; const o = owner(hit); if (o && (o === el || el.contains(o))) return ''; if (el.tagName === 'LABEL' || (hit.closest && hit.closest('label') && hit.closest('label').contains(el))) return ''; return where(hit) + ' "' + label(hit).slice(0, 30) + '"'; };
  const onFn = el => { const o = el.getAttribute('onclick') || ''; const m = o.match(/([A-Za-z_$][\w$.]*)\s*\(/); return m ? m[1] : (o ? 'inline' : ''); };
  const list = () => {
    const out = []; const seen = new Set(); ELS = [];
    const push = (el, kind) => {
      if (seen.has(el)) return; seen.add(el);
      if (!vis(el)) return; if (el.disabled || el.getAttribute('aria-disabled') === 'true') return;
      const cs = getComputedStyle(el); if (cs.pointerEvents === 'none') return;
      if (el.tagName === 'LABEL') { const t = el.querySelector('input[type=checkbox], input[type=radio]') || (el.htmlFor && document.getElementById(el.htmlFor)); if (!t || !/^(checkbox|radio)$/.test(t.type || '')) return; }
      if (/^(INPUT)$/.test(el.tagName) && el.closest('label') && vis(el.closest('label'))) return;
      if (el.tagName === 'A') { const h = el.getAttribute('href') || ''; if (/^(mailto:|tel:|sms:)/.test(h)) kind = 'extlink'; else if (/^https?:/.test(h) || (h && h[0] !== '#' && !/^javascript:/.test(h))) kind = 'extlink'; }
      const cls = (typeof el.className === 'string' ? el.className : '').trim().split(/\s+/).filter(c => c && !/^(active|on|sel|selected|open|show|is-|bg-gt-open|cur)/.test(c)).slice(0, 4).join('.');
      const data = [...el.attributes].filter(a => /^data-/.test(a.name) && !/^data-qa/.test(a.name)).map(a => a.name).join(',');
      const key = el.tagName.toLowerCase() + '.' + cls + '|' + onFn(el) + '|' + data + '|' + (el.getAttribute('role') || '') + '|' + (el.id && !/\d{2,}/.test(el.id) ? el.id : '');
      const r = el.getBoundingClientRect(); let cov = null; try { cov = coverOf(el); } catch (e) {}
      ELS.push(el); out.push({ i: ELS.length - 1, kind, key, cov: cov ? cov : (cov === null ? null : ''), sel: /(^|[\s-])(active|on|sel|selected|is-on|tabon|cur|current)(\s|$)/.test(typeof el.className === 'string' ? el.className : '') || el.getAttribute('aria-pressed') === 'true' || el.getAttribute('aria-selected') === 'true' || el.getAttribute('aria-current') === 'true', where: where(el), label: label(el), on: (el.getAttribute('onclick') || '').slice(0, 90), w: Math.round(r.width), h: Math.round(r.height), nested: !!interactiveAnc(el) });
    };
    scopeRoots().forEach(root => {
      root.querySelectorAll(TAP).forEach(el => push(el, 'ctl'));
      // delegated rows: the outermost element that shows the "hand" cursor and is not inside a control already listed
      let n = 0; root.querySelectorAll('div, li, span, tr, td, article, section, img, svg').forEach(el => { if (++n > 5000) return; if (seen.has(el)) return; const cs = getComputedStyle(el); if (cs.cursor !== 'pointer') return; const p = el.parentElement; if (p && getComputedStyle(p).cursor === 'pointer') return; if (el.closest(TAP)) return; push(el, 'ptr'); });
    });
    const kc = {}; out.forEach(x => { x.kn = kc[x.key] = (kc[x.key] === undefined ? 0 : kc[x.key] + 1); });
    return out;
  };
  const owner = el => { let e = el; while (e && e.nodeType === 1) { if (e.matches(TAP) || getComputedStyle(e).cursor === 'pointer') return e; e = e.parentElement; } return null; };
  const click = (i) => {
    const el = ELS[i]; if (!el || !el.isConnected) return { gone: true };
    try { el.scrollIntoView({ block: 'center', inline: 'center' }); } catch (e) {}
    const r = el.getBoundingClientRect(); const cx = Math.min(innerWidth - 1, Math.max(0, r.left + r.width / 2)), cy = Math.min(innerHeight - 1, Math.max(0, r.top + r.height / 2));
    let covered = ''; try { covered = coverOf(el) || ''; } catch (e) {}
    if (covered) return { covered, notClicked: true, w: Math.round(r.width), h: Math.round(r.height) };
    window.__mxClickErr = null;
    try { el.click(); } catch (e) { window.__mxClickErr = String(e && e.message || e).slice(0, 200); }
    return { covered, err: window.__mxClickErr, x: Math.round(cx), y: Math.round(cy), w: Math.round(r.width), h: Math.round(r.height), connected: el.isConnected, selfCls: (typeof el.className === 'string' ? el.className : '') + '|' + (el.getAttribute('aria-pressed') || '') + (el.getAttribute('aria-expanded') || '') + (el.checked ? 'c' : '') };
  };
  const sum = o => { let n = 0; try { Object.keys(o || {}).forEach(k => { n += o[k]; }); } catch (e) {} return n; };
  const snap = () => {
    const t = mq.topLayer(); let html = 0, txt = 0, scr = 0, n = 0;
    scopeRoots().forEach(r => { try { const h = r.outerHTML; html = (html + hash(h.length > 400000 ? h.slice(0, 400000) : h)) | 0; n += h.length; } catch (e) {} });
    try { document.querySelectorAll('.modal-overlay.show *, .panel.active *').forEach(e => { if (e.scrollTop) scr += e.scrollTop; if (e.scrollLeft) scr += e.scrollLeft; }); } catch (e) {}
    const toast = (() => { const out = []; document.querySelectorAll('#toast, .toast, #bg-act-toast, [class*="toast"]').forEach(e => { if (vis(e) && (e.innerText || '').trim()) out.push((e.innerText || '').trim().slice(0, 80)); }); return out.join(' / '); })();
    const L = window.__fakeLog || {}; const ae = document.activeElement;
    let layers = 0; try { [...document.body.children].forEach(e => { if (vis(e) && getComputedStyle(e).position === 'fixed') layers++; }); layers += document.querySelectorAll('.modal-overlay.show').length; } catch (e) {}
    let ls = 0; try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); ls = (ls + hash(k + '=' + (localStorage.getItem(k) || '').slice(0, 3000))) | 0; } } catch (e) {}
    let st = ''; try { st = [state.currentHole, state.game && state.game.code, state.viewOnlyMode ? 1 : 0, state.game && state.game.finishedAt ? 1 : 0].join(','); } catch (e) {}
    return { top: layerSig(), panel: (document.querySelector('.panel.active') || {}).id || '', toast, html, txt, n, scr, sy: Math.round(scrollY), layers,
      opened: (window.__qaOpened || []).length, dialogs: (window.__qaDialogs || []).length, side: (window.__qaSide || []).length, writes: (L.writes || []).length, rpcs: sum(L.rpcs), tabs: sum(L.tables), fns: sum(L.fns),
      hash: location.hash, focus: ae && ae !== document.body ? where(ae) : '', gps: document.body.classList.contains('gps-open'), ls, st, theme: document.documentElement.getAttribute('data-theme') || '', bodyCls: document.body.className, htmlCls: document.documentElement.className,
      signedIn: (() => { try { return !!isSignedIn(); } catch (e) { return null; } })(), rej: (window.__qaRej || []).length };
  };
  const diff = (a, b) => { const out = []; Object.keys(a).forEach(k => { if (a[k] !== b[k]) out.push(k); }); return out; };

  /* ---------- house-rule checks ---------- */
  const EMO = /^(?:[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}\u{1F1E6}-\u{1F1FF}\u{2190}-\u{21FF}\u{23E9}-\u{23FF}\u{2460}-\u{24FF}]\uFE0F?)/u;
  const BETWORD = /\b(bet|bets|betting|bettor|wager|wagers|wagering|gamble|gambling|gambler|stakes|payout|payouts|winnings|jackpot)\b/i;
  const lum = c => { const a = c.map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }); return 0.2126 * a[0] + 0.7152 * a[1] + 0.0722 * a[2]; };
  const parse = s => { const m = (s || '').match(/rgba?\(([^)]+)\)/); if (!m) return null; const p = m[1].split(/[, /]+/).map(parseFloat); return [p[0], p[1], p[2], p.length > 3 && !isNaN(p[3]) ? p[3] : 1]; };
  const bgOf = el => { // effective background: composite upward; null when an image / gradient / canvas is behind (cannot be judged)
    let stack = []; let e = el; while (e && e.nodeType === 1) { const cs = getComputedStyle(e); if (cs.backgroundImage && cs.backgroundImage !== 'none') return null; if (/^(IMG|CANVAS|VIDEO|SVG)$/i.test(e.tagName)) return null; const c = parse(cs.backgroundColor); if (c && c[3] > 0) { stack.push(c); if (c[3] >= 0.999) break; } if (parseFloat(cs.opacity) < 0.6) return null; e = e.parentElement; }
    if (!stack.length || stack[stack.length - 1][3] < 0.999) { const d = document.documentElement.getAttribute('data-theme') === 'dark'; stack.push(d ? [18, 18, 18, 1] : [255, 255, 255, 1]); }
    let out = stack[stack.length - 1].slice(0, 3); for (let i = stack.length - 2; i >= 0; i--) { const c = stack[i]; out = out.map((v, k) => c[k] * c[3] + v * (1 - c[3])); } return out;
  };
  const contrast = () => {
    const out = []; const seen = new Set(); let n = 0;
    for (const root of scopeRoots()) for (const el of root.querySelectorAll('*')) {
      if (++n > 5000) break; if (/^(SCRIPT|STYLE|OPTION|PATH|SVG)$/i.test(el.tagName) || el.closest('svg, canvas, .maplibregl-map, #gps-map')) continue;
      const own = [...el.childNodes].filter(c => c.nodeType === 3 && c.nodeValue.trim().length > 1); if (!own.length || !vis(el)) continue;
      const r = el.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight || r.width < 4) continue;
      const cs = getComputedStyle(el); const fg = parse(cs.color); if (!fg || fg[3] < 0.3) continue; if (cs.webkitTextFillColor && /rgba\(0, 0, 0, 0\)|transparent/.test(cs.webkitTextFillColor)) continue;
      const bg = bgOf(el); if (!bg) continue; const f = fg.slice(0, 3).map((v, k) => v * fg[3] + bg[k] * (1 - fg[3]));
      const l1 = lum(f), l2 = lum(bg); const cr = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
      const big = parseFloat(cs.fontSize) >= 18 || (parseFloat(cs.fontSize) >= 14 && parseInt(cs.fontWeight, 10) >= 700);
      if (cr < (big ? 2.2 : 3)) { const k = where(el) + '|' + Math.round(cr * 10); if (seen.has(k)) continue; seen.add(k); out.push({ where: where(el), label: own.map(c => c.nodeValue.trim()).join(' ').slice(0, 36), detail: cr.toFixed(2) + ':1  text ' + cs.color + ' on rgb(' + bg.map(Math.round).join(',') + ')' + (el.closest('[disabled], .disabled, .muted, [aria-disabled=true]') ? ' (disabled/muted)' : '') }); }
    }
    return out.slice(0, 25);
  };
  const extra = (o) => {
    o = o || {}; const out = { full: [], closeX: [], emoji: [], bet: [], nest: [], eng: [], raw: [], dupId: [] }; try { const tl = mq.topLayer(); out.mfull = !!(tl && tl.classList.contains('bg-mfull')); out.cls = tl ? (typeof tl.className === 'string' ? tl.className : '').slice(0, 80) : ''; } catch (e) {}
    const top = mq.topLayer(); const W = innerWidth, H = innerHeight;
    if (top && W <= 430) {
      const kids = [...top.children].filter(vis); const card = kids.sort((a, b) => b.getBoundingClientRect().height * b.getBoundingClientRect().width - a.getBoundingClientRect().height * a.getBoundingClientRect().width)[0] || top;
      const r = card.getBoundingClientRect(), tr = top.getBoundingClientRect(); const cov = Math.max(r.width * r.height, (getComputedStyle(top).backgroundColor !== 'rgba(0, 0, 0, 0)' && !/rgba\([^)]*,\s*0?\.\d+\)/.test(getComputedStyle(top).backgroundColor)) ? tr.width * tr.height : 0) / (W * H);
      out.fullInfo = { card: where(card), w: Math.round(r.width), h: Math.round(r.height), top: Math.round(r.top), cover: +cov.toFixed(2) };
      if (r.width < W - 2 || r.height < H - 2) out.full.push({ where: where(card), detail: Math.round(r.width) + 'x' + Math.round(r.height) + ' of ' + W + 'x' + H + ' (top ' + Math.round(r.top) + ')' });
      // an X (close control) in the top band of the sheet
      const ctrls = [...top.querySelectorAll('button, [role=button], a[href]')].filter(vis);
      const isX = b => { const t = (b.innerText || '').trim(), a = ((b.getAttribute('aria-label') || '') + ' ' + (b.id || '') + ' ' + (typeof b.className === 'string' ? b.className : '') + ' ' + (b.getAttribute('onclick') || '')); return /^(✕|✖|×|x)$/i.test(t) || /close|dismiss|-x\b|\bx-btn|sheet-x|bg-x\b/i.test(a); };
      const xs = ctrls.filter(isX); const topX = xs.filter(b => { const br = b.getBoundingClientRect(); return br.top - r.top < 90 && br.left > W * 0.6; });
      out.closeInfo = { x: xs.length, topRight: topX.length };
      if (!topX.length) out.closeX.push({ where: where(top), detail: xs.length ? 'close control exists but not top-right' : 'no X' });
    }
    const roots = scopeRoots();
    roots.forEach(root => {
      root.querySelectorAll('h1,h2,h3,h4,.modal-title,.bg-sh-title,.card-title,.bg-sec,[class*="-title"]').forEach(el => { if (!vis(el)) return; const t = (el.innerText || '').trim(); if (t && EMO.test(t) && !/^[←‹→›↑↓]/.test(t)) out.emoji.push({ where: where(el), label: t.slice(0, 40) }); });
      root.querySelectorAll('button, [role=button], .bg-btn').forEach(el => { if (!vis(el)) return; const t = (el.innerText || '').trim(); if (t && [...t].length <= 2 && EMO.test(t) && !/^[✕✖×←‹→›↑↓⌃⌄▲▼◀▶⋯…+−-]/.test(t) && !el.getAttribute('aria-label')) out.emoji.push({ where: where(el), label: 'emoji-only button ' + t }); });
      const tx = (root.innerText || ''); const words = tx.replace(/Pot of Gold/gi, '').split(/\n+/);
      words.forEach(line => { const m = line.match(BETWORD); if (m) out.bet.push({ label: line.trim().slice(0, 80), detail: m[0] }); });
      root.querySelectorAll('button button, button a[href], a[href] button, a[href] a[href], button [role=button], [role=button] button').forEach(el => { if (vis(el)) out.nest.push({ where: where(el), label: label(el) }); });
      const m2 = tx.match(/\b(?:undefined|NaN|null null)\b|\[object Object\]|\{\{[^}]+\}\}|\$\{[^}]+\}/g); if (m2) [...new Set(m2)].forEach(x => out.raw.push({ label: x, detail: (tx.split(x)[0] || '').slice(-40).replace(/\s+/g, ' ') + ' >>' + x }));
    });
    // v2477: a close button that paints nothing (its picture was overridden), and words / numbers that run out of the tile they sit in
    out.blankX = []; out.escape = [];
    out.btnEmoji = []; roots.forEach(root => root.querySelectorAll('button, [role=button], summary').forEach(el => { if (!vis(el)) return; const t = (el.innerText || '').trim(); if (t && [...t].length > 2 && EMO.test(t) && !/^[✕✖×✓✔←‹→›↑↓↔⌃⌄▲▼◀▶▸▾▴⋯★☆●○◉]/.test(t)) out.btnEmoji.push({ where: where(el), label: t.slice(0, 40) }); }));   // v2477
    roots.forEach(root => { root.querySelectorAll('button[aria-label], button.bg-shx').forEach(b => { if (!vis(b)) return; const cs = getComputedStyle(b); if (b.querySelector('svg,img') ) return; const pics = [cs.backgroundImage, getComputedStyle(b, '::before').backgroundImage, getComputedStyle(b, '::after').backgroundImage, getComputedStyle(b, '::before').maskImage, getComputedStyle(b, '::before').content, getComputedStyle(b, '::after').content].some(v => v && !/^(none|normal|""|)$/.test(v)); const ink = (b.innerText || '').trim() && parseFloat(cs.fontSize) > 4 && (parse(cs.color) || [0, 0, 0, 0])[3] > 0.2; if (!pics && !ink && !b.children.length) out.blankX.push({ where: where(b), label: b.getAttribute('aria-label') || b.id || '' }); });
      let n = 0; const seen = new Set(); root.querySelectorAll('*').forEach(el => { if (++n > 7000 || /^(OPTION|SCRIPT|STYLE)$/.test(el.tagName) || el.closest('svg,select')) return; const own = [...el.childNodes].filter(c => c.nodeType === 3 && c.nodeValue.trim()); if (!own.length || !vis(el)) return; let card = null, clip = 1e9, q = el; while (q && q !== root.parentElement && q.nodeType === 1) { const cs = getComputedStyle(q); if (/(auto|scroll)/.test(cs.overflowX) && q.scrollWidth > q.clientWidth + 1) return; if (/(hidden|clip)/.test(cs.overflowX)) clip = Math.min(clip, q.getBoundingClientRect().right); if (!card && parseFloat(cs.borderTopLeftRadius) >= 6 && q.offsetWidth > 60 && ((cs.borderRightWidth !== '0px' && cs.borderRightStyle !== 'none') || (parse(cs.backgroundColor) || [0, 0, 0, 0])[3] > 0.2 || cs.boxShadow !== 'none')) card = q; q = q.parentElement; } if (!card) return; const R = card.getBoundingClientRect(); own.forEach(tn => { const g = document.createRange(); g.selectNodeContents(tn); [...g.getClientRects()].forEach(r => { if (r.width < 2 || r.height < 2) return; const cs = getComputedStyle(el); const cutEll = cs.textOverflow === 'ellipsis' && /(hidden|clip)/.test(cs.overflowX); if (cutEll) return; let e2 = el.parentElement, ell = false; while (e2 && e2 !== card) { const c2 = getComputedStyle(e2); if (c2.textOverflow === 'ellipsis' && /(hidden|clip)/.test(c2.overflowX)) ell = true; e2 = e2.parentElement; } if (ell) return; if (r.right > R.right + 1.5 || r.left < R.left - 1.5) { const k = where(el); if (seen.has(k)) return; seen.add(k); out.escape.push({ where: where(el), label: tn.nodeValue.trim().slice(0, 40), detail: Math.round(r.right - R.right) + ' px past ' + where(card) }); } }); }); }); });
    try { const ids = {}; [...document.body.children].forEach(e => { if (e.id) ids[e.id] = (ids[e.id] || 0) + 1; }); Object.keys(ids).forEach(k => { if (ids[k] > 1) out.dupId.push({ label: k, detail: ids[k] + ' copies' }); }); } catch (e) {}
    if (o.lang && o.lang !== 'en') {
      // English left on screen: visible text nodes that are plain English words (not a name, course, number, unit or code)
      const seen = new Set(); let n = 0;
      roots.forEach(root => { const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); let tn; while ((tn = w.nextNode())) { if (++n > 6000) break; const s = tn.nodeValue.replace(/\s+/g, ' ').trim(); if (s.length < 4 || !/[A-Za-z]{3,}\s+[A-Za-z]{2,}|^[A-Z][a-z]{3,}$/.test(s)) continue; if (/[\u3131-\uD79D\u3040-\u30FF\u4E00-\u9FFF]|[áéíóúñ¿¡ü]/i.test(s)) continue; const p = tn.parentElement; if (!p || !vis(p) || p.closest('script,style,svg,.maplibregl-map,[data-no-i18n],[translate=no],.notranslate')) continue; if (seen.has(s)) continue; seen.add(s); out.eng.push({ where: where(p), label: s.slice(0, 70) }); } });
      roots.forEach(root => root.querySelectorAll('input[placeholder], textarea[placeholder]').forEach(el => { const s = el.getAttribute('placeholder') || ''; if (vis(el) && /[A-Za-z]{3,}\s+[A-Za-z]{2,}/.test(s) && !/[\u3131-\uD79D\u3040-\u30FF\u4E00-\u9FFF]|[áéíóúñ¿¡ü]/i.test(s) && !seen.has(s)) { seen.add(s); out.eng.push({ where: where(el), label: 'placeholder: ' + s.slice(0, 60) }); } }));
    }
    return out;
  };
  /* inputs and the keyboard: focus each text field, raise the (fake) keyboard, the field must stay above it */
  const kb = async (px) => {
    const out = []; const fields = []; scopeRoots().forEach(root => root.querySelectorAll('input, textarea').forEach(el => { const t = (el.getAttribute('type') || 'text').toLowerCase(); if (!vis(el) || /^(checkbox|radio|range|file|button|submit|color|hidden|date|time)$/.test(t) || el.readOnly || el.disabled) return; fields.push(el); }));
    for (const el of fields.slice(0, 4)) {
      try { el.scrollIntoView({ block: 'center' }); el.focus(); window.__qaKb(px); await new Promise(r => setTimeout(r, 420)); const r = el.getBoundingClientRect(); const lim = innerHeight - px;
        if (r.bottom > lim + 2 || r.top < 0) out.push({ where: where(el), label: label(el), detail: 'field at ' + Math.round(r.top) + '..' + Math.round(r.bottom) + ', keyboard top at ' + lim }); } catch (e) {}
      try { el.blur(); window.__qaKb(0); await new Promise(r => setTimeout(r, 120)); } catch (e) {}
    }
    return { n: Math.min(4, fields.length), bad: out };
  };
  window.__mx = { layerSig, list, click, snap, diff, extra, contrast, kb, titleOf };
};
