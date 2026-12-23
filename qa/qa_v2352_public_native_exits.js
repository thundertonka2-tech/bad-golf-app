// Inside the native app (signed out) every texted public page must have a working Close: there is no browser Back there.
// usage: node qa/qa_v2352_public_native_exits.js golf-app.html
const L = require('./qa_v2352_public_links_lib.js'); const T = 'aaaaaaaa-0000-4000-8000-000000000001';
const rpc = { bg_round_board: "if(a.p_key==='OFF')return {data:null,error:{message:'network'}};return a.p_key==='KEY'?JSON.parse(JSON.stringify(window.__fakeDB.games.filter(r=>r.code==='FIN1QA')[0].data)):null;",
  bg_event_page: "return {data:null,error:{message:'network'}}", bg_tv_board: "if(a.p_key!=='KEY')return null;var D=window.__fakeDB,t=D.tournaments[0];return {name:t.name,num_days:1,settings:t.settings,rounds:D.games.filter(r=>r.data&&r.data.t2).map(r=>r.data)}" };
(async () => { const S = await L.start(process.argv[2] || 'golf-app.html'); let bad = 0;
  for (const [n, url, sel, box] of [['round leaderboard', '?lb=FIN1QA&k=KEY', '#bglb-x', '#bgevp'], ['round leaderboard, dead link', '?lb=FIN1QA&k=NO', '#bglb-x', '#bgevp'], ['round leaderboard, no signal', '?lb=FIN1QA&k=OFF', '#bglb-x', '#bgevp'], ['event page, no signal', '?ev=' + T + '&k=KEY', '#evp-x', '#bgevp'], ['TV board', '?tv=' + T + '&k=KEY', '#bgtv-x', '#bgtv'], ['TV board, dead link', '?tv=' + T + '&k=NO', '#bgtv-x', '#bgtv']]) {
    const p = await S.open({ url, native: 'cold', signedIn: false, rpc, wait: 2000 });
    const had = await p.evaluate(s => !!document.querySelector(s), box); let ok = false;
    if (had && await p.$(sel)) { await p.click(sel, { timeout: 3000 }).catch(() => {}); ok = await p.evaluate(s => !document.querySelector(s), box); }
    console.log((ok ? '  ok   ' : '  FAIL ') + n); if (!ok) bad++; await p.done(); }
  const w = await S.open({ url: '?lb=FIN1QA&k=KEY', signedIn: false, rpc, wait: 2000 }); const nx = !(await w.$('#bglb-x')); console.log((nx ? '  ok   ' : '  FAIL ') + 'website, signed out: page stays as it was'); if (!nx) bad++; await w.done();
  await S.close(); console.log(bad ? 'FAIL' : 'PASS'); process.exit(bad ? 1 : 0); })().catch(e => { console.log(e); process.exit(1); });
