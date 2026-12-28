#!/usr/bin/env python3
# v2444 (Tyler 12/28): a tourney tile on Home / Tourneys listed every course of a multi-course event; more than one course now reads
# "Multiple courses". A single course is left as it is.
FILES = ['golf-app.html', 'www/index.html']
OLD = """.map(k => _dc[k] && _dc[k].name).filter(Boolean))].join(' \\u00b7 '); } catch (e) {}
        if (!_crs && _mi) _crs = _mi.course || '';"""
NEW = """.map(k => _dc[k] && _dc[k].name).filter(Boolean))]; _crs = _crs.length > 1 ? 'Multiple courses' : (_crs[0] || ''); } catch (e) { _crs = ''; }   // v2444: more than one course -> "Multiple courses"
        if (!_crs && _mi) _crs = _mi.course || '';"""
for f in FILES:
    src = open(f, encoding='utf-8', newline='').read()
    if "_crs.length > 1 ? 'Multiple courses'" in src: print(f, 'already applied'); continue
    assert src.count(OLD) == 1, (f, src.count(OLD))
    open(f, 'w', encoding='utf-8', newline='').write(src.replace(OLD, NEW)); print(f, 'patched')
