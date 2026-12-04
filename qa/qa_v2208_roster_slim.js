// qa/qa_v2208_roster_slim.js -- player lists no longer carry account holders' pictures or every round of every friend.
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html');
  const b = await chromium.launch(); const fails = []; let n = 0; const ok = (c, name, d) => { n++; if (!c) fails.push(name + '   ' + JSON.stringify(d).slice(0, 600)); };
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 } }); await ctx.route(/supabase\.co/, r => r.abort());
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 300)));
  await p.goto('file://' + FILE); await p.waitForTimeout(2500);
  const R = await p.evaluate(async () => {
    const av = n => 'data:image/jpeg;base64,' + String(n).repeat(200);
    const hist = (k) => Array.from({ length: k }, (_, i) => ({ date: 1790000000000 + i * 86400000, gross: 80 + (i % 7), course: 'C' }));
    _authUser = { id: 'u-me' }; localStorage.setItem('golf:me-name', 'Kevin Wells');
    _profilesCache = [{ id: 'u-tyler', avatar: av('T') }, { id: 'u-rolo', avatar: null }];
    const roster = [
      { name: 'Kevin Wells', uid: 'u-me', avatar: av('K'), scoreHistory: hist(88) },
      { name: 'Tyler OConnor', uid: 'u-tyler', avatar: av('T'), scoreHistory: hist(40) },
      { name: 'Rolo Castillo', uid: 'u-rolo', avatar: av('R'), scoreHistory: hist(12) },
      { name: 'Beau Jackson', avatar: av('B'), scoreHistory: hist(25) } ];
    const before = JSON.stringify(roster);
    const s = bgRosterSlimForSave(roster);
    const byN = nm => s.find(x => x.name === nm);
    const out = {
      untouched: JSON.stringify(roster) === before,
      me: { av: !!byN('Kevin Wells').avatar, n: byN('Kevin Wells').scoreHistory.length },
      tyler: { av: !!byN('Tyler OConnor').avatar, n: byN('Tyler OConnor').scoreHistory.length, newest: Math.max(...byN('Tyler OConnor').scoreHistory.map(h => h.date)) === 1790000000000 + 39 * 86400000, ordered: byN('Tyler OConnor').scoreHistory.every((h, i, a) => !i || a[i - 1].date < h.date) },
      rolo: { av: !!byN('Rolo Castillo').avatar, n: byN('Rolo Castillo').scoreHistory.length },
      beau: { av: !!byN('Beau Jackson').avatar, n: byN('Beau Jackson').scoreHistory.length },
      sizeBefore: before.length, sizeAfter: JSON.stringify(s).length };
    const r2 = [{ name: 'Tyler OConnor', uid: 'u-tyler' }, { name: 'Rolo Castillo', uid: 'u-rolo' }];
    bgRosterHydrateAvatars(r2); out.hydrate = { tyler: r2[0].avatar === av('T'), rolo: !r2[1].avatar };
    return out;
  });
  ok(R.untouched, '1 slimming the saved copy never changes the list on screen', R);
  ok(R.me.av && R.me.n === 88, '2 my own entry keeps its picture and all of its rounds', R.me);
  ok(!R.tyler.av && R.tyler.n === 20 && R.tyler.newest && R.tyler.ordered, '3 an account holder with a profile picture: no copy, newest 20 rounds in order', R.tyler);
  ok(R.rolo.av && R.rolo.n === 12, '4 an account holder WITHOUT a profile picture keeps the copy; under 20 rounds untouched', R.rolo);
  ok(R.beau.av && R.beau.n === 20, '5 a guest keeps his picture, newest 20 rounds', R.beau);
  ok(R.sizeAfter < R.sizeBefore - 1000, '6 the saved copy is smaller', [R.sizeBefore, R.sizeAfter]);
  ok(R.hydrate.tyler && R.hydrate.rolo, '7 pictures are filled back from profiles for display', R.hydrate);
  ok(errs.length === 0, 'Z no page errors', errs);
  await b.close(); fails.forEach(f => console.log('  FAIL  ' + f));
  console.log((fails.length ? 'FAIL' : 'PASS') + '  qa_v2208_roster_slim ' + (n - fails.length) + '/' + n); process.exit(fails.length ? 1 : 0);
})();
