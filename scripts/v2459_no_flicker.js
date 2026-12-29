/* v2459 (Tyler 12/29: "the screen flickers now when I enter in scores"). Three things. (0) The tapped score button faded from grey to blue with a white number on it, so the number blanked for a moment on every tap: no fade any more (CSS). (1) Every score redraws the tiles, and each picture on them was a new one that had to be loaded and decoded again, so it could blank
   for a moment: a picture that was on screen a moment ago is put back as it was, before the screen is painted. (2) My own save comes back from the server a moment later and redrew everything: the same round is not redrawn. */
const _bgPic = { pool: new Map(), kept: new WeakSet(), dud: new WeakSet(), n: 0 };
function _bgPicSig(i) { const a = i.attributes; let s = ''; for (let k = 0; k < a.length; k++) s += a[k].name + '=' + a[k].value + '|'; return s; }
function bgPicKeep(recs) {
  try {
    const P = _bgPic, imgs = (n, f) => { if (n.nodeType !== 1) return; if (n.tagName === 'IMG') f(n); else if (n.firstElementChild) n.querySelectorAll('img').forEach(f); };
    recs.forEach(r => r.removedNodes.forEach(n => imgs(n, i => { if (i.isConnected || P.dud.has(i) || !i.complete || !i.naturalWidth) return; const s = _bgPicSig(i), l = P.pool.get(s) || []; if (l.indexOf(i) >= 0) return; l.push(i); if (l.length > 16) l.shift(); P.pool.set(s, l); if (P.pool.size > 160) P.pool.delete(P.pool.keys().next().value); })));
    recs.forEach(r => r.addedNodes.forEach(n => imgs(n, i => { if (!i.isConnected || P.kept.has(i)) return; P.kept.add(i); const l = P.pool.get(_bgPicSig(i)); let o = null; while (l && l.length && !o) { o = l.pop(); if (o.isConnected || o === i) o = null; } if (o) { P.kept.add(o); P.dud.add(i); P.n++; i.replaceWith(o); } })));
  } catch (e) {}
}
try { const _pw = () => { ['panel-score', 'panel-board'].forEach(k => { const e = document.getElementById(k); if (e && typeof MutationObserver === 'function') new MutationObserver(bgPicKeep).observe(e, { childList: true, subtree: true }); }); }; if (document.getElementById('panel-score')) _pw(); else document.addEventListener('DOMContentLoaded', _pw); } catch (e) {}
function bgRoundSig(g) { try { const w = v => Array.isArray(v) ? '[' + Array.from(v, x => w(x)).join() + ']' : v && typeof v === 'object' ? '{' + Object.keys(v).sort().filter(k => k !== 'updatedAt' && v[k] !== undefined).map(k => k + ':' + w(v[k])).join() + '}' : JSON.stringify(v === undefined ? null : v); return w(g); } catch (e) { return null; } }
