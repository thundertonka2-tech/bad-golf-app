import sys
P = []
def add(old, new, name): P.append((old, new, name))
add("""const BG_BUILD = 'v2026.11.2210';""", """const BG_BUILD = 'v2026.11.2211';""", 'build')
add("""<!--BGVER=v2026.11.2210-->""", """<!--BGVER=v2026.11.2211-->""", 'bgver')
add("""    + (ppl ? '<div class="bg-rd-h">Players (' + names.length + ')</div><div class="bg-rd-ppl">' + ppl + '</div>' : '')""",
"""    + (t.status === 'complete' ? '' : '<button type="button" class="bg-btn bg-btn--primary bg-btn--full bg-rd-start">' + ((t.status === 'live' && t.activeCode) ? 'Join round now' : 'Start round') + '</button>')   // v2211 (Tyler 12/4): start right from the details
    + (ppl ? '<div class="bg-rd-h">Players (' + names.length + ')</div><div class="bg-rd-ppl">' + ppl + '</div>' : '')""", 'start btn')
add("""  const m = ov.querySelector('.bg-rd-more'); if (m) m.onclick = () => { close(); _bgRdPrevOpen(t); };""",
"""  const m = ov.querySelector('.bg-rd-more'); if (m) m.onclick = () => { close(); _bgRdPrevOpen(t); };
  const s = ov.querySelector('.bg-rd-start'); if (s) s.onclick = async () => {   // v2211: same start as the tee-time sheet / round actions
    if (s.disabled) return; s.disabled = true; const _tx = s.textContent; s.textContent = 'Starting\\u2026';
    try {
      close();
      if (t.type === 'teetime' && typeof timesStartRound === 'function') await timesStartRound(t.id);
      else { state.activeTourneyForActions = t; await $('tam-start').onclick(); }
    } catch (e) { try { showToast('Could not start \\u2014 try again'); } catch (e2) {} }
    finally { try { s.disabled = false; s.textContent = _tx; } catch (e) {} }
  };""", 'start wire')
add("""  .bg-rd-ppl{ display:flex; flex-wrap:wrap; gap:12px 14px; }""",
"""  .bg-rd-ppl{ display:flex; flex-wrap:wrap; gap:12px 14px; }
  .bg-rd-sheet .bg-rd-start{ margin-top:14px; }""", 'css')
for f in sys.argv[1:]:
    s = open(f, encoding='utf-8').read()
    for old, new, name in P:
        c = s.count(old); assert c == 1, (f, name, c); s = s.replace(old, new)
    open(f, 'w', encoding='utf-8').write(s); print('patched', f)
