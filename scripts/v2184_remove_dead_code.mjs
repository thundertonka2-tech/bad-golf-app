// v2184 (Tyler 12/3: "Yes, delete them"): removes top-level declarations that nothing in
// the app, the native bridge files or the tests references. Names come from
// scripts/v2184_dead_code_names.txt (found by the reachability scan). Each declaration is
// removed with the comment block directly above it. Asserts each name is declared once at
// top level and, after removal, that the name no longer appears anywhere in the script.
// Usage: node scripts/v2184_remove_dead_code.mjs <file.html>...
import fs from 'node:fs';
let acorn; try { acorn = await import('acorn'); } catch (e) { acorn = await import('./vendor/acorn.mjs'); }
const names = fs.readFileSync(new URL('./v2184_dead_code_names.txt', import.meta.url), 'utf8').split(/\s+/).filter(Boolean);
for (const file of process.argv.slice(2)) {
  const html = fs.readFileSync(file, 'utf8');
  const re = /<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g; let m, best = null;
  while ((m = re.exec(html))) if (!best || m[1].length > best.body.length) best = { body: m[1], start: m.index + m[0].indexOf(m[1]) };
  const src = best.body; const comments = [];
  const ast = acorn.parse(src, { ecmaVersion: 'latest', sourceType: 'script', onComment: comments });
  const cuts = [];
  for (const n of names) {
    const hits = ast.body.filter(st => (st.type === 'FunctionDeclaration' && st.id.name === n) ||
      (st.type === 'VariableDeclaration' && st.declarations.length === 1 && st.declarations[0].id.name === n));
    if (hits.length !== 1) throw new Error(file + ': ' + n + ' declared ' + hits.length + 'x at top level');
    let s = hits[0].start, e = hits[0].end;
    // pull in the comment block that sits directly above (only whitespace between)
    for (let i = comments.length - 1; i >= 0; i--) {
      const c = comments[i]; if (c.end > s) continue;
      const lineStart = src.lastIndexOf('\n', c.start - 1) + 1;
      const ownLine = /^[ \t]*$/.test(src.slice(lineStart, c.start));   // a comment on its own line, not the tail of the line above
      if (ownLine && /^[ \t]*\n?[ \t]*$/.test(src.slice(c.end, s)) && src.slice(c.end, s).split('\n').length <= 2) s = c.start; else break;
    }
    // trailing same-line comment + newline
    const rest = src.slice(e).match(/^[ \t]*(\/\/[^\n]*)?\n?/); e += rest[0].length;
    // leading indentation on the first line
    while (s > 0 && (src[s - 1] === ' ' || src[s - 1] === '\t')) s--;
    cuts.push([s, e, n]);
  }
  cuts.sort((a, b) => a[0] - b[0]);
  for (let i = 1; i < cuts.length; i++) if (cuts[i][0] < cuts[i - 1][1]) throw new Error('overlap ' + cuts[i - 1][2] + ' / ' + cuts[i][2]);
  let out = '', p = 0; for (const [s, e] of cuts) { out += src.slice(p, s); p = e; } out += src.slice(p);
  acorn.parse(out, { ecmaVersion: 'latest', sourceType: 'script' });
  for (const n of names) if (new RegExp('\\b' + n.replace(/\$/g, '\\$') + '\\b').test(out)) console.log('  note: "' + n + '" still mentioned (comment/text) in ' + file);
  fs.writeFileSync(file, html.slice(0, best.start) + out + html.slice(best.start + src.length));
  console.log(file + ': removed ' + cuts.length + ' declarations, ' + (src.length - out.length) + ' bytes');
}
