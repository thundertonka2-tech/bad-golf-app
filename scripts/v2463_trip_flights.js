/* v2463 (Tyler 12/29): "it should ask for the flight numbers for each player for arrival and departure, airline, and flight number ... put it in trips where it belongs."
   Every player on one list; tap him for one form with both ways. Saves the same plan items the Rides screen, airport pickups and itinerary already read. */
let _bgTxFlF = null;
function _bgTxFlOf(id, mid, dir) { return _bgTxPlanItems(id).find(x => x && x.kind === 'flight' && (((x.data || {}).fdir) === 'out' ? 'out' : 'in') === dir && ((x.data || {}).who || []).indexOf(mid) >= 0) || null; }
function _bgTxFlLine(D, f, dir) { const E = _bgTxEsc, w = dir === 'out' ? 'Leaving' : 'Arriving'; if (!f) return '<span class="bgfx-l is-none"><b>' + w + '</b><span>Not added</span></span>'; const when = [f.day ? _bgTxDayTitle(D.t, f.day).replace(/^Day \d+ \u00b7 /, '') : '', f.time ? _bgTxTime(f.time) : ''].filter(Boolean).join(' \u00b7 '); return '<span class="bgfx-l"><b>' + w + '</b><span data-noi18n>' + E([_bgTxFlightName(f), when].filter(Boolean).join(' \u00b7 ')) + '</span></span>'; }
function bgTxFlights(id) {
  const D = _bgTxData(id); if (!D) return; const E = _bgTxEsc, L = D.active.slice().sort((a, b) => (D.me && b.id === D.me.id ? 1 : 0) - (D.me && a.id === D.me.id ? 1 : 0));
  const inN = L.filter(m => _bgTxFlOf(id, m.id, 'in')).length, outN = L.filter(m => _bgTxFlOf(id, m.id, 'out')).length;
  let h = '<button type="button" class="bg-btn bg-btn--ghost bg-btn--sm bgtx-bk">\u2039 Trip plan</button><div class="bg-rd-title">Flights</div><div class="bgfx-sum"><span>Arriving <b>' + inN + '/' + L.length + '</b></span><span>Leaving <b>' + outN + '/' + L.length + '</b></span></div><p class="help-text">' + (D.admin ? 'Tap a player to add his flights.' : 'Tap your name to add your flights.') + '</p><div class="bgfx-list">';
  h += L.map(m => { const can = D.admin || (D.me && D.me.id === m.id), tag = can ? 'button type="button"' : 'div'; return '<' + tag + ' class="' + (can ? 'bg-btn ' : '') + 'bgfx-p" data-m="' + E(m.id) + '">' + _bgTxCrewAv(m.display_name, m.user_id) + '<span class="bgfx-mid"><span class="bgfx-n" data-noi18n>' + E(m.display_name || '') + '</span>' + _bgTxFlLine(D, _bgTxFlOf(id, m.id, 'in'), 'in') + _bgTxFlLine(D, _bgTxFlOf(id, m.id, 'out'), 'out') + '</span>' + (can ? '<span class="bgfx-go" aria-hidden="true">\u203a</span>' : '') + '</' + (can ? 'button' : 'div') + '>'; }).join('');
  h += '</div>' + (D.me || D.admin ? '<button type="button" class="bg-btn bg-btn--full bgfx-many">Several players on one flight</button>' : '') + '<div class="bdg-sheet-btns"><button type="button" class="bg-btn bg-btn--ghost bg-btn--full bgtx-bk">Done</button></div>';
  const ov = _bgTxSheet(h, 'bgtx-flts'); _bgTxCur = { id: id, tab: 'flights' };
  ov.querySelectorAll('.bgtx-bk').forEach(b => b.onclick = () => bgTxPlan(id)); ov.querySelectorAll('button.bgfx-p').forEach(b => b.onclick = () => bgTxFlightsOf(id, b.dataset.m)); { const b = ov.querySelector('.bgfx-many'); if (b) b.onclick = () => bgTxItemEdit(id, null, 'flight'); }
}
function bgTxFlightsOf(id, mid) {
  const D = _bgTxData(id), m = D && D.active.find(x => x.id === mid); if (!m || !(D.admin || (D.me && D.me.id === mid))) return; const E = _bgTxEsc, opts = _bgTxDayOpts(D.t), days = [['', 'Pick a day']].concat(opts), nums = opts.filter(o => /^\d+$/.test(o[0]));
  const S = _bgTxFlF = { id: id, mid: mid, f: { in: _bgTxFlOf(id, mid, 'in'), out: _bgTxFlOf(id, mid, 'out') } };
  const sec = dir => { const f = S.f[dir], d = (f && f.data) || {}, day = f ? (f.day == null ? '' : String(f.day)) : (nums.length ? nums[dir === 'in' ? 0 : nums.length - 1][0] : ''), k = 'bgfx-' + dir + '-';
    return '<div class="bgfx-sec"><div class="bg-rd-h">' + (dir === 'in' ? 'Arriving' : 'Leaving') + '</div><div class="bgfx-2"><div><label class="bgtrip-lbl" for="' + k + 'a">Airline</label><input data-no-draft class="bgtrip-in" id="' + k + 'a" maxlength="40" autocomplete="off" list="bgfx-airs" placeholder="American" value="' + E(d.airline || '') + '"></div><div><label class="bgtrip-lbl" for="' + k + 'n">Flight number</label><input data-no-draft class="bgtrip-in" id="' + k + 'n" maxlength="20" autocomplete="off" autocapitalize="characters" placeholder="1234" value="' + E((f && f.title) || '') + '"></div></div>'
      + '<div class="bgtx-mt"><label class="bgtx-mtile"><span class="bgtx-mtl">Day</span><select data-no-draft class="bgtx-mtdate" id="' + k + 'd">' + days.map(o => '<option value="' + o[0] + '"' + (day === o[0] ? ' selected' : '') + '>' + E(o[1].replace(/^Day \d+ \u00b7 /, '')) + '</option>').join('') + '</select></label><label class="bgtx-mtile"><span class="bgtx-mtl">' + (dir === 'in' ? 'Lands' : 'Takes off') + '</span><input data-no-draft type="time" class="bgtx-mtdate" id="' + k + 't" value="' + E((f && f.time) || '') + '"></label></div></div>'; };
  const h = '<button type="button" class="bg-btn bg-btn--ghost bg-btn--sm bgtx-bk">\u2039 Flights</button><div class="bg-rd-title bgfx-who">' + _bgTxCrewAv(m.display_name, m.user_id) + '<span data-noi18n>' + E(m.display_name || '') + '</span></div>' + sec('in') + sec('out') + '<datalist id="bgfx-airs">' + BG_TX_AIRLINES.map(a => '<option value="' + a[0] + '">').join('') + '</datalist><div class="bdg-sheet-btns"><button type="button" class="bg-btn bg-btn--primary bg-btn--full bgfx-save">Save flights</button><button type="button" class="bg-btn bg-btn--ghost bg-btn--full bgtx-bk">Cancel</button></div>';
  const ov = _bgTxSheet(h, 'bgtx-flts'); _bgTxCur = { id: id, tab: 'flights' }; ov.querySelectorAll('.bgtx-bk').forEach(b => b.onclick = () => bgTxFlights(id));
  ov.querySelector('.bgfx-save').onclick = async e => { const b = e.currentTarget; if (b.disabled) return; b.disabled = true; try { await _bgTxFlSave(ov, S); } finally { try { b.disabled = false; } catch (x) {} } };
}
async function _bgTxFlSave(ov, S) {
  const D = _bgTxData(S.id); if (!D) return; const T = 'trip_plan_items', toast = m => { try { showToast(m); } catch (e) {} }, want = {}, low = v => String(v || '').trim().toLowerCase();
  for (const dir of ['in', 'out']) { const v = k => String((ov.querySelector('#bgfx-' + dir + '-' + k) || {}).value || '').trim(), w = { airline: v('a'), title: v('n'), day: v('d'), time: v('t') }; w.any = !!(w.airline || w.title || w.time); if (w.any && !w.title) { toast(dir === 'in' ? 'Add the arriving flight number' : 'Add the leaving flight number'); return; } want[dir] = w; }
  let bad = false, n = 0; const run = async q => { let r; try { r = await q; } catch (e) { r = { error: e }; } if (!r || r.error || !(r.data || []).length) bad = true; };
  for (const dir of ['in', 'out']) {
    const w = want[dir], f = S.f[dir], fd = (f && f.data) || {}, mine = f && _bgTxCanItem(D, f), who = (f && ((BG_TRIPS.plan[S.id] || []).find(x => x.id === f.id) || f).data.who) || [];
    if (f ? (w.any && low(w.airline) === low(fd.airline) && low(w.title) === low(f.title) && w.day === String(f.day == null ? '' : f.day) && w.time === String(f.time || '')) : !w.any) continue; n++;
    const row = { trip_id: S.id, kind: 'flight', day: w.day || null, time: w.time || null, title: w.title.slice(0, 120) };
    if (f && mine && who.length < 2) { await run(w.any ? supa.from(T).update(Object.assign({}, row, { data: Object.assign({}, fd, { who: [S.mid], fdir: dir, airline: w.airline || null }) })).eq('id', f.id).select('id') : supa.from(T).delete().eq('id', f.id).select('id')); continue; }
    if (f && mine) await run(supa.from(T).update({ data: Object.assign({}, fd, { who: who.filter(x => x !== S.mid) }) }).eq('id', f.id).select('id'));   // others stay on the shared flight
    if (bad) break; if (!w.any) { if (f && !mine) { toast('Ask the commissioner to take you off that flight'); return; } continue; }
    const same = _bgTxPlanItems(S.id).find(x => x.kind === 'flight' && x !== f && _bgTxCanItem(D, x) && ((x.data || {}).fdir === 'out' ? 'out' : 'in') === dir && low(_bgTxAirCode((x.data || {}).airline)) === low(_bgTxAirCode(w.airline)) && low(x.title) === low(w.title) && String(x.day == null ? '' : x.day) === w.day && String(x.time || '') === w.time);
    if (same) await run(supa.from(T).update({ data: Object.assign({}, same.data, { who: (same.data.who || []).filter(x => x !== S.mid).concat([S.mid]) }) }).eq('id', same.id).select('id'));   // same plane: one flight, so one pickup
    else await run(supa.from(T).insert(Object.assign({}, row, { data: { who: [S.mid], fdir: dir, airline: w.airline || null }, created_by: D.uid })).select('id'));
  }
  toast(bad ? 'Couldn\u2019t save \u2014 try again' : n ? 'Flights saved' : 'No changes'); if (bad) { await _bgTxRefresh(S.id, () => {}); S.f = { in: _bgTxFlOf(S.id, S.mid, 'in'), out: _bgTxFlOf(S.id, S.mid, 'out') }; return; }
  _bgTxFlF = null; if (n) await _bgTxRefresh(S.id, () => bgTxFlights(S.id)); else bgTxFlights(S.id);
}
try { document.addEventListener('click', async e => {   // the trip form's Add flights: save (or create) the trip, then the list
  const b = e.target && e.target.closest && e.target.closest('.bgtrip-mkfl'); if (!b) return; e.preventDefault(); const F = _bgTxF; if (!F || b.disabled) return;
  _bgTxRead(); b.disabled = true; F._thenFlights = true; try { await _bgTxSave(F); } finally { F._thenFlights = false; try { b.disabled = false; } catch (x) {} }
}, true); } catch (e) {}
try { window.bgTxFlights = bgTxFlights; } catch (e) {}
