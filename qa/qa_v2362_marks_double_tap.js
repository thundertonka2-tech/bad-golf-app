// qa_v2362_marks_double_tap.js -- a mark tapped on and straight off (1-60 ms apart, two phones): the cloud must hold the LAST tap.
const path=require('path'),L=require('./qa_v2263_netguard_lib.js');
(async()=>{const s=await L.startServer(path.resolve(process.argv[2] || 'golf-app.html')),b=await L.launch(),C='NG1QA',cloud=L.makeCloud(),G=cloud.game(C),id=G.players[0].id;G.junkData={};
const P=await L.newPhone(b,s.base,cloud,0,'A'),Q=await L.newPhone(b,s.base,cloud,1,'B');await P.openRound(C);await Q.openRound(C);let late=0,stuck=0;
const now=()=>((((cloud.game(C).junkData||{})[3]||{}).polie)||[]).includes(id);
let on=false;for(let i=0;i<60;i++){const w=i%2?P:Q; if(i%2===0||1)await w.poll(C);on=i%3!==0;
 await w.ev(async([id,on,d])=>{const g=state.game;const put=v=>{const m=g.junkData=g.junkData||{},h=m[3]=m[3]||{};let l=(h.polie||[]).filter(x=>x!==id);if(v)l=l.concat(id);if(l.length)h.polie=l;else delete h.polie;};put(!on);const a=saveGame(g);await new Promise(r=>setTimeout(r,d));put(on);await Promise.all([a,saveGame(g)]);},[id,on,1+i]);
 if(now()!==on){let ms=0;while(now()!==on&&ms<6000){await new Promise(r=>setTimeout(r,100));ms+=100;} if(now()!==on){stuck++;console.log('STUCK',i,on);}else{late++;console.log('late',i,ms);}}}
console.log((stuck ? 'FAIL ' : 'PASS ') + (60 - stuck) + '/60 double taps, ' + late + ' late');await b.close();s.srv.close(); process.exit(stuck ? 1 : 0);})();
