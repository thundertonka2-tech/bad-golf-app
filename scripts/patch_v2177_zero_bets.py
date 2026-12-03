for f in ['golf-app.html','www/index.html']:
    s=open(f,encoding='utf-8').read()
    E=[("""      const _dbV = _dbIn ? (parseFloat(_dbIn.value) || 0) : 0;
      if (_dbIn && !(_dbV > 0)) {""","""      const _dbV = _dbIn ? (parseFloat(_dbIn.value) || 0) : 0;
      // v2177 (Tyler 12/02: "We should never force a bet"): a typed 0 plays Banker for nothing; only a blank box stops the start
      if (_dbIn && !(_dbV > 0) && !(String(_dbIn.value).trim() !== '' && _dbV === 0)) {"""),
    ("""showToast('Banker needs a default value per player');""","""showToast('Enter Banker\\u2019s default value (0 plays for nothing)');"""),
    ("""⚠️ Enter a default value to start the round</div>""","""⚠️ Enter a default value to start the round (0 plays for nothing)</div>"""),
    ("""value="${inst.value || 5}" min="0" step="1">""","""value="${inst.value != null ? inst.value : 5}" min="0" step="1">"""),
    ("""(games.stableford.value || 5);""","""(games.stableford.value != null ? games.stableford.value : 5);""")]
    for o,n in E:
        assert s.count(o)==1,(f,o[:60]); s=s.replace(o,n)
    s=s.replace("<!--BGVER=v2026.11.2176-->","<!--BGVER=v2026.11.2177-->").replace("const BG_BUILD = 'v2026.11.2176';","const BG_BUILD = 'v2026.11.2177';")
    assert s.count('2026.11.2177')==2
    open(f,'w',encoding='utf-8').write(s)
print('ok')
