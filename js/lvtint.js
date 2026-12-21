/* Drill Up – v7.25.1: szintszínek a gépen (bekötés). Adat: data/lvcol.js (LVCOL) – ugyanabból a táblából olvas a Műhely-rajz (js/bpdraw.js).
   • Három rész: 0 fúrófej (S.u.f), 1 páncél / géptest (S.u.h), 2 lánctalp (S.trk.m).
   • LVT.mul[i]: Pixi-szorzó a festett képen; LVT.add[i] + LVT.a[i]: hozzáadott fény (ADD keverés) – így a világos anyag (gyémánt, titán-kerámia)
     is fényesebb lehet a festett acélnál, a rozsdás tompább.
   • Különleges anyaghatás (fx): 1 lassú színjátszás (irizáló ötvözet), 2 lüktető izzó fény (olvadt / kovácsolt fém). Nyugodt képben áll.
   • Zero-GC: a kimenetek előre lefoglalt típusos tömbök; a színjátszás színtáblája egyszer készül. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('lvtint');
const D=W.LVCOL,TAU=2*Math.PI,NI=32;
const cl=(v,a,b)=>v<a?a:v>b?b:v;
// színjátszás: körbefutó árnyalat (ibolya -> kék -> zöldeskék -> rózsaszín), egyszer
const IRI=new Uint32Array(NI);for(let i=0;i<NI;i++){const h=i/NI*TAU,r=Math.round(cl(128+110*Math.cos(h),0,255)),g=Math.round(cl(70+70*Math.cos(h-2.2),0,255)),b=Math.round(cl(200+55*Math.cos(h+2.0),0,255));IRI[i]=(r<<16)|(g<<8)|b}
const LVT={mul:new Uint32Array([0xffffff,0xffffff,0xffffff]),add:new Uint32Array(3),a:new Float32Array(3),lv:new Int8Array(3),t:0,
 // a rész szintje és táblasora
 level(i){try{if(i===0)return cl(S.u.f|0,0,D.MAT.length-1);if(i===1)return cl(S.u.h|0,0,D.MAT.length-1);const o=W.TRK?TRK.st():null;return cl(o?o.m|0:0,0,D.TRK.length-1)}catch(e){return 0}},
 row(i,lv){return i===2?D.TRK[cl(lv|0,0,D.TRK.length-1)]:D.MAT[cl(lv|0,0,D.MAT.length-1)]},
 // a sík kitöltés színe (a Műhely-rajz és a kártyák alatti jelölés): k = 'f' | 'h' | 'l'
 fill(k,lv){const i=k==='f'?0:k==='h'?1:2;return LVT.row(i,lv==null?LVT.level(i):lv).fill},
 name(k,lv){const i=k==='f'?0:k==='h'?1:2,r=LVT.row(i,lv==null?LVT.level(i):lv);let en=false;try{en=W.I18N&&I18N.lang==='en'}catch(e){}return r.n[en?1:0]},
 // képkockánként: ts (s); o.ht: a rajzolt fej szintje (a mach() paramétere), ha van
 upd(ts,ht){const calm=!!(W.CALM&&CALM.on());LVT.t=ts;
  for(let i=0;i<3;i++){const lv=i===0&&ht!=null&&Number.isFinite(+ht)?cl(ht|0,0,D.MAT.length-1):LVT.level(i),r=LVT.row(i,lv);LVT.lv[i]=lv;LVT.mul[i]=r.mul;LVT.add[i]=r.add;LVT.a[i]=r.a;
   if(calm||!r.fx)continue;
   if(r.fx===1){LVT.add[i]=IRI[((ts/D.IRI_S*NI)|0)%NI];LVT.a[i]=r.a*(1+D.FX_A*.5*Math.sin(TAU*D.FX_HZ*ts+i))}
   else LVT.a[i]=r.a*(1+D.FX_A*Math.sin(TAU*D.FX_HZ*ts+i*1.3))}}
};
W.LVT=LVT;
})(typeof window!=='undefined'?window:globalThis);
