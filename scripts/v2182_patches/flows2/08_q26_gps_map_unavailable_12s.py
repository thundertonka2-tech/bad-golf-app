# v2182 Tyler decision Q26: when the network never answers, the GPS screen no longer spins forever under a covered
# close button. After 12 s still loading it reads "Map unavailable — use the scorecard" and the ✕ shows on top.
# If the map loads later it takes over as before; ✕ during the wait closes cleanly (the late load no longer
# re-opens the map behind the user).
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from _common import run
E = [
 ("  #gps-loading .gps-loading-txt { font-size: 14px; font-weight: 600; opacity: 0.9; }",
  "  #gps-loading .gps-loading-txt { font-size: 14px; font-weight: 600; opacity: 0.9; }\n"
  "  /* v2182 Tyler decision Q26: the network never answered -- say so, and put the close button on top */\n"
  "  #gps-overlay.gps-unavail #gps-loading .gps-spin { display: none; }\n"
  "  #gps-overlay.gps-unavail #gps-loading .gps-loading-txt { font-size: 16px; padding: 0 24px; text-align: center; }\n"
  "  #gps-overlay.gps-unavail #gps-close { display: flex !important; align-items: center; justify-content: center; z-index: 45; }"),
 ("async function openPlayGps() {\n",
  "/* v2182 Tyler decision Q26: the GPS loading screen's \"network never answered\" state (12 s). */\n"
  "function _bgGpsUnavail(on) {\n"
  "  try {\n"
  "    const ov = document.getElementById('gps-overlay'), ld = document.getElementById('gps-loading'); if (!ov || !ld) return;\n"
  "    const was = ov.classList.contains('gps-unavail'); if (was === !!on) return;\n"
  "    ov.classList.toggle('gps-unavail', !!on);\n"
  "    const tx = ld.querySelector('.gps-loading-txt'); const T = (typeof bgT === 'function') ? bgT : (x => x);\n"
  "    if (tx) tx.textContent = on ? T('Map unavailable \\u2014 use the scorecard') : T('Loading GPS\\u2026');\n"
  "  } catch (e) {}\n"
  "}\n"
  "async function openPlayGps() {\n"),
 ("    el('gps-overlay').classList.toggle('spectating', !!spectate); // hides edit controls, leaves the scorecard\n    mode = 'loading';\n",
  "    el('gps-overlay').classList.toggle('spectating', !!spectate); // hides edit controls, leaves the scorecard\n    mode = 'loading';\n"
  "    // v2182 Tyler decision Q26: 12 s with no map (the network never answered) -> \"Map unavailable — use the scorecard\" + the ✕\n"
  "    const _bgOpenSeq = (window._bgGpsOpenSeq = (window._bgGpsOpenSeq || 0) + 1);\n"
  "    try {\n"
  "      _bgGpsUnavail(false); clearTimeout(window._bgGpsUnavailT);\n"
  "      window._bgGpsUnavailT = setTimeout(function () { try { if (_bgOpenSeq === window._bgGpsOpenSeq && mode === 'loading' && el('gps-overlay').classList.contains('open') && el('gps-loading').classList.contains('show')) _bgGpsUnavail(true); } catch (e) {} }, 12000);\n"
  "    } catch (e) {}\n"),
 ("      gToast('Could not load the map — check your connection'); close(); return;\n    }\n",
  "      gToast('Could not load the map — check your connection'); close(); return;\n    }\n"
  "    if (_bgOpenSeq !== window._bgGpsOpenSeq || mode !== 'loading') return;   // v2182 Tyler decision Q26: closed (or opened again) while the network hung -- the late answer must not re-open the map\n"),
 ("    { const hideSpin = () => { try { el('gps-loading').classList.remove('show'); } catch (e) {} };",
  "    { const hideSpin = () => { try { el('gps-loading').classList.remove('show'); } catch (e) {} try { clearTimeout(window._bgGpsUnavailT); _bgGpsUnavail(false); } catch (e) {} };   // v2182 Q26"),
 ("    el('gps-loading').classList.remove('show');\n    document.body.classList.remove('gps-open');   // restore the tab bar on the Score screen\n",
  "    el('gps-loading').classList.remove('show');\n"
  "    try { clearTimeout(window._bgGpsUnavailT); _bgGpsUnavail(false); } catch (e) {}   // v2182 Tyler decision Q26\n"
  "    document.body.classList.remove('gps-open');   // restore the tab bar on the Score screen\n"),
]
run(E)
