# v2182 Tyler decision Q19: the Event Leaderboard live refresh runs every 30 s (was 15 s).
# Also moves the speed-up hook in qa/qa_v2179_speed_evlb_refresh.js (it shortened the 15000 ms interval) to 30000 ms.
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from _common import run
E = [
 ("  // Live: refresh the whole field every 15s while the leaderboard is open. The",
  "  // Live: refresh the whole field every 30s while the leaderboard is open. The"),
 ("bgWhenNotTouching(() => _renderEvlbBody(), 'evlb'); }, 15000); } catch (e) {}",
  "bgWhenNotTouching(() => _renderEvlbBody(), 'evlb'); }, 30000); } catch (e) {}   // v2182 Tyler decision Q19: 30 s (was 15 s)"),
]
def qa(root):
    p = os.path.join(root, 'qa', 'qa_v2179_speed_evlb_refresh.js')
    if not os.path.exists(p): return
    s = open(p, encoding='utf-8').read()
    old = "if (ms === 15000) ms = 1200;"
    if old in s:
        s = s.replace(old, "if (ms === 30000) ms = 1200;   /* v2182 Q19: the leaderboard refresh is 30 s now */")
        s = s.replace("// the leaderboard's 15 s refresh runs every 1.2 s here", "// the leaderboard's 30 s refresh runs every 1.2 s here")
        open(p, 'w', encoding='utf-8').write(s)
run(E, qa)
