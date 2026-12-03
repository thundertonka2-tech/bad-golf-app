import sys, os
def apply(edits, name):
    root = sys.argv[1] if len(sys.argv) > 1 else '.'
    for rel in ('golf-app.html', 'www/index.html'):
        p = os.path.join(root, rel)
        src = open(p, encoding='utf-8').read()
        for old, new in edits:
            assert src.count(old) == 1, '%s: %s expected exactly 1 match, got %d for: %s' % (name, rel, src.count(old), old[:140])
            src = src.replace(old, new)
        open(p, 'w', encoding='utf-8').write(src)
    print('OK ' + name)
# v2182 Tyler decision Q16 (e): cross-bet stakes are capped at 1000 units (the on-card builder, the setup checklist's
# builder, and the pair builder), and the units boxes say max 1000.
apply([
("  if (!isFinite(v) || v < 0) return 'Enter the units (0 is fine for bragging rights)';   // v2068\n  const names = (o && Array.isArray(o.names)) ? o.names : [];",
 "  if (!isFinite(v) || v < 0) return 'Enter the units (0 is fine for bragging rights)';   // v2068\n  if (v > 1000) return 'A cross bet is up to 1000 units';   // v2182 Tyler decision Q16e\n  const names = (o && Array.isArray(o.names)) ? o.names : [];"),
("  if (!isFinite(v) || v < 0) return 'Enter the units (0 is fine for bragging rights)';   // v2068\n  return { kind: kind, names: [a, b]",
 "  if (!isFinite(v) || v < 0) return 'Enter the units (0 is fine for bragging rights)';   // v2068\n  if (v > 1000) return 'A cross bet is up to 1000 units';   // v2182 Tyler decision Q16e\n  return { kind: kind, names: [a, b]"),
("   // v2068: 0 allowed (Kevin v Tyler for nothing)\n",
 "   // v2068: 0 allowed (Kevin v Tyler for nothing)\n  if (v > 1000) return 'A cross bet is up to 1000 units';   // v2182 Tyler decision Q16e\n"),
('id="xb-val" data-no-draft inputmode="decimal" min="0"', 'id="xb-val" data-no-draft inputmode="decimal" min="0" max="1000"'),
('id="t2xb-val" data-no-draft inputmode="decimal" min="0"', 'id="t2xb-val" data-no-draft inputmode="decimal" min="0" max="1000"'),
], '11_q16e_cross_cap_1000')
