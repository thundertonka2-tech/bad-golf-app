#!/usr/bin/env python3
# v2277 -- Tyler 12/12 18:53: "we need this same update on the rounds and tourney tabs too". The Rounds tab's finished
# round tiles (Completed rounds, Completed tournament rounds, Completed league rounds) get the same star when the round
# is one the handicap index averages, and each list gets the same one-line explanation under it when a star is in it.
#     python3 02_rounds_tab_hcp_star.py golf-app.html www/index.html      (run after 01_home_tile_hcp_star.py)
import sys
TAG = '02_rounds_tab_hcp_star'
KEY = '<div class="bg-rt-hcpkey bg-rt-hcpkey--auto"><span aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M12 2.6l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.4l-5.9 3.3 1.3-6.6-4.9-4.6 6.6-.8z"></path></svg></span>Counts toward your handicap</div>'
EDITS = [
 ("  .bg-rt-hcpkey > span{flex:none;color:#166534;line-height:0}\n",
  "  .bg-rt-hcpkey > span{flex:none;color:#166534;line-height:0}\n"
  "  .bg-rt-hcpkey--auto{display:none}\n"
  "  div:has(.bg-rt-hcp) + .bg-rt-hcpkey--auto{display:flex}\n", 'css'),
 ('<div id="rounds-list"></div>', '<div id="rounds-list"></div>\n        ' + KEY, 'regular rounds key'),
 ('          <div id="rounds-tourney-list"></div>\n', '          <div id="rounds-tourney-list"></div>\n          ' + KEY + '\n', 'tournament rounds key'),
 ('          <div id="rounds-league-list"></div>\n', '          <div id="rounds-league-list"></div>\n          ' + KEY + '\n', 'league rounds key'),
 ("  let pastRounds = [];\n", "  let pastRounds = [];\n  let _hcpSetP = null;   // v2277: which of my rounds the handicap index averages\n", 'set var'),
 ("      pastRounds = mineP.scoreHistory.filter(s => {\n", "      try { _hcpSetP = bgHcpCountingSet(mineP.scoreHistory); } catch (e) { _hcpSetP = null; }\n      pastRounds = mineP.scoreHistory.filter(s => {\n", 'set'),
 ("others: _oth, subHtml: _subP, tapCls: 'past-row-tap', players: _rec && _rec.players }));",
  "others: _oth, subHtml: _subP, tapCls: 'past-row-tap', players: _rec && _rec.players, hcpIn: (!_sim && _hcpSetP) ? _hcpSetP.has(s) : null }));", 'past tile'),
]
for path in sys.argv[1:]:
    src = open(path, encoding='utf-8').read()
    for old, new, name in EDITS:
        assert src.count(old) == 1, '%s: %s: %s expected 1 match, got %d' % (TAG, path, name, src.count(old))
        src = src.replace(old, new)
    open(path, 'w', encoding='utf-8').write(src)
    print('OK %s (%d edits)' % (TAG, len(EDITS)), path)
