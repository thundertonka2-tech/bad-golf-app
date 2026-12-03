# v2182 Tyler decision Q17: offline / no answer from the cloud -> show the phone's copy of the round you're playing
# right away and refresh quietly when the cloud answers. Three screens:
#  A. Games sheet of the live round on this phone: paints from the in-memory round (state.game) at once instead of
#     waiting on loadGame (which hung for as long as the network did). Behind it, pollGameOnce(code, true) asks the
#     cloud through the normal live-round path (stale rows refused, unsynced cells merged); only when that ADOPTED a
#     newer round (state.game replaced) and the sheet is still open does it redraw, keeping the scroll position.
#  B. Tee times: if the full read (friends list, events, cloud) has not painted within 400 ms, a pass from what the
#     phone already has (cached friends, the last events list, the cached schedule) paints first; the full pass then
#     paints over it. Sequence-guarded: the quick pass never paints after the full one, and an older render never
#     paints over a newer one; an identical list is not re-written.
#  C. Tournament home of the live round's event: the last good render of that home (this account, this phone) is
#     shown at once, inert, under "Showing this phone's copy -- updating..."; the real render replaces it. If the
#     event's reads fail (offline), the phone's copy stays (never an empty screen over it) with an "Offline" line and
#     retries every 30 s / on 'online' until it gets through or the screen closes. A ✕ tap during the wait is kept.
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from _common import run
E = [
 # ---------- A. Games sheet ----------
 ("  if (!g) { try { g = await loadGame(code); } catch (e) {} }\n",
  "  // v2182 Tyler decision Q17: the round being played on this phone paints from the phone's copy right away -- the cloud\n"
  "  // read (which waited as long as a dead network did) runs behind it, see _rbLiveLocal below.\n"
  "  let _rbLiveLocal = false, _rbPaintedFrom = null;\n"
  "  if (!g) {\n"
  "    try {\n"
  "      const _sg = (typeof state !== 'undefined' && state) ? state.game : null;\n"
  "      if (_sg && _sg.code === code && !_sg.finishedAt && Array.isArray(_sg.players) && _sg.players.length) { g = JSON.parse(JSON.stringify(_sg)); _rbLiveLocal = true; _rbPaintedFrom = _sg; }\n"
  "    } catch (e) { g = null; _rbLiveLocal = false; _rbPaintedFrom = null; }\n"
  "  }\n"
  "  if (!g) { try { g = await loadGame(code); } catch (e) {} }\n"),
 ("  // v1125: View now lands here instead of going through openRecent(), and\n",
  "  // v2182 Tyler decision Q17: drawn from the phone's copy -> ask the cloud the live-round way (pollGameOnce: stale rows are\n"
  "  // refused, this phone's unsynced cells are merged). Redraw only if that ADOPTED a newer round and the sheet is still open.\n"
  "  if (_rbLiveLocal) {\n"
  "    try {\n"
  "      setTimeout(function () {\n"
  "        (async function () {\n"
  "          try {\n"
  "            if (typeof pollGameOnce === 'function') await pollGameOnce(code, true);\n"
  "            if (!document.body.contains(ov)) return;\n"
  "            const _now = state && state.game;\n"
  "            if (!_now || _now === _rbPaintedFrom || _now.code !== code) return;   // the cloud had nothing newer\n"
  "            const _st = ov.scrollTop || 0;\n"
  "            close();\n"
  "            await openRoundBetsSheet(code, courseName, opts);\n"
  "            try { const _ovs = document.querySelectorAll('.modal-overlay.show'); const _nov = _ovs[_ovs.length - 1]; if (_nov && _nov.querySelector('#rb-body')) _nov.scrollTop = _st; } catch (e) {}\n"
  "          } catch (e) {}\n"
  "        })();\n"
  "      }, 60);\n"
  "    } catch (e) {}\n"
  "  }\n"
  "  // v1125: View now lands here instead of going through openRecent(), and\n"),
 ("else { await bgScBackfillTeeYards([g]); if (g.teeYards",
  "else { if (_rbLiveLocal) await Promise.race([bgScBackfillTeeYards([g]), new Promise(r => setTimeout(r, 800))]); else await bgScBackfillTeeYards([g]); if (g.teeYards"),   # v2182 Q17: the live round sheet waits at most 0.8 s on the course card
 # ---------- B. Tee times ----------
 ("async function renderTimes(){\n  try{ await _timesLoadMe(); }catch(e){}\n  try{ if(!_friendsCache || !_friendsCache.length) await _timesEnsureFriends(); }catch(e){}\n",
  "/* v2182 Tyler decision Q17: Tee times paints from the phone's copy when the cloud is slow. The full pass (friends list,\n"
  "   events, cloud) runs as before; if it has not painted within 400 ms a quick pass from what the phone already holds\n"
  "   paints first. st.seq guards order (a newer render owns the screen) and st.full stops a quick pass painting over the\n"
  "   full one. Resolves when either has painted, so callers that await it still get a drawn screen. */\n"
  "var _timesPaintSeq=0;\n"
  "async function renderTimes(){\n"
  "  var st={ seq:++_timesPaintSeq, full:false, localPainted:false };\n"
  "  var full=_renderTimesPass(st,false).catch(function(){}).then(function(){ st.full=true; });\n"
  "  var quick=new Promise(function(res){ setTimeout(function(){ if(st.full || st.seq!==_timesPaintSeq){ res(false); return; } _renderTimesPass(st,true).then(function(){ res(!!st.localPainted); }, function(){ res(false); }); }, 400); });\n"
  "  await new Promise(function(res){ full.then(res); quick.then(function(p){ if(p) res(); }); });\n"
  "}\n"
  "async function _renderTimesPass(st, local){\n"
  "  try{ await _timesLoadMe(); }catch(e){}\n"
  "  if(!local){ try{ if(!_friendsCache || !_friendsCache.length) await _timesEnsureFriends(); }catch(e){} }   // v2182 Q17: the quick pass uses the friends already on the phone\n"),
 ("  var items=[]; try{ items=await timesGetItems(); }catch(e){ items=[]; }\n",
  "  var items=[]; try{ items=await timesGetItems(!!local); }catch(e){ items=[]; }   // v2182 Q17\n"),
 ("  if(filter==='friends'){\n    var friends=[]; try{ friends=await _timesEnsureFriends(); }catch(e){}\n",
  "  if(filter==='friends'){\n    var friends=[]; try{ friends=local?(Array.isArray(_friendsCache)?_friendsCache:[]):await _timesEnsureFriends(); }catch(e){}   // v2182 Q17\n"),
 ("  el.innerHTML = toggle + out + shareRow;\n}\n",
  "  // v2182 Tyler decision Q17: never paint an older render over a newer one, never a quick pass over the full one, never the same list twice\n"
  "  var _tH = toggle + out + shareRow;\n"
  "  if(st){ if(st.seq!==_timesPaintSeq) return; if(local && st.full) return; if(!local) st.full=true; else st.localPainted=true; }\n"
  "  if(el._bgTimesH===_tH && el.firstChild) return;\n"
  "  el._bgTimesH=_tH;\n"
  "  el.innerHTML = _tH;\n}\n"),
 ("async function timesGetItems(){\n  var list=[]; try{ list=await getTourneys(); }catch(e){ list=[]; } if(!Array.isArray(list)) list=[];\n",
  "/* v2182 Tyler decision Q17: the schedule exactly as this phone last stored it (no cloud read), minus deleted ids. */\n"
  "function _timesLocalTourneys(){\n"
  "  var arr=[]; try{ arr=JSON.parse(localStorage.getItem(KEY_TOURNEYS)||'[]'); }catch(e){ arr=[]; } if(!Array.isArray(arr)) arr=[];\n"
  "  try{ var dead=JSON.parse(localStorage.getItem(KEY_DELETED_TOURNEYS)||'[]'); if(Array.isArray(dead) && dead.length){ var ds={}; dead.forEach(function(x){ ds[x]=1; }); arr=arr.filter(function(t){ return t && !ds[t.id]; }); } }catch(e){}\n"
  "  return arr;\n"
  "}\n"
  "async function timesGetItems(local){   // v2182 Q17: local = only what the phone already has\n"
  "  var list=[]; try{ list=local?_timesLocalTourneys():await getTourneys(); }catch(e){ list=[]; } if(!Array.isArray(list)) list=[];\n"),
 ("  try{ var _ev=await _timesEventItems(); if(_ev && _ev.length) out=out.concat(_ev); }catch(e){}\n",
  "  try{ var _ev=await _timesEventItems(local); if(_ev && _ev.length) out=out.concat(_ev); }catch(e){}\n"),
 ("async function _timesEventItems(){\n  var uid=_timesUid(); if(!uid || typeof supa==='undefined' || !supa) return [];\n  var c=window._timesEvCache;\n",
  "async function _timesEventItems(local){\n  var uid=_timesUid(); if(!uid || typeof supa==='undefined' || !supa) return [];\n  var c=window._timesEvCache;\n"
  "  if(local) return (c && c.uid===uid && Array.isArray(c.items)) ? c.items.slice() : [];   // v2182 Q17: the last list this phone read, however old\n"),
 # ---------- C. Tournament home ----------
 ("    if (k && k !== keepKey && k.indexOf('golf:course-gps-cache:') === 0) drop.push(k);\n",
  "    if (k && k !== keepKey && (k.indexOf('golf:course-gps-cache:') === 0 || k === 'golf:t2home-snap')) drop.push(k);   // v2182 Q17: the Tournament home copy is first to go when storage is full\n"),
 ("    try { console.warn('_bgRead ' + (label || '?') + ' failed:', (res && res.error) || 'no result'); } catch (e2) {}\n",
  "    try { console.warn('_bgRead ' + (label || '?') + ' failed:', (res && res.error) || 'no result'); } catch (e2) {}\n"
  "    try { if (/^t2Get/.test(String(label || ''))) window._bgT2ReadFails = (window._bgT2ReadFails || 0) + 1; } catch (e3) {}   // v2182 Q17: Tournament home knows its reads failed\n"),
 ("// Withdrawn players: stored as an id list in tournaments.settings — no\n",
  "/* v2182 Tyler decision Q17: Tournament home of the round you're playing shows this phone's last good copy at once.\n"
  "   The copy is the home's own HTML from the last render whose event reads all came back (this account, this event,\n"
  "   kept in memory and in localStorage 'golf:t2home-snap'). It is drawn INERT under a status line -- its buttons are\n"
  "   wired by renderT2Home, so nothing in it is tappable -- and the real render replaces it. If the event reads failed\n"
  "   the copy stays (an emptied home never covers it) and the open is retried every 30 s or on 'online' while it shows. */\n"
  "var _bgT2SnapMem = {}, _bgT2SnapSeq = 0, _bgT2SnapRetry = null, _bgT2SnapBusy = false;\n"
  "function _bgT2SnapUid() { try { return (typeof _authUser !== 'undefined' && _authUser && _authUser.id) ? String(_authUser.id) : ''; } catch (e) { return ''; } }\n"
  "function _bgT2SnapLiveTid() { try { const g = state && state.game; return (g && !g.finishedAt && g.t2 && g.t2.tournamentId) ? String(g.t2.tournamentId) : ''; } catch (e) { return ''; } }\n"
  "function _bgT2SnapGet(id) {\n"
  "  try {\n"
  "    const k = String(id || ''); if (!k) return null;\n"
  "    let s = _bgT2SnapMem[k] || null;\n"
  "    if (!s) { try { const o = JSON.parse(localStorage.getItem('golf:t2home-snap') || 'null'); if (o && o.id === k) s = o; } catch (e) { s = null; } }\n"
  "    return (s && s.html && s.uid === _bgT2SnapUid()) ? s : null;\n"
  "  } catch (e) { return null; }\n"
  "}\n"
  "function _bgT2SnapPut(id, html) {\n"
  "  try {\n"
  "    const s = { id: String(id), uid: _bgT2SnapUid(), html: String(html || ''), at: Date.now() };\n"
  "    if (!s.html || s.html.indexOf('bg-t2-snap') >= 0) return;\n"
  "    _bgT2SnapMem[s.id] = s;\n"
  "    if (s.html.length < 150000) { try { localStorage.setItem('golf:t2home-snap', JSON.stringify(s)); } catch (e) {} }   // plain setItem: never evicts anything for itself\n"
  "  } catch (e) {}\n"
  "}\n"
  "function _bgT2SnapPaint(body, s, offline) {\n"
  "  const T = (typeof bgT === 'function') ? bgT : (x => x);\n"
  "  body.innerHTML = '<div class=\"bg-t2-snap-note' + (offline ? ' is-off' : '') + '\" role=\"status\">' + escapeHtml(offline ? T('Offline \\u2014 showing this phone\\u2019s copy. It updates when you\\u2019re back online.') : T('Showing this phone\\u2019s copy \\u2014 updating\\u2026')) + '</div>'\n"
  "    + '<div class=\"bg-t2-snap\" inert>' + s.html + '</div>';\n"
  "}\n"
  "function _bgT2SnapRetryArm(id) {\n"
  "  try {\n"
  "    if (_bgT2SnapRetry) return;\n"
  "    const tick = function () {\n"
  "      try {\n"
  "        const body = document.getElementById('t2-home-body'), m = document.getElementById('t2-home-modal');\n"
  "        if (!body || !m || !m.classList.contains('show') || !body.querySelector(':scope > .bg-t2-snap')) { clearInterval(_bgT2SnapRetry); _bgT2SnapRetry = null; window.removeEventListener('online', tick); return; }\n"
  "        if (_bgT2SnapBusy || (typeof navigator !== 'undefined' && navigator.onLine === false)) return;\n"
  "        openT2Home(id);\n"
  "      } catch (e) {}\n"
  "    };\n"
  "    _bgT2SnapRetry = setInterval(tick, 30000);\n"
  "    window.addEventListener('online', tick);\n"
  "  } catch (e) {}\n"
  "}\n"
  "const _bgOpenT2HomeOrig = openT2Home;\n"
  "openT2Home = async function (id, _opts) {\n"
  "  const seq = ++_bgT2SnapSeq;\n"
  "  let shown = null;\n"
  "  try {\n"
  "    if (id && String(id) === _bgT2SnapLiveTid() && !(_opts && _opts.edit) && !(state._t2DayConfig && document.body.classList.contains('t2-day-config'))) {\n"
  "      const s = _bgT2SnapGet(id), body = document.getElementById('t2-home-body'), m = document.getElementById('t2-home-modal');\n"
  "      if (s && body && m) { _bgT2SnapPaint(body, s, false); m.classList.add('show'); shown = s; }\n"
  "    }\n"
  "  } catch (e) { shown = null; }\n"
  "  const f0 = window._bgT2ReadFails || 0;\n"
  "  let closedByUser = false;\n"
  "  const xb = document.getElementById('t2-home-close'); const onX = function () { closedByUser = true; };\n"
  "  try { if (shown && xb) xb.addEventListener('click', onX, true); } catch (e) {}\n"
  "  let r;\n"
  "  _bgT2SnapBusy = true;\n"
  "  try { r = await _bgOpenT2HomeOrig.apply(this, arguments); }\n"
  "  finally { _bgT2SnapBusy = false; try { if (xb) xb.removeEventListener('click', onX, true); } catch (e) {} }\n"
  "  try {\n"
  "    if (seq !== _bgT2SnapSeq) return r;                       // a newer open owns the screen\n"
  "    const body = document.getElementById('t2-home-body'), m = document.getElementById('t2-home-modal');\n"
  "    if (!body || !m) return r;\n"
  "    const failed = (window._bgT2ReadFails || 0) !== f0;\n"
  "    const stillSnap = !!body.querySelector(':scope > .bg-t2-snap');\n"
  "    if (shown && closedByUser) { m.classList.remove('show'); return r; }   // the player closed it while it loaded\n"
  "    if (shown && (stillSnap || failed)) { _bgT2SnapPaint(body, shown, true); m.classList.add('show'); _bgT2SnapRetryArm(id); return r; }\n"
  "    if (!failed && !stillSnap && m.classList.contains('show') && String(id) === _bgT2SnapLiveTid() && !_t2WizActive) _bgT2SnapPut(id, body.innerHTML);\n"
  "  } catch (e) {}\n"
  "  return r;\n"
  "};\n"
  "// Withdrawn players: stored as an id list in tournaments.settings — no\n"),
 ("  /* v2124: Friends card - message board panel + highlight tiles */",
  "  /* v2182 Tyler decision Q17: Tournament home drawn from the phone's copy */\n"
  "  .bg-t2-snap-note { font-size: 13px; font-weight: 600; color: var(--text-muted); background: var(--bg-surface-2, rgba(127,127,127,.08)); border-radius: 10px; padding: 8px 12px; margin: 0 40px 10px 0; }\n"
  "  .bg-t2-snap-note.is-off { color: var(--warn-text, #8a5a00); }\n"
  "  .bg-t2-snap { pointer-events: none; }\n"
  "  /* v2124: Friends card - message board panel + highlight tiles */"),
]
run(E)
