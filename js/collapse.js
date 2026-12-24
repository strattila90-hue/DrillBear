/* DrillUp – v7.50: beomlás (CLP). Az a járat, amelyben a gép CLPDATA.LIFE_S játékidő óta nem járt, beomlik; előtte repedezik (a repedés a sütött
   járatrajz része, index.html tunLoop). Nem omlik be semmi a gép SAFE_M körzetében, zuhanás, hazaút, csörlőzés és felszínre törés közben.
   Menete: az omlás kezdetén kövek és por (render/shock.js), moraj; FALL_S múlva a szakaszok kikerülnek a járatlistából (S.tn). */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('collapse');
const D=W.CLPDATA,C=W.CLPS;
const h1=n=>{const s=Math.sin(n*127.1+11.7)*43758.5453;return s-Math.floor(s)};
const CLP={t:0,pend:null,pt:0,n:0,
 // mozgás közben, amikor semmi nem omolhat
 calm(){return !((W.NET&&NET.falling)||S.st==='H'||S.bkh||(W.WIN&&WIN.on())||(W.SFP&&SFP.seq))},
 // a gép orrának és farkának körzete (a farok a visszaút utolsó LEN_M méterén, ahogy a test a járatban fekszik)
 tl:[0,0],
 tail(){let x=S.x,y=S.depth,left=D.LEN_M;const tr=Array.isArray(S.tr)?S.tr:[];for(let k=tr.length-1;k>=0&&left>0;k--){const t=tr[k],l=Math.min(left,+t[1]||0),m=t[0];if(!(l>0))continue;x-=m==='R'?l:m==='L'?-l:0;y-=m==='D'?l:m==='U'?-l:0;left-=l}CLP.tl[0]=x;CLP.tl[1]=y;return CLP.tl},
 safe(g){return !!(W.LIFT&&LIFT.own(g))||C.dist(g,S.x,S.depth)<=D.SAFE_M||C.dist(g,CLP.tl[0],CLP.tl[1])<=D.SAFE_M},
 sim(real){if(!(real>0)||typeof S==='undefined'||!Array.isArray(S.tn))return;
  if(CLP.pend){if(CLP.pend.S!==S)CLP.pend=null;else{if((CLP.pt-=real)<=0)CLP.finish();return}}
  if((CLP.t-=real)>0)return;CLP.t=D.STEP_S;CLP.scan()},
 scan(){CLP.tail();const tn=S.tn,life=TNL.life();let L=null;const ok=CLP.calm()&&life>0;
  for(let i=0;i<tn.length;i++){const g=tn[i];if(!Array.isArray(g)||g.length<4)continue;const a=TNL.age(g);
   if(a>1e3&&C.dist(g,S.x,S.depth)<=D.TOUCH_M){g[4]=TNL.now();continue}
   if(ok&&C.due(a,life)&&!CLP.safe(g)&&(!L||L.length<D.MAX))(L=L||[]).push(g)}
  if(L)CLP.begin(L)},
 begin(L){CLP.pend={S,L};CLP.pt=D.FALL_S;let bd=Infinity,bx=0,by=0;
  for(const g of L){const d=C.dist(g,S.x,S.depth);if(d<bd){bd=d;const n=CLP.near(g);bx=n[0];by=n[1]}}
  if(bd<=D.VIEW_M&&W.SHK)try{CLP.show(L,bx,by)}catch(e){if(W.DBG)DBG.err='omlas: '+(e.message||e)}
  if(bd<=D.HEAR_M)CLP.sound(1-bd/D.HEAR_M,bd<=D.VIEW_M)},
 near(g){const ex=g[2]-g[0],ed=g[3]-g[1],l=ex*ex+ed*ed,t=l>1e-9?Math.max(0,Math.min(1,((S.x-g[0])*ex+(S.depth-g[1])*ed)/l)):0;return[g[0]+ex*t,g[1]+ed*t]},
 // kőhullás a képen lévő részen
 show(L,bx,by){let n=0;for(const g of L){const v=g[0]===g[2],a0=v?Math.min(g[1],g[3]):Math.min(g[0],g[2]),a1=v?Math.max(g[1],g[3]):Math.max(g[0],g[2]),c=v?by:bx;
   const lo=Math.max(a0,c-D.VIEW_M/2),hi=Math.min(a1,c+D.VIEW_M/2);for(let a=lo+D.PT_M/2;a<hi+D.PT_M/2&&n<D.PTS;a+=D.PT_M,n++){const q=Math.min(a,hi);SHK.cave(v?g[0]:q,v?q:g[1],v,D.HW,Math.random()*.25)}}
  SHK.boom(bx,by,.9)},
 sound(k,near){try{const g=k*k;if(W.MX&&MX.tone){MX.tone('sine',62,26,1.6,.42*g,180);MX.noise(170,45,2.2,.5*g,.7);if(near){MX.thud(.5*g,70);MX.noise(1500,240,.35,.3*g,.8);for(let i=0;i<5;i++)MX.thud(.16*g,110+Math.random()*60,.15+i*.12+Math.random()*.06)}}}catch(e){}
  if(W.TDN&&W.TDNDATA){TDN.k=k*D.PX/W.TDNDATA.PX;TDN.t=0}
  if(near)try{if(!(W.NAT&&NAT.reduced&&NAT.reduced())&&W.navigator&&navigator.vibrate)navigator.vibrate(D.HAP)}catch(e){}},
 finish(){const L=CLP.pend.L;CLP.pend=null;if(!CLP.calm())return;/* közben elindult hazafelé / zuhan: a következő alkalommal */CLP.tail();
  const out=new Set();for(const g of L)if(!CLP.safe(g))out.add(g);if(!out.size)return;
  const old=S.tn,keep=[];for(const g of old)if(!out.has(g))keep.push(g);if(keep.length===old.length)return;
  if(W.WCH&&WCH.drop)WCH.drop(old,keep,out);S.tn=keep;CLP.n+=old.length-keep.length;CLP.cuts(keep)},
 // a lemezkar kimart zsebei a járatukkal együtt tűnnek el (js/blade.js)
 cuts(tn){const Q=W.CUTP;if(!Q||!Q.B||!Q.n)return;const c=Q.D.CELL_M;for(let i=0;i<Q.M;i++){if(!Q.U[i])continue;const x0=Q.X0[i]-1,y0=Q.Y0[i]-1,x1=x0+Q.W[i]*c+2,y1=y0+Q.H[i]*c+2;let on=false;
   for(let k=0;k<tn.length&&!on;k++){const g=tn[k];on=Math.max(g[0],g[2])>=x0&&Math.min(g[0],g[2])<=x1&&Math.max(g[1],g[3])>=y0&&Math.min(g[1],g[3])<=y1}
   if(!on&&Q.dist(i,S.x,S.depth)>D.SAFE_M+D.LEN_M){Q.del(i);if(W.LK&&LK.DIRTY)LK.DIRTY[i]=1}}},
 /* repedések a járat két falán, a világhoz rögzítve; a, b: a szakasz látható része képpontban, c: a járat tengelye, o: a világ kezdőpontja a hossz mentén */
 crack(x,lv,v,a,b,c,o,K){const st=D.CRK_M*K,hw=D.HW*K;if(!(lv>0)||!(st>2))return;const k0=Math.floor((a-o)/st),k1=Math.ceil((b-o)/st);x.save();x.lineCap='round';x.lineJoin='round';
  for(let pass=0;pass<2;pass++){x.beginPath();for(let k=k0;k<=k1;k++)for(let s=-1;s<=1;s+=2){const q=k*7.31+s*3.7+(v?1.9:5.3);if(h1(q)>.3+.24*lv)continue;
    let p=o+(k+h1(q+1))*st,w=c+s*hw*(.98-.1*h1(q+2));if(p<a||p>b)continue;const n=1+lv,dr=h1(q+3)<.62?-s:s,e=pass?Math.max(.6,K*.05):0,L=K*(.32+.16*lv);
    v?x.moveTo(w+e,p+e):x.moveTo(p+e,w+e);for(let i=0;i<n+1;i++){const w0=w,p0=p;w+=dr*L*(.5+.5*h1(q+i*1.7+4));p+=(h1(q+i*2.3+5)-.5)*L*1.5;v?x.lineTo(w+e,p+e):x.lineTo(p+e,w+e);
     if(i===1&&lv>1){const w2=w0+dr*L*.4,p2=p0+(h1(q+9)>.5?1:-1)*L*.9;v?x.moveTo(w0+e,p0+e):x.moveTo(p0+e,w0+e);v?x.lineTo(w2+e,p2+e):x.lineTo(p2+e,w2+e);v?x.moveTo(w+e,p+e):x.moveTo(p+e,w+e)}}}
   x.lineWidth=Math.max(.8,K*(.05+.035*lv))*(pass?.6:1);x.strokeStyle=pass?'rgba(226,204,170,.34)':'rgba(8,5,3,.92)';x.stroke()}
  x.restore()}
};
W.CLP=CLP;
if(W.on)on('sim',r=>{try{CLP.sim(r)}catch(e){CLP.pend=null;if(W.DBG)DBG.err='collapse: '+(e.message||e)}});
})(typeof window!=='undefined'?window:globalThis);
