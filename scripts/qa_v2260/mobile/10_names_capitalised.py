#!/usr/bin/env python3
"""v2260 mobile 10 -- name boxes (player first / last name in round setup, Edit your name, tournament Add a player) only
capitalised the first word, so "mc donald" or a second name came out lower-case unless you hit shift. They now ask the
phone keyboard to capitalise each word. Typing is otherwise unchanged."""
from _common import run
E = []
for old, name in [
  ('<input type="text" id="edit-name-first"', 'edit name first'), ('<input type="text" id="edit-name-last"', 'edit name last'),
  ('<input type="text" id="t2m-first"', 'tournament add player first'), ('<input type="text" id="t2m-last"', 'tournament add player last'),
  ('<input type="text" class="first-name" placeholder="First"', 'setup first name'), ('<input type="text" class="last-name" placeholder="Last"', 'setup last name'),
]:
    E.append((old, old.replace('<input type="text"', '<input type="text" autocapitalize="words"'), name))
run(E)
