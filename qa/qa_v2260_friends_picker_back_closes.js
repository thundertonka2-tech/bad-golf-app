// qa_v2260_friends_picker_back_closes.js -- the phone's Back button (and Escape) closes the "Bad Golf Users" add-players
// picker. Base: Back pressed the hidden Cancel of the add-a-guest form and the picker stayed open.
//   node qa_v2260_friends_picker_back_closes.js golf-app.html
require('./_t.js')('qa_v2260_friends_picker_back_closes', [{ vp: 'main', run: async ({ ev, ok, tag }) => {
  const R = await ev(async () => { switchTab('home'); await W(600); await openRosterPicker(); await W(900); const m = document.getElementById('roster-modal'); const open = m.classList.contains('show');
    const handled = bgDismissTop(); await W(400); const after = m.classList.contains('show');
    // the add-a-guest form: Back must still close the picker, never save a guest
    await openRosterPicker(); await W(700); const n0 = (window.__fakeLog.writes || []).length; document.getElementById('roster-add-new').click(); await W(300); bgDismissTop(); await W(400);
    return { open, handled, after, after2: m.classList.contains('show'), writes: (window.__fakeLog.writes || []).length - n0, lock: document.body.classList.contains('bg-modal-lock') }; });
  ok(R.open, tag + ': the picker opens');
  ok(R.handled && !R.after, tag + ': Back closes the picker', R);
  ok(!R.after2, tag + ': Back closes it from the add-a-guest form too', R);
  ok(!R.lock, tag + ': the page behind scrolls again after it closes', R);
} }]);
