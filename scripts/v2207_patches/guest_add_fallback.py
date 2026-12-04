import sys
A = """          const _row = Array.from(document.querySelectorAll('#roster-list [data-roster-key]')).find(r => r.dataset.rosterKey === _k);
          if (_row && typeof _row.onclick === 'function') await _row.onclick({ target: _row, stopPropagation: function () {} });
        }
      } catch (e) {}"""
B = """          const _row = Array.from(document.querySelectorAll('#roster-list [data-roster-key]')).find(r => r.dataset.rosterKey === _k);
          if (_row && typeof _row.onclick === 'function') await _row.onclick({ target: _row, stopPropagation: function () {} });
          /* v2207 (Tyler 12/3, Kevin's video: "Kevin is trying to add a guest for tomorrow's round and it's not taking"):
             Save player closed the form but the guest never reached the round -- his list row was not there to tick (the
             saved list came back without him), so nothing happened and nothing said so. The guest Kevin just typed now
             goes onto the round whatever the list does: into an empty player row, or a new one. */
          const _full = combineName(first, last);
          await new Promise(r => setTimeout(r, 300));   // the row tap above finishes adding him first
          const _inRound = (getCurrentSetupPlayers() || []).some(sp => normalizeNameSegment(sp.name) === normalizeNameSegment(_full));
          if (!_inRound) {
            const _list = document.getElementById('players-list');
            const _rows = _list ? Array.from(_list.querySelectorAll('.player-row')) : [];
            const _empty = _rows.find(r => { const fi = r.querySelector('.first-name'); return fi && !fi.value.trim(); });
            if (_empty) {
              _empty.querySelector('.first-name').value = first;
              const _li = _empty.querySelector('.last-name'); if (_li) _li.value = last;
              const _hf = _empty.querySelector('.player-hcp') || _empty.querySelector('input[type=number]'); if (_hf) _hf.value = fmtHcp(hcp || 0);
            } else if (_rows.length < 5) {
              addPlayerRow(first, last, hcp || 0, false, true);
            } else {
              showToast('This round already has 5 players. Remove one to add ' + _full);
            }
            try { renderTeamPickers(); } catch (e2) {}
            try { renderParticipantPickers(); } catch (e2) {}
            // and keep him in this phone's list so the next open shows him ticked
            try { if (Array.isArray(_rosterCacheVal) && !_rosterCacheVal.some(x => x && normalizeNameSegment(x.name || '') === normalizeNameSegment(_full))) _rosterCacheVal.unshift({ firstName: first, lastName: last, name: _full, hcp: hcp || 0, lastUsed: Date.now(), scoreHistory: [] }); } catch (e2) {}
            try { await renderRosterList(); } catch (e2) {}
            try { if (typeof _bgRosterCountPaint === 'function') _bgRosterCountPaint(); } catch (e2) {}
          }
        }
      } catch (e) {}"""
for f in sys.argv[1:]:
    t = open(f).read()
    for a, b in [(A, B), ("BGVER=v2026.11.2206", "BGVER=v2026.11.2207"), ("const BG_BUILD = 'v2026.11.2206';", "const BG_BUILD = 'v2026.11.2207';")]:
        assert t.count(a) == 1, (f, a[:60]); t = t.replace(a, b)
    open(f, 'w').write(t)
print('patched')
