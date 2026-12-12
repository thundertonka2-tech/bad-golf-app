#!/usr/bin/env python3
# v2260 flows 03 -- a round set up and SAVED for later (Save -> "When are you playing?") forgot four things chosen on the
# setup screen: Round tracking (Putts / GIRs / Fairways / Penalties / Sand saves), Private round, Natural birdie boost and
# Unit restrictions (max units a player can lose). The saved settings simply never carried them, so the round started
# from Home / Round details with all of them off. The setup form already knows how to put them back (applySavedConfig
# reads every one of these) -- they just were not written. Mulligans stay out on purpose (v1902: always start off).
import sys
EDITS = [
 ("""    nineMode: setup.nineMode || 'all18',
    startHole: ((setup.nineMode || 'all18') === 'all18' && setup.startHole > 1) ? setup.startHole : undefined   // v1909
  };
  return { savedConfig, cleanPlayers };""",
  """    nineMode: setup.nineMode || 'all18',
    startHole: ((setup.nineMode || 'all18') === 'all18' && setup.startHole > 1) ? setup.startHole : undefined   // v1909
  };
  /* v2260: the setup switches a saved round used to forget (see applySavedConfig, which restores each of them) */
  try {
    ['trackPutts', 'trackGirs', 'trackFairways', 'trackPenalties', 'trackSands', 'naturalBoost', 'roundPrivate'].forEach(function (k) { if (setup[k]) savedConfig[k] = true; });
    const _uc = Math.floor(Number(setup.unitCap)); if (isFinite(_uc) && _uc > 0) savedConfig.unitCap = _uc;
  } catch (e) {}
  return { savedConfig, cleanPlayers };""", 'saved round keeps its switches'),
]
for path in sys.argv[1:]:
    src = open(path, encoding='utf-8').read()
    for old, new, name in EDITS:
        assert src.count(old) == 1, name + ' (' + path + ')'
        src = src.replace(old, new)
    open(path, 'w', encoding='utf-8').write(src)
    print('patched', path)
