# v2184 (Tyler 12/3: "we need to make this better - what does it mean and the button looks off")
# The four on/off game OPTIONS (Birdie Pool "No birdie, not in", High-Low "Birdie double",
# Pot of Gold "Carry ties" + "Birdie bonus") borrowed the game-PICKER tile class
# (.game-toggle), so their description was hidden and they showed the picker's tile switch.
# They are now one plain option row each: a clear title, a one-line explanation, and the
# app's standard on/off switch (.bg-sw) on the right. Ids and saved fields are unchanged.
import sys
root = sys.argv[1]
ROW = '<label class="bg-opt">'
def row(inp_id, title, desc):
    return (ROW + '<span class="bg-opt-txt"><span class="bg-opt-ttl">' + title + '</span><span class="bg-opt-desc">' + desc + '</span></span>'
            '<input type="checkbox" id="' + inp_id + '" class="bg-sw"></label>')
EDITS = [
 ("""            <label class="game-toggle" style="flex-direction:row;text-align:left;min-height:0;margin-top:8px;align-items:center;gap:8px">
              <input type="checkbox" id="high-low-birdie" class="bg-ck" style="width:auto;margin:0">
              <div style="flex:1"><div class="name" style="font-size:13px">Birdie double</div><div class="desc">A point won with a birdie (or better) is worth double.</div></div>
            </label>""",
  "            " + row('high-low-birdie', 'Birdies count double', 'A point won with a birdie or better is worth 2&times;.'), 'high-low'),
 ("""            <label class="game-toggle" style="flex-direction:row;text-align:left;min-height:0;margin-top:8px;align-items:center;gap:8px">
              <input type="checkbox" id="potofgold-carry"><span style="font-size:13px">Carry over ties to the next hole</span>
            </label>""",
  "            " + row('potofgold-carry', 'Carry ties', 'If nobody wins a hole outright, its prize pool rolls to the next hole.'), 'pog carry'),
 ("""            <label class="game-toggle" style="flex-direction:row;text-align:left;min-height:0;margin-top:8px;align-items:center;gap:8px">
              <input type="checkbox" id="potofgold-bonus"><span style="font-size:13px">Birdie bonus &mdash; win the hole with a birdie and the prize pool is worth 2&times;, eagle or better 3&times; (gross score)</span>
            </label>""",
  "            " + row('potofgold-bonus', 'Birdie bonus', 'Win a hole with a birdie and its prize pool pays 2&times;; eagle or better pays 3&times; (gross score).'), 'pog bonus'),
 ("""            <label class="game-toggle" style="flex-direction:row;text-align:left;min-height:0;margin-top:8px;align-items:center;gap:8px">
              <input type="checkbox" id="birdiePool-need-birdie" class="bg-ck" style="width:auto;margin:0">
              <div style="flex:1"><div class="name" style="font-size:13px">No birdie, not in</div><div class="desc">Only players who make at least one birdie (or better) are in. Anyone who goes birdie-less gives nothing and collects nothing.</div></div>
            </label>""",
  "            " + row('birdiePool-need-birdie', 'Must birdie to be in', 'Players with no birdie all round sit out: they don&rsquo;t pay or collect. Off = everyone pays every birdie.'), 'birdie pool'),
 ("""  .game-toggle .desc { display: none; }
""", """  .game-toggle .desc { display: none; }
  /* v2184: an on/off OPTION inside a game's settings (not a game picker tile) */
  label.bg-opt { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-top: 10px; padding: 12px 14px;
    border: 1px solid var(--bg-border, var(--border)); border-radius: 12px; background: var(--bg-surface, var(--surface)); cursor: pointer; text-align: left; }
  label.bg-opt:has(input:checked) { border-color: var(--bg-brand); background: var(--bg-brand-tint); }
  .bg-opt-txt { display: flex; flex-direction: column; gap: 2px; min-width: 0; flex: 1 1 auto; }
  .bg-opt-ttl { font-weight: 700; font-size: 14px; line-height: 1.25; color: var(--bg-text, var(--text)); }
  .bg-opt-desc { font-size: 12.5px; line-height: 1.35; color: var(--bg-text-muted, var(--text-muted)); }
  label.bg-opt input.bg-sw { flex: 0 0 auto; margin: 0; }
""", 'css'),
]
for f in ['golf-app.html', 'www/index.html']:
    p = root + '/' + f; s = open(p, encoding='utf-8').read()
    for old, new, name in EDITS:
        n = s.count(old); assert n == 1, (f, name, n); s = s.replace(old, new)
    open(p, 'w', encoding='utf-8').write(s)
print('ok')
