/* render/smoke.js – füst, gőz és porfelhő rajza (v7.64). Mélyben a felhő csak a járatok belsejében látszik: a kéménynél és a szelepnél
   induló pamacsok eddig a járat falán kívül, a kőzetre rajzolódtak, és a géppel együtt utazó foltnak látszottak.
   A felszín közelében és barlangban nincs vágás. Csak rajzol; képkockánként nincs foglalás. */
(function(W){
'use strict';
const HALF_M=2.3,   // a járat fél szélessége a rajzon, m
 DEEP_M=16,         // ennél mélyebben vág: itt a gép fara is a föld alatt van, m
 FAR_M=60,          // a géptől ennél távolabbi szakasz nem számít, m
 N_MAX=90;          // legfeljebb ennyi járatszakasz a legújabbtól visszafelé
// v8.35: lágy, gomolygó pamacsok előre sütve (gőz: világos, korom: sötét; fajtánként NV alak), fent világosabb, lent árnyékos – az éles szélű korongok helyett
const NV=3,LIFE=2.4,R0=.28,R1=.62,PF=[];
function puff(k,v){const i=k*NV+v;if(PF[i]||typeof document==='undefined')return PF[i]||null;const n=96,c=document.createElement('canvas');c.width=c.height=n;const x=c.getContext('2d');if(!x||!x.createRadialGradient)return null;
 let s=v*71+k*13+5;const h=()=>{s=(s*16807+11)%2147483647;return s/2147483647};
 for(let j=0;j<16;j++){const a=h()*6.283,d=h()*n*.23,r=n*(.12+h()*.13),X=n/2+Math.cos(a)*d,Y=n/2+Math.sin(a)*d,u=1-(Y/n),q=k?Math.round(34+u*46):Math.round(150+u*88),g=x.createRadialGradient(X-r*.2,Y-r*.3,0,X,Y,r),m=q+','+(q-2)+','+(q-6);
  g.addColorStop(0,'rgba('+m+',.55)');g.addColorStop(.6,'rgba('+m+',.26)');g.addColorStop(1,'rgba('+m+',0)');x.fillStyle=g;x.fillRect(X-r,Y-r,r*2,r*2)}
 return PF[i]=c}
const SMK={
 puff, CH:Object.freeze([-11,-3.9]),// a kémény szája a gépen (m)
 is(t){return t==='du'||t==='s'||t==='k'},
 // kell-e a járatra vágni
 deep(x,d){if(!(d>DEEP_M))return false;try{if(W.CAVG){const c=CAVG.floorAt(x,d);if(c===c)return false}}catch(e){}return true},
 // a vágóút: a gép körüli járatszakaszok téglalapjai (azonos körüljárással, így az átfedés sem lyukas); visszaadja a szakaszok számát
 path(c,tn,x,d,ox,oy,K){let n=0;c.beginPath();for(let i=tn.length-1,q=0;i>=0&&q<N_MAX;i--,q++){const t=tn[i];if(!t)continue;
   const x0=Math.min(t[0],t[2])-HALF_M,x1=Math.max(t[0],t[2])+HALF_M,y0=Math.min(t[1],t[3])-HALF_M,y1=Math.max(t[1],t[3])+HALF_M;
   const a=Math.max(x0,x-FAR_M),b=Math.min(x1,x+FAR_M),e=Math.max(y0,d-FAR_M),f=Math.min(y1,d+FAR_M);if(!(b>a&&f>e))continue;
   c.rect(a*K+ox,e*K+oy,(b-a)*K,(f-e)*K);n++}return n},
 one(c,p,X,Y,K){if(p.t==='du'){const a=.3*Math.max(0,Math.min(1,p.l/p.L0)),r=p.r0+(p.L0-p.l)*14;c.globalAlpha=a;c.drawImage(RSPR(p.col),X-r,Y-r,r*2,r*2)}
  else{const q=puff(p.t==='k'?1:0,Math.abs(p.vx*977|0)%NV);if(!q)return;const e=Math.max(0,LIFE-p.l),r=(R0+R1*e)*(K||10);c.globalAlpha=(p.t==='k'?.5:.4)*Math.min(1,p.l/1.5)*Math.min(1,.25+e*3);c.drawImage(q,X-r,Y-r,r*2,r*2)}
  c.globalAlpha=1},
 // az összes felhő; ox, oy: a világ (0, 0) pontja képpontban
 draw(c,pr,S_,ox,oy,K){let any=false;for(let i=0;i<pr.length;i++)if(SMK.is(pr[i].t)){any=true;break}if(!any)return;
  const cut=SMK.deep(S_.x,S_.depth);c.save();if(cut){if(!SMK.path(c,S_.tn,S_.x,S_.depth,ox,oy,K)){c.restore();return}c.clip()}
  for(let i=0;i<pr.length;i++){const p=pr[i];if(SMK.is(p.t))SMK.one(c,p,p.x*K+ox,p.y*K+oy,K)}c.restore()}
};
W.SMK=SMK;
})(typeof window!=='undefined'?window:globalThis);
