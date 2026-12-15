// v2290 (Tyler 12/15 "yes, do it all"): last betting words out of the English app. Only text people see changes:
// string literals, template text and static HTML, found with a JS parser. Ids, classes, saved keys and RPC names stay.
//   node scripts/patch_v2290/patch.js   (needs acorn; see qa/README)
const fs=require('fs'),{fix}=require('./words.js');const OLD='v2026.11.2289',NEW='v2026.11.2290';
const load=require('./segments.js').scan;const log=[];
for(const f of['golf-app.html','www/index.html']){let{s,segs}=load(f);
  const code=t=>/^[a-z0-9_.:#\-\[\]="']+$/.test(t)&&t!=='bet'||/\{[^}]*:[^}]*;|:scope|var\(|^[.#][\w-]+/.test(t)||/BadGolf\]|money-|t2-bets|card bet-section|gg-group|data-bets|data-pot/.test(t)||/\.png$/.test(t);
  let out=s;for(const g of segs.slice().sort((x,y)=>y.a-x.a)){if(g.kind==='REGEX'||g.kind==='KEY'||code(g.t.trim()))continue;
    let n=fix(g.t);if(n===g.t)continue;const L=s.slice(s.lastIndexOf('\n',g.a)+1,g.a);
    if(g.t==='bet'||g.t.trim()==='bet'&&!/ /.test(g.t)){log.push('SKIP '+L.trim().slice(-90)+'|bet');continue;}
    out=out.slice(0,g.a)+n+out.slice(g.b);if(f[0]==='g')log.push(g.t.trim().slice(0,0)+g.t.trim()+'\n   => '+n.trim());}
  const one=(a,b,n=1)=>{const c=out.split(a).length-1;if(c!==n)throw Error(f+' '+c+'x '+a);out=out.split(a).join(b)};
  one("/no bet/i.test(_st)","/no (?:bet|result)/i.test(_st)");one("/no bet/i.test(String(s.status","/no (?:bet|result)/i.test(String(s.status");
  one("unfinished, no bet|waiting on","unfinished, no (?:bet|result)|waiting on");
  one('<!--BGVER='+OLD,'<!--BGVER='+NEW);one("BG_BUILD = '"+OLD,"BG_BUILD = '"+NEW);
  fs.writeFileSync(f,out);}
fs.writeFileSync('/tmp/s/log.txt',[...new Set(log)].join('\n'));
for(const L of['es','ko','ja','zh'])for(const d of['i18n/','www/i18n/']){const p=d+L+'.json',raw=fs.readFileSync(p,'utf8'),j=JSON.parse(raw);let c=0;const x={};
  // add the new wording next to the old one: installed apps on an older version read these same files from the website
  for(const k in j.x){x[k]=j.x[k];const n=fix(k);if(n!==k&&!(n in j.x)){x[n]=j.x[k];c++;}}j.x=x;
  const have=new Set(j.p.map(e=>e[0])),q=[];for(const e of j.p){q.push(e);const n=fix(e[0]);if(n!==e[0]&&!have.has(n)){q.push([n,...e.slice(1)]);c++;}}j.p=q;j.n=Object.keys(j.x).length+j.p.length;
  const ind=/^\{\n( +)/.exec(raw);fs.writeFileSync(p,JSON.stringify(j,null,ind?ind[1].length:0)+(raw.endsWith('\n')?'\n':''));console.log(p,c);}
