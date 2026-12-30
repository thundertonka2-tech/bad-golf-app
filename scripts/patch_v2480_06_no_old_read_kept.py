#!/usr/bin/env python3
"""v2480: a read of the event's rounds that was on its way when a score was saved put the old rounds back in the 6-second memory. It is only kept when nothing was saved meanwhile. Safe to run twice."""
import os
A = """    _t2FieldRoundsCache[_id] = { at: Date.now(), rows: null, inflight: _p };
"""
B = """    const _ent = _t2FieldRoundsCache[_id] = { at: Date.now(), rows: null, inflight: _p };
"""
C = """    if (_r && !_r.error && Array.isArray(_r.data)) _t2FieldRoundsCache[_id] = { at: Date.now(), rows: _r.data, inflight: null };
"""
D = """    if (_t2FieldRoundsCache[_id] !== _ent) return _r;   // v2480: a round was saved while this was on its way: not kept
""" + C
for f in ('golf-app.html', 'www/index.html'):
    s = open(f, encoding='utf-8', newline='').read(); nl = '\r\n' if '\r\n' in s[:4000] else '\n'; z = lambda x: x.replace('\n', nl)
    if z(D) in s: print(f, 'already'); continue
    for a, b in ((A, B), (C, D)): assert s.count(z(a)) == 1, (f, a[:60], s.count(z(a))); s = s.replace(z(a), z(b))
    open(f + '.tmp', 'w', encoding='utf-8', newline='').write(s); os.replace(f + '.tmp', f); print(f, 'ok')
