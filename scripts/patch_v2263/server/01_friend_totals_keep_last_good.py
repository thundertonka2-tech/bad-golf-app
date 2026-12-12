#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""v2263 (server #33) 01 -- a friend's lifetime totals dropped to "newest 20 rounds" whenever one read failed.

Since v2208 a player list keeps each OTHER player's newest 20 rounds; the full history of an account
holder lives on the server (player_stats) and is added back on every Friends board / player card / Stats
read (mergedPlayerHistory, the board's _lbHistory). fetchAllPlayerStats() remembered a good read for 30 s
and then, if the next read FAILED (no signal on the course, a time-out), answered "unknown" -- so the
board and the card recomputed every total from the trimmed list on the phone: rounds played, units,
averages all read low for anyone with more than 20 rounds, although a complete copy from a minute
earlier was still in memory.

Fix: a failed read answers with the last complete read of this session (same account -- the copy is
already dropped on sign-out), and does not hit the dead network again for 15 s. A successful read
behaves exactly as before. With no earlier good read the answer is still "unknown", as before.
Handicap code is not touched.
"""
import sys
PATCH = '01_friend_totals_keep_last_good'
EDITS = [
    ("""  if (!supa) return null;
  try { if (_allStatsCache && (Date.now() - _allStatsCacheAt) < 30000) return _allStatsCache; } catch (e) {}
""",
     """  if (!supa) return null;
  try { if (_allStatsCache && (Date.now() - _allStatsCacheAt) < 30000) return _allStatsCache; } catch (e) {}
  /* v2263 (#33): a read that just failed is not retried for 15 s -- the last complete read answers meanwhile */
  try { if (_allStatsCache && window._bgAllStatsFailAt && (Date.now() - window._bgAllStatsFailAt) < 15000) return _allStatsCache; } catch (e) {}
""",
     'fetchAllPlayerStats: no retry storm after a failed read'),
    ("""      if (error || !Array.isArray(data)) return null;
      out = (out || []).concat(data);
      if (data.length < PAGE || out.length >= MAX) break;""",
     """      if (error || !Array.isArray(data)) { try { window._bgAllStatsFailAt = Date.now(); } catch (e2) {} return _allStatsCache || null; }   /* v2263 (#33): the last COMPLETE read, never the trimmed list */
      out = (out || []).concat(data);
      if (data.length < PAGE || out.length >= MAX) break;""",
     'fetchAllPlayerStats: failed page -> last complete read'),
    ("""    _allStatsCache = out; _allStatsCacheAt = Date.now();   // cache successes only
    return out;
  } catch (e) { return null; }
}""",
     """    _allStatsCache = out; _allStatsCacheAt = Date.now();   // cache successes only
    try { window._bgAllStatsFailAt = 0; } catch (e2) {}
    return out;
  } catch (e) { try { window._bgAllStatsFailAt = Date.now(); } catch (e2) {} return _allStatsCache || null; }   /* v2263 (#33) */
}""",
     'fetchAllPlayerStats: thrown read -> last complete read'),
]

def apply(path):
    src = open(path, encoding='utf-8').read()
    for old, new, name in EDITS:
        assert src.count(old) == 1, '%s: anchor "%s" found %d times in %s' % (PATCH, name, src.count(old), path)
        src = src.replace(old, new)
    open(path, 'w', encoding='utf-8').write(src)
    print('%s: %d edits applied to %s' % (PATCH, len(EDITS), path))

if __name__ == '__main__':
    if len(sys.argv) < 2:
        sys.exit('usage: %s golf-app.html [www/index.html ...]' % sys.argv[0])
    for p in sys.argv[1:]:
        apply(p)
