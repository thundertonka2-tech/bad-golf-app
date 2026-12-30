#!/usr/bin/env python3
"""v2477: (1) an album photo whose last step reached the server while the answer got lost was taken for a failure, and its picture was deleted: an empty tile stayed in everybody's album.
Now a lost answer is checked first, and the picture is deleted only when the server itself said no. (2) A reply typed under a message somebody has just deleted vanished without a word;
it now says the message is gone. Safe to run twice."""
R = [
 ("  if (!r || r.error || !r.data || !r.data.ok) {\n    try { await B.remove([path, _bgPhotoThumbPath(path)]); } catch (e) {}\n",
  "  if (!r || r.error || !r.data || !r.data.ok) {\n    const _l = await _bgPhotoLost(r, path); if (_l) return _l;   // v2477\n    try { await B.remove([path, _bgPhotoThumbPath(path)]); } catch (e) {}\n"),
 ("  if (!r || r.error || !r.data || !r.data.ok) { try { await supa.storage.from('trip-media').remove(", "  if (!r || r.error || !r.data || !r.data.ok) { const _l = await _bgPhotoLost(r, path); if (_l) return _l; try { await supa.storage.from('trip-media').remove("),
 ("// Upload one photo into an album. ctx = {kind:'t'|'l', eid, week?, day?, hole?}\n", """/* v2477: no answer to "add this photo" (the signal dropped): it may well be in the album. Look; when that fails too, leave the picture where it is -- deleting it could leave an empty tile.
   null = the server answered no, so the picture can go. */
async function _bgPhotoLost(r, path) {
  const c = r && r.error && String(r.error.code || ''); if (!r || !r.error || /^[0-9A-Z]{5}$|^PGRST/.test(c)) return null;
  for (let i = 0; i < 2; i++) { await new Promise(z => setTimeout(z, 1500)); try { const q = await _promiseTimeout(supa.from('event_photos').select('id').eq('path', path).limit(1), 5000, 'phLook'); if (q && !q.error) return q.data && q.data[0] ? { ok: true, id: q.data[0].id } : null; } catch (e) {} }
  return { ok: false, reason: 'save' };
}
// Upload one photo into an album. ctx = {kind:'t'|'l', eid, week?, day?, hole?}
"""),
 ("    const p = msgs.find(m => m && m.id === parentId);\n    if (!p) return;\n", "    const p = msgs.find(m => m && m.id === parentId);\n    if (!p) { showToast('That message is gone'); renderHomeBoard(); return; }   // v2477\n"),
]
for f in ['golf-app.html', 'www/index.html']:
    s = open(f, encoding='utf-8').read()
    if 'function _bgPhotoLost(' in s: print('already applied:', f); continue
    for o, n in R: assert s.count(o) == 1, (f, o[:110], s.count(o)); s = s.replace(o, n)
    open(f, 'w', encoding='utf-8').write(s); print('patched', f)
