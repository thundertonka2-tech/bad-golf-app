# v2186: a cart's Group bets screen opens with its saved Unit restrictions.
import sys
root = sys.argv[1]
OLD = """games: existing, hcpRules: hcpRules, trackPutts: true, trackGirs: true, trackFairways: true }); } catch (e) {} };"""
NEW = """games: existing, hcpRules: hcpRules, trackPutts: true, trackGirs: true, trackFairways: true, unitCap: (t.settings && t.settings.groupUnitCap && Number(t.settings.groupUnitCap[gid])) || 0 }); } catch (e) {} };   // v2186 unitCap"""
for f in ['golf-app.html', 'www/index.html']:
    p = root + '/' + f; s = open(p, encoding='utf-8').read()
    assert s.count(OLD) == 1, f; s = s.replace(OLD, NEW); open(p, 'w', encoding='utf-8').write(s)
print('ok')
