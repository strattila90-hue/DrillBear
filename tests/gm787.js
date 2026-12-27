'use strict';
/* közös segéd a találkozás tesztjeihez (v786.js, v787.js): gép a határ előtt 40 m-rel; win(): kormányzó robot, amely összeszedi a darabokat */
module.exports=({boot,ok})=>{
const aim=s=>{const e=Math.atan2(s.sx-s.x,Math.max(4,s.sy-s.y))-s.h;s.mode=s.near<48&&!s.hear?0:1;return Math.abs(e)<.05?0:Math.sign(e)};
const mk=(o={})=>{const g=boot({pace:1,seed:1}),S=g.T.S,W=g.sb,A=W.GROMOR.MEET.AT_M,G=W.GMO;W.EPI.pre=()=>{};for(const k in S.u)S.u[k]=9;S.hf=9;S.ep={m:31};g.engineOn();S.hp=100;S.fuel=g.T.tank();S.x=0;S.depth=S.max=A-40;S.tr=[['D',S.depth]];S.tn=[[0,0,0,S.depth,0]];S.st='idle';if(o.k)S.gr={n:1,k:1,a:0,r:1};G.st();g.T.go('D');
 const til=(q,s)=>{for(let i=0;i<s*60;i++){if(q())return i/60;const e=g.frames(1,1000/60);ok(!e.length,e[0])}return-1};
 return{g,S,W,G,A,til,f:s=>{const e=g.frames(Math.round(s*60),1000/60);ok(!e.length,e[0])},
  // a robot a szabályfüggvényeken át vezet; a kormányt a képkocka elején adja meg
  win(max=400){G.run=true;for(let i=0;i<max*60&&G.on;i++){const s=G.sim;s.steer=aim(s);if(W.GSC)W.GSC.frame=()=>{};const e=g.frames(1,1000/60);ok(!e.length,e[0])}return!G.on}}};
return{mk,aim}};
