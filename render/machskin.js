/* DrillUp – v8.03: a gép szintenkénti anyaga. Adat: data/machskin.js, számítás: core/gfx/machskin.js, képek: tools/machskin.py.
   • MSK.img(k, szint): a kép, ha már betöltődött; különben elindítja a letöltést és null (addig a régi, színezett gép látszik).
   • js/gfxmach.js lvTex: a test és a fej képe; render/jacket.js: a páncélhüvely; js/hd2dmach.js grade: a rátétek fémszíne.
   • MSK.halo(x): az izzó udvar a gép mögé (index.html OUTL); a képe szintenként egyszer készül.
   Kikapcsolás a képkészítő eszközöknek: localStorage du_msk = 0. Képkockánként nincs foglalás. */
(function(W){
'use strict';
const D=W.MSKDATA,C=W.MSKC;if(!D||!C)return;
W.MODS=W.MODS||[];W.MODS.push('machskin');
const T=new Map(),LRU=[];/* a tárban lévő rész-szint párok, a legutóbb használt elöl */
const PARTS=[D.HULL,D.HEAD];
/* A nagy képeket a háttérszál bontja ki (IMGB): enélkül az első rajz a fő szálon tenné, a fej lapjánál ~40 ms. HOLD_MS: az első használat után ennyivel a másolat felszabadul (a fej lapja 8,6 MB);
   WAIT_MS: szintváltáskor legfeljebb ennyi ideig marad az előző szint képe a töltődő helyett */
const BIG_PX=2e5,HOLD_MS=4000,WAIT_MS=3000;
const free=im=>{const b=im&&im.bm;if(b){im.bm=null;b.close()}};
const drop=id=>{const e=T.get(id);if(!e)return;T.delete(id);e.dead=true;for(const k in e.m)free(e.m[k])};
const MSK=W.MSK={off:false,n:0/* a betöltött képek sorszáma: változásakor a gép újra összeáll */,ac:null,al:-1,
 on(l){return!MSK.off&&C.has(D,l)},
 still(){try{return!!(W.NAT&&NAT.reduced&&NAT.reduced())}catch(e){return false}},
 /* a rész (0 test, 1 fej) minden képe megvan-e a szinthez; ha nincs, elindítja a letöltést */
 ready(part,l){l=C.lv(l);if(!MSK.on(l)||typeof W.Image!=='function')return false;const id=part*10+l;let e=T.get(id);if(!e){e=MSK.load(part,l,id)}
  if(LRU[0]!==id){const i=LRU.indexOf(id);if(i>=0)LRU.splice(i,1);LRU.unshift(id);let n=0;for(let j=0;j<LRU.length;j++)if((LRU[j]/10|0)===part&&++n>D.KEEP){drop(LRU[j]);LRU.splice(j--,1)}}
  return e.left===0&&!e.bad},
 load(part,l,id){const L=PARTS[part],e={left:L.length,bad:false,dead:false,m:{},t:Date.now()},done=()=>{e.left--;if(e.left===0&&!e.bad)MSK.n++};T.set(id,e);for(const k of L){const im=new W.Image();im.onload=()=>{if(!(im.width*im.height>=BIG_PX)||!W.IMGB||!IMGB.ok()){done();return}IMGB.get(im).then(b=>{if(e.dead)b.close();else im.bm=b;done()},done)};im.onerror=()=>{e.bad=true;/* később újra */if(typeof setTimeout==='function')setTimeout(()=>{if(T.get(id)===e){drop(id);const i=LRU.indexOf(id);if(i>=0)LRU.splice(i,1)}},15e3)};im.src=D.DIR+k+(l+1)+'.webp';e.m[k]=im}return e},
 img(k,l){const p=D.HULL.indexOf(k)>=0?0:1;return MSK.ready(p,l)?T.get(p*10+C.lv(l)).m[k]:null},
 // amivel rajzolni kell: a kicsomagolt másolat, amíg megvan, különben maga a kép (az img() mindig ugyanazt a képet adja)
 px(im){const b=im&&im.bm;if(!b)return im;if(!im.rl&&typeof setTimeout==='function'){im.rl=true;setTimeout(()=>free(im),HOLD_MS)}return b},
 // épp töltődik-e a rész képe (szintváltáskor addig az előző szint képe marad)
 wait(part,l){const e=MSK.on(l)?T.get(part*10+C.lv(l)):null;return!!e&&e.left>0&&!e.bad&&Date.now()-e.t<WAIT_MS},
 /* a test most látszó szintje: a gép szintje, ha a képe megvan; amíg töltődik, az előző (így nem villan fel a régi, színezett gép); -1: egyik sincs */
 hl:-1,hull(){let l=0;try{l=S.u.h|0}catch(e){return-1}if(MSK.ready(0,l))return MSK.hl=C.lv(l);return MSK.hl>=0&&MSK.wait(0,l)&&T.has(MSK.hl)?MSK.hl:-1},
 grade(){const l=MSK.hull();return l<0?null:D.GRADE[l]},
 engine(){const l=MSK.hull();return l<0?null:D.ENGINE[l]},
 // az udvar képe: a test és a fej sziluettje elmosva, a gép nélkül; szintváltáskor egyszer
 bake(l){const G=W.GMDATA,b=MSK.img('b',l),d=W.document;MSK.al=l;MSK.ac=null;if(!G||!b||!d)return;const k=D.AURA_PX,m=D.AURA_M*2,x0=G.BODY_X0-m,y0=G.HEAD_Y0-m,w=G.HEAD_X0+G.HEAD_W+m-x0,h=-2*y0,c=d.createElement('canvas');c.width=Math.ceil(w*k);c.height=Math.ceil(h*k);const g=c.getContext&&c.getContext('2d');if(!g)return;
  const far=c.width+50;g.shadowColor='rgb('+D.AURA[l][0]+')';g.shadowBlur=D.AURA_M*k*1.5;g.shadowOffsetX=far;
  g.fillRect((G.BODY_X0+.3-x0)*k-far,(-1.7-y0)*k,12.6*k,3.4*k);g.beginPath();g.moveTo((G.HEAD_X0-x0)*k-far,(-2-y0)*k);g.lineTo((G.HEAD_X0+1-x0)*k-far,(-2-y0)*k);g.lineTo((G.HEAD_X0+G.HEAD_W-.05-x0)*k-far,-y0*k);g.lineTo((G.HEAD_X0+1-x0)*k-far,(2-y0)*k);g.lineTo((G.HEAD_X0-x0)*k-far,(2-y0)*k);g.fill();
  MSK.ax=x0;MSK.ay=y0;MSK.aw=w;MSK.ah=h;MSK.ac=c},
 ax:0,ay:0,aw:0,ah:0,
 halo(x,m){const l=MSK.hull();let dp=0;try{dp=S.depth}catch(e){return}if(l<0||!D.AURA[l])return;if(MSK.al!==l)MSK.bake(l);if(!MSK.ac)return;
  const a=C.aura(D,l,dp,(W.LVT?LVT.t:0),MSK.still()),LF=W.TBM&&Number.isFinite(TBM.L)?TBM.L:0;if(a<.01)return;
  x.save();x.setTransform(m.a,m.b,m.c,m.d,m.e,m.f);if(LF)x.translate(0,-LF);x.globalAlpha=a;x.globalCompositeOperation='source-over';x.drawImage(MSK.ac,MSK.ax,MSK.ay,MSK.aw,MSK.ah);x.restore()}
};
try{MSK.off=W.localStorage&&W.localStorage.getItem('du_msk')==='0'}catch(e){}
})(typeof window!=='undefined'?window:globalThis);
