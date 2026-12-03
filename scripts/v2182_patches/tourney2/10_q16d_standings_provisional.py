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
# v2182 Tyler decision Q16 (d): the texted event standings said "FINAL STANDINGS" under a PROVISIONAL banner. While a
# group is still out the heading reads "STANDINGS (PROVISIONAL)".
apply([
("  } catch (e) {}\n  lines.push('FINAL STANDINGS', '');\n  (await _settleUpLinesFor(settlements, nm, findPlayer))",
 "  } catch (e) {}\n  lines.push((combinedPay && combinedPay.allFinished === false) ? 'STANDINGS (PROVISIONAL)' : 'FINAL STANDINGS', '');   // v2182 Tyler decision Q16d\n  (await _settleUpLinesFor(settlements, nm, findPlayer))"),
], '10_q16d_standings_provisional')
