// Rebuilds the two legal PDFs from their .md files (repo root + www/ copies).
//   NODE_PATH=<global node_modules with playwright + marked> node scripts/build_legal_pdfs.js [out dir for a trial run]
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'), OUT = process.argv[2], SRC = process.argv[3] || ROOT;
const CSS = 'body{font:10pt/1.5 Helvetica,Arial,sans-serif;color:#1a1a1a;margin:0}h1{font-size:20pt;line-height:1.2;color:#14375e;margin:0 0 6pt}h2{font-size:13pt;line-height:1.5;color:#1f5a96;margin:14pt 0 5pt;break-after:avoid}'
  + 'h3{font-size:10.5pt;color:#1f5a96;margin:9pt 0 4pt;break-after:avoid}p{margin:0 0 6pt}ul{margin:0 0 6pt;padding-left:18pt}li{margin:0 0 4pt;break-inside:avoid}h1+p{font-size:8.5pt;border-bottom:.75pt solid #bbb;padding-bottom:10pt;margin-bottom:12pt}a{color:inherit;text-decoration:none}';
(async () => {
  const { marked } = await import(require.resolve('marked')); const b = await chromium.launch(); const p = await b.newPage();
  for (const n of ['Bad_Golf_Privacy_Policy', 'Bad_Golf_Terms_of_Service']) {
    const md = fs.readFileSync(path.join(SRC, n + '.md'), 'utf8'), title = md.split('\n')[0].replace(/^# /, '');
    await p.setContent('<!doctype html><html lang="en"><meta charset="utf-8"><title>' + title + '</title><style>' + CSS + '</style><body>' + marked.parse(md) + '</body></html>');
    const pdf = await p.pdf({ format: 'Letter', printBackground: true, tagged: true, margin: { top: '0.75in', bottom: '0.75in', left: '0.75in', right: '0.75in' } });
    for (const d of OUT ? [OUT] : [ROOT, path.join(ROOT, 'www')]) fs.writeFileSync(path.join(d, n + '.pdf'), pdf);
  }
  await b.close();
})();
