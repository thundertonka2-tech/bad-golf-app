// tests/qa_v2260_lib.js -- finds the repo's v2179 tournament harness whether this file sits in qa/ or in the QA work folder.
const path = require('path'), fs = require('fs');
const cands = [path.join(__dirname, 'qa_v2179_tourney_lib.js'), path.join(__dirname, '..', 'qa', 'qa_v2179_tourney_lib.js'), '/home/claude/bad-golf-app/qa/qa_v2179_tourney_lib.js'];
const hit = cands.find(p => fs.existsSync(p));
if (!hit) { console.log('qa_v2260_lib: cannot find qa_v2179_tourney_lib.js'); process.exit(2); }
const L = require(hit); const S = require(path.join(path.dirname(hit), 'qa_v2179_tourney_specs.js'));
// Runs IN THE PAGE: make a built event "today" (a live day -- the v2179 fixtures are dated 12/02, which reads as a past day).
function pageToday(E) { const now = Date.now(); E.rows.forEach((r, i) => { r.data.createdAt = now - 4 * 3600e3 + i; if (r.data.finishedAt) r.data.finishedAt = now - 60000 * (i + 1); r.data.updatedAt = now - 60000 * (i + 1); r.updated_at = new Date(now - 60000 * (i + 1)).toISOString(); });
  const d = new Date(); E.T.settings.startDate = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); return E; }
async function openPage(b, W, dark, file) { const o = await L.openPage(b, W, dark, file); await o.p.evaluate(`window.__qaToday = ${pageToday.toString()};`); return o; }
module.exports = Object.assign({}, L, { S, openPage, QA_DIR: path.dirname(hit) });
