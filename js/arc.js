/* Drill Up – íves forduló a föld alatt.
   Eddig: föld alatt irányt váltani csak kifúrt forgókamrában lehetett (a gép megállt, kamrát fúrt, ott megfordult).
   Most: a merőleges irányváltás (fel/le <-> jobbra/balra) ívben történik: a gép a megadott sugarú negyedkört fúrja végig,
   közben folyamatosan fordul – a kanyar a járat része marad, és a gép teste az ív érintője szerint áll.
   • Az ív a meglévő, tengely-irányú adatmodellen fut: az ív sok rövid vízszintes/függőleges szakaszra van bontva (lépcsőzetesen),
     ezért a mentések, a visszaút (S.tr), a járathálózat és az esés-fizika változatlanul működnek; a 4,4 m széles járatban a lépcső simának látszik.
   • Megfordulás (balra<->jobbra, fel<->le) továbbra is forgókamrát kíván (chamber.js), a meglévő kamrák és járatok érvényesek.
   • Ha a gép előtt már kész járat van (szabad haladás), vagy kamrában áll, vagy a felszín közelében van, a régi viselkedés marad.
   • Alapból KI (a játék a régi, függőleges fúrást használja); Beállítások -> „Íves forduló és merülés" (S.set.arc === 1) kapcsolja be. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('arc');
const L=(hu,en)=>{try{return W.I18N&&I18N.lang!=='hu'?en:hu}catch(e){return hu}};
const VEC={L:[-1,0],R:[1,0],U:[0,-1],D:[0,1]},ax=d=>d==='L'||d==='R'?0:1,N=16,MINDEPTH=2.5;
const AX0={v:[1,0]};
const ARC={R:12,N,RD:30,ND:24,pl:null,hv:null,pp:null,told:0,
 on(){try{return S.set.arc===1}catch(e){return false}},
 dir(){try{if(S.st.length===1&&'LRUD'.includes(S.st))return S.st;if(S.st==='idle'){if(S.ahd&&'LRUD'.includes(S.ahd))return S.ahd;if(S.depth<=MINDEPTH&&typeof lastD!=='undefined'&&(lastD==='L'||lastD==='R'))return lastD}}catch(e){}return null},
 // a tervezett ív szakaszai: [irány, hossz] – az ív kezdőirányában mindig előbb halad, majd az új irányban
 legs(cur,s,R,n){const out=[];for(let k=1;k<=n;k++){const p0=(k-1)/n*Math.PI/2,p1=k/n*Math.PI/2;out.push([cur,R*(Math.sin(p1)-Math.sin(p0))],[s,R*(Math.cos(p0)-Math.cos(p1))])}return out},
 /* v7.40: az S-kanyar szakaszai a GRID.lane tervéből: nekifutás, első ív (n lépcső), közbülső egyenes, tükrözött második ív (az új irányból vissza a menetirányba) */
 slegs(o,n){n=n||o.n||ARC.N;const a=[],b=[],R=o.R;for(let k=1;k<=n;k++){const p0=(k-1)/n*o.th,p1=k/n*o.th,f=R*(Math.sin(p1)-Math.sin(p0)),s=R*(Math.cos(p0)-Math.cos(p1));a.push([o.d1,f],[o.d2,s]);b.unshift([o.d2,s],[o.d1,f])}
  if(o.s1>GRID.eps())a.unshift([o.d1,o.s1]);if(o.mid>0)a.push([o.d2,o.mid]);return a.concat(b)},
 /* az átállás indítása: false, ha az útjában (a saját és a céljárat sávján kívül) más üreg van. Az irányparancsot a hívó (js/gridnav.js) adja ki */
 lane(o){const legs=ARC.slegs(o),hz=VEC[o.d1][0]!==0;ARC.bd=[hz?1:0,hz?S.depth:S.x,hz?o.ed:o.ex];const free=ARC.clear(legs);ARC.bd=null;if(!free)return false;
  ARC.df=null;ARC.pl={legs,i:0,rem:legs[0][1],tgt:o.d1,cur:o.d1,a1:o.s1>GRID.eps()?1:0,R:o.R,pd:o.d2,th:o.th};return true},
 /* v7.95: a negyedív lépcsőinek száma a sugárhoz; a kézi kanyar fokozata (sg: 0 enyhe … 2 szűk). A js/joy.js és a js/keys.js az irányparancs elé
    beállítja a kért fokozatot (ws); a go() elfogyasztja. ws < 0: a rácsos irányítás régi, 9 m-es íve */
 qn(R){return W.DRVC.legs(R,Math.PI/2)},ws:-1,_ws:-1,
 // az elfordulás (rad) a terv u. szakaszánál (u: egész + a szakaszon megtett rész); szűkített ívnél a j. szakaszig a régi, utána az új ütem
 phi(P,u){const a1=P.a1|0,j=P.j>a1?P.j:a1,p0=P.j>a1?+P.p0||0:0,n=P.legs.length;return u<j?p0-(j-u)*(+P.dr||0):p0+(u-j)/Math.max(1,n-j)*(Math.PI/2-p0)},
 /* a kézi kanyar terve: a kért fokozattól a szűkebbek felé az első, amelyik elfér */
 wide(cur,s,sg,mv){const DV=W.DRVC,ap=mv?GRID.appr(S.x,S.depth,cur):0,e=GRID.eps();let hole=false;for(let k=sg;k<DV.NT;k++){const R=DV.radius(k),legs=(ap>e?[[cur,ap]]:[]).concat(DV.rest(cur,s,R,0));if((s==='U'?R:cur==='U'?ap+R:0)>S.depth-1.5)continue;if(!ARC.clear(legs)){hole=true;continue}
   ARC.df=null;ARC.pl={legs,i:0,rem:legs[0][1],tgt:s,cur,a1:ap>e?1:0,R,sg:k};return legs[0][0]}
  if(!hole)return null;const r=ARC.hold(s,cur);if(ARC.df)ARC.df.sg=sg;return r},
 /* ugyanaz a nyíl kanyar közben: a kanyar hátralévő része a következő, szűkebb fokozattal folytatódik onnan, ahol a gép tart. Igaz, ha a nyomás ide tartozott */
 tight(d){const DV=W.DRVC,f=ARC.df;if(f&&f.tgt===d&&f.sg>=0&&!ARC.pl){if(f.sg>=DV.NT-1)return false;f.sg++;f.k=1e3;return true}
  const p=ARC.pl;if(!p||p.next||p.pd||!(p.sg>=0)||p.tgt!==d)return false;const a1=p.a1|0,ap=p.i<a1,e=ap?a1:Math.min(p.legs.length,a1+2*(((p.i-a1)>>1)+1)),ph=ap?0:ARC.phi(p,e);
  if(!DV.canTight(p.sg,ph))return true;const done=p.legs.slice(0,e);
  for(let k=p.sg+1;k<DV.NT;k++){const R=DV.radius(k),nl=done.concat(DV.rest(p.cur,d,R,ph));if(!ARC.clear([[p.legs[p.i][0],p.rem]].concat(nl.slice(p.i+1))))continue;
   const q={legs:nl,i:p.i,rem:p.rem,tgt:p.tgt,cur:p.cur,a1,R,sg:k,re:1};if(p.t0!==undefined)q.t0=p.t0;if(!ap){q.j=e;q.p0=ph;q.dr=ph-ARC.phi(p,e-1)}ARC.pl=q;break}
  return true},
 // az S pillanatnyi szöge a menetiránytól (0 … th … 0); fr: a terv i. szakaszán megtett rész
 sph(P,fr){const k=P.i-(P.a1|0),m=P.legs.length-(P.a1|0),n2=m>>2<<1;return k<n2?(k+fr)/n2*P.th:k>=m-n2?(m-k-fr)/n2*P.th:P.th},
 // a go() hívja: ha ívben kell fordulni, az első szakasz irányát adja vissza, különben null (a régi viselkedés)
 go(s){try{
  if(typeof S==='undefined'||!S)return null;
  const ws=ARC.ws;ARC.ws=-1;ARC._dk=ARC.df&&ARC.df.tgt===s?ARC.df:null;ARC.df=null;ARC._ws=ws>=0?ws:ARC._dk&&ARC._dk.sg>=0?ARC._dk.sg:-1;/* v7.26.2: halasztott forduló (régi akna az ív útjában) */
  if(s==='idle'||s==='H'||!VEC[s]){ARC.pl=null;return null}
  const pl=ARC.pl;
  ARC._cur=null;if(pl){if(s===pl.tgt)return pl.legs[pl.i][0];S.ahd=pl.legs[pl.i][0];ARC.pl=null;
   /* v7.26.2: kanyar közbeni irányváltás – a gép tényleges iránya az ív haladásából jön, nem a lépcső pillanatnyi szakaszából */
   const fr=ARC.phi(pl,pl.i)/(Math.PI/2);if(s===pl.cur&&fr<.5)return null;/* vissza az eredeti irányba: ív nélkül tovább */ARC._cur=fr<.5?pl.cur:pl.tgt}
  const cur=ARC._cur||ARC.dir();ARC._cur=null;S.ahd=s;
  if(W.GRN&&GRN.on()&&W.GRID&&!ARC.on())return ARC.ggo(s,cur);/* a régi kísérleti ív (S.set.arc = 1) bekapcsolva elsőbbséget kap *//* v7.12: rácsos irányítás (fél-U, szűk ív, teljes U) */
  if(!ARC.on()||!cur||cur===s||ax(cur)===ax(s)||S.st==='H')return null;
  const dive=S.depth<=MINDEPTH;                                                       // felszínről lefelé: merülés ívben
  if(dive&&s!=='D')return null;
  if(W.NET&&(NET.falling||NET.ahead(S.x,S.depth,VEC[s][0],VEC[s][1])>NET.hw+.1))return null; // kész járat folytatódik: szabad haladás (a járat saját végének lekerekítése még nem járat)
  if(W.CH&&CH.at(S.x,S.depth))return null;                                           // kamrában a régi gyors fordulás
  const legs=dive?ARC.legs(cur,s,ARC.RD,ARC.ND):ARC.legs(cur,s,ARC.R,ARC.N);let up=0;for(const l of legs)if(l[0]==='U')up+=l[1];
  if(up>0&&up>S.depth-1.5)return null;                                                     // a felszín közelében nincs hely az ívre
  if(dive&&W.EDG&&!EDG.arcOk(S.x,legs,cur))return null;                                  // v7.24 A2: a merülő ív sekély része a felszíni határon túlra érne – egyenes merülés
  if(!ARC.clear(legs))return ARC.hold(s,cur);
  ARC.pl={legs,i:0,rem:legs[0][1],tgt:s,cur};
  if(!ARC.told){ARC.told=1;try{msg(dive?'{i:arc} A gép ívben merül a földbe – a hátulja nem emelkedik fel.':'{i:arc} Íves forduló: a gép '+ARC.R+' m sugarú ívben fúrja át magát a kanyaron – nem kell forgókamra.',true)}catch(e){}}
  return legs[0][0]}catch(e){if(W.DBG)DBG.err='arc: '+(e.message||e);ARC.pl=null;return null}},
 /* v7.12 rács-ág: menet közben merőleges irányba fél-U (R_HALF), állóhelyből szűk ív (R_TIGHT), menet közben visszafordulva teljes U
    (két negyedív, R_U; vízszintesen lefelé, függőlegesen a bázis felé). Az ív előtt a gép a következő rácscsomópontig egyenesen megy
    (a1: a nekifutó szakaszok száma), így az ív vége is csomópont. Felszínről lefelé: egyenes indulás (nincs merülő ív). */
 ggo(s,cur){
  if(!cur||cur===s||S.st==='H'||!VEC[s]||!VEC[cur])return null;
  if(S.depth<=MINDEPTH||(W.NET&&NET.falling)||(W.CH&&CH.at(S.x,S.depth)))return null;
  const mv=S.st.length===1&&'LRUD'.includes(S.st),fr=W.GRN.takeR();
  if(ax(cur)!==ax(s)){
   if(W.NET&&NET.ahead(S.x,S.depth,VEC[s][0],VEC[s][1])>NET.hw+.1)return null;                  // kész járat arra: szabad haladás
   if(ARC._ws>=0&&!(fr>0))return ARC.wide(cur,s,ARC._ws,mv);/* v7.95: kézi kanyar, három fokozat */
   const R=fr>0?fr:GRID.R(mv?GRID.T_HALF:GRID.T_TIGHT);return ARC.gplan(cur,s,R,mv?GRID.appr(S.x,S.depth,cur):0,null)}
  if(!mv)return null;                                                                              // állóhelyből hátra: a régi kitolatás / forgókamra
  const side=GRID.uside(cur,S.x);if(side==='U')return null;
  return ARC.gplan(cur,side,GRID.R(GRID.T_FULL),GRID.appr(S.x,S.depth,cur),s)},
 gplan(cur,s,R,ap,next){const e=GRID.eps(),legs=ap>e?[[cur,ap]]:[],q=ARC.legs(cur,s,R,ARC.qn(R));for(let i=0;i<q.length;i++)legs.push(q[i]);
  let up=0;for(const l of legs)if(l[0]==='U')up+=l[1];if(up>0&&up>S.depth-1.5)return null;
  if(!ARC.clear(legs))return ARC.hold(next||s,cur);
  ARC.pl={legs,i:0,rem:legs[0][1],tgt:s,cur,a1:ap>e?1:0,R,next:next||undefined};
  if(!ARC.gtold){ARC.gtold=1;try{msg(L(next?'{i:uturn} Visszafordulás: a gép teljes U-ívben ('+R+' m sugárral) fordul meg a kőzetben.':'{i:arc} Rácsos forduló: a gép '+R+' m sugarú ívben áll be az új irányba.',next?'{i:uturn} Turning back: the machine turns around in a full U-arc (radius '+R+' m) in the rock.':'{i:arc} Grid turn: the machine swings into the new direction on a '+R+' m arc.'),true)}catch(e){}}
  return legs[0][0]},
 /* v7.26.2: az ív útja szabad-e – ha egy meglévő járat/akna üregén menne át (a középvonalon vagy a test két oldalán),
    a forduló nem indul: a gép egyenesen továbbhalad, és ARC_RECHK_M méterenként újratervez (legfeljebb ARC_DEFER_M-en át).
    Allokáció nélkül (csak a lépés-számlálók változnak). */
 clear(legs){if(!W.NET||!NET.free||typeof S==='undefined')return true;const Q=W.LKDATA,st=Q?Q.ARC_SMP_M:.5,sk=Q?Q.ARC_SKIP_M:3,w=Q?Q.ARC_SIDE_M:1.5;
  const x0=+S.x,d0=+S.depth;let x=x0,d=d0;if(!Number.isFinite(x)||!Number.isFinite(d))return true;
  for(let i=0;i<legs.length;i++){const v=VEC[legs[i][0]],L=legs[i][1];if(!v||!(L>0))continue;
   for(let u=0;u<L;u+=st){const xx=x+v[0]*u,dd=d+v[1]*u;if(dd<=MINDEPTH)continue;
    if(ARC.hole(xx,dd,x0,d0,sk)||ARC.hole(xx-v[1]*w,dd+v[0]*w,x0,d0,sk)||ARC.hole(xx+v[1]*w,dd-v[0]*w,x0,d0,sk))return false}
   x+=v[0]*L;d+=v[1]*L}
  return true},
 // egy mintapont üreg-e – a gép saját, friss vége (sk sugarú kör a jelenlegi helye körül) nem számít
 hole(x,d,x0,d0,sk){const dx=x-x0,dy=d-d0;const b=ARC.bd;/* v7.40: átállásnál a két párhuzamos járat sávja nem akadály */if(b){const c=b[0]?d:x,w=NET.hw+.05;if(Math.abs(c-b[1])<=w||Math.abs(c-b[2])<=w)return false}return dx*dx+dy*dy>=sk*sk&&NET.free(x,d)},
 bd:null,df:null,_dk:null,
 hold(s,cur){const f=ARC._dk||{tgt:s,m:0,k:0,told:0};ARC.df=f;ARC._dk=null;
  if(!f.told){f.told=1;try{msg(L('{i:arc} Régi akna a kanyar útjában: a gép előbb egyenesen továbbhalad, és utána fordul.','{i:arc} An old shaft lies across the turn: the machine first carries on straight, then turns.'),true)}catch(e){}}
  return cur},
 // a halasztott forduló újratervezése (az after() hívja lépésenként, amíg nincs ív)
 retry(d){const f=ARC.df;if(!f||!(d>0)||typeof S==='undefined')return;f.m+=d;f.k+=d;const Q=W.LKDATA,mx=Q?Q.ARC_DEFER_M:40,rc=Q?Q.ARC_RECHK_M:.5;
  if(f.m>mx){ARC.df=null;S.st=f.tgt;S.ahd=f.tgt;return}/* túl hosszú halasztás: a régi (ív nélküli) fordulás */
  if(f.k<rc)return;f.k=0;const v=VEC[f.tgt];if(v&&W.NET&&NET.ahead&&NET.ahead(S.x,S.depth,v[0],v[1])>NET.hw+.1)return;/* még az akna üregében/fölött: tovább egyenesen */const r=ARC.go(f.tgt);if(ARC.df)return;S.st=r||f.tgt},
 // a step() a lépéshossz korlátozására hívja (egy szakasz végén megáll, hogy az ív pontos legyen)
 cap(d){const p=ARC.pl;return p?Math.min(d,Math.max(1e-6,p.rem)):(W.GRN?GRN.cap(d):d)},
 // egy megtett lépés után: szakasz-váltás
 after(d){const p=ARC.pl;if(!p){if(ARC.df){ARC.retry(d);return}if(W.GRN&&d>0)GRN.after(d);return}if(!(d>0))return;p.rem-=d;/* v7.14: az ív első eleme a veremben (csak az ív saját, friss elemei tömörülnek – egyszer) */if(p.t0===undefined&&typeof S!=='undefined'&&Array.isArray(S.tr))p.t0=Math.max(0,S.tr.length-1);
  if(p.rem<=1e-6){p.i++;if(p.i>=p.legs.length&&p.next){/* v5.98: U-kanyar – a második negyedív azonnal indul */const l2=ARC.legs(p.tgt,p.next,p.R||ARC.R,ARC.qn(p.R||ARC.R));ARC.pl={legs:l2,i:0,rem:l2[0][1],tgt:p.next,cur:p.tgt,R:p.R,t0:p.t0};S.st=l2[0][0];S.ahd=p.next}else if(p.i>=p.legs.length){S.st=p.tgt;S.ahd=p.tgt;ARC.pl=null;/* v7.14: az ív apró lépcsői a visszaút-veremben tömörülnek */if(W.TPACK&&Array.isArray(S.tr))try{TPACK.tail(S.tr,0,p.t0)}catch(e){}ARC.hv=VEC[p.tgt].slice();ARC.hk=1}else{S.st=p.legs[p.i][0];p.rem=p.legs[p.i][1]}}},
 // a gép irányvektora (simított): az ív érintőjét közelíti
 upd(){if(typeof S==='undefined'||!S)return;const x=S.x,d=S.depth,pp=ARC.pp;ARC.pp=[x,d];
  const axv=()=>{const c=ARC.dir();return c&&VEC[c]?{v:VEC[c].slice(),k:1}:{v:(W.RPOSE&&RPOSE.of(S)||AX0).v.slice(),k:0}};/* v7.48: betöltés után a járat iránya */
  if(S.depth<=MINDEPTH&&!ARC.pl){const a=axv();ARC.hv=a.v;ARC.hk=a.k;return}
  if(!ARC.hv||!pp){const a=axv();ARC.hv=a.v;ARC.hk=a.k;return}
  // ív közben a tájolás az ív geometriájából jön (gyorsított futásnál is sima): érintő = h0·cosφ + h1·sinφ
  const P=ARC.pl;if(P&&(P.a1|0)>P.i){ARC.hv=VEC[P.cur].slice();ARC.hk=1;return}/* v7.12: a nekifutó egyenes alatt még az eredeti irány */if(P&&P.pd){const h0=VEC[P.cur],h1=VEC[P.pd],ph=ARC.sph(P,1-Math.max(0,P.rem)/Math.max(1e-9,P.legs[P.i][1]));ARC.hv=[h0[0]*Math.cos(ph)+h1[0]*Math.sin(ph),h0[1]*Math.cos(ph)+h1[1]*Math.sin(ph)];ARC.hk=1;return}if(P){const h0=VEC[P.cur],h1=VEC[P.tgt],ph=ARC.phi(P,P.i+1-Math.max(0,P.rem)/Math.max(1e-9,P.legs[P.i][1])*.5);ARC.hv=[h0[0]*Math.cos(ph)+h1[0]*Math.sin(ph),h0[1]*Math.cos(ph)+h1[1]*Math.sin(ph)];ARC.hk=1;return}
  const dx=x-pp[0],dy=d-pp[1],m=Math.hypot(dx,dy);if(m<1e-9)return;
  // ha az irány nem ismert (pl. betöltés után), az első elmozdulás adja; nagy ugrásnál (gyorsított futás) is az elmozdulás iránya
  if(!ARC.hk||m>=6){ARC.hv=[dx/m,dy/m];ARC.hk=1;return}
  const a=1-Math.exp(-m/2.2),h=ARC.hv,nx=h[0]*(1-a)+dx/m*a,ny=h[1]*(1-a)+dy/m*a,l=Math.hypot(nx,ny)||1;ARC.hv=[nx/l,ny/l]},
 // v7.39: a kijelzett irány – kanyar közben végig az új irány (a lépcsős ív pillanatnyi szakasza ide-oda váltana), különben st
 shown(st){const p=ARC.pl;return p&&st!=='idle'&&st!=='H'?p.next||p.tgt:st},
 // a kirajzoláshoz: ha a gép ívben halad, a test szöge és tájolása; egyenes szakaszon null (a régi tájolás él)
 hd(){const h=ARC.hv;if(!h||typeof S==='undefined'||!S||(S.depth<=MINDEPTH&&!ARC.pl)||(W.NET&&NET.falling))return null;if(Math.abs(h[0]*h[1])<.02)return null;
  return h[0]>=0?{ang:Math.atan2(h[1],h[0]),fc:1}:{ang:Math.atan2(-h[1],-h[0]),fc:-1}}};
W.ARC=ARC;
if(W.on)on('step',()=>{try{ARC.upd()}catch(e){if(W.DBG)DBG.err='arc: '+(e.message||e)}});
})(typeof window!=='undefined'?window:globalThis);
