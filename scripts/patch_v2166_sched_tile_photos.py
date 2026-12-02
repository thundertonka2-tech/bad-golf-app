import sys
def patch(path):
    s = open(path, encoding='utf-8').read()
    helper = """/* v2166 (Tyler: "the profile pictures are not showing up on these scheduled tournaments"): the bubbles were
   given the SHORT names ("Tyler O"), and photos are found by full name. Short name for the label, full for the photo. */
function bgRtPeopleFromList(full) {
  try {
    const fulls = String(full || '').split(',').map(x => x.trim()).filter(Boolean);
    let shorts = []; try { shorts = (typeof shortNameList === 'function') ? String(shortNameList(fulls.join(', ')) || '').split(',').map(x => x.trim()).filter(Boolean) : []; } catch (e) { shorts = []; }
    if (shorts.length !== fulls.length) shorts = fulls.slice();
    return fulls.map((f, i) => ({ name: shorts[i] || f, full: f }));
  } catch (e) { return []; }
}
function _bgSchedT2RowEl(r) {"""
    E = [("function _bgSchedT2RowEl(r) {", helper, 'helper'),
         ("""    const _ppl = String(who || '').split(',').map(x => x.trim()).filter(Boolean).map(x => ({ name: x }));""",
          """    const _ppl = bgRtPeopleFromList(r.who);   // v2166: full names so the photos show""", 'rounds'),
         ("""          const _ppl = String(_whoS || '').split(',').map(x => x.trim()).filter(Boolean).map(x => ({ name: x }));""",
          """          const _ppl = bgRtPeopleFromList(_x.who);   // v2166: full names so the photos show""", 'home')]
    for o, n, nm in E:
        c = s.count(o); assert c == 1, (path, nm, c); s = s.replace(o, n)
    s = s.replace('<!--BGVER=v2026.11.2165-->', '<!--BGVER=v2026.11.2166-->', 1)
    s = s.replace("const BG_BUILD = 'v2026.11.2165';", "const BG_BUILD = 'v2026.11.2166';", 1)
    assert 'BGVER=v2026.11.2166' in s and "BG_BUILD = 'v2026.11.2166'" in s
    open(path, 'w', encoding='utf-8').write(s); print('ok', path)
for p in sys.argv[1:]: patch(p)
