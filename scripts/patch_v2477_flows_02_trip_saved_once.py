#!/usr/bin/env python3
"""v2477: on a weak signal a trip payment, expense, plan item, stay or new trip could reach the server while the answer got lost. The app said "Couldn't save, try again", and trying again saved it
twice: a player showed as having paid double. Every new trip row now carries its own number from the phone (bgTxInsOnce): a second try sends the same number, which the server can only store
once, and a lost answer is checked before saying it failed. Nothing changes on the server. Safe to run twice."""
FN = """/* v2477: save new trip rows so that a second try can never store them twice. Each row gets its number here; the same rows sent again within 15 minutes keep their numbers. When the answer
   is lost (no signal), it looks once whether they arrived. Returns what the insert would have returned. A receipt picture is sent again under a new name, so it does not count as a change. */
const _bgTxOnce = new Map();
async function bgTxInsOnce(table, rows) {
  const list = Array.isArray(rows) ? rows : [rows], key = table + JSON.stringify(list, (k, v) => k === 'receipt_path' ? undefined : v), now = Date.now(), was = _bgTxOnce.get(key);
  let ids = was && now - was.at < 9e5 ? was.ids : null; const again = !!ids;
  if (!ids) { try { ids = list.map(() => crypto.randomUUID()); } catch (e) { ids = null; } }
  if (!ids) return await supa.from(table).insert(rows).select('id');   // a very old phone: as before
  _bgTxOnce.set(key, { ids: ids, at: now });
  let r; try { r = await supa.from(table).insert(Array.isArray(rows) ? list.map((x, i) => Object.assign({ id: ids[i] }, x)) : Object.assign({ id: ids[0] }, rows)).select('id'); } catch (e) { r = { data: null, error: e || { message: 'failed' } }; }
  if (r && !r.error) { if ((r.data || []).length) _bgTxOnce.delete(key); return r; }
  const code = String((r && r.error && r.error.code) || '');
  if ((code === '23505' && again) || !/^[0-9A-Z]{5}$|^PGRST/.test(code)) {   // already there, or no answer at all: look
    try { const q = await _promiseTimeout(supa.from(table).select('id').in('id', ids), 3000, 'txLook'); if (q && !q.error && (q.data || []).length === ids.length) { _bgTxOnce.delete(key); return { data: ids.map(id => ({ id: id })), error: null }; } } catch (e) {}
  }
  return r;
}
async function _bgTxSave(F) {
"""
R = [
 ("async function _bgTxSave(F) {\n", FN),
 ("      const r = await supa.from('trips').insert(row).select('id').single();\n", "      const r = await bgTxInsOnce('trips', row);\n"),
 ("      id = F._newId = r.data.id;\n", "      id = F._newId = r.data[0].id;\n"),
 ("const r2 = await supa.from('trip_members').insert(ins); if (r2.error) { for", "const r2 = await bgTxInsOnce('trip_members', ins); if (r2.error) { for"),
 ("r = await supa.from('trip_expenses').insert(row).select('id'); }\n  } catch (e) { r = { error: e }; }", "r = await bgTxInsOnce('trip_expenses', row); }\n  } catch (e) { r = { error: e }; }"),
 ("    const r2 = await supa.from('trip_payments').insert(row).select('id');\n    if (r2.error || !(r2.data || []).length) { sv.disabled = false; try { showToast('Couldn\\u2019t save \\u2014 try again'); } catch (e) {} return; }\n    try { showToast(P.refund", "    const r2 = await bgTxInsOnce('trip_payments', row);\n    if (r2.error || !(r2.data || []).length) { sv.disabled = false; try { showToast('Couldn\\u2019t save \\u2014 try again'); } catch (e) {} return; }\n    try { showToast(P.refund"),
 ("r2 = await supa.from('trip_payments').insert(recs).select('id');", "r2 = await bgTxInsOnce('trip_payments', recs);"),
 ("    const r2 = await supa.from('trip_payments').insert(row).select('id');\n    if (r2.error || !(r2.data || []).length) { sv.disabled = false; try { showToast('Couldn\\u2019t save \\u2014 try again'); } catch (e) {} return; }\n    try { showToast('Sent", "    const r2 = await bgTxInsOnce('trip_payments', row);\n    if (r2.error || !(r2.data || []).length) { sv.disabled = false; try { showToast('Couldn\\u2019t save \\u2014 try again'); } catch (e) {} return; }\n    try { showToast('Sent"),
 ("  const r2 = await supa.from('trip_payments').insert(row).select('id');\n  if (r2.error || !(r2.data || []).length) { b.disabled", "  const r2 = await bgTxInsOnce('trip_payments', row);\n  if (r2.error || !(r2.data || []).length) { b.disabled"),
 ("try { const r2 = await supa.from('trip_payments').insert(row).select('id'); ok = ", "try { const r2 = await bgTxInsOnce('trip_payments', row); ok = "),
 ("else { row.created_by = D.uid; r = await supa.from('trip_plan_items').insert(row).select('id'); } } catch (e) { r = { error: e }; }", "else { row.created_by = D.uid; r = await bgTxInsOnce('trip_plan_items', row); } } catch (e) { r = { error: e }; }"),
 ("else { const r = await supa.from('trip_stays').insert(rec).select('id').single(); if (r.error) throw r.error; sid = S._newSid = r.data.id; }", "else { const r = await bgTxInsOnce('trip_stays', rec); if (r.error) throw r.error; sid = S._newSid = r.data[0].id; }"),
 ("const r = await supa.from('trip_expenses').insert(ex).select('id').single(); if (r.error) throw r.error; expId = r.data.id;", "const r = await bgTxInsOnce('trip_expenses', ex); if (r.error) throw r.error; expId = r.data[0].id;"),
 ("  try { const r = await supa.from('trip_expenses').insert(rows).select('id'); if (r.error) throw r.error; F.newExps = []; return true; }", "  try { const r = await bgTxInsOnce('trip_expenses', rows); if (r.error) throw r.error; F.newExps = []; return true; }"),
]
for f in ['golf-app.html', 'www/index.html']:
    s = open(f, encoding='utf-8').read()
    if 'function bgTxInsOnce(' in s: print('already applied:', f); continue
    for o, n in R: assert s.count(o) == 1, (f, o[:110], s.count(o)); s = s.replace(o, n)
    open(f, 'w', encoding='utf-8').write(s); print('patched', f)
