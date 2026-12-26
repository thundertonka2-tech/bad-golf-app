// qa_v2427_home_round_count.js -- Tyler 12/26: "why does one say 92 rounds and the other says 121". Home drew with a short copy of his rounds, then the whole
// history came in with the same newest 10 rows, so the list (and its count) was left alone.   node ... golf-app.html
const open = require('./qa_v2335_trip_page');
(async () => { const { browser, page, errs } = await open(process.argv[2] || 'golf-app.html'); const fails = [];
  const r = await page.evaluate(async () => { const H = n => Array.from({ length: n }, (x, i) => ({ gameCode: 'RND' + i, course: 'Cedar Hills', date: 1798000000000 - i * 864e5, gross: 80 + i % 9, complete: true, holesScored: 18 }));
    let N = 90; window.getMeName = getMeName = async () => 'Zach Cole'; getPlayerRoster = async () => [{ id: 'z', name: 'Zach Cole', firstName: 'Zach', lastName: 'Cole', scoreHistory: H(N) }]; _authUser = { id: 'u1' };
    const w = ms => new Promise(z => setTimeout(z, ms)), c = () => (document.getElementById('home-rounds-count') || {}).textContent, m = () => (document.getElementById('home-rounds-showmore') || {}).textContent;
    await renderHomeInvites(); await w(500); const a = [c(), m()]; N = 121; await renderHomeInvites(); await w(500); const b = [c(), m()]; await Promise.all([renderHomeInvites(), renderHomeInvites(), renderHomeInvites()]); await w(500); return { a, b, d: [c(), m()] }; });
  const want = n => [n + ' rounds', 'Show all ' + n + ' rounds']; for (const [k, n] of [['a', 90], ['b', 121], ['d', 121]]) if (JSON.stringify(r[k]) !== JSON.stringify(want(n))) fails.push(k + ' ' + JSON.stringify(r[k]));
  console.log(fails.length ? 'FAIL ' + fails.join(' | ') : 'PASS 3/3', errs.slice(0, 2)); await browser.close(); process.exit(fails.length ? 1 : 0); })();
