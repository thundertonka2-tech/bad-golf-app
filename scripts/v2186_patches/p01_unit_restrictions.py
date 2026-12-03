# v2186 (Tyler 12/3): "Lets add a new option ... max units to lose ... If the organizer sets a limit once that limit is hit
# that is the most any player can pay out. Whatever they owe over the limit is divide out and taken from all players they owe a
# bet too ... The goal here is to protect a player from losing too much in a match. add it under the handicaps section. Lets
# call it unit restrictions with small wording explaining what its for."
# Decisions (12/3): proportional split, casual rounds + tournament groups (group games only; cross bets and field pools stay
# uncapped), one number = max loss per player, off by default.
#
# g.unitCap = N (whole units, > 0) caps the round's / cart's own games. computeAllGameMoney applies it once, at the top level,
# after the group's games are added: every player below -N comes back to -N, and the total taken back comes off the players
# who are up, in proportion to what each is up. It is shown as its own row ("Unit restrictions") so every breakdown still adds
# up to the total. Tournament groups: settings.groupUnitCap[gid], copied onto the cart's round at launch and on resync.
import sys
root = sys.argv[1]
EDITS = [
 # ---- engine ------------------------------------------------------------------------------------------------
 ("""      Object.keys(gm.results || {}).forEach(k => { if (gm.results[k]) results['grp:' + k] = gm.results[k]; });
    }
  } catch (e) {}
  return { results, combined, byGame, labels };
}""",
  """      Object.keys(gm.results || {}).forEach(k => { if (gm.results[k]) results['grp:' + k] = gm.results[k]; });
    }
  } catch (e) {}
  // v2186 Unit restrictions: the most one player can lose on this round's / cart's own games.
  try {
    if (g && !g._noGroupGames) {
      const _cap = bgUnitCapOf(g);
      if (_cap > 0) {
        const adj = bgUnitCapAdjust(combined, g.players.map(p => p.id), _cap);
        if (adj) {
          g.players.forEach(p => { combined[p.id] = Math.round(((combined[p.id] || 0) + (adj[p.id] || 0)) * 100) / 100; });
          byGame.push({ key: 'unitcap', label: 'Unit restrictions (max loss ' + _cap + ')', money: adj, unitCap: _cap });
          labels.unitcap = 'Unit restrictions';
        }
      }
    }
  } catch (e) {}
  return { results, combined, byGame, labels };
}
/* v2186: a round's unit cap -- whole units above 0, else 0 (off). */
function bgUnitCapOf(g) {
  try { const n = Math.floor(Number(g && g.unitCap)); return (isFinite(n) && n > 0) ? n : 0; } catch (e) { return 0; }
}
/* v2186: money {id: net} -> the adjustment {id: delta} that caps every loss at `cap`, or null when nobody is over.
   Each capped player is brought back to -cap; the total brought back is taken from the players who are up, in
   proportion to how much each is up (they are the ones the capped player owed). Zero-sum by construction; the
   cents are tidied onto the biggest winner so the row adds to exactly 0. */
function bgUnitCapAdjust(money, ids, cap) {
  try {
    cap = Number(cap); if (!(cap > 0)) return null;
    const adj = {}; let excess = 0, up = 0;
    (ids || []).forEach(id => { adj[id] = 0; const v = Number((money || {})[id]) || 0; if (v < -cap - 0.005) { adj[id] = Math.round((-cap - v) * 100) / 100; excess += adj[id]; } else if (v > 0) up += v; });
    if (excess < 0.01 || up <= 0) return null;
    const take = Math.min(excess, up);
    let big = null, sum = 0;
    (ids || []).forEach(id => { const v = Number((money || {})[id]) || 0; if (v > 0) { const cut = Math.round((take * v / up) * 100) / 100; adj[id] = -cut; if (!big || v > (Number(money[big]) || 0)) big = id; } });
    (ids || []).forEach(id => { sum += adj[id]; });
    if (big != null && Math.abs(sum) >= 0.005) adj[big] = Math.round((adj[big] - sum) * 100) / 100;
    return adj;
  } catch (e) { return null; }
}""", 'engine'),
 # ---- setup card -------------------------------------------------------------------------------------------
 ("""          </div><!-- /setup-hcp-block -->""",
  """          </div><!-- /setup-hcp-block -->
          <!-- v2186 (Tyler 12/3): Unit restrictions -- the most any one player can lose in this round -->
          <div id="setup-unitcap-block">
            <h3>Unit restrictions</h3>
            <div class="help-text bg-ucap-help">Protects a player from losing too much in one round. Once someone hits the limit, they stop paying; what they would have owed past it comes off what the winners collect, shared by how much each is up.</div>
            <label class="bg-opt"><span class="bg-opt-txt"><span class="bg-opt-ttl">Max units a player can lose</span><span class="bg-opt-desc">Off = no limit. Cross bets and tournament prize pools are never capped.</span></span><input type="checkbox" id="unitcap-on" class="bg-sw"></label>
            <div class="field" id="unitcap-amt-field" style="margin-top:10px">
              <label for="unitcap-amt">Most any one player can lose (units)</label>
              <input type="number" id="unitcap-amt" inputmode="numeric" min="1" step="1" value="50">
            </div>
          </div>""", 'markup'),
 ("""  #setup-hcp-block > h3 { margin-top: 0 !important; }
""", """  #setup-hcp-block > h3 { margin-top: 0 !important; }
  /* v2186: Unit restrictions, the same card as Handicaps */
  #setup-unitcap-block { margin: 12px 0 0; padding: 12px; border: 1px solid var(--bg-border); border-radius: 14px; background: var(--bg-surface); box-shadow: 0 1px 3px rgba(0,0,0,.08); }
  #setup-unitcap-block > h3 { font-size: 15px; font-weight: 700; color: var(--bg-text); margin: 0 0 4px; text-transform: none; letter-spacing: 0; }
  #setup-unitcap-block .bg-ucap-help { font-size: 13px; margin: 0 0 2px; }
  #setup-unitcap-block:not(:has(#unitcap-on:checked)) #unitcap-amt-field { display: none; }
  body.t2-day-config:not(.t2-group-config) #setup-unitcap-block, body.lg-side-config #setup-unitcap-block, #setup-with-game.setup-sim #setup-unitcap-block { display: none !important; }
""", 'css'),
 # ---- form -> setup -> game -------------------------------------------------------------------------------
 ("""roundPrivate: !!($('round-private') && $('round-private').checked) /* v1897 */,""",
  """roundPrivate: !!($('round-private') && $('round-private').checked) /* v1897 */, unitCap: (function () { try { if (!($('unitcap-on') && $('unitcap-on').checked)) return 0; const n = Math.floor(Number($('unitcap-amt').value)); return (isFinite(n) && n > 0) ? n : 0; } catch (e) { return 0; } })() /* v2186 */,""", 'gather'),
 ("""  g.private = setup.roundPrivate || false;   // v1897
""", """  g.private = setup.roundPrivate || false;   // v1897
  g.unitCap = (setup.unitCap > 0) ? setup.unitCap : null;   // v2186
""", 'edit apply'),
 ("""      private: setup.roundPrivate || false,   // v1897: only its players (and admins) can see it
""", """      private: setup.roundPrivate || false,   // v1897: only its players (and admins) can see it
      unitCap: (setup.unitCap > 0) ? setup.unitCap : null,   // v2186 Unit restrictions
""", 'start'),
 ("""    if ($('round-private')) $('round-private').checked = !!config.roundPrivate;   // v1897
""", """    if ($('round-private')) $('round-private').checked = !!config.roundPrivate;   // v1897
    try { const _uc = Math.floor(Number(config.unitCap)) || 0; if ($('unitcap-on')) $('unitcap-on').checked = _uc > 0; if ($('unitcap-amt') && _uc > 0) $('unitcap-amt').value = _uc; } catch (e) {}   // v2186
""", 'populate'),
 ("""  if ($('round-private')) $('round-private').checked = false;   // v1897
""", """  if ($('round-private')) $('round-private').checked = false;   // v1897
  try { if ($('unitcap-on')) $('unitcap-on').checked = false; if ($('unitcap-amt')) $('unitcap-amt').value = 50; } catch (e) {}   // v2186
""", 'reset'),
 ("""  private: 'cloudWins',   // v1897: the round's privacy switch, set in setup / Edit settings
""", """  private: 'cloudWins',   // v1897: the round's privacy switch, set in setup / Edit settings
  unitCap: 'cloudWins',   // v2186: Unit restrictions, set in setup / Edit settings / a cart's Group bets
""", 'merge rule'),
 # ---- tournament group: save, launch, resync --------------------------------------------------------------
 ("""  const ok = await t2MergeSettings(gc.tid, s => { s.groupGames = s.groupGames || {}; s.groupGames[gc.gid] = setup.games || {}; });""",
  """  const ok = await t2MergeSettings(gc.tid, s => { s.groupGames = s.groupGames || {}; s.groupGames[gc.gid] = setup.games || {};
    s.groupUnitCap = s.groupUnitCap || {}; if (setup.unitCap > 0) s.groupUnitCap[gc.gid] = setup.unitCap; else s.groupUnitCap[gc.gid] = 0; });   // v2186""", 'group save'),
 ("""          g.groupGames = (remappedGrp && Object.keys(remappedGrp).length) ? remappedGrp : undefined;
          changed = true;""",
  """          g.groupGames = (remappedGrp && Object.keys(remappedGrp).length) ? remappedGrp : undefined;
          try { const _uc = t.settings && t.settings.groupUnitCap; if (_uc && Object.prototype.hasOwnProperty.call(_uc, grp.id)) g.unitCap = (Number(_uc[grp.id]) > 0) ? Math.floor(Number(_uc[grp.id])) : null; } catch (e) {}   // v2186
          changed = true;""", 'group resync'),
]
for f in ['golf-app.html', 'www/index.html']:
    p = root + '/' + f; s = open(p, encoding='utf-8').read()
    for old, new, name in EDITS:
        n = s.count(old); assert n == 1, (f, name, n); s = s.replace(old, new)
    open(p, 'w', encoding='utf-8').write(s)
print('ok')
