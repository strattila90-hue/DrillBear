/* DrillUp – ásványzsebek bekötése (v7.09): gyűjtés fúráskor, a kibányászott zsebek nyilvántartása, rajz (Canvas2D tartalék,
   a Pixi-sprite-ok a js/gfxworld.js GW.pockets-ben), az Ásványtár ikonjai.
   • Gyűjtés: az index.html step() a réteg ásványai és az érctelér után hívja: ORB.drill(x0, d0, x1, d1) – csak friss kőzetben (nem a
     meglévő járatban). Kibányászott a zseb, ha a fúrás szakasza a középpontjához (r + POCKET.TUN_R_M)-nél közelebb halad. A tömeg a
     raktér szabad helyéig kerül be; ami nem fér, elvész (mint a Motherloadban) – az üzenet szól róla.
   • Mentés: S.pk = a kibányászott zsebek azonosítói (egész számok, legfeljebb POCKET.MINED_MAX, a legrégebbi esik ki); S.pkm = 1, ha
     a régi mentés járatai mentén fekvő zsebek már kibányászottnak jelölődtek (egyszeri átállás). Hiányzó / hibás érték -> üres.
   • Rajz: ORB.vis() a látható, ki nem bányászott zsebeket előre lefoglalt tömbökbe gyűjti (képkockánként nincs foglalás);
     ORB.c2d() drawImage-dzsel rajzol, ha a Pixi-világ nem fut.
   Képek: assets/ores/*.webp (data/ores.js ATLAS), 4×2-es rács, 256 px-es cellák. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('orebind');
const OD=W.ORESDATA,P=OD.POCKET,N=P.VIS_MAX,NP=P.PIECE_MAX,CP=OD.CELL_PX;
const L=(hu,en)=>{try{return W.I18N&&I18N.lang!=='hu'?en:hu}catch(e){return hu}};
const ORB={ref:null,set:null,sd:12345,sdT:-1e9,msgT:0,lost:0,
 VX:new Float64Array(NP),VD:new Float64Array(NP),VA:new Float64Array(NP),VW:new Float64Array(NP),VH:new Float64Array(NP),VO:new Int16Array(NP),VF:new Int8Array(NP),n:0,
 GX:new Float64Array(N),GD:new Float64Array(N),GS:new Float64Array(N),gn:0,
 img:[],ld:0,ptex:null,papp:null,byName:new Map(),
 seed(){try{if(W.VEINB&&VEINB.seed)return VEINB.seed()|0}catch(e){}const now=typeof performance!=='undefined'?performance.now():0;if(now-ORB.sdT>2000){ORB.sdT=now;try{if(W.CAV&&CAV.seed)ORB.sd=CAV.seed()|0}catch(e){}}return ORB.sd},
 // ---- a (részben) kibányászott zsebek (mentés) ----
 /* v7.20: S.pk = [azonosító, szakasz-maszk, …] laposan (S.pkv = 2). Régi / hibás formátum -> üres lista és újrajelölés a járatok mentén
    (tulajdonos: a régi mentés kímélése nem kell). ORB.set: azonosító -> a pár helye az S.pk-ban. ORB.mver minden változáskor nő
    (a js/wchunk.js sütött darabjai ebből látják, hogy újra kell rajzolni). */
 mver:0,
 sync(){let a=null;try{a=S.pk}catch(e){return false}if(a===ORB.ref&&ORB.set)return true;
  let v=0;try{v=S.pkv}catch(e){}
  if(!Array.isArray(a)||v!==2||a.length%2){a=[];try{S.pk=a;S.pkv=2;S.pkm=0}catch(e){return false}}
  for(let i=a.length-2;i>=0;i-=2)if(!Number.isInteger(a[i])||!Number.isInteger(a[i+1])||!(a[i+1]>0))a.splice(i,2);
  if(a.length>2*P.MINED_MAX)a.splice(0,a.length-2*P.MINED_MAX);
  ORB.ref=a;ORB.reidx();ORB.mver++;// csak betöltéskor / új játéknál
  try{if(W.PK&&PK.flush)PK.flush()}catch(e){}
  try{if(S.pkm!==1){ORB.migrate();S.pkm=1}}catch(e){}return true},
 reidx(){const a=ORB.ref;if(!ORB.set)ORB.set=new Map();ORB.set.clear();for(let i=0;i<a.length;i+=2)ORB.set.set(a[i],i)},
 // a zseb szakasz-maszkja (0: érintetlen)
 mask(id){if(!ORB.set)return 0;const i=ORB.set.get(id);return i===undefined?0:ORB.ref[i+1]|0},
 mined(id){return ORB.mask(id)!==0},
 mark(id,bits){if(!ORB.sync()||!(bits>0))return;const a=ORB.ref,i=ORB.set.get(id);ORB.mver++;
  if(i!==undefined){a[i+1]|=bits;return}a.push(id,bits|0);ORB.set.set(id,a.length-2);
  if(a.length>2*(P.MINED_MAX+256)){a.splice(0,a.length-2*P.MINED_MAX);ORB.reidx()}},
 // egyszeri átállás: a meglévő járatok mentén fekvő zsebszakaszok kibányászottak (ne lehessen a kész járatban „ingyen” felszedni őket)
 migrate(){let tn=null;try{tn=S.tn}catch(e){}if(!tn||!W.PK||!PK.ok)return;const s=ORB.seed();for(let q=0;q<tn.length;q++){const t=tn[q];if(t)ORB.scan(t[0],t[1],t[2],t[3],s,false)}},
 /* a szakasz menti zsebszakaszok (A6): kibányászott, ha a fúrás szakasza CUT_M + CUT_TK·t távolságon belül halad (a rajzolt járat
    falpereméig) – ami megmarad, annak képe sosem lóg a járatba. take = true -> gyűjtés (a kibányászott rész tömege, zsebenként egy
    üzenet), false -> csak jelölés. Legfeljebb 40 000 cella egy hívásban (nagy felzárkóztató lépés). */
 scan(x0,d0,x1,d1,s,take,cut){if(!Number.isFinite(x0+d0+x1+d1))return 0;const C=cut>0&&Number.isFinite(cut)?cut:P.CUT_M/* v7.26 F4: a lemezkar lánca keskenyebb sávot gyűjt */,cs=P.CELL_M,m=P.EXT_M+C,TK=P.CUT_TK;
  const i0=Math.floor((Math.min(x0,x1)-m)/cs),i1=Math.floor((Math.max(x0,x1)+m)/cs),j0=Math.floor((Math.max(0,Math.min(d0,d1))-m)/cs),j1=Math.floor((Math.max(d0,d1)+m)/cs);
  if((i1-i0+1)*(j1-j0+1)>4e4)return 0;let got=0;const ax=Math.min(x0,x1)-C,bx=Math.max(x0,x1)+C,ad=Math.min(d0,d1)-C,bd=Math.max(d0,d1)+C;
  for(let i=i0;i<=i1;i++)for(let j=j0;j<=j1;j++){const n=PK.cell(i,j,s);if(!n)continue;const c=PK.cs;
   for(let p=0;p<n;p++){const q=c*PK.MP+p,b4=q*4;if(PK.PB[b4]>bx||PK.PB[b4+1]<ax||PK.PB[b4+2]>bd||PK.PB[b4+3]<ad)continue;
    const id=PK.PI[q],mk=ORB.mask(id),ns=PK.PN[q],full=(1<<ns)-1;if((mk&full)===full)continue;let bits=0,fr=0;
    for(let k=0;k<ns;k++){if(mk&(1<<k))continue;const e=q*PK.SM+k,ux=PK.SU[e]*PK.SH[e],ud=PK.SV[e]*PK.SH[e];
     if(PK.dss(PK.SX[e]-ux,PK.SD[e]-ud,PK.SX[e]+ux,PK.SD[e]+ud,x0,d0,x1,d1)<=C+PK.ST[e]*TK){bits|=1<<k;fr+=PK.SW[e]}}
    if(!bits)continue;if(take)got+=ORB.take(PK.PO[q],PK.PKG[q]*fr);ORB.mark(id,bits)}}
  return got},
 room(){try{return W.DEP&&DEP.room?DEP.room():cap()-cargoKg()}catch(e){return 0}},
 // egy zseb tartalma a raktérbe (kg); ami nem fér, elvész
 take(o,kg){const nm=PK.NAME[o];if(!nm||!(kg>0))return 0;const k=Math.max(0,Math.min(kg,ORB.room())),lost=kg-k;
  if(k>0){try{if(W.DEP&&DEP.add)DEP.add(nm,k);else S.cg[nm]=(S.cg[nm]||0)+k}catch(e){}}
  ORB.tell(nm,k,lost);return k},
 tell(nm,k,lost){const now=Date.now();if(now-ORB.msgT<1200)return;ORB.msgT=now;
  try{if(typeof msg==='function'){if(k>0)msg('{i:pick} Ásványzseb: '+nm+' – '+fk(k));if(lost>1e-6)msg('{i:box} Tele a raktér – '+nm+': '+fk(lost)+' a zsebből elveszett')}}catch(e){}
  try{if(typeof ding==='function')ding()}catch(e){}try{if(W.FEEL&&FEEL.hap)FEEL.hap(k>0?35:80)}catch(e){}},
 // a step()-ből: a fúrás szakasza friss kőzetben
 drill(x0,d0,x1,d1){if(!W.PK||!PK.ok||!ORB.sync())return 0;return ORB.scan(x0,d0,x1,d1,ORB.seed(),true)},
 /* v7.26 F4: a lemezkar vedersor-lánca (js/blade.js) – csak akkor hívódik, ha a lánc ebben a lépésben friss kőzetet mart ki; a zseb a lánc
    r méteres sávjából gyűlik be, ugyanazzal a nyilvántartással (S.pk): egy zseb egy szakasza egyszer, a raktér szabad helyéig */
 chain(x0,d0,x1,d1,r){if(!W.PK||!PK.ok||!ORB.sync()||!(r>0))return 0;return ORB.scan(x0,d0,x1,d1,ORB.seed(),true,r)},
 /* ---- látható zsebdarabok (képkockánként, foglalás nélkül) a (x0..x1, d0..d1) méteres ablakban ----
    v7.20: a ki nem bányászott szakaszok egymásba érő képek láncaként (a kép kerek tárgy, nem nyújtjuk el): darabszám
    felfelé kerekítve L / (PC_STEP·t) ≤ PC_MAX, egy darab L/k + t hosszú és t magas, a szakasz irányába forgatva, minden második tükrözve.
    VX/VD/VA/VW/VH/VO/VF: darabonként; GX/GD/GS: zsebenként a fényudvar (a megmaradt szakaszok súlypontja). */
 vis(x0,x1,d0,d1,K){ORB.n=0;const mk0=K>0?P.PC_MIN_PX/K:0;/* v7.20: K (képpont/m) -> kis méretnél kevesebb darab */ORB.gn=0;if(!W.PK||!PK.ok||!ORB.sync()||!(x1>x0)||!(d1>d0))return 0;const cs=P.CELL_M,m=P.EXT_M,s=ORB.seed();
  if(d1<P.DMIN_M-m)return 0;const i0=Math.floor((x0-m)/cs),i1=Math.floor((x1+m)/cs),j0=Math.floor((Math.max(0,d0)-m)/cs),j1=Math.floor((d1+m)/cs);
  if((i1-i0+1)*(j1-j0+1)>4000)return 0;
  for(let i=i0;i<=i1&&ORB.n<NP&&ORB.gn<N;i++)for(let j=j0;j<=j1&&ORB.n<NP&&ORB.gn<N;j++){const n=PK.cell(i,j,s);if(!n)continue;const c=PK.cs;
   for(let p=0;p<n&&ORB.n<NP&&ORB.gn<N;p++){const q=c*PK.MP+p,b4=q*4;if(PK.PB[b4]>x1||PK.PB[b4+1]<x0||PK.PB[b4+2]>d1||PK.PB[b4+3]<d0)continue;
    const mk=ORB.mask(PK.PI[q]),ns=PK.PN[q];let gx=0,gd=0,gw=0;
    for(let k=0;k<ns&&ORB.n<NP;k++){if(mk&(1<<k))continue;const e=q*PK.SM+k,h=PK.SH[e],t=PK.ST[e],r=h+t;gx+=PK.SX[e]*PK.SW[e];gd+=PK.SD[e]*PK.SW[e];gw+=PK.SW[e];
     if(PK.SX[e]-r>x1||PK.SX[e]+r<x0||PK.SD[e]-r>d1||PK.SD[e]+r<d0)continue;
     const L=2*h,kk=Math.max(1,Math.min(P.PC_MAX,Math.ceil(L/(P.PC_STEP*t)),mk0>0?Math.floor(L/mk0):P.PC_MAX)),st=L/kk,u=PK.SU[e],v=PK.SV[e];
     for(let z=0;z<kk&&ORB.n<NP;z++){const o=ORB.n++,f=(z+.5)*st-h;ORB.VX[o]=PK.SX[e]+u*f;ORB.VD[o]=PK.SD[e]+v*f;ORB.VA[o]=PK.SA[e];ORB.VW[o]=st+t;ORB.VH[o]=t;ORB.VO[o]=PK.PO[q];ORB.VF[o]=(k+z)&1?-1:1}}
    if(gw>0){const g=ORB.gn++;ORB.GX[g]=gx/gw;ORB.GD[g]=gd/gw;ORB.GS[g]=PK.PZ[q]*P.SPR_K}}}
  return ORB.n},
 // ---- képek ----
 load(){if(ORB.img.length||typeof Image==='undefined')return;for(let a=0;a<OD.ATLAS.length;a++){const im=new Image();im.decoding='async';im.onload=()=>{ORB.ld++};im.onerror=()=>{};im.src=OD.ATLAS[a];ORB.img.push(im)}},
 ok(){return ORB.ld>=OD.ATLAS.length},
 // Canvas2D (a Pixi-világ nélkül): a világ-kontextusban (1 m = K képpont, a kamera: cx, cy, rx, ry)
 c2d(x,cx,cy,rx,ry,K,w,h){if(!ORB.ok()||!(K>0))return 0;const n=ORB.vis(rx-cx/K,rx+(w-cx)/K,ry-cy/K,ry+(h-cy)/K,K),O=OD.ORES;
  /* v7.14: legalacsonyabb minőségen (THEMEDATA.LOQ) a zseb nagyobb és meleg peremet kap – a felskálázott képen is kiemelkedik */
  const LQ=W.THEME&&THEME.lo&&THEME.lo()?W.THEMEDATA.LOQ:null,zf=LQ?LQ.POCK:1;if(LQ){x.strokeStyle=LQ.RIM}
  for(let q=0;q<n;q++){const o=O[ORB.VO[q]],bw=ORB.VW[q]*K*zf,bh=ORB.VH[q]*K*zf,X=cx+(ORB.VX[q]-rx)*K,Y=cy+(ORB.VD[q]-ry)*K;
   x.save();x.translate(X,Y);x.rotate(ORB.VA[q]);if(ORB.VF[q]<0)x.scale(1,-1);x.drawImage(ORB.img[o[4]],o[5]*CP,o[6]*CP,CP,CP,-bw*.5,-bh*.5,bw,bh);
   if(LQ&&bh>=3){x.lineWidth=Math.max(1,bh*LQ.RIM_W);x.beginPath();x.ellipse(0,0,bw*.5,bh*.5,0,0,6.2832);x.stroke()}x.restore()}return n},
 /* v7.10: fényudvar a sötétség fölött (index.html, a fények után, „lighter” keveréssel): a távoli, kis zseb is kivehető.
    Erőssége a zseb képének méretével halványul (közelről csak enyhe); nem villog. Nincs foglalás:
    a meleg folt egyszer készül (gsp). */
 gsp:null,
 gsprite(){if(ORB.gsp)return ORB.gsp;const d=W.document;if(!d||!d.createElement)return null;const s=d.createElement('canvas');s.width=s.height=64;const c=s.getContext('2d');if(!c)return null;
  const g=c.createRadialGradient(32,32,0,32,32,32),R=P.GLOW_RGB;g.addColorStop(0,'rgba('+R+',1)');g.addColorStop(.45,'rgba('+R+',.4)');g.addColorStop(1,'rgba('+R+',0)');c.fillStyle=g;c.fillRect(0,0,64,64);ORB.gsp=s;return s},
 glow(x,cx,cy,rx,ry,K,w,h){if(!(K>0)||!x)return 0;ORB.vis(rx-cx/K,rx+(w-cx)/K,ry-cy/K,ry+(h-cy)/K,K);const n=ORB.gn;if(!n)return 0;const sp=ORB.gsprite();if(!sp)return 0;
  const a0=x.globalAlpha,op=x.globalCompositeOperation,span=Math.max(1,P.GLOW_NONE_PX-P.GLOW_FULL_PX);x.globalCompositeOperation='lighter';
  for(let q=0;q<n;q++){const s=ORB.GS[q]*K,f=Math.min(1,Math.max(P.GLOW_FLOOR,(P.GLOW_NONE_PX-s)/span)),z=Math.max(s*P.GLOW_K,P.GLOW_MIN_PX),X=cx+(ORB.GX[q]-rx)*K,Y=cy+(ORB.GD[q]-ry)*K;
   x.globalAlpha=P.GLOW_A*f;x.drawImage(sp,X-z*.5,Y-z*.5,z,z)}
  x.globalAlpha=a0;x.globalCompositeOperation=op;return n},
 // Pixi: 24 textúra a három atlaszból (Pixi-példányonként egyszer; a GW.build után újra)
 pixi(Px,app){if(ORB.ptex&&ORB.papp===app)return true;if(!ORB.ok()||!Px)return false;try{const B=ORB.img.map(im=>Px.BaseTexture.from(im)),O=OD.ORES,T=[];
   for(let k=0;k<O.length;k++){const o=O[k];T.push(new Px.Texture(B[o[4]],new Px.Rectangle(o[5]*CP,o[6]*CP,CP,CP)))}ORB.ptex=T;ORB.papp=app;return true}catch(e){ORB.ptex=null;return false}},
 // az Ásványtár / raktár ikonja (HTML) – az atlasz cellája CSS-háttérként
 icon(nm,px){const k=ORB.byName.get(nm);if(k===undefined)return'';const o=OD.ORES[k],z=px||40;
  return'<i aria-hidden="true" style="display:inline-block;width:'+z+'px;height:'+z+'px;vertical-align:middle;margin-right:6px;background:url('+OD.ATLAS[o[4]]+') '+(o[5]*100/3).toFixed(3)+'% '+(o[6]*100)+'%/400% 200% no-repeat"></i>'},
 L};
for(let k=0;k<OD.ORES.length;k++)ORB.byName.set(OD.ORES[k][1],k);
/* A7 (v7.20): nincs zseb, amelynek horgonya barlang levegőjében (mint a CAVG.inAir, de a CAVG állapotának érintése nélkül) vagy
   lávában van. Csak gyorsítótár-hiánykor fut (cellánként egyszer). */
ORB.excl=function(x,d){try{if(W.LV&&LV.where&&LV.where(x,d))return true}catch(e){}
 try{if(W.CAV&&CAV.near&&W.CFL&&CFL.gap&&d>3){const L=CAV.near(x-1,x+1,d-1,d+1);for(let i=0;i<L.length;i++){const g=CFL.gap(L[i],x,d,.3);if(g===g&&g>-.3)return true}}}catch(e){}return false};
try{if(W.PK&&PK.setExcl)PK.setExcl(ORB.excl)}catch(e){}
ORB.load();
W.ORB=ORB;
})(typeof window!=='undefined'?window:globalThis);
