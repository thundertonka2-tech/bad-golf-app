# v2186: Edit settings on a live round opens with its Unit restrictions (both config builders).
import sys
root = sys.argv[1]
for f in ['golf-app.html', 'www/index.html']:
    p = root + '/' + f; s = open(p, encoding='utf-8').read()
    a = "roundPrivate: !!g.private,   // v1897"
    assert s.count(a) == 2, (f, s.count(a))
    s = s.replace(a, "roundPrivate: !!g.private,   // v1897\n        unitCap: bgUnitCapOf(g),   // v2186")
    open(p, 'w', encoding='utf-8').write(s)
print('ok')
