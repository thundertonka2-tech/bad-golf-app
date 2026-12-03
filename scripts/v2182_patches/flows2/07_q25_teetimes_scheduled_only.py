# v2182 Tyler decision Q25: Tee times shows only real scheduled tee times -- the ad-hoc played rounds from the
# Rounds history ("Played" rows) no longer join the week list. Scheduled rounds that were played keep their row.
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from _common import run
E = [
 ("    var past=await _timesRecentRounds(codeSet); if(past&&past.length) items=items.concat(past);",
  "    // v2182 Tyler decision Q25: only real scheduled tee times -- ad-hoc played rounds (_timesRecentRounds) no longer join the list\n"
  "    var past=[]; if(past&&past.length) items=items.concat(past);"),
]
run(E)
