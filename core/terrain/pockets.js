/* core/terrain/pockets.js – determinisztikus ásványzseb-mező (v7.09). CLAUDE.md 2.1 core/terrain, 3.
   A világ (x vízszintes, d mélység; m) POCKET.CELL_M méretű cellákra oszlik; minden cellában POCKET.P eséllyel egy zseb van:
   középpont (x, d) a cella belsejében, sugár r ∈ R_M, ásvány a középpont rétegének zseb-ásványaiból (ORES_BY_LAYER) súlyozott
   választással (ritkaság: ár^−RARE_EXP). A cella tartalma a világ magjából és a cella egész koordinátáiból hash-sel adódik: ugyanaz
   a mag mindig ugyanazt a mezőt adja, nem kell menteni (csak a kibányászott zsebek azonosítóit, js/orebind.js).
   A zseb tömege (kg) = M_EQ méternyi fúrás rétegbeli hozama (Ft) × (ár / mértani középár)^VAL_EXP / ár, [KG_MIN, KG_MAX] közé
   szorítva, a zseb méretével (r/R_max)² arányban. Tiszta: DOM nélkül, Node alatt is fut; a cell() / dseg() nem foglal memóriát. */
(function(W){
'use strict';
const SG=new Float64Array(7);   // az utolsó cell(): x, d, r, ásvány-index, réteg, azonosító, kg
function hs(i,j,s,k,salt){let h=Math.imul(i|0,0x27d4eb2d)^Math.imul(j|0,0x165667b1)^Math.imul(s|0,0x85ebca77)^Math.imul(k+11|0,0xc2b2ae3d)^salt;
 h^=h>>>15;h=Math.imul(h,0x2c1b3c6d);h^=h>>>12;h=Math.imul(h,0x297a2d39);h^=h>>>15;return (h>>>0)/4294967296}
const cl=(v,a,b)=>v<a?a:v>b?b:v;
const PK={SG,ok:false,P:null,
 NL:0,LB0:null,LB1:null,PR:null,NAME:[],
 BY:[],// rétegenként: {ix: Int16Array (ásvány-indexek), cw: Float64Array (kumulált súly 0…1), kg: Float64Array (alaptömeg)}
 /* táblák a katalógusból (LY) és az adatból (ORESDATA) – egyszer, betöltéskor; hibás adatnál ok = false (nincs zseb) */
 init(LY,OD){PK.ok=false;if(!LY||!LY.length||!OD||!OD.ORES)return false;const P=OD.POCKET,O=OD.ORES,n=LY.length;PK.P=P;PK.NL=n;
  PK.LB0=new Float64Array(n);PK.LB1=new Float64Array(n);for(let i=0;i<n;i++){PK.LB0[i]=+LY[i][1];PK.LB1[i]=+LY[i][2]}
  PK.PR=new Float64Array(O.length);PK.NAME.length=0;
  for(let k=0;k<O.length;k++){const o=O[k],row=LY[o[3][0]];let pr=0;if(row)for(const m of row[5])if(m[0]===o[1])pr=+m[2];if(!(pr>0))return false;PK.PR[k]=pr;PK.NAME.push(o[1])}
  const bk=x=>x[2]<100?.05:1;PK.BY.length=0;
  for(let li=0;li<n;li++){const ix=[];for(let k=0;k<O.length;k++)if(O[k][3].indexOf(li)>=0)ix.push(k);
   if(!ix.length){PK.BY.push(null);continue}
   const ftm=LY[li][5].reduce((a,x)=>a+x[1]*bk(x)*x[2],0);let lg=0,pmin=Infinity;for(const k of ix){lg+=Math.log(PK.PR[k]);pmin=Math.min(pmin,PK.PR[k])}const ref=Math.exp(lg/ix.length);
   const w=PK.wts(ix.map(k=>Math.pow(PK.PR[k]/pmin,-P.RARE_EXP)),P.W_MIN||0),cw=new Float64Array(ix.length),kg=new Float64Array(ix.length),km=PK.kmax(li);let acc=0;
   for(let q=0;q<ix.length;q++){acc+=w[q];cw[q]=q===ix.length-1?1:acc;const p=PK.PR[ix[q]],v=ftm*P.M_EQ*Math.pow(p/ref,P.VAL_EXP);kg[q]=cl(v/p,P.KG_MIN,km)}
   PK.BY.push({ix:Int16Array.from(ix),cw,kg,km})}
  PK.ok=true;return true},
 // v7.10: a réteg legnagyobb zsebtömege (a felső rétegekben kisebb)
 kmax(li){const P=PK.P;return P.KG_MAX_TOP>0&&li<=(P.TOP_LI|0)?Math.min(P.KG_MAX,P.KG_MAX_TOP):P.KG_MAX},
 /* v7.10: részarányok (összeg 1) alsó határral: a határ alá esők pontosan wmin-t kapnak, a többi arányosan osztozik a maradékon */
 wts(w,wmin){const n=w.length,o=new Float64Array(n),fl=new Uint8Array(n);if(!(wmin>0)||wmin*n>=1){const s=w.reduce((a,b)=>a+b,0);for(let i=0;i<n;i++)o[i]=w[i]/s;return o}
  for(let it=0;it<n;it++){let rest=1,s=0;for(let i=0;i<n;i++)if(fl[i])rest-=wmin;else s+=w[i];let ch=false;for(let i=0;i<n;i++){o[i]=fl[i]?wmin:w[i]/s*rest;if(!fl[i]&&o[i]<wmin){fl[i]=1;ch=true}}if(!ch)break}return o},
 // a mélység rétege (−1: a felszín fölött / a Föld középpontján túl)
 layer(d){if(!(d>=0))return -1;for(let i=0;i<PK.NL;i++)if(d<PK.LB1[i])return i;return -1},
 // az (i, j) cella zsebe az SG-be (s: a világ magja); false, ha a cellában nincs zseb
 cell(i,j,s){if(!PK.ok)return false;const P=PK.P,sa=P.SALT|0;if(hs(i,j,s,0,sa)>=P.P)return false;const cs=P.CELL_M,R=P.R_M;
  const r=R[0]+(R[1]-R[0])*hs(i,j,s,3,sa),gc=W.GRIDDATA&&W.GRIDDATA.CELL_M>0?W.GRIDDATA.CELL_M:0,d0=(j+.2+.6*hs(i,j,s,2,sa))*cs,d=gc?Math.round(d0/gc)*gc:d0;/* v7.12: a zseb közepe rácscsomópont (data/grid.js) – a szakaszos fúrással pontosan célozható */if(d-r<P.DMIN_M)return false;const li=PK.layer(d);if(li<0)return false;const B=PK.BY[li];if(!B)return false;
  const u=hs(i,j,s,4,sa);let q=0;while(q<B.cw.length-1&&u>B.cw[q])q++;const k=r/R[1];
  SG[0]=(i+.2+.6*hs(i,j,s,1,sa))*cs;if(gc)SG[0]=Math.round(SG[0]/gc)*gc;SG[1]=d;SG[2]=r;SG[3]=B.ix[q];SG[4]=li;SG[5]=(Math.imul(i|0,73856093)^Math.imul(j|0,19349663)^Math.imul((s|0)+1,83492791))|0;
  SG[6]=cl(B.kg[q]*k*k,P.KG_MIN,B.km);return true},
 // a (px, pd) pont távolsága az (x0, d0)–(x1, d1) szakasztól, m
 dseg(px,pd,x0,d0,x1,d1){const ux=x1-x0,ud=d1-d0,L2=ux*ux+ud*ud;let t=L2>1e-12?((px-x0)*ux+(pd-d0)*ud)/L2:0;t=t<0?0:t>1?1:t;const ex=px-x0-t*ux,ed=pd-d0-t*ud;return Math.sqrt(ex*ex+ed*ed)}
};
W.PK=PK;
if(W.LY&&W.ORESDATA)PK.init(W.LY,W.ORESDATA);else{try{if(typeof LY!=='undefined'&&W.ORESDATA)PK.init(LY,W.ORESDATA)}catch(e){}}
})(typeof window!=='undefined'?window:globalThis);
