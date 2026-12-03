#!/usr/bin/env python3
# v2179 overnight QA (speed): bgScApplyMode rewrote every score cell's innerHTML on every paint, even when the
# cell already showed that view (the normal case: a freshly built Strokes card). On a 24-player event that is
# ~500 HTML parses + DOM swaps per score tap (and each swap wakes the twin-table observer). Only write a cell
# whose content actually differs. Same output; nothing else changes.
import sys, os
root = sys.argv[1] if len(sys.argv) > 1 else '.'
OLD = """    table.querySelectorAll('td[data-sc-orig]').forEach(td => {
      td.innerHTML = (mode === 'match') ? (td.dataset.scMatch || '')
                   : (mode === 'units') ? (td.dataset.scUnits || '')
                   : (mode === 'quota') ? (td.dataset.scQuota != null ? td.dataset.scQuota : td.dataset.scOrig)   // v2017
                   : (_pd) ? (td.dataset[_pd] != null ? td.dataset[_pd] : td.dataset.scOrig)   // v2020
                   : td.dataset.scOrig;
    });"""
NEW = """    table.querySelectorAll('td[data-sc-orig]').forEach(td => {
      const _v = (mode === 'match') ? (td.dataset.scMatch || '')
                   : (mode === 'units') ? (td.dataset.scUnits || '')
                   : (mode === 'quota') ? (td.dataset.scQuota != null ? td.dataset.scQuota : td.dataset.scOrig)   // v2017
                   : (_pd) ? (td.dataset[_pd] != null ? td.dataset[_pd] : td.dataset.scOrig)   // v2020
                   : td.dataset.scOrig;
      if (td.innerHTML !== _v) td.innerHTML = _v;   // v2179 overnight QA: only rewrite a cell that changes (was ~500 re-parses per score tap on a 24-player card)
    });"""
for rel in ('golf-app.html', 'www/index.html'):
    p = os.path.join(root, rel); src = open(p, encoding='utf-8').read()
    assert src.count(OLD) == 1, (rel, src.count(OLD))
    src = src.replace(OLD, NEW); open(p, 'w', encoding='utf-8').write(src); print('patched', rel)
