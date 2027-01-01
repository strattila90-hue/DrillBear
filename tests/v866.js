'use strict';
/* v8.66: a gépkép felvétele a világ vásznán, darabokban készül (js/gfxmach.js part); a körvonal-vászon csak tartós túlméretnél zsugorodik (index.html OUTL) */
const fs=require('fs'),path=require('path'),rd=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
module.exports=({group,t,eq,ok,boot})=>{
group('v8.66: a gép képe átméretezés nélkül');
const rig=(w,h,res)=>{const sb=boot().sb,G=sb.GMACH,F=sb.GFX,o={app:F.app,w:F.w,h:F.h,view:F.view,top:G.top},pos=[],dr=[];let sz=0;const osz=F.size;
 F.app={renderer:{resolution:res||1,render(t){pos.push([t.position.x,t.position.y])}}};F.w=w;F.h=h;F.view={};F.size=()=>{sz++};G.top={position:{x:0,y:0,set(a,b){this.x=a;this.y=b}}};
 const x={save(){},restore(){},setTransform(){},drawImage(...a){dr.push(a.slice(1))}};
 return{sb,G,x,pos,dr,sz:()=>sz,end(){F.app=o.app;F.w=o.w;F.h=o.h;F.view=o.view;F.size=osz;G.top=o.top}}};
t('a darabok hézag és átfedés nélkül lefedik a kivágást, a nézet végül a helyén marad',()=>{for(const[w,h]of[[591,1124],[300,200],[4000,90]]){const q=rig(w,h);try{ok(q.G.part(q.x,20.4,30.6,900,420,962,503));let a=0;const P=q.sb.GMDATA.PAD_PX,x0=Math.floor(20.4-P),y0=Math.floor(30.6-P),x1=Math.min(962,Math.ceil(920.4+P)),y1=Math.min(503,Math.ceil(450.6+P));
  q.dr.forEach((d,i)=>{const[sx,sy,c,e,X,Y,C,E]=d;eq(sx+sy,0);eq(c,C);eq(e,E);ok(c<=w&&e<=h&&c>0&&e>0);eq(q.pos[i][0],-X);eq(q.pos[i][1],-Y);ok(X>=x0&&Y>=y0&&X+C<=x1&&Y+E<=y1);a+=C*E;for(let j=0;j<i;j++){const g=q.dr[j];ok(X>=g[4]+g[6]||g[4]>=X+C||Y>=g[5]+g[7]||g[5]>=Y+E,'átfedés')}});
  eq(a,(x1-x0)*(y1-y0));eq(q.G.top.position.x,0);eq(q.G.top.position.y,0);eq(q.sz(),0)}finally{q.end()}}});
t('nem vállalja: még nincs világ-nézet, más felbontás, vagy a méret úgyis egyezik',()=>{for(const a of[[0,0],[40,40],[591,1124,2],[962,503]]){const q=rig(...a);try{eq(q.G.part(q.x,0,0,900,420,962,503),false);eq(q.dr.length,0)}finally{q.end()}}});
t('képen kívüli vagy üres kivágásnál nem rajzol, és nem akad el',()=>{const q=rig(591,1124);try{ok(q.G.part(q.x,2000,0,50,50,962,503));eq(q.dr.length,0)}finally{q.end()}});
t('bekötés: csak felvételkor; a körvonal-vászon zsugorodása késleltetett, a növekedése azonnali',()=>{ok(/if\(W\.JTN&&JTN\.baking&&GMACH\.part\(/.test(rd('js/gfxmach.js')));const h=rd('index.html');ok(h.includes('OLW=!olOff&&olC.width>bm*2+64?OLW+1:0;if(olC.width<bw||olC.height<bh||OLW>OLH){OLW=0;'));ok(/OLH=600/.test(h))});
};
