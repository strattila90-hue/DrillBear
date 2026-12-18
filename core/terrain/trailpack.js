/* core/terrain/trailpack.js – v7.14: a visszaút-verem (S.tr) tömörítése (TPACK). Tiszta függvények: nincs DOM, nincs vászon (Node alatt is fut).
   Gyökérok: a rácsos és íves forduló (js/arc.js) egy negyedívet 2×16 apró, váltakozó tengely-irányú szakaszra bont (pl. L, D, L, D …).
   Ezek a visszaút-veremben is megmaradnak, így egy hosszabb játék után az S.tr több ezer apró elemből áll.
   A tömörítés:
   • csak a mentés formátumán belül dolgozik: az elemek továbbra is [irány, hossz] párok ('L','R','U','D'), nincs új elemtípus;
   • egy „lépcsős futam” két, egymásra merőleges irányból áll (pl. L és D, monoton); a futamon belül a finom lépcsőt durvább lépcső váltja,
     amelynek minden pontja legfeljebb TOL_M távolságra van az eredeti (finom) úttól – a gép a 4,4 m széles járat sávján belül marad;
   • a futam irányonkénti összhossza VÁLTOZATLAN, ezért a megtett út, az üzemanyag-igény (needOf: irányonként összegzett hossz) és
     a visszaút végpontja pontosan ugyanaz;
   • az azonos irányú szomszédos elemek összeolvadnak; ellentétes irány (visszafordulás) és többletmezős elem (pl. RT jelölés: [m, d, 'x'])
     megszakítja a futamot, és változatlanul marad.
   Paraméterek: data/physics.js (TRAIL_TOL_M, TRAIL_TAIL_N). */
(function(W){
'use strict';
const P=W.PHYSDATA||{};
const TOL=P.TRAIL_TOL_M>0?P.TRAIL_TOL_M:1.5,TAIL=P.TRAIL_TAIL_N>0?P.TRAIL_TAIL_N:96,EPS=1e-9;
const AX={L:0,R:0,U:1,D:1};
const plain=e=>Array.isArray(e)&&e.length===2&&typeof e[0]==='string'&&AX[e[0]]!==undefined&&Number.isFinite(e[1])&&e[1]>EPS;
const TPACK={TOL,TAIL,
 // a finom lépcső a..b (zárt) elemein: a legnagyobb eltérés, ha a futamot egyetlen „A irány ΣA, majd B irány ΣB” L-alakkal helyettesítjük
 // (a köztes pontok (qa,qb) eltolással; távolságuk az L-alaktól min(qb, ΣA−qa) – monoton futamban mindkettő ≥ 0)
 dev(tr,a,b,A){let sa=0;for(let i=a;i<=b;i++)if(tr[i][0]===A)sa+=tr[i][1];let qa=0,qb=0,mx=0;
  for(let i=a;i<b;i++){if(tr[i][0]===A)qa+=tr[i][1];else qb+=tr[i][1];const d=Math.min(qb,sa-qa);if(d>mx)mx=d}
  // és fordítva: az L-alak sarka (ΣA, 0) se legyen messzebb a finom úttól (a durva út minden pontja a járat sávjában marad)
  let x=0,y=0,cm=Infinity;for(let i=a;i<=b;i++){const l=tr[i][1];let d;
   if(tr[i][0]===A){const t=sa<x?0:sa>x+l?l:sa-x;d=Math.hypot(x+t-sa,y);x+=l}else{d=Math.hypot(x-sa,y);const e=Math.hypot(x-sa,y+l);if(e<d)d=e;y+=l}
   if(d<cm)cm=d}
  return cm>mx?cm:mx},
 // egy elem tömörített másolata a futamból: [A ΣA], [B ΣB] (a futamban először látott irány elöl); csak nem-nulla hossz kerül be
 emit(out,tr,a,b,A,B){let sa=0,sb=0;for(let i=a;i<=b;i++){if(tr[i][0]===A)sa+=tr[i][1];else sb+=tr[i][1]}
  TPACK.push(out,A,sa);TPACK.push(out,B,sb)},
 push(out,m,d){if(!(d>EPS))return;const t=out.length?out[out.length-1]:null;if(t&&t.length===2&&t[0]===m)t[1]+=d;else out.push([m,d])},
 /* a verem [i0, vég) szakaszának tömörítése; a [0, i0) rész érintetlen. Visszaad: új tömb (a bemenet nem változik). */
 pack(tr,i0,tol){if(!Array.isArray(tr))return[];const T=tol>0?tol:TOL,n=tr.length;let s=i0>0?Math.min(i0|0,n):0;const out=tr.slice(0,s).map(e=>e.slice());
  while(s<n){const e=tr[s];if(!plain(e)){/* a nulla hosszú sima elem (nincs elmozdulás) kiesik; minden más változatlanul átmegy */if(!(Array.isArray(e)&&e.length===2&&AX[e[0]]!==undefined&&e[1]===0))out.push(Array.isArray(e)?e.slice():e);s++;continue}
   // a futam: két merőleges irány (az első két különböző irány), ellentétes irány nélkül
   const A=e[0];let B=null,end=s;
   for(let j=s+1;j<n;j++){const f=tr[j];if(!plain(f))break;const m=f[0];if(m===A||m===B){end=j;continue}if(B===null&&AX[m]!==AX[A]){B=m;end=j;continue}break}
   if(B===null){TPACK.push(out,A,0);for(let j=s;j<=end;j++)TPACK.push(out,A,tr[j][1]);s=end+1;continue}
   // mohó: a lehető leghosszabb darab, amelynek L-alakja a tűrésen belül van
   let a=s;while(a<=end){let b=a;while(b+1<=end&&TPACK.dev(tr,a,b+1,tr[a][0])<=T)b++;
    const A1=tr[a][0],B1=A1===A?B:A;TPACK.emit(out,tr,a,b,A1,B1);a=b+1}
   s=end+1}
  return out},
 /* a verem végének tömörítése helyben (ív végén): csak az utolsó TAIL elem, és ha i0 adott, csak az i0 utáni (az ív saját, még nem tömörített)
    elemei – a már tömörített részt nem tömöríti újra (ismételt tömörítésnél a verem vándorolhatna); visszaad: a megszűnt elemek száma */
 tail(tr,tol,i0){if(!Array.isArray(tr)||tr.length<3)return 0;const i1=Math.max(0,tr.length-TAIL,i0>0?i0|0:0),p=TPACK.pack(tr,i1,tol),k=tr.length-p.length;
  if(k>0){tr.length=0;for(let i=0;i<p.length;i++)tr.push(p[i])}return k},
 // a teljes verem tömörítése helyben – csak EGYSZER (mentés-migráció 7 -> 8, js/base.js MIG[7]); ismételve vándorolhat
 all(tr,tol){if(!Array.isArray(tr)||tr.length<3)return 0;const p=TPACK.pack(tr,0,tol),k=tr.length-p.length;if(k>0){tr.length=0;for(let i=0;i<p.length;i++)tr.push(p[i])}return k},
 // irányonkénti összhossz (a tesztekhez és az ellenőrzéshez): {L,R,U,D}
 sums(tr){const o={L:0,R:0,U:0,D:0};if(Array.isArray(tr))for(const e of tr)if(e&&o[e[0]]!==undefined&&Number.isFinite(e[1]))o[e[0]]+=e[1];return o}
};
W.TPACK=TPACK;
})(typeof window!=='undefined'?window:globalThis);
