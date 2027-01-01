/* DrillUp – ásványzsebek bekötése (v7.09): gyűjtés fúráskor, a kibányászott zsebek nyilvántartása, rajz (Canvas2D tartalék,
   a Pixi-sprite-ok a js/gfxworld.js GW.pockets-ben), az Ásványtár ikonjai.
   • Gyűjtés: az index.html step() a réteg ásványai és az érctelér után hívja: ORB.drill(x0, d0, x1, d1) – csak friss kőzetben (nem a
     meglévő járatban). A gép átfúrja az ásványt: csak az a része kerül a raktérbe, amely a járatba esett és amin a fúrófej már
     túlhaladt; a többi a falban marad (a járat rajza vágja el a képet), és később kifúrható. A tömeg a raktér szabad helyéig kerül be.
   • Mentés: S.pk = [azonosító, harmad-maszk, …] (S.pkv = 3; szakaszonként SUB = 3 bit), legfeljebb POCKET.MINED_MAX zseb, a legrégebbi
     esik ki; a v7.20-as maszk (szakaszonként 1 bit, pkv = 2) átváltódik. S.pkm = 1: a járatok menti zsebek egyszeri jelölése megvolt.
   • Rajz: ORB.vis() a látható, ki nem bányászott zsebeket előre lefoglalt tömbökbe gyűjti (képkockánként nincs foglalás);
     ORB.c2d() drawImage-dzsel rajzol, ha a Pixi-világ nem fut.
   Képek: a kőzetben assets/ores/vein_*.webp (data/ores.js VEIN – beágyazott darabok, ásványonként 4 változat, tools/ores_vein.py);
     az Ásványtár ikonjai az assets/ores/ores_*.webp (ATLAS) képei. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('orebind');
const OD=W.ORESDATA,P=OD.POCKET,N=P.VIS_MAX,NP=P.PIECE_MAX,VN=OD.VEIN,SUB=P.SUB|0;
const LOOK_M=600,LOOK_MS=1000,HOLD_MS=2e4;// a kicsomagolt lapokhoz: ennyi métert néz le és föl, ennyi időnként, és ennyi ideig tartja meg a már nem kellő lapot
/* determinisztikus 0…1 szám a zseb azonosítójából és a szakasz sorszámából (melyik kép, merre tükrözve) */
function hv(id,k){let h=Math.imul(id^0x9e3779b1,0x2c1b3c6d)^Math.imul(k+7,0x297a2d39);h^=h>>>15;h=Math.imul(h,0x85ebca6b);h^=h>>>13;return(h>>>0)/4294967296}
const L=(hu,en)=>{try{return W.I18N&&I18N.lang!=='hu'?en:hu}catch(e){return hu}};
const ORB={ref:null,set:null,sd:12345,sdT:-1e9,msgT:0,acN:'',acK:0,acL:0,acT:0,
 VX:new Float64Array(NP),VD:new Float64Array(NP),VA:new Float64Array(NP),VW:new Float64Array(NP),VH:new Float64Array(NP),VO:new Int16Array(NP),VF:new Int8Array(NP),VT:new Uint8Array(NP),V0:new Float64Array(NP),V1:new Float64Array(NP),n:0,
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
  if(Array.isArray(a)&&v===2&&a.length%2===0){for(let i=1;i<a.length;i+=2)a[i]=ORB.up(a[i]);try{S.pkv=3}catch(e){return false}}/* szakasz-maszk -> harmad-maszk */
  else if(!Array.isArray(a)||v!==3||a.length%2){a=[];try{S.pk=a;S.pkv=3;S.pkm=0}catch(e){return false}}
  for(let i=a.length-2;i>=0;i-=2)if(!Number.isInteger(a[i])||!Number.isInteger(a[i+1])||!(a[i+1]>0))a.splice(i,2);
  if(a.length>2*P.MINED_MAX)a.splice(0,a.length-2*P.MINED_MAX);
  ORB.ref=a;ORB.reidx();ORB.mver++;// csak betöltéskor / új játéknál
  try{if(W.PK&&PK.flush)PK.flush()}catch(e){}
  try{if(S.pkm!==1){ORB.migrate();S.pkm=1}}catch(e){}return true},
 // régi maszk (szakaszonként 1 bit) -> szakaszonként SUB bit
 up(m){let r=0;if(Number.isInteger(m))for(let k=0;k<P.SEG_MAX;k++)if(m&(1<<k))r|=((1<<SUB)-1)<<(k*SUB);return r},
 reidx(){const a=ORB.ref;if(!ORB.set)ORB.set=new Map();ORB.set.clear();for(let i=0;i<a.length;i+=2)ORB.set.set(a[i],i)},
 // a zseb szakasz-maszkja (0: érintetlen)
 mask(id){if(!ORB.set)return 0;const i=ORB.set.get(id);return i===undefined?0:ORB.ref[i+1]|0},
 mined(id){return ORB.mask(id)!==0},
 /* quiet: a kibányászott rész teljes egészében a járatban van – a járat rajza takarja, a sütött darabokat nem kell üríteni */
 mark(id,bits,quiet){if(!ORB.sync()||!(bits>0))return;const a=ORB.ref,i=ORB.set.get(id);if(!quiet)ORB.mver++;
  if(i!==undefined){a[i+1]|=bits;return}a.push(id,bits|0);ORB.set.set(id,a.length-2);
  if(a.length>2*(P.MINED_MAX+256)){a.splice(0,a.length-2*P.MINED_MAX);ORB.reidx()}},
 // egyszeri átállás: a meglévő járatok mentén fekvő zsebszakaszok kibányászottak (ne lehessen a kész járatban „ingyen” felszedni őket)
 migrate(){let tn=null;try{tn=S.tn}catch(e){}if(!tn||!W.PK||!PK.ok)return;const s=ORB.seed();for(let q=0;q<tn.length;q++){const t=tn[q];if(t)ORB.scan(t[0],t[1],t[2],t[3],s,false)}},
 /* a zsebszakaszok harmadai a fúrás (x0, d0)–(x1, d1) szakasza mentén. Járatfúrásnál egy harmad akkor kibányászott, ha a TELJES keresztmetszete a
    falperemen (CUT_M) belül van és a fúrófej már túlhaladt rajta – ami kilóg, az a falban marad. A lemezkar láncánál (cut > 0) elég, ha a
    lánc a harmadot eléri. take = true -> gyűjtés, false -> csak jelölés. Legfeljebb 40 000 cella egy hívásban. */
 scan(x0,d0,x1,d1,s,take,cut){if(!Number.isFinite(x0+d0+x1+d1))return 0;const ch=cut>0&&Number.isFinite(cut),C=ch?cut:P.CUT_M/* v7.26 F4: a lemezkar lánca keskenyebb sávot gyűjt */,cs=P.CELL_M,m=P.EXT_M+C;
  const i0=Math.floor((Math.min(x0,x1)-m)/cs),i1=Math.floor((Math.max(x0,x1)+m)/cs),j0=Math.floor((Math.max(0,Math.min(d0,d1))-m)/cs),j1=Math.floor((Math.max(d0,d1)+m)/cs);
  if((i1-i0+1)*(j1-j0+1)>4e4)return 0;let got=0;const ax=Math.min(x0,x1)-C,bx=Math.max(x0,x1)+C,ad=Math.min(d0,d1)-C,bd=Math.max(d0,d1)+C;
  /* a fúrás iránya; a szakasz hátrafelé BACK_M-rel hosszabb (az előző lépésben félig átfúrt harmad is sorra kerül) */
  const lx=x1-x0,ld=d1-d0,ln=Math.sqrt(lx*lx+ld*ld),fw=ln>1e-9,ux=fw?lx/ln:0,ud=fw?ld/ln:0,bk=!ch&&take?P.BACK_M:0,ex=x0-ux*bk,ed=d0-ud*bk,tip=x1*ux+d1*ud;
  for(let i=i0;i<=i1;i++)for(let j=j0;j<=j1;j++){const n=PK.cell(i,j,s);if(!n)continue;const c=PK.cs;
   for(let p=0;p<n;p++){const q=c*PK.MP+p,b4=q*4;if(PK.PB[b4]>bx||PK.PB[b4+1]<ax||PK.PB[b4+2]>bd||PK.PB[b4+3]<ad)continue;
    const id=PK.PI[q],mk=ORB.mask(id),ns=PK.PN[q],full=2**(ns*SUB)-1;if((mk&full)===full)continue;let bits=0,fr=0;
    for(let k=0;k<ns;k++){const e=q*PK.SM+k,l=2*PK.SH[e]/SUB,r=C-PK.ST[e]*P.CUT_IN;
     for(let z=0;z<SUB;z++){const b=1<<(k*SUB+z);if(mk&b)continue;const f0=z*l-PK.SH[e],f1=f0+l,px=PK.SX[e]+PK.SU[e]*f0,pd=PK.SD[e]+PK.SV[e]*f0,qx=PK.SX[e]+PK.SU[e]*f1,qd=PK.SD[e]+PK.SV[e]*f1;
      if(ch){if(PK.dss(px,pd,qx,qd,x0,d0,x1,d1)>C+PK.ST[e]*P.CUT_TK)continue}
      else if(!(PK.dseg(px,pd,ex,ed,x1,d1)<=r&&PK.dseg(qx,qd,ex,ed,x1,d1)<=r)||take&&fw&&(px*ux+pd*ud>tip||qx*ux+qd*ud>tip))continue;
      bits|=b;fr+=PK.SW[e]/SUB}}
    if(!bits)continue;if(take)got+=ORB.take(PK.PO[q],PK.PKG[q]*fr*(ch?1:P.TAKE_K));ORB.mark(id,bits,!ch&&take)}}
  return got},
 room(){try{return W.DEP&&DEP.room?DEP.room():cap()-cargoKg()}catch(e){return 0}},
 // egy zseb tartalma a raktérbe (kg); ami nem fér, elvész
 take(o,kg){const nm=PK.NAME[o];if(!nm||!(kg>0))return 0;const k=Math.max(0,Math.min(kg,ORB.room())),lost=kg-k;
  if(k>0){try{if(W.DEP&&DEP.add)DEP.add(nm,k);else S.cg[nm]=(S.cg[nm]||0)+k}catch(e){}}
  /* egy ásvány átfúrása sok kis falat: az üzenet egyben jön, amikor a gép túlért rajta (tick) */
  if(ORB.acN&&ORB.acN!==nm)ORB.tick(true);if(!ORB.acN)ORB.bite();ORB.acN=nm;ORB.acK+=k;ORB.acL+=lost;ORB.acT=Date.now();return k},
 bite(){try{if(typeof ding==='function')ding()}catch(e){}try{if(W.FEEL&&FEEL.hap)FEEL.hap(35)}catch(e){}},
 // képkockánként (ORB.glow) és fúráskor: TELL_MS szünet után az összegyűlt mennyiség üzenete
 tick(now){if(!ORB.acN||!now&&Date.now()-ORB.acT<P.TELL_MS)return;const nm=ORB.acN,k=ORB.acK,l=ORB.acL;ORB.acN='';ORB.acK=0;ORB.acL=0;ORB.tell(nm,k,l)},
 tell(nm,k,lost){ORB.msgT=Date.now();
  try{if(typeof msg==='function'){if(k>0)msg('{i:pick} Ásványzseb: '+nm+' – '+fk(k));if(lost>1e-6)msg('{i:box} Tele a raktér – '+nm+': '+fk(lost)+' a zsebből elveszett')}}catch(e){}
  if(!(k>0))try{if(W.FEEL&&FEEL.hap)FEEL.hap(80)}catch(e){}},
 // a step()-ből: a fúrás szakasza friss kőzetben
 drill(x0,d0,x1,d1){if(!W.PK||!PK.ok||!ORB.sync())return 0;ORB.tick();return ORB.scan(x0,d0,x1,d1,ORB.seed(),true)},
 /* v7.26 F4: a lemezkar vedersor-lánca (js/blade.js) – csak akkor hívódik, ha a lánc ebben a lépésben friss kőzetet mart ki; a zseb a lánc
    r méteres sávjából gyűlik be, ugyanazzal a nyilvántartással (S.pk): egy zseb egy szakasza egyszer, a raktér szabad helyéig */
 chain(x0,d0,x1,d1,r){if(!W.PK||!PK.ok||!ORB.sync()||!(r>0))return 0;return ORB.scan(x0,d0,x1,d1,ORB.seed(),true,r)},
 /* ---- látható zsebdarabok (képkockánként, foglalás nélkül) a (x0..x1, d0..d1) méteres ablakban ----
    Szakaszonként egy beágyazott darab képe (4 változat, tükrözve; a hossz L + DR_L·t, a magasság DR_H·t, DR_ASP arányhatárok között) és DR_SP eséllyel egy
    szórt szemcsefolt. A kibányászott harmadok kimaradnak: V0…V1 a kép megmaradt hosszrésze (0…1).
    VX/VD/VA/VW/VH/VO/VF/VT: darabonként (VT: képváltozat); GX/GD/GS: zsebenként a fényudvar (a megmaradt rész súlypontja). */
 vis(x0,x1,d0,d1,K){ORB.n=0;ORB.gn=0;if(!W.PK||!PK.ok||!ORB.sync()||!(x1>x0)||!(d1>d0))return 0;const cs=P.CELL_M,PD_=P.DR_PAD_M,m=P.EXT_M+PD_,s=ORB.seed(),fm=(1<<SUB)-1;
  if(d1<P.DMIN_M-m)return 0;const i0=Math.floor((x0-m)/cs),i1=Math.floor((x1+m)/cs),j0=Math.floor((Math.max(0,d0)-m)/cs),j1=Math.floor((d1+m)/cs);
  if((i1-i0+1)*(j1-j0+1)>4000)return 0;
  for(let i=i0;i<=i1&&ORB.n<NP&&ORB.gn<N;i++)for(let j=j0;j<=j1&&ORB.n<NP&&ORB.gn<N;j++){const n=PK.cell(i,j,s);if(!n)continue;const c=PK.cs;
   for(let p=0;p<n&&ORB.n<NP&&ORB.gn<N;p++){const q=c*PK.MP+p,b4=q*4;if(PK.PB[b4]-PD_>x1||PK.PB[b4+1]+PD_<x0||PK.PB[b4+2]-PD_>d1||PK.PB[b4+3]+PD_<d0)continue;
    const id=PK.PI[q],mk=ORB.mask(id),ns=PK.PN[q];let gx=0,gd=0,gw=0;
    for(let k=0;k<ns&&ORB.n<NP;k++){const sm=mk>>(k*SUB)&fm;if(sm===fm)continue;const e=q*PK.SM+k,h=PK.SH[e],t=PK.ST[e];gx+=PK.SX[e]*PK.SW[e];gd+=PK.SD[e]*PK.SW[e];gw+=PK.SW[e];
     const L0=2*h+P.DR_L*t,H=Math.max(P.DR_H*t,L0/P.DR_ASP[1]),Lw=Math.max(L0,H*P.DR_ASP[0]),r=(Lw+H)*.5;
     if(PK.SX[e]-r>x1||PK.SX[e]+r<x0||PK.SD[e]-r>d1||PK.SD[e]+r<d0)continue;
     const u=hv(id,k),fl=u*8&1?-1:1,vt=Math.min(2,hv(id,k+20)*3|0),u0=(Lw*.5-h)/Lw,us=2*h/(SUB*Lw);
     /* a megmaradt harmadok összefüggő sávjai (a szélső harmadhoz a kép vége is hozzátartozik) */
     for(let z=0;z<SUB&&ORB.n<NP;z++){if(sm&(1<<z))continue;const a=z;while(z+1<SUB&&!(sm&(1<<(z+1))))z++;
      ORB.put(PK.SX[e],PK.SD[e],PK.SA[e],Lw,H,PK.PO[q],fl,vt,a?u0+a*us:0,z<SUB-1?u0+(z+1)*us:1)}
     if(hv(id,k+40)<P.DR_SP&&ORB.n<NP){const w=(hv(id,k+60)-.5)*2,g=fl*(H*.55),a=PK.SA[e];ORB.put(PK.SX[e]+PK.SU[e]*w*h-PK.SV[e]*g,PK.SD[e]+PK.SV[e]*w*h+PK.SU[e]*g,a+w,H*1.7,H*.85,PK.PO[q],-fl,3,0,1)}}
    if(gw>0){const g=ORB.gn++;ORB.GX[g]=gx/gw;ORB.GD[g]=gd/gw;ORB.GS[g]=PK.PZ[q]*P.SPR_K}}}
  if(W.OREF)OREF.vis(x0,x1,d0,d1);/* v8.27: a felderített telér darabjai */return ORB.n},
 put(x,d,a,w,h,o,f,v,u0,u1){const n=ORB.n++;ORB.VX[n]=x;ORB.VD[n]=d;ORB.VA[n]=a;ORB.VW[n]=w;ORB.VH[n]=h;ORB.VO[n]=o;ORB.VF[n]=f;ORB.VT[n]=v;ORB.V0[n]=u0;ORB.V1[n]=u1},
 // ---- képek ----
 load(){if(ORB.img.length||typeof Image==='undefined')return;for(let a=0;a<VN.ATLAS.length;a++){const im=new Image();im.decoding='async';im.onload=()=>{ORB.ld++};im.onerror=()=>{};im.src=VN.ATLAS[a];ORB.img.push(im)}},
 ok(){return ORB.ld>=VN.ATLAS.length},
 /* Kicsomagolt lapok: a böngésző a kb. 30 mp-ig nem rajzolt képet eldobja, és a következő rajznál a fő szálon bontja ki újra (mérve 28–35 ms laponként, fúrás közben).
    Ezért a közeli rétegek lapjai (általában egy-kettő, laponként 4 MB) a háttérszálról kész másként (IMGB) várnak; HOLD_MS-sel azután, hogy már nem kellenek, felszabadulnak.
    sheets(d, v): bitenként, mely lapok kellenek d mélység körül, ha a gép másodpercenként v métert halad; sh(a): amivel rajzolni kell */
 bm:[null,null,null,null],bt:new Float64Array(4),bq:new Uint8Array(4),bn:0,bd:0,
 sheets(d,v){let m=0;const a=Number.isFinite(v)?d+2*v:d;for(let i=0;i<4;i++){const z=i===0?d:i===1?d-LOOK_M:i===2?d+LOOK_M:a,l=W.PK&&PK.ok&&Number.isFinite(d)&&d>=0?PK.layer(Math.max(0,z)):-1,B=l>=0?PK.BY[l]:null;if(B)for(let j=0;j<B.ix.length;j++)m|=1<<(B.ix[j]>>3)}
  try{const k=S.ot?ORB.byName.get(S.ot.o):undefined;if(k!==undefined)m|=1<<(k>>3)}catch(e){}return m},
 sh(a){return ORB.bm[a]||ORB.img[a]},
 keep(t){if(t-ORB.bn<LOOK_MS&&t>=ORB.bn)return;ORB.bn=t;let d=0;try{d=S.depth}catch(e){return}const m=ORB.ok()&&!ORB.ptex&&W.IMGB&&IMGB.ok()?ORB.sheets(d,d-ORB.bd):0;ORB.bd=d;
  for(let a=0;a<VN.ATLAS.length;a++){if(m>>a&1){ORB.bt[a]=t;if(!ORB.bq[a])ORB.ask(a)}else if(ORB.bq[a]&&t-ORB.bt[a]>HOLD_MS){ORB.bq[a]=0;const b=ORB.bm[a];ORB.bm[a]=null;if(b)b.close()}}},
 ask(a){const im=ORB.img[a];ORB.bq[a]=1;IMGB.get(im).then(b=>{if(ORB.bq[a]&&!ORB.bm[a]&&ORB.img[a]===im)ORB.bm[a]=b;else b.close()},()=>{})},
 // Canvas2D (a Pixi-világ nélkül): a világ-kontextusban (1 m = K képpont, a kamera: cx, cy, rx, ry)
 c2d(x,cx,cy,rx,ry,K,w,h){if(!ORB.ok()||!(K>0))return 0;const n=ORB.vis(rx-cx/K,rx+(w-cx)/K,ry-cy/K,ry+(h-cy)/K,K),CW=VN.W,CH=VN.H;
  /* v7.14: legalacsonyabb minőségen (THEMEDATA.LOQ) a zseb nagyobb – a felskálázott képen is kiemelkedik */
  const LQ=W.THEME&&THEME.lo&&THEME.lo()?W.THEMEDATA.LOQ:null,zf=LQ?LQ.POCK:1;
  for(let q=0;q<n;q++){const o=ORB.VO[q],u0=ORB.V0[q],uw=ORB.V1[q]-u0,bw=ORB.VW[q]*K*zf,bh=ORB.VH[q]*K*zf,X=cx+(ORB.VX[q]-rx)*K,Y=cy+(ORB.VD[q]-ry)*K,cv=W.HILL?HILL.cov(ORB.VX[q],ORB.VD[q],ORB.VH[q]*.5):1;if(!(cv>0))continue;/* v8.34: a domboldalon a levegőbe kerülő darab nem látszik */
   x.save();if(cv<1)x.globalAlpha*=cv;x.translate(X,Y);x.rotate(ORB.VA[q]);if(ORB.VF[q]<0)x.scale(1,-1);x.drawImage(ORB.sh(o>>3),(ORB.VT[q]+u0)*CW,(o&7)*CH,uw*CW,CH,(u0-.5)*bw,-bh*.5,uw*bw,bh);x.restore()}return n},
 /* v7.10: fényudvar a sötétség fölött (index.html, a fények után, „lighter” keveréssel): a távoli, kis zseb is kivehető.
    Erőssége a zseb képének méretével halványul (közelről csak enyhe); nem villog. Nincs foglalás:
    a meleg folt egyszer készül (gsp). */
 gsp:null,
 gsprite(){if(ORB.gsp)return ORB.gsp;const d=W.document;if(!d||!d.createElement)return null;const s=d.createElement('canvas');s.width=s.height=64;const c=s.getContext('2d');if(!c)return null;
  const g=c.createRadialGradient(32,32,0,32,32,32),R=P.GLOW_RGB;g.addColorStop(0,'rgba('+R+',1)');g.addColorStop(.45,'rgba('+R+',.4)');g.addColorStop(1,'rgba('+R+',0)');c.fillStyle=g;c.fillRect(0,0,64,64);ORB.gsp=s;return s},
 glow(x,cx,cy,rx,ry,K,w,h){ORB.tick();if(!(K>0)||!x)return 0;ORB.vis(rx-cx/K,rx+(w-cx)/K,ry-cy/K,ry+(h-cy)/K,K);const n=ORB.gn;if(!n)return 0;const sp=ORB.gsprite();if(!sp)return 0;
  const a0=x.globalAlpha,op=x.globalCompositeOperation,span=Math.max(1,P.GLOW_NONE_PX-P.GLOW_FULL_PX);x.globalCompositeOperation='lighter';
  for(let q=0;q<n;q++){const s=ORB.GS[q]*K,f=Math.min(1,Math.max(P.GLOW_FLOOR,(P.GLOW_NONE_PX-s)/span)),z=Math.max(s*P.GLOW_K,P.GLOW_MIN_PX),X=cx+(ORB.GX[q]-rx)*K,Y=cy+(ORB.GD[q]-ry)*K,cv=W.HILL?HILL.cov(ORB.GX[q],ORB.GD[q],0):1;if(!(cv>0))continue;
   x.globalAlpha=P.GLOW_A*f*cv;x.drawImage(sp,X-z*.5,Y-z*.5,z,z)}
  x.globalAlpha=a0;x.globalCompositeOperation=op;return n},
 // Pixi: ásványonként 4 változat a három atlaszból, [ásvány·4 + változat] (Pixi-példányonként egyszer; a GW.build után újra)
 pixi(Px,app){if(ORB.ptex&&ORB.papp===app)return true;if(!ORB.ok()||!Px)return false;try{const B=ORB.img.map(im=>Px.BaseTexture.from(im)),T=[];
   for(let k=0;k<OD.ORES.length+OD.NEED.ORE.length;k++)for(let v=0;v<VN.N;v++)T.push(new Px.Texture(B[k>>3],new Px.Rectangle(v*VN.W,(k&7)*VN.H,VN.W,VN.H)));ORB.ptex=T;ORB.papp=app;return true}catch(e){ORB.ptex=null;return false}},
 // az Ásványtár / raktár ikonja (HTML) – az atlasz cellája CSS-háttérként
 icon(nm,px){const k=ORB.byName.get(nm);if(k===undefined)return'';const e=k-OD.ORES.length,o=e<0?OD.ORES[k]:[0,0,0,0,-1,e%4,e>>2],z=px||40;
  return'<i aria-hidden="true" style="display:inline-block;width:'+z+'px;height:'+z+'px;vertical-align:middle;margin-right:6px;background:url('+(o[4]<0?OD.NEED.ICON:OD.ATLAS[o[4]])+') '+(o[5]*100/3).toFixed(3)+'% '+(o[6]*100)+'%/400% 200% no-repeat"></i>'},
 L};
for(let k=0;k<OD.ORES.length;k++)ORB.byName.set(OD.ORES[k][1],k);
for(let k=0;k<OD.NEED.ORE.length;k++)ORB.byName.set(OD.NEED.ORE[k],OD.ORES.length+k);
/* A7 (v7.20): nincs zseb, amelynek horgonya barlang levegőjében (mint a CAVG.inAir, de a CAVG állapotának érintése nélkül) vagy
   lávában van. Csak gyorsítótár-hiánykor fut (cellánként egyszer). */
ORB.excl=function(x,d){try{if(W.LAVA&&LAVA.where(x,d))return true}catch(e){}
 try{if(W.CAV&&CAV.near&&W.CFL&&CFL.gap&&d>3){const L=CAV.near(x-1,x+1,d-1,d+1);for(let i=0;i<L.length;i++){const g=CFL.gap(L[i],x,d,.3);if(g===g&&g>-.3)return true}}}catch(e){}return false};
try{if(W.PK&&PK.setExcl)PK.setExcl(ORB.excl)}catch(e){}
ORB.load();
W.ORB=ORB;
if(W.on)W.on('frame',()=>ORB.keep(Date.now()));
})(typeof window!=='undefined'?window:globalThis);
