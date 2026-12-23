/* Drill Up – v7.12: képzeletbeli rácsháló és ívtervező (tiszta, determinisztikus; DOM, Canvas és hang nélkül – Node alatt is fut).
   • Rács: csomópontok GRIDDATA.CELL_M többszörösein (x vízszintes, d mélység, m). Az akna tengelye (x = 0) és a felszín (d = 0) rácsvonal.
   • Rétegek: a 0–10-es rétegek (LY: [név, felső m, alsó m, …]) cellasorokhoz rendelve (GRID.row, GRID.layerAt, GRID.lrow).
   • Ívtervező (GRID.plan): a gép orrpontjától (x, d), aktuális irányától és mozgásától egy csomópont-célig: egyenes + negyedív + egyenes
     (L alakú út, a sarkán R sugarú ív), ill. egyenes / hátra. Az ív sugara a helyzettől függ: menet közben fél-U (R_HALF),
     állóhelyből szűk ív (R_TIGHT); ha a cél túl közel van az ívhez, a terv a ténylegesen elérhető csomópontot adja vissza (ex, ed).
   • Előnézeti útvonal (GRID.path): a terv pontjai egy előre lefoglalt Float32Array-be (x, d párok) – az ív sima, nem lépcsős.
   • Átállás (GRID.lane, v7.40): párhuzamos járatba S-kanyarral – két egyforma, ellentétes ív (R_HALF sugár, th szög), 2·R-nél nagyobb
     távolságnál köztük egyenes (mid). p = 2·R·(1 − cos th), az előre megtett út F = 2·R·sin th.
   • A teljes U (180°) két negyedív: GRID.upath a kézi visszaforduláshoz (a végrehajtás a js/arc.js-ben).
   Képkockánként nincs foglalás: a terv-objektum és a pufferek újrahasznosítottak; minden kimenet véges (NaN / Infinity helyett 0). */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('grid');
const G0=()=>W.GRIDDATA||null,D0=Object.freeze({});
const fin=v=>Number.isFinite(v)?v:0;
// irányvektorok (x, d) – a 'L','R','U','D' karakter kódja szerint
const VX={L:-1,R:1,U:0,D:0},VY={L:0,R:0,U:-1,D:1},OPP={L:'R',R:'L',U:'D',D:'U'};
const isDir=s=>s==='L'||s==='R'||s==='U'||s==='D';
// a terv típusai
const T_NONE=0,T_STRAIGHT=1,T_BACK=2,T_TIGHT=3,T_HALF=4,T_FULL=5,T_LANE=6;
const GRID={T_NONE,T_STRAIGHT,T_BACK,T_TIGHT,T_HALF,T_FULL,T_LANE,VX,VY,OPP,isDir,
 // a rétegek felső / alsó határa (m) – a LY táblából (data/catalog.js), lustán
 LT:new Float64Array(16),LB:new Float64Array(16),NL:0,
 lay(){if(GRID.NL)return GRID.NL;try{const L=typeof LY!=='undefined'?LY:(W.LY||null);if(L&&L.length){const n=Math.min(16,L.length);for(let i=0;i<n;i++){GRID.LT[i]=+L[i][1]||0;GRID.LB[i]=+L[i][2]||0}GRID.NL=n}}catch(e){GRID.NL=0}return GRID.NL},
 C(){const g=G0();return g&&g.CELL_M>0?g.CELL_M:4.5},
 // a legközelebbi csomópont (m), ill. a cella indexe
 snap(v){const c=GRID.C();return fin(Math.round(fin(v)/c)*c)},
 ci(v){return Math.round(fin(v)/GRID.C())|0},
 // a következő csomópont az sg (±1) irányban, a v-t is beleértve (tűréssel)
 next(v,sg){const c=GRID.C(),e=GRID.eps()/c,u=fin(v)/c;return fin((sg>0?Math.ceil(u-e):Math.floor(u+e))*c)},
 eps(){const g=G0();return g&&g.EPS_M>0?g.EPS_M:.02},
 // a mélység cellasora és rétege; a réteg első teljes cellasora (a réteg felső határa alatti első csomópont-sor)
 row(d){return GRID.ci(Math.max(0,fin(d)))},
 layerAt(d){const n=GRID.lay();if(!n||!(d>=0))return -1;for(let i=0;i<n;i++)if(d<GRID.LB[i])return i;return n-1},
 lrow(li){const n=GRID.lay();if(!n||li<0||li>=n)return -1;return Math.ceil(GRID.LT[li]/GRID.C()-1e-9)|0},
 // a csomópont az ahead (sg) irányban a mozgás tengelyén: mennyi út van odáig (m, ≥ 0)
 appr(x,d,dir){if(!isDir(dir))return 0;x=fin(x);d=fin(d);const vx=VX[dir],vy=VY[dir],v=vx?x:d,sg=vx||vy,n=GRID.next(v,sg);return Math.max(0,(n-v)*sg)},
 // az ívsugár a helyzet szerint (a tervező és a js/arc.js közös szabálya)
 R(kind){const g=G0()||D0;return kind===T_TIGHT?(g.R_TIGHT_M||4.5):kind===T_FULL?(g.R_U_M||9):(g.R_HALF_M||9)},
 // a terv (újrahasznosított objektum): az egyenes szakasz (s1, d1), az ív (R, d2), a második egyenes (s2), a megállás (stop), az elérhető cél (ex, ed)
 P:{type:0,d1:'',d2:'',s1:0,R:0,s2:0,stop:0,ex:0,ed:0,x0:0,y0:0},
 /* terv: (x, d) orrpontból, cur irányban (vagy '' – áll, irány nélkül), mv: mozog-e; a cél (tx, td) a legközelebbi csomópontra kerül.
    o: a kimeneti objektum (alapból GRID.P). Visszaad: o. */
 plan(o,x,d,cur,mv,tx,td){o=o||GRID.P;const e=GRID.eps(),c=GRID.C();x=fin(x);d=fin(d);tx=GRID.snap(tx);td=Math.max(0,GRID.snap(td));
  o.type=T_NONE;o.d1='';o.d2='';o.s1=0;o.R=0;o.s2=0;o.stop=0;o.ex=x;o.ed=d;o.x0=x;o.y0=d;
  const dx=tx-x,dy=td-d;if(Math.abs(dx)<e&&Math.abs(dy)<e)return o;
  if(!isDir(cur)){cur=Math.abs(dx)>=Math.abs(dy)?(dx<0?'L':'R'):(dy<0?'U':'D');mv=false}
  const vx=VX[cur],vy=VY[cur],a=dx*vx+dy*vy,hz=vx!==0,p=hz?dy:dx;
  if(Math.abs(p)<e){if(a>e){o.type=T_STRAIGHT;o.d1=cur;o.s1=a}else{o.type=T_BACK;o.d1=OPP[cur];o.s1=-a;o.stop=mv?1:0}o.ex=tx;o.ed=td;return o}
  const pd=hz?(p>0?'D':'U'):(p>0?'R':'L'),rH=GRID.R(T_HALF),rT=GRID.R(T_TIGHT);
  let R,ty;
  if(a>=rH-e&&(mv||a>=rH+c-e)){R=rH;ty=T_HALF}                 // menet közben (vagy legalább egy cellányi neki-futással): fél-U
  else if(a>=rT-e){R=rT;ty=T_TIGHT;o.stop=mv?1:0}               // közel: megáll, és szűk ívvel fordul
  else{R=mv?rH:rT;ty=mv?T_HALF:T_TIGHT}                          // a cél az ív kezdete mögött / mellett: az ív túlnyúlik (elérhető cél módosul)
  const s1=Math.max(0,a-R),s2=Math.max(0,Math.abs(p)-R),ux=VX[pd],uy=VY[pd];
  o.type=ty;o.d1=cur;o.d2=pd;o.s1=s1;o.R=R;o.s2=s2;
  o.ex=fin(x+vx*(s1+R)+ux*(R+s2));o.ed=fin(Math.max(0,d+vy*(s1+R)+uy*(R+s2)));return o},
 /* v7.40: átállás a párhuzamos járatba. axis: a járat tengelye (a menetirányra merőleges koordináta), lo … hi: a járat szabad hossza, tap: a
    koppintott hely (mind világ-m, a menetirány tengelyén). A gép a lehető leghamarabb áll át, a járaton belül, és a koppintott csomópontnál áll meg.
    Visszaad: 0 siker (o a terv: s1 egyenes, R / th / mid az S, s2 a járatban), 1: a gép mögé koppintott, vagy a járat túl rövid (o.type = T_NONE) */
 lane(o,x,d,cur,axis,lo,hi,tap){const e=GRID.eps();o.type=T_NONE;o.d1='';o.d2='';o.s1=0;o.R=0;o.s2=0;o.stop=0;o.th=0;o.mid=0;o.ex=o.x0=fin(x);o.ed=o.y0=fin(d);
  if(!isDir(cur)||!Number.isFinite(x+d+axis+lo+hi+tap))return 1;const hz=VX[cur]!==0,sg=VX[cur]||VY[cur],q=axis-(hz?d:x),p=Math.abs(q);if(!(p>e))return 1;
  const R=GRID.R(T_HALF),th=p>=2*R?Math.PI/2:Math.acos(1-p/(2*R)),F=2*R*Math.sin(th),u0=(hz?x:d)*sg,n0=Math.min(lo*sg,hi*sg),n1=Math.max(lo*sg,hi*sg),m=Math.max(u0+F,n0);
  if(!(tap*sg>u0+e)||m>n1+e)return 1;/* közelebbi koppintásnál az S végén (az első lehetséges ponton) áll meg */const st=Math.max(m,Math.min(n1,GRID.snap(tap)*sg));
  o.type=T_LANE;o.d1=cur;o.d2=hz?(q>0?'D':'U'):(q>0?'R':'L');o.R=R;o.th=th;o.mid=Math.max(0,p-2*R);o.s1=m-F-u0;o.s2=st-m;if(hz){o.ex=st*sg;o.ed=axis}else{o.ex=axis;o.ed=st*sg}return 0},
 // az S pontjai (i-től): az első ív, a közbülső egyenes, a tükrözött második ív; ívenként n pont
 sarc(B,i,px,pd,o,n){const cap=B.length>>1,ax=VX[o.d1],ay=VY[o.d1],bx=VX[o.d2],by=VY[o.d2],R=o.R,sT=Math.sin(o.th),cT=Math.cos(o.th);
  for(let h=0;h<2;h++)for(let k=h&&o.mid>0?0:1;k<=n&&i<cap;k++){const f=k/n*o.th,a=h?R*(2*sT-Math.sin(o.th-f)):R*Math.sin(f),b=h?R*(1-cT)+o.mid+R*(Math.cos(o.th-f)-cT):R*(1-Math.cos(f));B[i*2]=px+ax*a+bx*b;B[i*2+1]=pd+ay*a+by*b;i++}return i},
 // negyedív pontjai a pufferbe (i-től): kezdőpont (px, pd), kezdőirány h0, végirány h1; n pont (az első nélkül)
 qarc(B,i,px,pd,h0,h1,R,n){const cap=B.length>>1;const ax=VX[h0],ay=VY[h0],bx=VX[h1],by=VY[h1];
  for(let k=1;k<=n&&i<cap;k++){const f=k/n*Math.PI/2,s=Math.sin(f),co=1-Math.cos(f);B[i*2]=px+ax*R*s+bx*R*co;B[i*2+1]=pd+ay*R*s+by*R*co;i++}return i},
 // a terv előnézeti útvonala: x, d párok; visszaad: a pontok száma
 path(B,o){o=o||GRID.P;const g=G0()||D0,n=g.ARR_N||12,cap=B.length>>1;if(o.type===T_NONE||cap<2)return 0;let i=0,x=o.x0,d=o.y0;
  B[0]=x;B[1]=d;i=1;
  if(o.type===T_STRAIGHT||o.type===T_BACK){const v=o.d1;B[2]=x+VX[v]*o.s1;B[3]=d+VY[v]*o.s1;return 2}
  x+=VX[o.d1]*o.s1;d+=VY[o.d1]*o.s1;if(o.s1>0&&i<cap){B[i*2]=x;B[i*2+1]=d;i++}
  if(o.type===T_LANE){i=GRID.sarc(B,i,x,d,o,n);if(o.s2>0&&i<cap){B[i*2]=o.ex;B[i*2+1]=o.ed;i++}return i}
  i=GRID.qarc(B,i,x,d,o.d1,o.d2,o.R,n);x+=VX[o.d1]*o.R+VX[o.d2]*o.R;d+=VY[o.d1]*o.R+VY[o.d2]*o.R;
  if(o.s2>0&&i<cap){B[i*2]=x+VX[o.d2]*o.s2;B[i*2+1]=d+VY[o.d2]*o.s2;i++}return i},
 // teljes U (kézi visszafordulás): cur irányból a perp oldal felé, majd vissza (OPP[cur]); visszaad: a pontok száma
 upath(B,x,d,cur,perp,R){const g=G0()||D0,n=g.ARR_N||12;if(!isDir(cur)||!isDir(perp))return 0;B[0]=x;B[1]=d;let i=1;
  i=GRID.qarc(B,i,x,d,cur,perp,R,n);const x1=x+VX[cur]*R+VX[perp]*R,d1=d+VY[cur]*R+VY[perp]*R;i=GRID.qarc(B,i,x1,d1,perp,OPP[cur],R,n);return i},
 // a teljes U oldala: vízszintes visszafordulás lefelé (a felszín felé nincs hely), függőleges a bázis (x = 0) felé
 uside(cur,x){return cur==='L'||cur==='R'?'D':(fin(x)>0?'L':'R')}
};
W.GRID=GRID;
})(typeof window!=='undefined'?window:globalThis);
