#!/usr/bin/env python3
"""v2260 mobile 06 -- typing with the keyboard up on a short screen (small iPhone, or any phone turned sideways): the app
centred the box you tapped in the middle of the WHOLE screen, which on a short screen is underneath the keyboard (the
message-board Reply box + Send button ended up hidden when the keyboard was slow to appear). After centring, the box is
now nudged so its bottom is above the keyboard."""
from _common import run
OLD = """    el.scrollIntoView({ block: 'center' });
  } catch (e) {}
}
(function setupSearchMode() {"""
NEW = """    el.scrollIntoView({ block: 'center' });
    /* v2260 mobile QA: "centre" is the middle of the whole screen; with the keyboard up on a short screen that is under
       the keyboard. Lift the box (its whole composer row when it has one) so its bottom clears the keyboard line. */
    try {
      var _vb = window.innerHeight;
      try { var _vv = window.visualViewport; if (_vv && _vv.height) _vb = Math.min(_vb, _vv.height + (_vv.offsetTop || 0)); } catch (e2) {}
      try { var _kb = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--kb-height')) || 0; if (_kb > 0) _vb = Math.min(_vb, window.innerHeight - _kb); } catch (e2) {}
      if (_vb < window.innerHeight - 40) {
        var _box = (el.closest && el.closest('.bg-cm-box, .bg-cm-cmp')) || el;
        var _r = _box.getBoundingClientRect();
        var _dy = _r.bottom - (_vb - 10);
        if (_dy > 4 && _r.height < _vb - 20) {
          var _sc = el.parentElement;
          while (_sc && _sc !== document.body && _sc !== document.documentElement) { var _cs = getComputedStyle(_sc); if (/(auto|scroll)/.test(_cs.overflowY) && _sc.scrollHeight > _sc.clientHeight + 1) break; _sc = _sc.parentElement; }
          if (_sc && _sc !== document.body && _sc !== document.documentElement) _sc.scrollTop += _dy; else window.scrollBy({ top: _dy, behavior: 'auto' });
        }
      }
    } catch (e2) {}
  } catch (e) {}
}
(function setupSearchMode() {"""
run([(OLD, NEW, 'generic keyboard reveal')])
