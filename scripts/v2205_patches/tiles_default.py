import sys, re
KEYS = ['bg_sc_view', 'bg_gt_view', 'bg_rb_sc_view', 'bg_sum_sc_view', 'bg_board_sc_view', 'bg_gps_card_view']
ANCHOR = "function bgScStandMode() {"
MIG = """/* v2205 (Tyler 12/3: "everything in the app should default to tiles. I clicked scorecard from GPS and it took me to
   the standard view"): every Standard / Tiles switch used to be remembered on the phone for good, one per screen, so a
   single tap on Standard months ago kept that screen in Standard. The choice now lasts only until the app is closed
   (sessionStorage), and any old remembered Standard is cleared, so every scorecard and game sheet opens in Tiles. */
try { ['""" + "','".join(KEYS) + """'].forEach(function (k) { try { localStorage.removeItem(k); } catch (e) {} }); } catch (e) {}
"""
for f in sys.argv[1:]:
    t = open(f).read()
    n = 0
    for k in KEYS:
        for verb in ('getItem', 'setItem'):
            a = "localStorage." + verb + "('" + k + "'"
            c = t.count(a); n += c
            t = t.replace(a, "sessionStorage." + verb + "('" + k + "'")
    assert t.count(ANCHOR) == 1
    t = t.replace(ANCHOR, MIG + ANCHOR)
    for a, b in [("BGVER=v2026.11.2204", "BGVER=v2026.11.2205"), ("const BG_BUILD = 'v2026.11.2204';", "const BG_BUILD = 'v2026.11.2205';")]:
        assert t.count(a) == 1; t = t.replace(a, b)
    assert not re.search(r"localStorage\.(get|set)Item\('(" + "|".join(KEYS) + r")'", t)
    open(f, 'w').write(t); print(f, 'swapped', n)
