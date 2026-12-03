# v2182 Tyler decision Q23: a guest's Home Friends card says "Sign in to see your friends" with a Sign in button
# (it was an empty card with only its title). Signed in, the card is unchanged.
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from _common import run
E = [
 ("async function renderHomeBoard() {\n  const el = document.getElementById('home-board');\n  if (!el) return;\n",
  "async function renderHomeBoard() {\n  const el = document.getElementById('home-board');\n  if (!el) return;\n"
  "  // v2182 Tyler decision Q23: a guest sees what the card is for and how to get it, not an empty card\n"
  "  try {\n"
  "    const _hl = document.getElementById('home-highlights');\n"
  "    if (typeof isSignedIn === 'function' && !isSignedIn()) {\n"
  "      const _h = '<div class=\"bg-hf-signin\"><div class=\"help-text\">' + escapeHtml((typeof bgT === 'function') ? bgT('Sign in to see your friends') : 'Sign in to see your friends') + '</div>'\n"
  "        + '<button type=\"button\" class=\"bg-btn bg-btn--primary bg-btn--full primary full\" id=\"home-friends-signin\" style=\"margin-top:8px\">' + escapeHtml((typeof bgT === 'function') ? bgT('Sign in') : 'Sign in') + '</button></div>';\n"
  "      if (el._bgSigninH !== _h) { el._bgSigninH = _h; el.innerHTML = _h; }\n"
  "      const _sb = el.querySelector('#home-friends-signin');\n"
  "      if (_sb) _sb.onclick = function () { try { const a = document.getElementById('btn-account-action'); if (a) a.click(); } catch (e) {} };\n"
  "      if (_hl) _hl.hidden = true;\n"
  "      return;\n"
  "    }\n"
  "    if (el._bgSigninH) { el._bgSigninH = null; el.innerHTML = ''; }\n"
  "    if (_hl && _hl.hidden) _hl.hidden = false;\n"
  "  } catch (e) {}\n"),
]
run(E)
