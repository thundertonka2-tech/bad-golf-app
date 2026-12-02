#!/usr/bin/env python3
# v2150 (Tyler 12/02: "I need a way to delete these leagues."): the league card's Delete tile was CREATOR-only
# (v1282), so an app admin looking at somebody else's league had no way to remove it -- even though
# league_delete_season() already lets an app admin (bg_is_app_admin) delete any season. Creator OR app admin now.
import sys
OLD = "((s.created_by && _authUser && s.created_by === _authUser.id)"
NEW = "(((s.created_by && _authUser && s.created_by === _authUser.id) || (typeof isAdmin === 'function' && isAdmin()))   /* v2150: + app admin */"
for p in sys.argv[1:]:
    s = open(p, encoding='utf-8').read()
    assert s.count(OLD) == 2, (p, s.count(OLD))
    s = s.replace(OLD, NEW)
    s = s.replace('<!--BGVER=v2026.11.2149-->', '<!--BGVER=v2026.11.2150-->').replace("const BG_BUILD = 'v2026.11.2149';", "const BG_BUILD = 'v2026.11.2150';")
    open(p, 'w', encoding='utf-8').write(s); print('patched', p)
