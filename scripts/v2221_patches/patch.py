import sys
P = []
def add(old, new, name): P.append((old, new, name))
add("""const BG_BUILD = 'v2026.11.2220';""", """const BG_BUILD = 'v2026.11.2221';""", 'build')
add("""<!--BGVER=v2026.11.2220-->""", """<!--BGVER=v2026.11.2221-->""", 'bgver')
add("""              <select id="banker-par3-press">
                <option value="off" selected>Normal — every press doubles</option>
                <option value="on">Mid-air triple press — a player's press on a par 3 TRIPLES; the banker's press-back doubles</option>
                <option value="auto">Automatic triple — every par 3 is worth 3× before anyone tees off</option>
              </select>
            </div>""",
"""              <!-- v2221 (Tyler 12/4: "The top drop down box looks off here compared to the others" -- the long
                   option sentences ran the open list past the box, and a phone's picker cuts them off). Short
                   choices; what the choice means sits under the box (bgBankerOptNotes). -->
              <select id="banker-par3-press">
                <option value="off" selected>Normal</option>
                <option value="on">Mid-air triple press</option>
                <option value="auto">Automatic triple</option>
              </select>
              <div class="small-text bg-bk-optnote" data-for="banker-par3-press"></div>
            </div>""", 'par3')
add("""              <select id="banker-press-holes">
                <option value="all" selected>Any hole</option>
                <option value="par3">Par 3s only (keeps the math simple)</option>
              </select>
            </div>""",
"""              <select id="banker-press-holes">
                <option value="all" selected>Any hole</option>
                <option value="par3">Par 3s only</option>
              </select>
              <div class="small-text bg-bk-optnote" data-for="banker-press-holes"></div>
            </div>""", 'holes')
add("""              <select id="banker-ctp-bank">
                <option value="off" selected>Off</option>
                <option value="on">On — whoever is closest on a par 3 banks the next hole, then the rotation resumes</option>
              </select>
            </div>""",
"""              <select id="banker-ctp-bank">
                <option value="off" selected>Off</option>
                <option value="on">On</option>
              </select>
              <div class="small-text bg-bk-optnote" data-for="banker-ctp-bank"></div>
            </div>""", 'ctp')
add("""              <select id="banker-pays-double">
                <option value="off" selected>Off — win or lose, it's the same value</option>
                <option value="par3">On par 3s — the banker pays 2× when he loses, wins 1×</option>
                <option value="all">Every hole — the banker pays 2× when he loses, wins 1×</option>
              </select>
            </div>""",
"""              <select id="banker-pays-double">
                <option value="off" selected>Off</option>
                <option value="par3">On par 3s</option>
                <option value="all">Every hole</option>
              </select>
              <div class="small-text bg-bk-optnote" data-for="banker-pays-double"></div>
            </div>""", 'pays')
add("""function _bgBankerPressAllowed(cfg, par) {""",
"""/* v2221: the line under each Banker option box says what the chosen option does. */
const BG_BANKER_OPT_NOTES = {
  'banker-par3-press': { off: 'Every press doubles, par 3s included.', on: "On a par 3 a player's press triples; the banker's press-back doubles it.", auto: 'Every par 3 is worth 3\\u00d7 before anyone tees off. Presses double on top.' },
  'banker-press-holes': { all: 'Players and the banker can press on any hole.', par3: 'Presses, press-backs and blind presses only count on par 3s.' },
  'banker-ctp-bank': { off: 'The banker follows the normal rotation.', on: 'Whoever is closest on a par 3 banks the next hole. Then the rotation resumes.' },
  'banker-pays-double': { off: 'Win or lose, the banker pays and collects the same value.', par3: 'On par 3s the banker pays 2\\u00d7 when he loses and collects 1\\u00d7 when he wins.', all: 'On every hole the banker pays 2\\u00d7 when he loses and collects 1\\u00d7 when he wins.' }
};
function bgBankerOptNotes() {
  try {
    document.querySelectorAll('.bg-bk-optnote[data-for]').forEach(n => {
      const sel = document.getElementById(n.dataset.for); const M = BG_BANKER_OPT_NOTES[n.dataset.for];
      if (!sel || !M) return;
      n.textContent = M[sel.value] || '';
      if (!sel.dataset.bgNoteWired) { sel.dataset.bgNoteWired = '1'; sel.addEventListener('change', bgBankerOptNotes); }
    });
  } catch (e) {}
}
try { if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bgBankerOptNotes); else setTimeout(bgBankerOptNotes, 0); } catch (e) {}
function _bgBankerPressAllowed(cfg, par) {""", 'notes fn')
# restored / applied values refresh the notes
add("""    if ($('banker-pays-double')) $('banker-pays-double').value = (games.banker.paysDouble === 'par3' || games.banker.paysDouble === 'all') ? games.banker.paysDouble : 'off';""",
"""    if ($('banker-pays-double')) $('banker-pays-double').value = (games.banker.paysDouble === 'par3' || games.banker.paysDouble === 'all') ? games.banker.paysDouble : 'off';
    try { bgBankerOptNotes(); } catch (e) {}   // v2221""", 'apply notes')
add("""    if (_p3 && !_p3.dataset.bgRestored) { var _pv = localStorage.getItem('golf:banker-par3-press'); if (_pv === 'on' || _pv === 'off' || _pv === 'auto') _p3.value = _pv; _p3.dataset.bgRestored = '1'; }""",
"""    if (_p3 && !_p3.dataset.bgRestored) { var _pv = localStorage.getItem('golf:banker-par3-press'); if (_pv === 'on' || _pv === 'off' || _pv === 'auto') _p3.value = _pv; _p3.dataset.bgRestored = '1'; try { bgBankerOptNotes(); } catch (e) {} }""", 'restore notes')
add("""  .bg-bk-rules { margin: 6px 0;""",
"""  .bg-bk-optnote { margin-top: 4px; color: var(--bg-text-muted, var(--text-muted)); line-height: 1.35; }
  .bg-bk-optnote:empty { display: none; }
  #opts-banker select { max-width: 100%; text-overflow: ellipsis; }
  .bg-bk-rules { margin: 6px 0;""", 'css')
for f in sys.argv[1:]:
    s = open(f, encoding='utf-8').read()
    for old, new, name in P:
        c = s.count(old); assert c == 1, (f, name, c); s = s.replace(old, new)
    open(f, 'w', encoding='utf-8').write(s); print('patched', f)
# follow-up: the same short-label + note treatment for banker-mode, banker-birdie-double, banker-birdie-basis and
# banker-autopress (their long option sentences were cut off on a phone). Values unchanged, so saved rounds are unaffected.
