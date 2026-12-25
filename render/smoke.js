/* render/smoke.js – füst, gőz és porfelhő rajza (v7.64). Mélyben a felhő csak a járatok belsejében látszik: a kéménynél és a szelepnél
   induló pamacsok eddig a járat falán kívül, a kőzetre rajzolódtak, és a géppel együtt utazó foltnak látszottak.
   A felszín közelében és barlangban nincs vágás. Csak rajzol; képkockánként nincs foglalás. */
(function(W){
'use strict';
const HALF_M=2.3,   // a járat fél szélessége a rajzon, m
 DEEP_M=16,         // ennél mélyebben vág: itt a gép fara is a föld alatt van, m
 FAR_M=60,          // a géptől ennél távolabbi szakasz nem számít, m
 N_MAX=90;          // legfeljebb ennyi járatszakasz a legújabbtól visszafelé
const SMK={
 is(t){return t==='du'||t==='s'||t==='k'},
 // kell-e a járatra vágni
 deep(x,d){if(!(d>DEEP_M))return false;try{if(W.CAVG){const c=CAVG.floorAt(x,d);if(c===c)return false}}catch(e){}return true},
 // a vágóút: a gép körüli járatszakaszok téglalapjai (azonos körüljárással, így az átfedés sem lyukas); visszaadja a szakaszok számát
 path(c,tn,x,d,ox,oy,K){let n=0;c.beginPath();for(let i=tn.length-1,q=0;i>=0&&q<N_MAX;i--,q++){const t=tn[i];if(!t)continue;
   const x0=Math.min(t[0],t[2])-HALF_M,x1=Math.max(t[0],t[2])+HALF_M,y0=Math.min(t[1],t[3])-HALF_M,y1=Math.max(t[1],t[3])+HALF_M;
   const a=Math.max(x0,x-FAR_M),b=Math.min(x1,x+FAR_M),e=Math.max(y0,d-FAR_M),f=Math.min(y1,d+FAR_M);if(!(b>a&&f>e))continue;
   c.rect(a*K+ox,e*K+oy,(b-a)*K,(f-e)*K);n++}return n},
 one(c,p,X,Y){if(p.t==='du'){const a=.3*Math.max(0,Math.min(1,p.l/p.L0)),r=p.r0+(p.L0-p.l)*14;c.globalAlpha=a;c.drawImage(RSPR(p.col),X-r,Y-r,r*2,r*2)}
  else{const k=p.t==='k';c.fillStyle=k?'rgb(60,60,60)':'rgb(235,235,235)';c.globalAlpha=Math.max(0,Math.min(1,k?p.l/3:p.l/4));c.beginPath();c.arc(X,Y,3+Math.max(0,3.5-p.l)*4,0,7);c.fill()}
  c.globalAlpha=1},
 // az összes felhő; ox, oy: a világ (0, 0) pontja képpontban
 draw(c,pr,S_,ox,oy,K){let any=false;for(let i=0;i<pr.length;i++)if(SMK.is(pr[i].t)){any=true;break}if(!any)return;
  const cut=SMK.deep(S_.x,S_.depth);c.save();if(cut){if(!SMK.path(c,S_.tn,S_.x,S_.depth,ox,oy,K)){c.restore();return}c.clip()}
  for(let i=0;i<pr.length;i++){const p=pr[i];if(SMK.is(p.t))SMK.one(c,p,p.x*K+ox,p.y*K+oy)}c.restore()}
};
W.SMK=SMK;
})(typeof window!=='undefined'?window:globalThis);
