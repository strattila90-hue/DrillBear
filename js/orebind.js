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
const OD=W.ORESDATA,P=OD.POCKET,N=P.VIS_MAX,CP=OD.CELL_PX;
const L=(hu,en)=>{try{return W.I18N&&I18N.lang==='en'?en:hu}catch(e){return hu}};
const ORB={ref:null,set:null,sd:12345,sdT:-1e9,msgT:0,lost:0,
 VX:new Float64Array(N),VD:new Float64Array(N),VS:new Float64Array(N),VO:new Int16Array(N),n:0,
 img:[],ld:0,ptex:null,papp:null,byName:new Map(),
 seed(){try{if(W.VEINB&&VEINB.seed)return VEINB.seed()|0}catch(e){}const now=typeof performance!=='undefined'?performance.now():0;if(now-ORB.sdT>2000){ORB.sdT=now;try{if(W.CAV&&CAV.seed)ORB.sd=CAV.seed()|0}catch(e){}}return ORB.sd},
 // ---- a kibányászott zsebek (mentés) ----
 sync(){let a=null;try{a=S.pk}catch(e){return false}if(a===ORB.ref&&ORB.set)return true;
  if(!Array.isArray(a)){a=[];try{S.pk=a}catch(e){return false}}
  for(let i=a.length-1;i>=0;i--)if(!Number.isInteger(a[i]))a.splice(i,1);if(a.length>P.MINED_MAX)a.splice(0,a.length-P.MINED_MAX);
  ORB.ref=a;ORB.set=new Set(a);// csak betöltéskor / új játéknál
  try{if(S.pkm!==1){ORB.migrate();S.pkm=1}}catch(e){}return true},
 mined(id){return ORB.set?ORB.set.has(id):false},
 mark(id){if(!ORB.sync()||ORB.set.has(id))return;const a=ORB.ref;a.push(id);ORB.set.add(id);if(a.length>P.MINED_MAX)ORB.set.delete(a.shift())},
 // egyszeri átállás: a régi mentés járatai mentén fekvő zsebek kibányászottak (ne lehessen a kész járatban „ingyen” felszedni őket)
 migrate(){let tn=null;try{tn=S.tn}catch(e){}if(!tn||!W.PK||!PK.ok)return;const s=ORB.seed();for(let q=0;q<tn.length;q++){const t=tn[q];if(t)ORB.scan(t[0],t[1],t[2],t[3],s,false)}},
 /* a szakasz menti zsebek: take = true -> gyűjtés (raktér, üzenet), false -> csak jelölés. A cellák bejárása a szakasz befoglaló
    téglalapján (r_max + járat-félszélesség ráhagyással); legfeljebb 40 000 cella egy hívásban (nagy felzárkóztató lépés). */
 scan(x0,d0,x1,d1,s,take){if(!Number.isFinite(x0+d0+x1+d1))return 0;const cs=P.CELL_M,m=P.R_M[1]+P.TUN_R_M,G=PK.SG;
  const i0=Math.floor((Math.min(x0,x1)-m)/cs),i1=Math.floor((Math.max(x0,x1)+m)/cs),j0=Math.floor((Math.max(0,Math.min(d0,d1))-m)/cs),j1=Math.floor((Math.max(d0,d1)+m)/cs);
  if((i1-i0+1)*(j1-j0+1)>4e4)return 0;let got=0;
  for(let i=i0;i<=i1;i++)for(let j=j0;j<=j1;j++){if(!PK.cell(i,j,s))continue;if(PK.dseg(G[0],G[1],x0,d0,x1,d1)>G[2]+P.TUN_R_M)continue;const id=G[5]|0;if(ORB.mined(id))continue;
   if(take)got+=ORB.take(G[3]|0,G[6]);ORB.mark(id)}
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
 // ---- látható zsebek (képkockánként, foglalás nélkül): a (x0..x1, d0..d1) méteres ablakban, ki nem bányászottak ----
 vis(x0,x1,d0,d1){ORB.n=0;if(!W.PK||!PK.ok||!ORB.sync()||!(x1>x0)||!(d1>d0))return 0;const cs=P.CELL_M,m=P.R_M[1]*P.SPR_K*.5,G=PK.SG,s=ORB.seed();
  if(d1<P.DMIN_M-m)return 0;const i0=Math.floor((x0-m)/cs),i1=Math.floor((x1+m)/cs),j0=Math.floor((Math.max(0,d0)-m)/cs),j1=Math.floor((d1+m)/cs);
  if((i1-i0+1)*(j1-j0+1)>4000)return 0;
  for(let i=i0;i<=i1&&ORB.n<N;i++)for(let j=j0;j<=j1&&ORB.n<N;j++){if(!PK.cell(i,j,s)||ORB.mined(G[5]|0))continue;const h=G[2]*P.SPR_K*.5;
   if(G[0]+h<x0||G[0]-h>x1||G[1]+h<d0||G[1]-h>d1)continue;const q=ORB.n++;ORB.VX[q]=G[0];ORB.VD[q]=G[1];ORB.VS[q]=G[2]*P.SPR_K;ORB.VO[q]=G[3]}
  return ORB.n},
 // ---- képek ----
 load(){if(ORB.img.length||typeof Image==='undefined')return;for(let a=0;a<OD.ATLAS.length;a++){const im=new Image();im.decoding='async';im.onload=()=>{ORB.ld++};im.onerror=()=>{};im.src=OD.ATLAS[a];ORB.img.push(im)}},
 ok(){return ORB.ld>=OD.ATLAS.length},
 // Canvas2D (a Pixi-világ nélkül): a világ-kontextusban (1 m = K képpont, a kamera: cx, cy, rx, ry)
 c2d(x,cx,cy,rx,ry,K,w,h){if(!ORB.ok()||!(K>0))return 0;const n=ORB.vis(rx-cx/K,rx+(w-cx)/K,ry-cy/K,ry+(h-cy)/K),O=OD.ORES;
  /* v7.14: legalacsonyabb minőségen (THEMEDATA.LOQ) a zseb nagyobb és meleg peremet kap – a felskálázott képen is kiemelkedik */
  const LQ=W.THEME&&THEME.lo&&THEME.lo()?W.THEMEDATA.LOQ:null,zf=LQ?LQ.POCK:1;if(LQ){x.strokeStyle=LQ.RIM}
  for(let q=0;q<n;q++){const o=O[ORB.VO[q]],s=ORB.VS[q]*K*zf,X=cx+(ORB.VX[q]-rx)*K,Y=cy+(ORB.VD[q]-ry)*K;x.drawImage(ORB.img[o[4]],o[5]*CP,o[6]*CP,CP,CP,X-s*.5,Y-s*.5,s,s);
   if(LQ&&s>=3){x.lineWidth=Math.max(1,s*LQ.RIM_W);x.beginPath();x.arc(X,Y,s*.5,0,6.2832);x.stroke()}}return n},
 /* v7.10: fényudvar a sötétség fölött (index.html, a fények után, „lighter” keveréssel): a távoli, kis zseb is kivehető.
    Erőssége a zseb képének méretével halványul (közelről csak enyhe); nem villog (Nyugodt kép mellett is ugyanaz). Nincs foglalás:
    a meleg folt egyszer készül (gsp). */
 gsp:null,
 gsprite(){if(ORB.gsp)return ORB.gsp;const d=W.document;if(!d||!d.createElement)return null;const s=d.createElement('canvas');s.width=s.height=64;const c=s.getContext('2d');if(!c)return null;
  const g=c.createRadialGradient(32,32,0,32,32,32),R=P.GLOW_RGB;g.addColorStop(0,'rgba('+R+',1)');g.addColorStop(.45,'rgba('+R+',.4)');g.addColorStop(1,'rgba('+R+',0)');c.fillStyle=g;c.fillRect(0,0,64,64);ORB.gsp=s;return s},
 glow(x,cx,cy,rx,ry,K,w,h){if(!(K>0)||!x)return 0;const n=ORB.vis(rx-cx/K,rx+(w-cx)/K,ry-cy/K,ry+(h-cy)/K);if(!n)return 0;const sp=ORB.gsprite();if(!sp)return 0;
  const a0=x.globalAlpha,op=x.globalCompositeOperation,span=Math.max(1,P.GLOW_NONE_PX-P.GLOW_FULL_PX);x.globalCompositeOperation='lighter';
  for(let q=0;q<n;q++){const s=ORB.VS[q]*K,f=Math.min(1,Math.max(P.GLOW_FLOOR,(P.GLOW_NONE_PX-s)/span)),z=Math.max(s*P.GLOW_K,P.GLOW_MIN_PX),X=cx+(ORB.VX[q]-rx)*K,Y=cy+(ORB.VD[q]-ry)*K;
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
ORB.load();
W.ORB=ORB;
})(typeof window!=='undefined'?window:globalThis);
