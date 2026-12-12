// qa_v2260_keyboard_keeps_box_visible.js -- with a 300px keyboard up on a short screen, the box you are typing in and
// its Send button stay above the keyboard, even when the keyboard is slow to appear. The keyboard is faked the way an
// iPhone reports it: the page keeps its size, window.visualViewport gets shorter (see lib_mobile.js __qaKb).
// Base: the message-board Reply box ended up under the keyboard at 320x568 and sideways.
//   node qa_v2260_keyboard_keeps_box_visible.js golf-app.html
const mk = (kb) => async ({ ev, ok, tag }) => {
  const R = await ev(async (KB) => {
    const out = {}; const settle = async (f, box, btn) => { await W(900);  /* every focus timer of the app has fired -> a late keyboard */ const vh = __qaKb(KB); await W(700);
      const r = (box || f).getBoundingClientRect(), b = btn ? btn.getBoundingClientRect() : null; const res = { vh, top: Math.round(r.top), bottom: Math.round(r.bottom), ok: r.top >= 0 && r.bottom <= vh, btnOk: b ? (b.top >= 0 && b.bottom <= vh) : true }; f.blur(); __qaKb(0); await W(300); return res; };
    switchTab('home'); await W(1300); document.getElementById('home-board').scrollIntoView({ block: 'center' }); await W(200);
    tap('#home-board .bd-reply'); await W(400); let f = [...document.querySelectorAll('#home-board .bd-reply-input')].find(__mq.vis); if (f) { f.focus(); out.reply = await settle(f, f.closest('.bg-cm-box'), f.closest('.bg-cm-box').querySelector('button')); }
    f = [...document.querySelectorAll('#home-board .bg-cm-cmp textarea, #home-board textarea.bg-cm-ta')].find(e => __mq.vis(e) && !e.classList.contains('bd-reply-input')); if (f) { f.scrollIntoView({ block: 'center' }); f.focus(); out.post = await settle(f, f.closest('.bg-cm-cmp, .bg-cm-box'), document.getElementById('home-board-post')); }
    // a field inside a sheet: the sheet shrinks above the keyboard and scrolls inside itself
    uiPrompt('Guest name', { placeholder: 'First and last name' }); await W(500); f = [...document.querySelectorAll('input')].filter(__mq.vis).find(i => /First and last/.test(i.placeholder)); if (f) { f.focus(); out.prompt = await settle(f); }
    return out; }, kb);
  ok(!!R.reply, tag + ': the Reply box opens', R);
  if (R.reply) ok(R.reply.ok && R.reply.btnOk, tag + ': Reply box and its Send button stay above the keyboard', R.reply);
  if (R.post) ok(R.post.ok && R.post.btnOk, tag + ': the new-message box and Post stay above the keyboard', R.post);
  if (R.prompt) ok(R.prompt.ok, tag + ': a type-in dialog field stays above the keyboard', R.prompt);
};
require('./_t.js')('qa_v2260_keyboard_keeps_box_visible', [{ vp: 'small', run: mk(300) }, { vp: 'land', run: mk(200) }, { vp: 'main', run: mk(336) }]);
