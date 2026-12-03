#!/usr/bin/env python3
"""v2182 Tyler decision Q3 (games2): Umbrella gets a Net/Gross option for the birdie point ("Birdie point counts on").
New games default GROSS (only a natural birdie wins the point, like Banker / High & Low / Vegas). A round saved without
the option (no `birdieBasis`) keeps NET -- the rule it was played under -- so old totals do not change, and reopening it
in setup shows Net so a re-save keeps it.
Usage: python3 02_q3_umbrella_birdie_basis.py <repo root>
"""
import sys, os
root = sys.argv[1]
EDITS = [
 # 1) setup markup: the new select under Net or gross
 ("""              <select id="umbrella-net">
                <option value="net">Net</option>
                <option value="gross">Gross</option>
              </select>
            </div>
""",
  """              <select id="umbrella-net">
                <option value="net">Net</option>
                <option value="gross">Gross</option>
              </select>
            </div>
            <!-- v2182 Tyler decision Q3: the birdie point is gross unless the group picks net -->
            <div class="field" style="margin-top:8px">
              <label for="umbrella-birdie-basis">Birdie point counts on</label>
              <select id="umbrella-birdie-basis">
                <option value="gross" selected>Gross only &mdash; a natural birdie</option>
                <option value="net">Net &mdash; a handicap-stroke birdie counts too</option>
              </select>
            </div>
"""),
 # 2) a fresh setup form starts on gross
 ("  if ($('dvegas-net')) $('dvegas-net').value = 'hybrid';\n",
  "  if ($('dvegas-net')) $('dvegas-net').value = 'hybrid';\n"
  "  if ($('umbrella-birdie-basis')) $('umbrella-birdie-basis').value = 'gross';   // v2182 Tyler decision Q3: new Umbrella games count gross birdies\n"),
 # 3) reopening a saved Umbrella: its own basis; saved before the option = net (as played)
 ("    if ($('umbrella-net')) $('umbrella-net').value = games.umbrella.net ? 'net' : 'gross';\n",
  "    if ($('umbrella-net')) $('umbrella-net').value = games.umbrella.net ? 'net' : 'gross';\n"
  "    if ($('umbrella-birdie-basis')) $('umbrella-birdie-basis').value = (games.umbrella.birdieBasis === 'gross' || games.umbrella.birdieBasis === 'net') ? games.umbrella.birdieBasis : (games.umbrella.net ? 'net' : 'gross');   // v2182 Tyler decision Q3: saved without the option = net birdies, as it was played\n"),
 # 4) gatherSetup (event Configure Day + a normal round)
 ("      games.umbrella = { value: parseFloat($('umbrella-value').value) || 0, net: $('umbrella-net').value === 'net', teamA: [], teamB: [] };",
  "      games.umbrella = { value: parseFloat($('umbrella-value').value) || 0, net: $('umbrella-net').value === 'net', birdieBasis: ($('umbrella-birdie-basis') && $('umbrella-birdie-basis').value === 'net') ? 'net' : 'gross', teamA: [], teamB: [] };   // v2182 Tyler decision Q3"),
 ("      games.umbrella = { value: parseFloat($('umbrella-value').value) || 0, net: $('umbrella-net').value === 'net', teamA: uTeams.teamA, teamB: uTeams.teamB };",
  "      games.umbrella = { value: parseFloat($('umbrella-value').value) || 0, net: $('umbrella-net').value === 'net', birdieBasis: ($('umbrella-birdie-basis') && $('umbrella-birdie-basis').value === 'net') ? 'net' : 'gross', teamA: uTeams.teamA, teamB: uTeams.teamB };   // v2182 Tyler decision Q3"),
 # 5) the engine
 ("""    const _isBird = (team, nets) => team.some((p, i) => { if (_gone(p, h)) return false; const _pp = parFor(g, p.id, h); return _pp != null && nets[i] <= _pp - 1; });
    const aBird = _isBird(teamA, aNet), bBird = _isBird(teamB, bNet);""",
  """    // v2182 Tyler decision Q3: birdieBasis 'gross' = only a natural birdie wins the point; 'net' = a handicap-stroke
    // birdie too. A round saved before the option has no birdieBasis and keeps net (its totals do not change).
    const _ubNet = (cfg.birdieBasis === 'gross') ? false : true;
    const _isBird = (team, nets, raws) => team.some((p, i) => { if (_gone(p, h)) return false; const _pp = parFor(g, p.id, h); const _v = _ubNet ? nets[i] : raws[i]; return _pp != null && _v != null && _v <= _pp - 1; });
    const aBird = _isBird(teamA, aNet, aRaw), bBird = _isBird(teamB, bNet, bRaw);"""),
 # 6) help text: setup note, "?" blurb, Info tab
 ("each partner's GIR (2 points), and a birdie. Win all 5 while the other team gets none",
  "each partner's GIR (2 points), and a birdie (a natural, gross birdie unless &ldquo;Birdie point counts on&rdquo; is set to Net). Win all 5 while the other team gets none"),
 ("each partner\\'s GIR (two points — needs GIR tracking on), and a birdie by either partner. Win a point outright",
  "each partner\\'s GIR (two points — needs GIR tracking on), and a birdie by either partner (gross by default — only a natural birdie; set Birdie point counts on to Net to let a handicap stroke make it). Win a point outright"),
 ("            • <strong>Birdie</strong> — either partner makes a birdie.</p>",
  "            • <strong>Birdie</strong> — either partner makes a birdie. By default only a natural (gross) birdie counts; set <em>Birdie point counts on</em> to Net and a handicap-stroke birdie wins it too.</p>"),
]
for f in ['golf-app.html', 'www/index.html']:
    p = os.path.join(root, f); src = open(p, encoding='utf-8').read()
    for old, new in EDITS:
        assert src.count(old) == 1, (f, old[:90], src.count(old))
        src = src.replace(old, new)
    open(p, 'w', encoding='utf-8').write(src)
    print('patched', f)
