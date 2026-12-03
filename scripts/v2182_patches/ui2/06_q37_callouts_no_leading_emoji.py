#!/usr/bin/env python3
# v2182 Tyler decision Q37: in-app callout lines lose their leading emoji:
#   ⚠️ N possible duplicate players · 🔒 X is LOCKED · 🥇 Champion: … · 🏁 Every day is finished · 🔁 Most mulligans (x2)
#   👑 You're the scorekeeper · 💧 Sips · hole N / 💧 Sips this hole · admin ✅ SWEEP COMPLETE / ❌ sweep FAILED / ✅ DONE banners
# Text messages / share texts and the shared picture canvas KEEP their emoji (different code paths, untouched here).
# Each changed line gets a "// v2182 Tyler decision Q37" comment line above it (every such line starts in code, never
# inside a string or template). The emoji-less wording gets its translations (the same text minus the emoji) in
# scripts/i18n/overrides.json -- pattern keys ("{0} is LOCKED") are not matched loosely, so without them the line would
# show in English -- then the language files are rebuilt with scripts/i18n/build_i18n.py.
# Edits BOTH golf-app.html and www/index.html. No BGVER/BG_BUILD bump.   Usage: python3 06_....py <repo_root>
import sys, os, json, subprocess
ROOT = sys.argv[1] if len(sys.argv) > 1 else '.'
CMT = '// v2182 Tyler decision Q37: no leading emoji on in-app callouts (share texts / the shared picture keep theirs)'
EDITS = [
    ('margin-bottom:4px">⚠️ \' + dupes.length + \' possible duplicate player', 'margin-bottom:4px">\' + dupes.length + \' possible duplicate player'),
    ('margin-bottom:4px">🔒 \' + esc(nm) + \' is LOCKED</div>\'', 'margin-bottom:4px">\' + esc(nm) + \' is LOCKED</div>\''),
    ('div.innerHTML += `<div class="sub" style="color:var(--accent);font-weight:700">🔁 Most mulligans: ',
     'div.innerHTML += `<div class="sub" style="color:var(--accent);font-weight:700">Most mulligans: '),
    ('html += `<div class="small-text" style="margin-top:8px;padding-top:8px;border-top:1px solid var(--border);color:var(--accent);font-weight:700">🔁 Most mulligans: ',
     'html += `<div class="small-text" style="margin-top:8px;padding-top:8px;border-top:1px solid var(--border);color:var(--accent);font-weight:700">Most mulligans: '),
    ('margin:2px 0">🥇 Champion: \' + nm(st.champion)', 'margin:2px 0">Champion: \' + nm(st.champion)'),
    ('color:var(--money-pos)">🏁 Every day is finished — see the E', 'color:var(--money-pos)">Every day is finished — see the E'),
    ('padding-right:20px">👑 You\\\'re the scorekeeper — Group \'', 'padding-right:20px">You\\\'re the scorekeeper — Group \''),
    ('<div class="lbl">💧 Sips this hole — tap to log a manual event</div>', '<div class="lbl">Sips this hole — tap to log a manual event</div>'),
    ('margin-bottom:4px">💧 Sips · hole \' + h', 'margin-bottom:4px">Sips · hole \' + h'),
    ('margin-bottom:6px">✅ \'+st+\' SWEEP COMPLETE</div>\'', 'margin-bottom:6px">\'+st+\' SWEEP COMPLETE</div>\''),
    ('margin-bottom:6px">❌ \'+st+\' sweep FAILED at step \'', 'margin-bottom:6px">\'+st+\' sweep FAILED at step \''),
    ("title.textContent = '✅ DONE — ' + totalHoles", "title.textContent = 'DONE — ' + totalHoles"),
]
for f in ('golf-app.html', 'www/index.html'):
    p = os.path.join(ROOT, f); src = open(p, encoding='utf-8').read()
    for old, new in EDITS:
        assert src.count(old) == 1, (f, old[:70], src.count(old))
        i = src.index(old); ls = src.rindex('\n', 0, i) + 1
        line = src[ls:src.index('\n', i)]
        ind = line[:len(line) - len(line.lstrip())]
        assert not line.lstrip().startswith('`'), ('line may sit inside a template literal', line[:80])   # ' and " strings cannot span lines
        src = src[:ls] + ind + CMT + '\n' + src[ls:i] + new + src[i + len(old):]
    open(p, 'w', encoding='utf-8').write(src); print(f, 'ok')

# translations for the emoji-less wording: the existing text minus its leading emoji
SRC = os.path.join(ROOT, 'scripts', 'i18n', 'source_app.json'); OVP = os.path.join(ROOT, 'scripts', 'i18n', 'overrides.json')
src = json.load(open(SRC, encoding='utf-8')); ov = json.load(open(OVP, encoding='utf-8'))
m = {k: dict(v) for k, v in src.items()}
for k, v in ov.items(): m.setdefault(k, {}).update(v)
OLDKEYS = ['⚠️ {0} possible duplicate player{1}', '🔒 {0} is LOCKED', '🏁 Every day is finished — see the Event Leaderboard.',
           '🔁 Most mulligans: {0} ({1})', "👑 You're the scorekeeper — Group {0}", "👑 You're the scorekeeper — Group",
           '💧 Sips · hole {0}', '💧 Sips · hole', '💧 Sips this hole — tap to log a manual event',
           '✅ {0} SWEEP COMPLETE', '❌ {0} sweep FAILED at step {1} of 6', '✅ DONE — {0} holes · {1} mapped · {2} failed{3}']
added = 0
for k in OLDKEYS:
    assert k in m, ('no source entry', k)
    emo, nk = k.split(' ', 1)
    if nk in m: continue          # e.g. "Champion: {0}" is already there
    nv = {}
    for L in ('es', 'ko', 'ja', 'zh'):
        t = m[k].get(L)
        assert t and t.startswith(emo + ' '), (k, L, t)
        nv[L] = t[len(emo) + 1:]
    ov[nk] = nv; added += 1
open(OVP, 'w', encoding='utf-8', newline='\n').write(json.dumps(ov, ensure_ascii=False, indent=1) + '\n')
print('overrides.json: +%d emoji-less callout strings' % added)
r = subprocess.run([sys.executable, os.path.join(ROOT, 'scripts', 'i18n', 'build_i18n.py')], cwd=ROOT, capture_output=True, text=True)
print(r.stdout.strip()); assert r.returncode == 0, r.stdout + r.stderr
