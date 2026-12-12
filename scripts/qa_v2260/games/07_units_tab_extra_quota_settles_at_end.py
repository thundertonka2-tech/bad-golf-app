#!/usr/bin/env python3
"""v2260 games QA 07 -- scorecard Units tab: an extra Quota bet settles at the end, like Quota.

The Units tab decides per game whether units land on the hole they were won or settle after the round
(BG_UNITS_SETTLE; Quota = 'end', cells stay empty -- Tyler chose that over dumping the lump on 18). The extra
Quota bets of v2206 are filed as quotaX1, quotaX2 ..., which are not in the registry, so they fell to the per-hole
default and their whole payout was printed in the LAST hole's cell. They now read the Quota rule. Display only.

    python3 07_units_tab_extra_quota_settles_at_end.py golf-app.html www/index.html
"""
import sys

EDITS = [
    ("  const rule = BG_UNITS_SETTLE[_bgUnitsBaseKey(key)];\n",
     "  let _ruleKey = _bgUnitsBaseKey(key); if (/^quotaX\\d+$/.test(_ruleKey)) _ruleKey = 'quota';   // v2260: an extra Quota bet settles like Quota\n"
     "  const rule = BG_UNITS_SETTLE[_ruleKey];\n",
     '_bgUnitsIsEnd: quotaX -> quota'),
]


def main(paths):
    for p in paths:
        src = open(p, encoding='utf-8').read()
        for old, new, name in EDITS:
            assert src.count(old) == 1, name + ' (' + str(src.count(old)) + ' matches in ' + p + ')'
            src = src.replace(old, new)
        open(p, 'w', encoding='utf-8').write(src)
        print('patched', p, '(' + str(len(EDITS)) + ' edits)')


if __name__ == '__main__':
    if len(sys.argv) < 2:
        sys.exit('usage: 07_units_tab_extra_quota_settles_at_end.py <html> [<html> ...]')
    main(sys.argv[1:])
