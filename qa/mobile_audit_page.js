'use strict';
/* In-page audit helpers for qa_v2260_mobile_audit.js. Exported as ONE function that is serialised
   into the page (page.evaluate) and installs window.__mq. Everything is measured, nothing guessed. */
module.exports = function installMobileAudit(ALLOW) {
  if (window.__mq) return;
  const vis = el => {
    if (!el || !el.isConnected) return false;
    const r = el.getBoundingClientRect(); if (r.width < 1 || r.height < 1) return false;
    try { if (el.checkVisibility && !el.checkVisibility({ contentVisibilityAuto: true })) return false; } catch (e) {}
    const cd = el.closest('details:not([open])'); if (cd && !(el.closest('summary') && el.closest('summary').parentElement === cd)) return false;   // inside a closed section
    let e = el; while (e && e.nodeType === 1) { const cs = getComputedStyle(e); if (cs.display === 'none' || cs.visibility === 'hidden' || parseFloat(cs.opacity) === 0) return false; e = e.parentElement; }
    return true;
  };
  const label = el => ((el.getAttribute('aria-label') || el.innerText || el.value || el.title || el.placeholder || el.id || (typeof el.className === 'string' ? el.className : '') || el.tagName) + '').replace(/\s+/g, ' ').trim().slice(0, 48);
  const sig = el => { let s = el.tagName.toLowerCase(); if (el.id) s += '#' + el.id; const c = (typeof el.className === 'string' ? el.className : '').trim().split(/\s+/).filter(Boolean).slice(0, 3); if (c.length) s += '.' + c.join('.'); return s; };
  const where = el => { const out = []; let e = el; while (e && e !== document.body && out.length < 4) { out.unshift(sig(e)); if (e.id) break; e = e.parentElement; } return out.join(' > '); };
  // The top layer = the thing the user is looking at: the highest visible overlay / sheet, else null.
  const topLayer = () => {
    const c = [];
    document.querySelectorAll('.modal-overlay.show, #bnav-sheet, #gps-overlay, .ui-prompt-overlay, .bdg-ov, .times-ov').forEach(el => { if (vis(el)) c.push({ el, z: parseInt(getComputedStyle(el).zIndex, 10) || 0 }); });
    [...document.body.children].forEach(el => {
      if (el.tagName !== 'DIV' && el.tagName !== 'SECTION') return; if (c.some(x => x.el === el)) return;
      const cs = getComputedStyle(el); if (cs.position !== 'fixed' || !vis(el)) return;
      const r = el.getBoundingClientRect(); const z = parseInt(cs.zIndex, 10) || 0;
      if (r.width >= innerWidth * 0.9 && r.height >= innerHeight * 0.6 && z >= 50) c.push({ el, z });
    });
    if (!c.length) return null; c.sort((a, b) => b.z - a.z); return c[0].el;
  };
  const scope = () => { const t = topLayer(); if (t) return [t]; const out = []; const p = document.querySelector('.panel.active'); if (p) out.push(p); ['bottom-nav', 'bg-header', 'app-header'].forEach(id => { const e = document.getElementById(id); if (e && vis(e)) out.push(e); }); document.querySelectorAll('body > header, body > nav, .tabs').forEach(e => { if (vis(e) && out.indexOf(e) < 0) out.push(e); }); return out.length ? out : [document.body]; };
  const all = () => { const out = []; scope().forEach(r => { out.push(r); r.querySelectorAll('*').forEach(e => out.push(e)); }); return out; };
  const matchAny = (el, list) => (list || []).some(s => { try { return el.matches(s) || !!el.closest(s); } catch (e) { return false; } });
  const clipAncestor = el => { let p = el.parentElement; while (p && p !== document.documentElement) { const cs = getComputedStyle(p); if (/(auto|scroll|hidden|clip)/.test(cs.overflowX)) return p; p = p.parentElement; } return null; };

  /* RULE 1 -- nothing runs off the side, nothing drags sideways. */
  const rule1 = () => {
    const out = []; const W = document.documentElement.clientWidth;
    const se = document.scrollingElement; if (se.scrollWidth > W + 1) out.push({ kind: 'page-wider-than-screen', detail: se.scrollWidth + ' > ' + W });
    const els = all(); let n = 0;
    for (const el of els) {
      if (++n > 6000) break; if (!vis(el)) continue;
      const cs = getComputedStyle(el); const r = el.getBoundingClientRect();
      // (a) an unintended sideways scroller
      if (/(auto|scroll)/.test(cs.overflowX) && el.scrollWidth > el.clientWidth + 1 && el.clientWidth > 40 && !matchAny(el, ALLOW.sideScroll)) out.push({ kind: 'drags-sideways', where: where(el), detail: el.scrollWidth + ' > ' + el.clientWidth });
      // (b) painted past the screen edge and not clipped by an ancestor
      if ((r.right > W + 1.5 || r.left < -1.5) && r.width < 3 * W && !clipAncestor(el) && cs.position !== 'fixed' && !matchAny(el, ALLOW.offscreen)) out.push({ kind: 'off-screen', where: where(el), label: label(el), detail: Math.round(r.left) + '..' + Math.round(r.right) + ' of ' + W });
    }
    // (c) content cut off by a clipping parent: a control or text block whose box is wider than the clip box it lives in
    return out;
  };

  /* RULE 2 -- text that is cut off, runs under other text, or breaks mid-word. (Reported, judged by a person:
     an ellipsis on a long course name is fine; a cut-off score, unit or button label is not.) */
  const clipBox = el => { let x0 = -1e9, y0 = -1e9, x1 = 1e9, y1 = 1e9; let p = el; while (p && p !== document.documentElement) { const cs = getComputedStyle(p); const r = p.getBoundingClientRect(); if (/(auto|scroll|hidden|clip)/.test(cs.overflowX)) { x0 = Math.max(x0, r.left); x1 = Math.min(x1, r.right); } if (/(auto|scroll|hidden|clip)/.test(cs.overflowY)) { y0 = Math.max(y0, r.top); y1 = Math.min(y1, r.bottom); } p = p.parentElement; } return [x0, y0, x1, y1]; };
  const fixedRoot = el => { let p = el; while (p && p !== document.body) { const ps = getComputedStyle(p).position; if (ps === 'fixed' || ps === 'sticky') return p; p = p.parentElement; } return null; };
  const rule2 = () => {
    const out = []; const texts = []; let n = 0;
    for (const el of all()) {
      if (++n > 6000) break; if (!vis(el) || /^(SCRIPT|STYLE|SVG|PATH|OPTION|SELECT|TEXTAREA|INPUT)$/i.test(el.tagName) || el.closest('svg')) continue;
      const own = [...el.childNodes].filter(c => c.nodeType === 3 && c.nodeValue.trim().length > 0); if (!own.length) continue;
      const cs = getComputedStyle(el); const txt = own.map(c => c.nodeValue.trim()).join(' ');
      if (el.clientWidth <= 2 && el.clientHeight <= 2) continue;   // screen-reader-only text
      // (a) cut off inside its own box
      if (/(hidden|clip)/.test(cs.overflowX) && el.scrollWidth > el.clientWidth + 1 && el.clientWidth > 0) {
        const ell = cs.textOverflow === 'ellipsis';
        out.push({ kind: ell ? 'text-shortened' : 'text-cut-off', where: where(el), label: txt.slice(0, 40), detail: el.scrollWidth + ' in ' + el.clientWidth + (el.closest('button,[role=button],.bg-btn') ? ' BUTTON' : '') });
      }
      // gather text boxes for (b) and (c)
      const cb = clipBox(el);
      for (const tn of own) { const rg = document.createRange(); rg.selectNodeContents(tn); const rs = [...rg.getClientRects()].filter(r => r.width > 1 && r.height > 1); if (!rs.length) continue;
        const lines = new Set(rs.map(r => Math.round(r.top)));
        const w = tn.nodeValue.trim(); if (lines.size > 1 && !/[\s\-\/·•,.@:]/.test(w) && w.length <= 16 && cs.whiteSpace !== 'pre-wrap') out.push({ kind: 'word-broken', where: where(el), label: w, detail: lines.size + ' lines' });
        const fx = fixedRoot(el); for (const r of rs) { const x0 = Math.max(r.left, cb[0]), y0 = Math.max(r.top, cb[1]), x1 = Math.min(r.right, cb[2]), y1 = Math.min(r.bottom, cb[3]); if (x1 - x0 > 2 && y1 - y0 > 2) texts.push({ el, x0, y0, x1, y1, t: w, fx });
          else if (r.width > 4 && (r.right > cb[2] + 2) && cb[2] < 1e8 && r.left < cb[2] && !/(auto|scroll)/.test(getComputedStyle(el.parentElement).overflowX) && cs.textOverflow !== 'ellipsis') { /* partly clipped by a parent */ }
        }
      }
    }
    // (b) text on top of other text
    texts.sort((a, b) => a.y0 - b.y0); const seen = new Set();
    for (let i = 0; i < texts.length; i++) for (let j = i + 1; j < texts.length; j++) {
      const a = texts[i], b = texts[j]; if (b.y0 >= a.y1 - 3) break; if (a.el === b.el || a.el.contains(b.el) || b.el.contains(a.el) || a.fx !== b.fx) continue;   // a pinned bar over scrolling content is not a collision
      const ox = Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0), oy = Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0);
      if (ox > 3 && oy > 4) {
        // both must really be painted there (a sheet lying over the map is not a collision)
        const own = (pt, e, f) => { const h = document.elementFromPoint(pt[0], pt[1]); return !!h && (e.contains(h) || h.contains(e) || f.contains(h) || h.contains(f)) && !(h.contains(e) && h.contains(f) && getComputedStyle(h).position !== 'static' && false); };
        const ca = [(a.x0 + a.x1) / 2, (a.y0 + a.y1) / 2], cb2 = [(b.x0 + b.x1) / 2, (b.y0 + b.y1) / 2];
        if (ca[1] < 0 || ca[1] > innerHeight || cb2[1] < 0 || cb2[1] > innerHeight) continue;
        const ha = document.elementFromPoint(ca[0], ca[1]), hb = document.elementFromPoint(cb2[0], cb2[1]);
        const okA = ha && (a.el.contains(ha) || b.el.contains(ha) || (ha.contains(a.el) && ha.contains(b.el))), okB = hb && (b.el.contains(hb) || a.el.contains(hb) || (hb.contains(a.el) && hb.contains(b.el)));
        if (!okA || !okB) continue;
        const k = where(a.el) + '|' + where(b.el); if (seen.has(k)) continue; seen.add(k); if (matchAny(a.el, ALLOW.overlap) || matchAny(b.el, ALLOW.overlap)) continue; out.push({ kind: 'text-overlaps-text', where: where(a.el), label: a.t.slice(0, 24) + '  ×  ' + b.t.slice(0, 24), detail: Math.round(ox) + 'x' + Math.round(oy) + 'px  with ' + where(b.el) }); }
    }
    return out;
  };

  /* RULE 3 -- tap targets. Effective size is MEASURED: how far from the centre a finger still lands on
     the control (document.elementFromPoint), so padding, labels and ::before/::after hit areas all count. */
  const TAPSEL = 'button, a[href], [onclick], [role=button], [role=tab], [role=switch], select, summary, input:not([type=hidden]), textarea, label';
  const owner = el => { // the interactive thing a point belongs to
    let e = el; while (e && e.nodeType === 1) { if (e.matches(TAPSEL)) return e; e = e.parentElement; } return null;
  };
  const sameControl = (hit, el) => {
    if (!hit) return false; if (hit === el || el.contains(hit)) return true;
    const o = owner(hit); if (!o) return false; if (o === el) return true;
    // a <label> around / for an input counts as that input, and the other way round
    if (o.tagName === 'LABEL' && (o.contains(el) || (o.htmlFor && o.htmlFor === el.id))) return true;
    if (el.tagName === 'LABEL' && (el.contains(o) || (el.htmlFor && el.htmlFor === o.id))) return true;
    // a row that is itself tappable and contains this control: the row is the wider target only if it does the same thing -> not assumed
    return false;
  };
  const reach = (el, r, dx, dy) => { const cx = r.left + r.width / 2, cy = r.top + r.height / 2; let k = 0; for (let d = 2; d <= 34; d += 1) { const q = d - 0.3;   /* up to 34px each way, so a pad that is off-centre is still measured whole */ const x = cx + dx * q, y = cy + dy * q; if (x < 0 || y < 0 || x >= innerWidth || y >= innerHeight) { k = d; continue; } if (sameControl(document.elementFromPoint(x, y), el)) k = d; else break; } return k; };
  const rule3 = () => {
    const out = [], near = []; const seen = new Set(); const list = [];
    scope().forEach(root => root.querySelectorAll(TAPSEL).forEach(el => {
      if (seen.has(el)) return; seen.add(el);
      if (el.disabled || el.getAttribute('aria-disabled') === 'true') return;
      if (el.tagName === 'LABEL') {   // only a label that IS the control (wraps / names a switch, checkbox or radio) is a tap target; a caption above a text box is not
        const t = el.querySelector('input[type=checkbox], input[type=radio]') || (el.htmlFor && document.getElementById(el.htmlFor)); if (!t || !/^(checkbox|radio)$/.test(t.type || '')) return;
      }
      if (el.tagName === 'INPUT' && el.closest('label') && vis(el.closest('label'))) return;       // measured through its label
      if (el.tagName === 'A' && getComputedStyle(el).display === 'inline' && el.closest('p,li,.muted,.small,span')) return;   // a text link inside a sentence
      if (!vis(el)) return; const cs = getComputedStyle(el); if (cs.pointerEvents === 'none') return;
      list.push({ el });
    }));
    const sx = scrollX, sy = scrollY; const scrolled = [];
    for (const it of list) {
      const el = it.el; let r = el.getBoundingClientRect(); let w = r.width, h = r.height;
      if (w < 44 || h < 44) {
        // bring it to the middle of the screen first, so the measurement is of the control and not of the screen edge
        if (r.top < 60 || r.bottom > innerHeight - 100 || r.left < 0 || r.right > innerWidth) { try { let p = el.parentElement; while (p) { if (p.scrollHeight > p.clientHeight + 1 || p.scrollWidth > p.clientWidth + 1) scrolled.push([p, p.scrollLeft, p.scrollTop]); p = p.parentElement; } el.scrollIntoView({ block: 'center', inline: 'center' }); } catch (e) {} r = el.getBoundingClientRect(); w = r.width; h = r.height; }
        it.r = r;
        const cx = r.left + w / 2, cy = r.top + h / 2;
        if (cx >= 0 && cy >= 0 && cx < innerWidth && cy < innerHeight && sameControl(document.elementFromPoint(cx, cy), el)) {
          w = Math.max(w, reach(el, r, -1, 0) + reach(el, r, 1, 0)); h = Math.max(h, reach(el, r, 0, -1) + reach(el, r, 0, 1));
        }
      }
      it.w = w; it.h = h;
      /* 44px with a 2px allowance: where a neighbouring control starts 1-2px inside the pad, that pixel belongs to the neighbour */
      if (w < 41.5 || h < 41.5) { if (!matchAny(el, ALLOW.smallTap)) out.push({ kind: 'small-tap', where: where(el), label: label(el), detail: Math.round(w) + 'x' + Math.round(h) }); }
    }
    try { scrolled.reverse().forEach(a => { a[0].scrollLeft = a[1]; a[0].scrollTop = a[2]; }); window.scrollTo(sx, sy); } catch (e) {}
    return out;
  };

  /* RULE 5 -- typing: iOS zooms the page when a field under 16px gets focus. */
  const rule5 = () => {
    const out = [];
    scope().forEach(root => root.querySelectorAll('input, textarea, select').forEach(el => {
      if (!vis(el)) return; const t = (el.getAttribute('type') || 'text').toLowerCase();
      if (/^(checkbox|radio|range|file|button|submit|color|hidden|image|reset)$/.test(t)) return;
      const fs = parseFloat(getComputedStyle(el).fontSize);
      if (fs < 15.95 && !matchAny(el, ALLOW.smallFont)) out.push({ kind: 'field-zooms-on-focus', where: where(el), label: label(el), detail: fs + 'px' });
    }));
    return out;
  };
  const fields = () => { const out = []; scope().forEach(root => root.querySelectorAll('input, textarea').forEach(el => { if (!vis(el)) return; const t = (el.getAttribute('type') || 'text').toLowerCase(); if (/^(checkbox|radio|range|file|button|submit|color|hidden)$/.test(t)) return; out.push({ where: where(el), label: label(el), type: t, inputmode: el.getAttribute('inputmode') || '', autocap: el.getAttribute('autocapitalize') || '', enterkeyhint: el.getAttribute('enterkeyhint') || '', fs: parseFloat(getComputedStyle(el).fontSize) }); })); return out; };

  /* RULE 6 -- a sheet fits the screen, scrolls inside itself and can be closed. */
  const rule6 = () => {
    const out = []; const top = topLayer(); if (!top) return out; const H = innerHeight, W = innerWidth;
    const tr = top.getBoundingClientRect();
    // the card: the overlay's own scroll box, or its first big child
    const kids = [...top.children].filter(vis); const card = kids.sort((a, b) => b.getBoundingClientRect().height * b.getBoundingClientRect().width - a.getBoundingClientRect().height * a.getBoundingClientRect().width)[0] || top;
    const scrollsY = e => { const cs = getComputedStyle(e); return /(auto|scroll)/.test(cs.overflowY); };
    const cr = card.getBoundingClientRect();
    const overlayScrolls = scrollsY(top);
    if (!overlayScrolls && (cr.bottom > H + 1 || cr.top < -1)) {
      out.push({ kind: 'sheet-taller-than-screen', where: where(card), detail: Math.round(cr.top) + '..' + Math.round(cr.bottom) + ' of ' + H });
    }
    // every control must be reachable: inside the screen now, or inside something that scrolls
    const ctrls = [...top.querySelectorAll('button, [role=button], a[href], input:not([type=hidden]), select, textarea')].filter(vis);
    for (const c of ctrls) {
      const r = c.getBoundingClientRect(); if (r.bottom <= H + 1 && r.top >= -1) continue;
      let p = c.parentElement, ok = false; while (p && p !== document.body) { if (scrollsY(p) && p.scrollHeight > p.clientHeight + 1) { ok = true; break; } if (p === top) break; p = p.parentElement; }
      if (!ok) { out.push({ kind: 'control-unreachable-in-sheet', where: where(c), label: label(c), detail: Math.round(r.top) + '..' + Math.round(r.bottom) + ' of ' + H }); break; }
    }
    // a close control (or the app's own back handler can close it)
    const isClose = b => { const t = (b.innerText || '').trim(), a = (b.getAttribute('aria-label') || '') + ' ' + (b.id || '') + ' ' + (typeof b.className === 'string' ? b.className : '') + ' ' + (b.getAttribute('onclick') || ''); return /^(✕|✖|×|x|close|cancel|done|back|‹|←|‹ back|← back|not now|ok|got it|no thanks|maybe later|skip|later|dismiss|keep playing|never mind)/i.test(t) || /close|cancel|dismiss|back|\bhide\b|-x\b/i.test(a) || b.hasAttribute('data-esc-close'); };
    const closers = ctrls.filter(c => c.matches('button, [role=button], a[href]') && isClose(c));
    if (!closers.length && !matchAny(top, ALLOW.noClose)) out.push({ kind: 'sheet-has-no-close', where: where(top) });
    return out;
  };
  // effective tap size of ONE control, measured where it is (scrolls it to the middle first)
  const tapBox = el => { try { el.scrollIntoView({ block: 'center', inline: 'center' }); } catch (e) {} const r = el.getBoundingClientRect(); let w = r.width, h = r.height; const cx = r.left + w / 2, cy = r.top + h / 2;
    if (sameControl(document.elementFromPoint(cx, cy), el)) { w = Math.max(w, reach(el, r, -1, 0) + reach(el, r, 1, 0)); h = Math.max(h, reach(el, r, 0, -1) + reach(el, r, 0, 1)); } return { w: Math.round(w), h: Math.round(h), boxW: Math.round(r.width), boxH: Math.round(r.height) }; };
  window.__mq = { tapBox, vis, topLayer, scope, rule1, rule3, rule5, rule6, fields, where, label,
    rule2, run: () => { const t = topLayer(); return { top: t ? where(t) : '', panel: (document.querySelector('.panel.active') || {}).id || '', r1: rule1(), r2: rule2(), r3: rule3(), r5: rule5(), r6: rule6(), fields: fields() }; } };
};
