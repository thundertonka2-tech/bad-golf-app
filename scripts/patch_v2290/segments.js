// v2290 helper: npm i --no-save acorn acorn-walk
// list every user-text segment with a betting word: {file offsets, text}
const fs=require('fs'),A=require('acorn'),W=require('acorn-walk');
const scan=f=>{const s=fs.readFileSync(f,'utf8');
const RX=/\b(bets?|betting|bettors?|wager\w*|gambl\w*|money|cash\w*|pay-?outs?|pay ?outs?|buy-?ins?|pays?|paid|paying|payer|payment\w*|owe[sd]?|owing|pots?|stakes?|antes?|dollars?|venmo|collects?)\b/i;
let segs=[];
function scanText(raw,base,kind){ // raw source slice; split tags
  let i=0;const re=/<[^>]*>|<[^>]*$|^[^<]*?(?=>)/g; let last=0,m;const parts=[];
  const tag=/<\/?[a-zA-Z!][^>]*(>|$)/g;
  while((m=tag.exec(raw))){parts.push([last,m.index]);const t=m[0];const ar=/(?:title|aria-label|placeholder|alt|data-tip)=\\?"([^"\\]*)/g;let a;while((a=ar.exec(t))){const st=m.index+a.index+a[0].length-a[1].length;parts.push([st,st+a[1].length]);}last=m.index+t.length;}
  parts.push([last,raw.length]);
  for(const[a,b]of parts){const t=raw.slice(a,b);if(RX.test(t))segs.push({a:base+a,b:base+b,t,kind});}
}
const scr=/<script(?![^>]*\bsrc=)([^>]*)>([\s\S]*?)<\/script>/g;let m,last=0;const html=[];
while((m=scr.exec(s))){html.push([last,m.index]);last=m.index+m[0].length;if(/json/.test(m[1]))continue;const off=m.index+m[0].indexOf('>')+1;
  let ast;try{ast=A.parse(m[2],{ecmaVersion:'latest',allowReturnOutsideFunction:true});}catch(e){console.error('parse',e.message,off);continue;}
  const skip=new Set();
  W.full(ast,n=>{if(n.type==='Property'&&n.key.type==='Literal'&&!n.computed)skip.add(n.key.start)});
  W.full(ast,n=>{
    if(n.type==='Literal'&&typeof n.value==='string'){scanText(m[2].slice(n.start+1,n.end-1),off+n.start+1,skip.has(n.start)?'KEY':'str');}
    else if(n.type==='TemplateElement')scanText(m[2].slice(n.start,n.end),off+n.start,'tpl');
    else if(n.type==='Literal'&&n.regex&&RX.test(n.raw))segs.push({a:off+n.start,b:off+n.end,t:n.raw,kind:'REGEX'});
  });}
html.push([last,s.length]);
for(const[a,b]of html){const raw=s.slice(a,b).replace(/<!--[\s\S]*?-->|<style[\s\S]*?<\/style>/g,x=>' '.repeat(x.length));scanText(raw,a,'html');}
// code-ish: no space and lowercase ident -> separate
segs.sort((x,y)=>x.a-y.a);const line=o=>s.slice(0,o).split('\n').length;
return{s,segs};};module.exports={scan};
if(require.main===module){const{s,segs}=scan(process.argv[2]||'golf-app.html');const line=0;const by={};let ln=1,p=0;for(const g of segs){while(p<g.a){if(s[p]==='\n')ln++;p++}const k=g.kind+' '+g.t.trim();(by[k]=by[k]||[]).push(ln);}
 const code=[],txt=[];for(const k in by){const t=k.slice(k.indexOf(' ')+1);const c=k.startsWith('REGEX')||/^[a-z0-9_.:#\-\[\]="']+$/.test(t)||/\{[^}]*:[^}]*;|:scope|^\.[\w-]+/.test(t)||/^["'\w ]*[\w-]+"/.test(t)&&!/ [A-Z]/.test(t);(c?code:txt).push(by[k].slice(0,4).join(',')+(by[k].length>4?'+'+by[k].length:'')+' '+k);}
 fs.writeFileSync('/tmp/s/code.txt',code.join('\n'));fs.writeFileSync('/tmp/s/txt.txt',txt.join('\n'));console.log(code.length,txt.length);}
