/* DrillUp – v7.15: a mélyzóna statikus rajza világhoz rögzített, előre sütött darabokban (Dioráma, Pixi-világ mellett).
   Tulajdonosi mérés (v7.14, Xiaomi 15T Pro): zuhanáskor 39–61 fps, JS 8,9 ms + GPU/várakozás 10,9 ms képkockánként. A leltár szerint
   mélyben képkockánként kb. 10 000 Canvas2D-útvonal-parancs rajzolja újra a mozdulatlan részeket (rétegzettség STRA, kőtömbök HROCK,
   párkány HSLAB.cut, ásványzsebek ORB.c2d, beágyazott részletek HGND.decor, járatfalak tunLoop) – ez JS-idő és GPU-raszterezés is.
   • Három készlet, a drawF rajzsorrendjében: A = rétegenként STRA + HROCK (a Pixi-kőzet fölött, az izzó repedések alatt);
     B = HSLAB.cut + ORB.c2d + HGND.decor + járatok (az izzás fölött, a gép alatt); v7.18: C = csak a járatok, a felszín közelében
     (ahol az A/B a felszíni rajzsorrend miatt nem fut), a tunLoop helyén. A darab ugyanazokkal a rajzfüggvényekkel készül,
     mint a közvetlen rajz, a darab saját „kamerájával” – a kép képpontra (egész képpontra kerekítve) ugyanaz.
   • Képkockánként csak a látható darabok másolódnak (drawImage, simítás nélkül). Hiányzó látható darabnál BUILD_MS keretben sül,
     ha így sem teljes, abban a képkockában a régi, közvetlen rajz fut (nincs hiányos kép). A kép széle körül előre süt (sütés nélküli képkockában egy darabot).
   • v7.18 – kapacitás (a v7.17-es telefonos összeomlás oka): a készlet mérete a látható darabszámhoz igazodik (+ egy perem),
     az egyszerre használt készletek együtt legfeljebb MEM_CH darabot tartanak. A képkockában használt darab soha nem ürül ki;
     ha a látható rész nem fér el, a készlet abban a képkockában nem süt (WCH.over, közvetlen rajz) – nincs kiürítés-sütés körforgás.
   • Újrasütés: lépték (nagyítás, felbontás), minőség, réteglista, alacsony-minőségű profil változásakor az egész készlet;
     a B/C-készletnél a járattörmelék színe (a kamera rétege), a B-nél a zsebek (kitermelés) és a részlet-képek betöltése is. Járatváltozáskor
     (fúrás, új szakasz, öregedési lépcső, v7.18: a lista elejéről lekerült szakasz) csak az érintett darabok. A kristályfények helyét a drawF közvetlenül gyűjti.
   • A/B csak mélyben (a felszín SURF_PX-szel a kép fölött), C fölötte; domb és Turbó nélkül, ha a Pixi-világ fut; a Diagnosztika GPU-bontásának
     „sütött darabok ki” szakaszában és a rajzmunka-őr diagnosztikai próbája alatt nem (v7.19 K0).
   • Képkockánként nincs foglalás (a darab-vásznak újrahasznosulnak; foglalás csak sütéskor / kiürítéskor). */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('wchunk');
const D=W.WCHDATA||{SZ:512,MAX_A:14,MAX_B:14,MAX_C:14,MEM_CH:64,POOL_MAX:4,STABLE:6,BUILD_MS:4,MARGIN:256,SURF_PX:-240,TUN_PAD:80,LASTN:4,SHIFT_N:8,SCAN_MS:2000,FADE_Q:32};
const now=()=>W.performance&&performance.now?performance.now():Date.now();
const mk=(id,min)=>({id,min,max:min,map:new Map(),kSc:0,kK:0,kQ:-1,kLY:null,kLo:-1,kLc:'',kOk:-1,kOn:-1,kN:0,miss:0,gl:false,full:false,i0:0,i1:-1,j0:0,j1:-1});
const POOL=[],PGL=[];/* PGL: a videokártyás darabok (js/wchunkgl.js) tartaléka */
const WCH={off:false,on:false,onC:false,over:false,n:0,bt:0,nb:0,/* bt / nb: a képkockában sütésre fordított idő (ms) és darabszám – a készletek közös kerete */
 A:mk(0,D.MAX_A),B:mk(1,D.MAX_B),C:mk(2,D.MAX_C||14),
 st:{built:0,blit:0,fall:0,inv:0,flush:0,evict:0,over:0,shift:0},dy:0,/* a kamera függőleges sebessége (világpuffer-képpont / képkocka, + = lefelé) */
 P:{sc:1,e:0,f:0,w:0,h:0,cx:0,cy:0,rx:0,ry:0,K:1,Ys:0,LY:null,lcc:'',cy0:0},
 /* képkocka eleje: igaz, ha ebben a képkockában az A/B-darabok használhatók (mélyben); WCH.onC: a C-készlet (felszín közelében); a kamera adatai a P-be (nincs foglalás) */
 frame(x,dp,w,h,cx,cy,rx,ry,K,Ys,LY){WCH.on=false;WCH.onC=false;WCH.over=false;if(WCH.off||!x||!LY||!(K>0)||!(dp>0)||!Number.isFinite(Ys)||typeof document==='undefined'||!document.createElement)return false;
  /* v7.19 K0 D4/D5: az (e) GPU-bontás alatt is fut (a bontás a valódi renderutat méri), csak a 'wch' szakaszban, ill. a rajzmunka-őr
     diagnosztikai próbája alatt nem (eddig a teljes GPU-bontás alatt ki volt kapcsolva) */
  if(W.GPUB&&GPUB.off('wch'))return false;if(W.FXG&&FXG.wd&&FXG.wd('wch'))return false;if(typeof W.tunLoop!=='function')return false;
  const Z=W.ZM,az=Z&&Z.az>0?Z.az:1,P=WCH.P;P.sc=dp*az;P.e=Z?dp*(Z.atx||0):0;P.f=Z?dp*(Z.aty||0):0;
  if(!(P.sc>0)||!isFinite(P.e)||!isFinite(P.f))return false;{const v=(ry-P.ry)*K*P.sc;WCH.dy=P.sc>0&&v>-D.SZ&&v<D.SZ?v:0}P.w=w;P.h=h;P.cx=cx;P.cy=cy;P.rx=rx;P.ry=ry;P.K=K;P.Ys=Ys;P.LY=LY;
  WCH.n++;WCH.bt=0;WCH.nb=0;WCH.track();const deep=Ys<D.SURF_PX;
  /* a nem használt készlet darabjai felszabadulnak (memória): mélyben a C, a felszín közelében az A és a B */
  if(deep){if(WCH.C.map.size&&!WCH.near())WCH.clear(WCH.C)}else{if(WCH.A.map.size)WCH.clear(WCH.A);if(WCH.B.map.size)WCH.clear(WCH.B)}
  WCH.on=deep;WCH.onC=!deep;return deep},
 /* a felszíni határhoz közel (a C-készlet előre sülhet) */
 near(){return WCH.P.Ys>D.SURF_PX-(D.WARM_PX||0)},
 /* emelkedés közben, sütés nélküli képkockában: a felszín közelében kellő járatdarabok egyenként előre */
 warm(){if(!WCH.on||WCH.nb!==0||!(WCH.dy<0)||!WCH.near())return;const T=WCH.C,P=WCH.P;if(!WCH.same(T)){if(T.map.size)WCH.clear(T);T.kN=0}if(T.kN<D.STABLE){T.kN++;return}
  const Tc=D.SZ/P.sc,U0=P.rx*P.K-P.cx,i0=Math.floor(U0/Tc),i1=Math.floor((U0+P.w)/Tc),j1=Math.floor((P.h-D.SURF_PX)/Tc),nv=(i1-i0+1)*(j1+1);if(nv>D.MEM_CH)return;if(nv>T.max)T.max=nv;
  for(let j=j1;j>=0;j--)for(let i=i0;i<=i1;i++)if(!T.map.has(WCH.key(i,j))){WCH.bake(T,i,j);if(WCH.nb)return}},
 /* van-e járat a darabon (C-készlet: üres darabhoz nem kell vászon) */
 hasTun(i,j){const S_=W.S||(typeof S!=='undefined'?S:null),tn=S_&&S_.tn;if(!Array.isArray(tn))return true;const P=WCH.P,Tc=D.SZ/P.sc,p=D.TUN_PAD,k=1/P.K,x0=(i*Tc-p)*k,x1=((i+1)*Tc+p)*k,y0=(j*Tc-p)*k,y1=((j+1)*Tc+p)*k;
  for(let q=0;q<tn.length;q++){const t=tn[q];if(t&&!(Math.max(t[0],t[2])<x0||Math.min(t[0],t[2])>x1||Math.max(t[1],t[3])<y0||Math.min(t[1],t[3])>y1))return true}return false},
 /* a készlet a videokártyán (js/wchunkgl.js) vagy 2D vásznon; váltáskor újra sül */
 mode(T,g){if(T.gl===g)return;WCH.clear(T);T.gl=g},
 glDrop(){while(PGL.length)W.WGL.drop(PGL.pop())},
 give(t){if(t.cv)(t.gl?PGL:POOL).push(t)},
 /* v7.18: a készlet léptéke már állandó (a darab a következő képkockákban elkészül) – csak ekkor rajzolhat a hívó átmeneti egyszínű tartalékot; kamera-mozgás közben a mintás rajz marad */
 rdy(T){return T.kN>=D.STABLE},
 lo(){try{return W.THEME&&THEME.lo&&THEME.lo()?1:0}catch(e){return 0}},
 orbOk(){try{return W.ORB&&ORB.ok()?1:0}catch(e){return 0}},
 orbN(){try{return W.ORB?ORB.mver|0:0}catch(e){return 0}},/* v7.20: a zsebszakaszok változás-számlálója */
 hgOk(){try{return W.HGND&&HGND.ok&&HGND.ok()?1:0}catch(e){return 0}},
 /* a készlet tartalma ettől függ – bármelyik változik, a készlet minden darabja újra sül */
 same(T){const P=WCH.P,q=W.Gov?Gov.q:2,lo=WCH.lo();let ok=Math.abs(P.sc-T.kSc)<1e-9&&P.K===T.kK&&q===T.kQ&&P.LY===T.kLY&&lo===T.kLo;
  if(T.id===1){const o=WCH.orbOk()*2+WCH.hgOk(),on=WCH.orbN();ok=ok&&P.lcc===T.kLc&&o===T.kOk;if(ok&&on!==T.kOn)WCH.ore(T);/* v7.49: kitermelt ásvány – csak a gép környéke */T.kLc=P.lcc;T.kOk=o;T.kOn=on}
  else if(T.id===2){ok=ok&&P.lcc===T.kLc;T.kLc=P.lcc}
  T.kSc=P.sc;T.kK=P.K;T.kQ=q;T.kLY=P.LY;T.kLo=lo;return ok},
 ore(T){const S_=W.S||(typeof S!=='undefined'?S:null),x=S_?+S_.x:NaN,d=S_?+S_.depth:NaN;if(!Number.isFinite(x)||!Number.isFinite(d)){WCH.clear(T);return}WCH.invT(T,x-D.ORE_M,d-D.ORE_M,x+D.ORE_M,d+D.ORE_M)},
 /* a szabad vásznak tartaléka legfeljebb POOL_MAX; a többi felszabadul (a böngésző visszaveheti a GPU-memóriát) */
 /* v7.19 K0: a szabad darab-vásznak száma (állapotkép-napló) */
 pn(){return POOL.length},
 poolTrim(){const m=D.POOL_MAX==null?4:D.POOL_MAX;while(POOL.length>m){const t=POOL.pop();try{t.cv.width=t.cv.height=0}catch(e){}}while(PGL.length>m)W.WGL.drop(PGL.pop())},
 free(T,k){const t=T.map.get(k);if(!t)return;T.map.delete(k);WCH.give(t)},
 /* v7.49: megváltozott tartalom – a látható darab a helyén marad (előző képpel) és a fresh() süti újra; a nem látható felszabadul. px: a változás mérete */
 soil(T,k,px){const t=T.map.get(k);if(!t)return;if(!t.cv||t.u<WCH.n-1||!(px<1e9)){WCH.free(T,k);return}t.mv=(t.mv||0)+Math.max(1,px)},
 /* a megváltozott látható darabok újrasütése, a legrégebbi elöl: RE_MS-onként vagy RE_PX változás után, képkockánként legfeljebb RE_N */
 fresh(T){for(let q=0;q<D.RE_N&&(WCH.nb===0||WCH.bt<D.BUILD_MS);q++){const n0=now();let b=null,bi=0,bj=0;
   for(let j=T.j0;j<=T.j1;j++)for(let i=T.i0;i<=T.i1;i++){const t=T.map.get(WCH.key(i,j));if(t&&t.cv&&t.mv>0&&(t.mv>=D.RE_PX||n0-t.t0>=D.RE_MS)&&(!b||t.t0<b.t0)){b=t;bi=i;bj=j}}
   if(!b)return;WCH.put(T,b,bi,bj)}},
 clear(T){T.full=false;T.map.forEach(WCH.give);T.map.clear();WCH.st.flush++;WCH.poolTrim()},
 flush(){WCH.clear(WCH.A);WCH.clear(WCH.B);WCH.clear(WCH.C);WCH.A.kLY=WCH.B.kLY=WCH.C.kLY=null},
 /* a járatokat tartalmazó készletek (B, C) kiürítése – pl. a járatfal-minta ki/be (js/fxguard.js) */
 tunFlush(){WCH.clear(WCH.B);WCH.clear(WCH.C)},
 key(i,j){return i*100003+j},
 /* új darab: ha a készlet tele, a legrégebben használt, ebben a képkockában NEM használt darab vászna kerül újra (v7.18);
    ha ilyen nincs, null – a hívó nem süt (a látható darabok sosem ürítik ki egymást) */
 alloc(T,i,j,em){const k=WCH.key(i,j),n=WCH.n;let t=null;if(T.map.size>=T.max){let ok=null,ou=Infinity;T.map.forEach((v,kk)=>{if(v.u<n&&v.u<ou){ou=v.u;ok=kk}});if(ok==null)return null;t=T.map.get(ok);T.map.delete(ok);WCH.st.evict++;if(em||!t.cv){WCH.give(t);t=null}}
  if(em){t={cv:null,u:n};T.map.set(k,t);return t}/* üres darab: nincs vászna */
  if(!t)t=(T.gl?PGL:POOL).pop()||null;if(!t&&T.gl)t=W.WGL.tile();if(!t){const cv=document.createElement('canvas');cv.width=cv.height=D.SZ;t={cv,c:cv.getContext('2d'),u:0}}else if(t.cv.width!==D.SZ){t.cv.width=t.cv.height=D.SZ}t.u=n;T.map.set(k,t);return t},
 /* a készlet zsugorítása a kapacitásra (csak ha kisebb lett, pl. felbontás-csökkenés után): a nem használt darabok a tartalékba */
 shrink(T){while(T.map.size>T.max){let ok=null,ou=Infinity;const n=WCH.n;T.map.forEach((v,kk)=>{if(v.u<n&&v.u<ou){ou=v.u;ok=kk}});if(ok==null)break;WCH.free(T,ok);WCH.st.evict++}WCH.poolTrim()},
 SY(m){const P=WCH.P;return P.cy0+(m-P.ry)*P.K},
 /* egy darab sütése a darab saját kamerájával (a világ CSS-képpontjaiban: a képernyő-x = m·K − i·Tc) */
 paint(T,t,i,j){const P=WCH.P,c=t.c,sc=P.sc,Tc=D.SZ/sc,K=P.K,cxL=P.rx*K-i*Tc,cyL=P.ry*K-j*Tc,YsL=-j*Tc,LY=P.LY,top=Math.max(0,YsL);
  c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;c.globalCompositeOperation='source-over';c.clearRect(0,0,D.SZ,D.SZ);c.setTransform(sc,0,0,sc,0,0);
  if(T.id===0){for(let li=0;li<LY.length;li++){const l=LY[li],y0=cyL+(l[1]-P.ry)*K,y1=cyL+(l[2]-P.ry)*K;if(y1<=top||y0>=Tc)continue;const a=Math.min(Math.max(y0,top),Tc),b=Math.min(Math.max(y1,top),Tc+5);
    c.save();c.beginPath();c.rect(0,a,Tc,b-a);c.clip();try{if(W.STRA)STRA.draw(c,li,a,b,Tc,cxL,P.rx,P.ry,K,cyL)}catch(e){}try{if(W.HROCK)HROCK.draw(c,li,a,b,Tc,cxL,P.rx,P.ry,K,cyL)}catch(e){}c.restore()}}
  else{if(T.id===1){P.cy0=cyL;try{if(W.HSLAB)HSLAB.cut(c,LY,WCH.SY,YsL,Tc,Tc,P.rx,cxL,K)}catch(e){}try{if(W.ORB)ORB.c2d(c,cxL,cyL,P.rx,P.ry,K,Tc,Tc)}catch(e){}
    try{if(W.HGND)HGND.decor(c,LY,Tc,Tc,YsL,cxL,cyL,P.rx,P.ry,K,sc)}catch(e){}}
   /* járatok – a felszíni vonal alatt (ugyanaz a vágás, mint a közvetlen rajzé: rect(0, max(0, Ys), …)) */
   if(top<Tc){c.save();c.beginPath();c.rect(0,top,Tc,Tc-top);c.clip();try{W.tunLoop(c,-i*Tc,-j*Tc,K,Tc,Tc,P.lcc,1,null,true)}catch(e){}c.restore()}}
  c.globalAlpha=1;WCH.st.built++},
 /* egy darab elkészítése a képkocka közös keretében; hamis: a készlet tele van látható darabbal */
 bake(T,i,j){if(T.id===2&&!WCH.hasTun(i,j))return !!WCH.alloc(T,i,j,true);const t=WCH.alloc(T,i,j,false);if(!t)return false;WCH.put(T,t,i,j);return true},
 put(T,t,i,j){const t0=now();WCH.paint(T,t,i,j);if(T.gl)W.WGL.up(t);t.t0=now();t.mv=0;WCH.bt+=t.t0-t0;WCH.nb++},
 /* képkockánként: igaz = a készlet a darabokból kirajzolva; hamis = ebben a képkockában a hívó rajzol közvetlenül (WCH.over: mert nem fér el) */
 draw(x,T){if(T.gl||!WCH.fit(T))return false;const P=WCH.P,sc=P.sc,Tc=D.SZ/sc,U0=P.rx*P.K-P.cx,V0=P.ry*P.K-P.cy;
  x.save();x.setTransform(1,0,0,1,0,0);x.globalAlpha=1;x.globalCompositeOperation='source-over';const sm=x.imageSmoothingEnabled;x.imageSmoothingEnabled=false;
  for(let j=T.j0;j<=T.j1;j++)for(let i=T.i0;i<=T.i1;i++){const t=T.map.get(WCH.key(i,j));if(!t||!t.cv)continue;x.drawImage(t.cv,Math.round(P.e+(i*Tc-U0)*sc),Math.round(P.f+(j*Tc-V0)*sc));WCH.st.blit++}
  x.imageSmoothingEnabled=sm;x.restore();return true},
 /* a látható darabok megléte: hiányzók sütése, előre sütés; igaz = a látható rész (T.i0…j1) teljes */
 fit(T){if(!(T===WCH.C?WCH.onC:WCH.on))return false;const P=WCH.P;if(!WCH.same(T)){T.kN=0;if(T.map.size)WCH.clear(T)}if(T.kN<D.STABLE){T.kN++;return false}
  const sc=P.sc,Tc=D.SZ/sc,U0=P.rx*P.K-P.cx,V0=P.ry*P.K-P.cy,mg=D.MARGIN/sc;
  const vi0=Math.floor(U0/Tc),vi1=Math.floor((U0+P.w)/Tc),vj1=Math.floor((V0+P.h)/Tc);let vj0=Math.floor(V0/Tc);
  if(T.id===2){if(vj0<0)vj0=0}T.i0=vi0;T.i1=vi1;T.j0=vj0;T.j1=vj1;if(vj0>vj1)return true;/* C: a felszín fölötti darabokban nincs járat – nem sül, nem másolódik */
  /* kapacitás: a látható darabok + egy perem; az aktív készletek (mélyben A+B, fönt C) együtt legfeljebb MEM_CH */
  const nc=vi1-vi0+1,nr=vj1-vj0+1,nv=nc*nr,share=Math.floor((D.MEM_CH||64)/(T.id===2?1:2));
  if(nv>share){WCH.over=true;WCH.st.over++;return false}
  const cap=Math.min(share,Math.max(T.min,nv+Math.max(nc+nr+2,nc*2),T.map.size));if(cap!==T.max){T.max=cap;if(T.map.size>cap)WCH.shrink(T)}
  let miss=false;T.full=false;
  /* 1. a meglévő látható darabok megjelölése (ebben a képkockában nem ürülhetnek ki) */
  for(let j=vj0;j<=vj1;j++)for(let i=vi0;i<=vi1;i++){const k=WCH.key(i,j),t=T.map.get(k);if(!t)continue;if(T.gl&&!W.WGL.live(t)){T.map.delete(k);W.WGL.drop(t);continue}/* a textúra-takarító elvitte */t.u=WCH.n}
  /* 2. látható hiányzó darab: a közös keretben (BUILD_MS) sül, a képkockában legalább egy; ha így sem teljes, a hívó rajzol közvetlenül */
  for(let j=vj0;j<=vj1;j++)for(let i=vi0;i<=vi1;i++){if(T.map.has(WCH.key(i,j)))continue;
   if(WCH.nb===0||WCH.bt<D.BUILD_MS){if(!WCH.bake(T,i,j))miss=true}else miss=true}
  if(T.id!==0)WCH.fresh(T);
  /* előre sütés a kép széle körül: csak ha a képkockában még semmi nem sült – legfeljebb egy darab (egyenletes képkockaidő) */
  T.full=!miss;/* az előre sütés megvárja, hogy a másik készlet látható része is kész legyen */const pre=!miss&&WCH.nb===0&&(T.id!==0||WCH.B.full||!WCH.B.map.size);
  if(pre&&Math.abs(WCH.dy)>=(D.FAST_PX||1e9)){/* gyors függőleges mozgás: csak a mozgás irányában, a képhez legközelebbi sortól; a kapacitásnál nem több */
   const dn=WCH.dy>0,m=Math.min(Math.ceil((D.AHEAD_PX||0)/D.SZ),Math.floor((T.max-nv)/nc));for(let q=1;q<=m&&WCH.nb===0;q++){const j=dn?vj1+q:vj0-q;if(T.id===2&&j<0)break;for(let i=vi0;i<=vi1&&WCH.nb===0;i++)if(!T.map.has(WCH.key(i,j))&&!WCH.bake(T,i,j))break}}
  else if(pre){const i0=Math.floor((U0-mg)/Tc),i1=Math.floor((U0+P.w+mg)/Tc),j1=Math.floor((V0+P.h+mg)/Tc);let j0=Math.floor((V0-mg)/Tc);if(T.id===2&&j0<0)j0=0;
   /* a perem csak akkor sül, ha a készletbe belefér – különben a darabok álló gépnél is körbe ürítenék egymást */
   const nw=(i1-i0+1)*(j1-j0+1);if(nw>T.max&&nw<=share)T.max=nw;
   if(nw<=T.max)for(let j=j0;j<=j1&&WCH.nb===0;j++)for(let i=i0;i<=i1&&WCH.nb===0;i++){if(i>=vi0&&i<=vi1&&j>=vj0&&j<=vj1)continue;if(T.map.has(WCH.key(i,j)))continue;if(!WCH.bake(T,i,j)){j=j1+1;break}}}
  if(miss){T.miss++;WCH.st.fall++;return false}
  return true},
 /* a járatlista változásainak követése: a legutóbbi LASTN szakasz képkockánként, a teljes lista (és az öregedés lépcsője) SCAN_MS-onként */
 TR:{ton:false,tk:-1,tx:0,ty:0,arr:null,n:0,L:new Float64Array(4*(D.LASTN|0||4)),scan:0,cs:NaN,m:0,n0:0,qf:new Uint8Array(0),F:new Array(D.SHIFT_N|0||8).fill(null)},
 invT(T,x0,d0,x1,d1){if(!T.map.size)return;const K=T.kK,sc=T.kSc;if(!(K>0)||!(sc>0))return;const Tc=D.SZ/sc,p=D.TUN_PAD,px=Math.max(Math.abs(x1-x0),Math.abs(d1-d0))*K*sc;
  const i0=Math.floor((Math.min(x0,x1)*K-p)/Tc),i1=Math.floor((Math.max(x0,x1)*K+p)/Tc),j0=Math.floor((Math.min(d0,d1)*K-p)/Tc),j1=Math.floor((Math.max(d0,d1)*K+p)/Tc);
  /* v7.48: a tartomány több km is lehet (hosszú akna) – ilyenkor a meglévő darabok közül csak a beleesők szabadulnak fel, nem az egész készlet */
  if((i1-i0+1)*(j1-j0+1)>T.max*4)WCH.freeIn(T,i0,i1,j0,j1,px);else for(let i=i0;i<=i1;i++)for(let j=j0;j<=j1;j++)WCH.soil(T,WCH.key(i,j),px);WCH.st.inv++},
 freeIn(T,i0,i1,j0,j1,px){for(const k of T.map.keys()){const i=Math.round(k/100003),j=k-i*100003;if(i>=i0&&i<=i1&&j>=j0&&j<=j1)WCH.soil(T,k,px)}},
 inv(x0,d0,x1,d1){WCH.invT(WCH.B,x0,d0,x1,d1);WCH.invT(WCH.C,x0,d0,x1,d1)},
 snap(tn){const R=WCH.TR,N=D.LASTN|0||4,n=tn.length;R.n=n;for(let q=0;q<N;q++){const k=n-N+q,o=q*4;if(k<0){R.L[o]=R.L[o+1]=R.L[o+2]=R.L[o+3]=NaN;continue}const t=tn[k];R.L[o]=+t[0];R.L[o+1]=+t[1];R.L[o+2]=+t[2];R.L[o+3]=+t[3]}
  const F=R.F;for(let q=0;q<F.length;q++)F[q]=q<n?tn[q]:null},
 /* v7.18: a 3000-es korlát (index.html step, route.js: push + shift) a lista elejéről vesz el. Eddig ettől a teljes ellenőrzőösszeg
    2 mp-enként eltért, és a B-készlet kiürült (mélyben periodikus újrasütés). Most: a lekerült szakaszok (az első SHIFT_N megjegyzett
    eleme közül) célzottan ürítik a darabjaikat, az indexelt állapot eltolódik. Igaz = kezelve; hamis = nem eltolás (a hívó dönt). */
 shift(tn){const R=WCH.TR,F=R.F,f0=F[0];if(!f0||tn[0]===f0)return false;let s=-1;for(let q=1;q<F.length;q++)if(F[q]&&tn[0]===F[q]){s=q;break}
  if(s<0){WCH.clear(WCH.B);WCH.clear(WCH.C);R.n=Math.max(0,R.n-F.length);R.cs=NaN;R.m=0;R.n0=0;WCH.st.shift++;return true}
  for(let q=0;q<s;q++){const t=F[q];WCH.inv(+t[0],+t[1],+t[2],+t[3])}
  R.n=Math.max(0,R.n-s);R.tk=Math.max(-1,R.tk-s);const n0=R.n0|0;if(n0>s)R.qf.copyWithin(0,s,n0);R.n0=Math.max(0,n0-s);R.m=Math.max(0,(R.m|0)-s);R.cs=NaN;WCH.st.shift++;return true},
 /* v7.50: beomlás (js/collapse.js) – a kieső szakaszok (out) célzottan ürítik a darabjaikat, a megmaradó lista állapota (tn) átindexelődik;
    enélkül a lista rövidülése az egész járatkészletet újrasütné. */
 drop(old,tn,out){const R=WCH.TR;if(R.arr!==old)return;const n0=R.n0|0;let k2=0,b=0,q0=0;for(let k=0;k<old.length;k++){const t=old[k];if(out.has(t)){WCH.inv(+t[0],+t[1],+t[2],+t[3]);if(k<R.tk)b++;continue}if(k<n0&&k<R.qf.length){R.qf[k2]=R.qf[k];q0=k2+1}k2++}
  R.arr=tn;WCH.snap(tn);R.n0=q0;R.m=0;R.cs=NaN;if(R.tk>=0)R.tk=Math.max(-1,R.tk-b)},
 /* v7.48: MOVE_PX világpuffer-képpont méterben */
 eps(){const v=WCH.P.K*WCH.P.sc;return v>0?(D.MOVE_PX||0)/v:0},
 track(){const S_=W.S||(typeof S!=='undefined'?S:null),tn=S_&&S_.tn;if(!Array.isArray(tn))return;const R=WCH.TR,N=D.LASTN|0||4;
  if(tn===R.arr&&tn.length)WCH.shift(tn);const n=tn.length;
  if(tn!==R.arr||n<R.n){R.arr=tn;WCH.clear(WCH.B);WCH.clear(WCH.C);WCH.snap(tn);R.cs=NaN;R.m=0;R.n0=0;WCH.trim(tn,n);return}
  WCH.trim(tn,n);
  const eps=WCH.eps(),gr=n!==R.n;for(let k=Math.max(0,R.n-N);k<n;k++){const t=tn[k];if(!t)continue;const q=k-(R.n-N),o=q*4;
   if(k<R.n&&q>=0){if(R.L[o]===+t[0]&&R.L[o+1]===+t[1]&&R.L[o+2]===+t[2]&&R.L[o+3]===+t[3])continue;
    /* fúrás: a szakasz eleje marad, a vége nyúlik (index.html step, route.js) – csak a régi és az új vég közötti sáv (+ ráhagyás: homlokfal, törmelék) sül újra,
       nem az egész (akár több km-es) akna */
    if(R.L[o]===+t[0]&&R.L[o+1]===+t[1]){if(!gr&&Math.abs(R.L[o+2]-t[2])<eps&&Math.abs(R.L[o+3]-t[3])<eps)continue;/* v7.48: képpont alatti nyúlás – a régi vég marad feljegyezve, összegyűlik */
     WCH.inv(R.L[o+2],R.L[o+3],+t[2],+t[3]);R.L[o+2]=+t[2];R.L[o+3]=+t[3];continue}
    WCH.inv(R.L[o],R.L[o+1],R.L[o+2],R.L[o+3]);R.L[o]=+t[0];R.L[o+1]=+t[1];R.L[o+2]=+t[2];R.L[o+3]=+t[3]}
   if(k>0&&k>=R.n){const p=tn[k-1];if(p){WCH.inv(+p[2],+p[3],+p[2],+p[3])}}/* új szakasz: az előző vége (homlokfal -> folytatás) is változik */
   WCH.inv(+t[0],+t[1],+t[2],+t[3])}
  if(gr)WCH.snap(tn);else{const F=R.F;for(let q=0;q<F.length;q++)F[q]=q<n?tn[q]:null}const t=now();if(t-R.scan<D.SCAN_MS)return;R.scan=t;WCH.scan(tn)},
 /* v7.24 B: a járatrajz vágása (js/tntrim.js) a megjelenített fúrófejnél – ha a vágás helye változik, a régi és az új vágási pont
    közötti járatrész darabjai újra sülnek (nagy sebességnél az ív sok apró szakaszán át is). Nincs foglalás. */
 trim(tn,n){const T=W.TNT,R=WCH.TR;if(!T)return;const on=!!T.on,k=on?T.k:-1;if(on===R.ton&&k===R.tk&&(!on||(T.ex===R.tx&&T.ey===R.ty)))return;
  if(on&&R.ton&&k===R.tk){const e=WCH.eps();if(Math.abs(T.ex-R.tx)<e&&Math.abs(T.ey-R.ty)<e)return}
  /* v7.48: csak a két vágási pont KÖZÖTTI járatrész változik (eddig az egész szakasz, akár a teljes akna – minden képkockában kiürült a készlet) */
  const o=R.ton&&R.tk<n,ka=o?R.tk:n,kb=on?k:n,p=Math.min(ka,kb),q=Math.max(ka,kb);
  if(o||on){const ax=ka<=kb&&o?R.tx:T.ex,ay=ka<=kb&&o?R.ty:T.ey;let a=ax,b=ax,c=ay,d=ay;
   if(p===q){a=Math.min(R.tx,T.ex);b=Math.max(R.tx,T.ex);c=Math.min(R.ty,T.ey);d=Math.max(R.ty,T.ey)}
   else{for(let m=p;m<n&&m<=q;m++){const g=tn[m];if(!g)continue;if(m>p){a=Math.min(a,g[0]);b=Math.max(b,g[0]);c=Math.min(c,g[1]);d=Math.max(d,g[1])}if(m<q){a=Math.min(a,g[2]);b=Math.max(b,g[2]);c=Math.min(c,g[3]);d=Math.max(d,g[3])}}
    if(q<n){const x=ka<=kb?T.ex:R.tx,y=ka<=kb?T.ey:R.ty;a=Math.min(a,x);b=Math.max(b,x);c=Math.min(c,y);d=Math.max(d,y)}}
   WCH.inv(a,c,b,d)}
  R.ton=on;R.tk=k;R.tx=T.ex;R.ty=T.ey},
 /* teljes ellenőrzés: koordináta-összeg (váratlan szerkesztés -> a B/C-készlet kiürül) és az öregedés lépcsője szakaszonként */
 scan(tn){const R=WCH.TR,n=tn.length,FQ=D.FADE_Q,N=D.LASTN|0||4,m1=R.m|0,m2=Math.max(0,n-N);
  if(R.qf.length<n){const a=new Uint8Array(Math.max(64,n*2));a.fill(255);a.set(R.qf.subarray(0,Math.min(R.qf.length,R.n0|0)));R.qf=a}
  for(let k=R.n0|0;k<n;k++)R.qf[k]=255;/* új szakasz: még nincs lépcsője (nem kell újrasütni, a hozzáadásakor már megtörtént) */
  let c1=0,c2=0;for(let k=0;k<n;k++){const t=tn[k];if(!t)continue;if(k<m2){const v=(t[0]*1.3+t[1]*2.7+t[2]*3.1+t[3]*4.9)*(1+(k%97));if(k<m1)c1+=v;c2+=v}
   const f=W.TNL&&TNL.fade?Math.round(TNL.fade(t)*FQ):FQ;if(R.qf[k]!==f){if(R.qf[k]!==255)WCH.inv(+t[0],+t[1],+t[2],+t[3]);R.qf[k]=f}}
  /* a lista eleje (a követett vég nélkül) csak hozzáfűzéssel nőhet; ha a korábbi rész összege eltér, valaki átírta -> a járatkészletek újra sülnek */
  if(R.cs===R.cs&&c1!==R.cs&&(WCH.B.map.size||WCH.C.map.size)){WCH.clear(WCH.B);WCH.clear(WCH.C)}R.cs=c2;R.m=m2;R.n0=n}
};
W.WCH=WCH;
})(typeof window!=='undefined'?window:globalThis);
