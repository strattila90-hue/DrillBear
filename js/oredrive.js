/* DrillBear – odafúrás (OREG, v8.29): a gép magától a kijelölt telérhez megy és végigfúrja; ha nem kell telér, a rétegbe megy le, és addig fúr, amíg megvan a hiányzó érc.
   Távolsági határ nincs: az üzemanyag, a fej, a páncél és a raktér dönt (js/orecat.js, ORCC.block). Üreg előtt megáll, a folytatás kikerüli. Számok: data/oredrive.js (ORGD), útvonal: core/game/oreroute.js (ORRC),
   a telér: js/orefind.js (OREF), a gomb és az okok: ui/screens/orefind.js (OREFU). Terv: docs/TERV_muhely3.md 4.
   Minden szakasz végén a tényleges helyről újratervez. Bármelyik iránygomb, az ÁLL és a HAZA azonnal visszaadja az irányítást (go(), JOY.again).
   A bázisról a legközelebbi kész aknán vagy a LIFT-tel megy le. A step() lépésenként csak a hátralévő távolságot nézi (cap), foglalás nélkül. Mentésbe nem kerül. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('oredrive');
const D=W.ORGD,C=W.ORRC,L=(hu,en)=>W.I18N&&I18N.lang!=='hu'?en:hu,at=(d,f)=>{const o=S.depth;S.depth=d;try{return f()}finally{S.depth=o}};
const OREG={act:0,own:0,n:0,g:1,both:0,st:'',m:null,h:'',tg:0,k:0,idle:0,wt:0,told:0,pts:null,T:null,Q:null,cv:0,nt:0,
 /* ---- cél: a telér, vagy réteg: {lay:1, k, l, o, q hozam (kg/m), d0, d1 (ameddig a páncél is bírja)} */
 cur(){if(OREG.act)return OREG.T||OREF.mark();const R=W.OREF&&OREF.res;return R&&R.r==='lay'&&R.q>0&&!OREF.off()?{lay:1,k:R.k,l:R.l,o:R.o,q:R.q,d0:R.d0,d1:R.s}:W.OREF?OREF.mark():null},
 alive(){const T=OREG.T;if(!T){const q=OREF.mark();return !!q&&q.n===OREG.n}if(OREG.nt>0)return true;OREG.nt=D.NEED_S;return OREF.need(T.k,T.l)>1e-6},
 // a réteg útja: lefelé, vagy ha arra már nem fér el, oldalra; [szakaszok, oldal]
 layer(T,x,d,h){if(h==='U')h='D';const hz=C.VX[h]!==0,R=D.R[0],f=hz?0:NET.reach(x,d,0,1),P=ORCC.lay(OREF.need(T.k,T.l),T.q,hz?d+R:d+f,T.d0,T.d1);if(!P)return null;
  if(P.t==='D'){const M=C.fall(x,d,h,P.b,R);return M&&[M,1]}
  const g=hz?C.VX[h]:NET.reach(x,P.d,1,0)>NET.reach(x,P.d,-1,0)?-1:1,M=C.route({x:x+g*2*R,d:P.d,e:g,s:P.s,w:D.LAY_W},x,d,h,g,0,R);return M&&[M,g]},
 // ---- terv
 top(){return S.depth<=D.TOP_M},
 dir(){const s=S.st;if(s.length===1&&s in C.VX)return s;if(S.ahd in C.VX)return S.ahd;const t=S.tr&&S.tr.at(-1);return t&&t[0]in C.VX?t[0]:'D'},
 // melyik oldalra, és kell-e mindkét vége: a már kifúrt oldalt kihagyja
 aim(q,x,d){let g=C.side(q,x),b=C.inside(q,x)?1:0;if(b&&Math.abs(d-q.d)<=q.w)for(const s of[g,-g])if(NET.free(C.end(q,s)-s*D.R[1],d)){g=-s;b=0;break}return[g,b]},
 // egy kiindulópont útja: {M, x, d, fr: friss fúrás hossza, df: a friss rész kezdete}
 from(q,x,d,h,x0){let a,M;if(q.lay){const l=OREG.layer(q,x,d,h);if(!l)return null;M=l[0];a=[l[1],0]}else{a=OREG.aim(q,x,d);M=C.route(q,x,d,h,a[0],a[1],D.R[0])}if(!M)return null;let fr=C.len(M);const m=M[0],b=M.at(-1);if(b.bk)fr-=C.inside(q,x)?Math.abs(C.end(q,a[0])-x):0;let f=0;if(m.t==='S')f=Math.min(m.s,NET.reach(x,d,C.VX[m.h],C.VY[m.h]));if(d<D.TOP_M&&f<D.TOP_M)f=0;return{M,x,d,h,g:a[0],both:a[1],fr:Math.max(0,fr-f),df:d+C.VY[m.h]*f,sk:f,k:0,x0:x0===undefined?x:x0}},
 // a legrövidebb friss úttal járó kiindulás; a felszínről a kész aknák és a LIFT megállói közül
 plan(q){if(!OREG.top()){let x=S.x;if(W.LIFT&&LIFT.k())x=Math.max(x,LIFTDATA.HALL_W);return OREG.from(q,x,S.depth,x===S.x?OREG.dir():'R')}
  let b=null;const put=o=>{if(o&&(!b||o.fr<b.fr))b=o},lz=W.LIFT&&LIFT.n()>0?LIFTDATA.NOSE+LIFTDATA.PULL:-1;
  if(S.depth>.01)return OREG.from(q,S.x,S.depth,'D');
  for(const t of S.tn)if(t[0]===t[2]&&Math.min(t[1],t[3])<=.5&&Math.abs(t[0])>lz)put(OREG.from(q,t[0],0,'D'));
  if(lz>0){const k0=Math.floor((q.lay?q.d0+D.TOP_M:q.d)/LIFTDATA.STEP_M);for(let k=Math.max(1,k0);k<=k0+1;k++)if(k<=LIFT.n()&&LIFT.safe(k)&&LIFT.holds(k)&&S.cash>=LIFT.fare(k)){const o=OREG.from(q,LIFTDATA.HALL_W,LIFTC.depth(k),'R');if(o){o.k=k;put(o)}}}
  if(!b||Math.abs(S.x)>lz){const o=OREG.from(q,S.x,0,'D');put(o)}return b},
 // ---- akadályok: '' ha indulhat, különben az ok
 // az első üreg a terv friss részén: {i szakasz, s ennyi út után (m), c}, vagy null; skip: a szakasz már szabad eleje
 cave(M,x,d,skip){if(!W.CAV)return null;const p=D.CAVE_PAD;for(let i=0;i<M.length;i++){const m=M[i];if(m.bk)break;if(skip>0&&m.t==='S'){const f=Math.min(skip,m.s);x+=C.VX[m.h]*f;d+=C.VY[m.h]*f}let b=null,bs=Infinity;for(const c of CAV.near(Math.min(x,m.x)-p,Math.max(x,m.x)+p,Math.min(d,m.d)-p,Math.max(d,m.d)+p)){const s=C.near(c,x,d,m.x,m.d,p);if(s<bs){bs=s;b=c}}if(b)return{i,s:bs+(i?0:skip||0),c:b};x=m.x;d=m.d;skip=0}return null},
 // kerülő a c üreg körül: a legrövidebb oldalút, amelynek útjában nincs másik üreg; null, ha nincs
 round(c,x,d,b){let w=null,ws=Infinity,n=0;for(const R of D.R){for(const e of D.CAVE_X)for(const g of[1,-1]){if(++n>D.CAVE_N)break;const xt=g>0?Math.max(x+2*R,c.x+c.rx+D.CAVE_PAD+e):Math.min(x-2*R,c.x-c.rx-D.CAVE_PAD-e),M=C.detour(x,d,g,xt,R);if(!M)continue;const z=M.at(-1),s=C.len(M);if(s>=ws)continue;
    const e1=Math.min(b,c.d+c.ry+D.CAVE_M);if(e1>z.d)M.push({t:'S',h:'D',s:e1-z.d,x:z.x,d:e1,v:1});if(!OREG.cave(M,x,d,0)){w=M;ws=s}}if(w)return w}return null},
 // a mostani helyről: ha közvetlenül előtte üreg van és kikerülhető, a kerülő szakaszai
 dodge(M,x,d){const m=M[0];if(m.t!=='S'||m.h!=='D')return null;const f=Math.min(m.s,NET.reach(x,d,0,1));if(f>D.EPS)return null;const v=OREG.cave(M,x,d,0);return v&&v.i===0&&v.s<=D.CAVE_M+D.EPS?OREG.round(v.c,x,d,m.d):null},
 // ennyivel az üreg előtt áll meg: lefelé marad hely a kikerüléshez
 gap(h){return C.VX[h]?D.TOP_M:D.CAVE_M},
 base(){return OREG.top()&&!!base()},
 // ---- akadályok: '' ha indulhat, különben az ok (ORCC.block, és 'cave' a kikerülhetetlen üreg)
 why(q,o){if(!q||!o)return'none';if(BIT.broken())return'bit';const b=OREG.base(),F=FRNG.full(),r=o.tr=OREC.trip(o);if(!r)return'none';
  const w=ORCC.block(r,OREG.lim={base:b,h:BIT.cap(),h0:HD[S.u.f][1],w0:S.hw,fuel:b&&S.set.auto?Math.max(S.fuel,F):S.fuel,low:Math.min(r.m*ORCD.FUEL_K,F*ORCD.LOW_K),full:S.fuel>=tank()*.995,room:ORB.room()-D.ROOM_KG,tank:tank(),hold:cap()});if(w)return w;
  let z=S.depth;for(const m of o.M)if(m.d>z)z=m.d;const u=OREG.holds(z);if(u)return u;
  const c=OREG.cave(o.M,o.x,o.d,o.sk);return c&&c.i===0&&o.sk<=D.EPS&&c.s<=OREG.gap(o.M[0].h)+D.EPS&&!OREG.dodge(o.M,o.x,o.d)?'cave':''},lim:null,
 /* bírja-e a páncél a d mélységet: '' igen, 'heat' ép páncéllal sem, 'hull' csak a sérülés miatt nem (js/shield.js terhelés, data/wreck.js CR_WARN) */
 holds(d){if(!(d>0)||S.sbx)return'';const h=H[S.u.h];try{return at(d,()=>{const c=calc();return c.Tm>h[1]||c.P>h[2]?'heat':SHD.load()>=WRECK.CR_WARN?S.hp<99.9?'hull':'heat':''})}finally{SHD.load()}},
 // a térképnek: a terv, az ok és a pontok
 look(){const q=OREG.cur();if(!q)return OREG.see=null;const o=OREG.plan(q);OREG.pts=o?C.points(o.M,o.x,o.d):null;OREG.see={r:OREG.why(q,o),k:o?o.k:0,o};if(OREG.see.r==='cave'){const c=OREG.cave(o.M,o.x,o.d,o.sk);if(c)OREG.pts=OREG.upto(OREG.pts,c.s)}return OREG.see},
 // a pontsor első s métere (a kikerülhetetlen üregig)
 upto(P,s){const R=[P[0],P[1]];for(let i=2;i<P.length;i+=2){const l=Math.hypot(P[i]-P[i-2],P[i+1]-P[i-1]);if(l>=s){const u=l>0?Math.max(0,s)/l:0;R.push(P[i-2]+(P[i]-P[i-2])*u,P[i-1]+(P[i+1]-P[i-1])*u);break}R.push(P[i],P[i+1]);s-=l}return R},see:null,
 // a felszínen állva vagy a mélyben; szabadesés, csörlő, felállítás közben nem
 ready(){return!(NET.falling||W.WIN&&WIN.on()||W.LIFT&&LIFT.on()||W.SFP&&SFP.on()||W.DMG&&DMG.gone&&DMG.gone())&&S.st!=='H'},
 // ---- indulás, vége
 start(){const s=OREG.look();if(OREG.act||!s||s.r||!OREG.ready())return false;const q=OREG.cur(),o=s.o;if(W.GRN&&GRN.act)GRN.cancel();
  OREG.T=q.lay?q:null;OREG.Q=null;OREG.cv=0;OREG.nt=0;OREG.act=1;OREG.n=q.n|0;OREG.g=o.g;OREG.both=o.both;OREG.idle=0;OREG.wt=OREG.told=0;OREG.k=o.k;if(W.JOY){JOY.dir=null;JOY.snapX=null;JOY.gl=null;JOY.g=0}
  if(OREG.top()&&S.depth<=.01){if(S.set.auto&&base()&&o.tr.m*ORCD.FUEL_K>S.fuel)FRNG.top();OREG.st='G';OREG.tg=o.k?LIFT.face()*LIFTDATA.NOSE:o.x;OREG.h=OREG.tg<S.x?'L':'R'}
  else{if(W.ARC){ARC.pl=null;ARC.df=null}OREG.next()}
  if(OREG.act)msg('{i:pick} '+L('Odafúrás: a gép magától megy az ércért. Bármelyik iránygomb visszaadja az irányítást.','Auto drilling: the machine drives itself to the ore. Any direction button gives you back control.'));return!!OREG.act},
 cancel(){OREG.act=OREG.wt=OREG.cv=0;OREG.st='';OREG.m=OREG.Q=OREG.T=null},
 halt(){const a=OREG.act;OREG.cancel();if(a)go('idle')},
 cmd(s){OREG.own=1;try{W.go(s)}finally{OREG.own=0}if(S.st==='idle'&&s!=='idle')OREG.cancel()},
 end(){const T=OREG.T,q=T?null:OREF.mark();OREG.cancel();go('idle');if(T){if(OREF.need(T.k,T.l)>1e-6)return;try{ding()}catch(e){}msg('{i:pick} Megvan az érc a fejlesztéshez: '+T.o+', '+fk(UMTC.need(T.k,T.l)))}else if(q)msg('{i:pick} '+L('A gép a telér végére ért.','The machine has reached the end of the vein.'))},
 // ---- szakaszok
 next(){if(!OREG.alive()){OREG.end();return}if(W.LIFT&&LIFT.k()&&S.x<LIFTDATA.HALL_W-D.EPS){OREG.m=null;OREG.run('R',LIFTDATA.HALL_W);return}
  if(OREG.Q){OREG.Q.shift();if(OREG.Q.length){OREG.leg(OREG.Q[0]);return}OREG.Q=null;if(!OREG.T){const a=OREG.aim(OREF.mark(),S.x,S.depth);OREG.g=a[0];OREG.both=a[1]}}
  const q=OREG.cur(),x=S.x,d=S.depth,M=OREG.path(q,x,d,OREG.dir());if(!M){OREG.end();return}const R=OREG.dodge(M,x,d);if(R){OREG.Q=R;OREG.pts=C.points(R,x,d);OREG.leg(R[0]);return}OREG.pts=C.points(M,x,d);OREG.leg(M[0],OREG.halted(M,x,d))},
 // a szakaszok a célhoz; a rétegben a hátralévő mennyiségből újraszámolva
 path(q,x,d,h){if(!q.lay)return C.route(q,x,d,h,OREG.g,OREG.both,D.R[0]);const l=OREG.layer(q,x,d,h);if(l)OREG.g=l[1];return l&&l[0]},
 // az első egyenes szakasz vége, ha üreg van az útjában (m), különben -1
 halted(M,x,d){const m=M[0];if(m.t!=='S')return -1;const f=Math.min(m.s,NET.reach(x,d,C.VX[m.h],C.VY[m.h])),v=OREG.cave(M,x,d,f);if(!v||v.i)return -1;return Math.max(f,v.s-OREG.gap(m.h))},
 // egy szakasz; z: üreg miatt ennyi út után megáll
 leg(m,z){OREG.m=m;OREG.cv=0;if(m.t==='S'){if(z>=0){OREG.cv=1;if(z<=D.EPS)OREG.stay();else{const k=C.VX[m.h]?S.x+C.VX[m.h]*z:S.depth+C.VY[m.h]*z;OREG.run(m.h,k)}return}if(m.s<=D.EPS)OREG.fin();else OREG.run(m.h,C.VX[m.h]?m.x:m.d)}else if(m.t==='A')OREG.turn(m.h,m.to,m.v?m.R:0);else OREG.lane(m,OREG.cur())},
 // üreg előtt: megáll és szól; a cél megmarad
 stay(){OREG.cancel();go('idle');msg('{i:warn} '+L('Üreg van előttünk, a gép megállt. A Folytatás kikerüli, ha van rá hely.','There is a cave ahead, the machine has stopped. Resume goes around it if there is room.'))},
 fin(){if(OREG.T)OREG.next();else if(OREG.both){OREG.both=0;OREG.g=-OREG.g;OREG.next()}else OREG.end()},
 run(h,tg){OREG.st='S';OREG.h=h;OREG.tg=tg;S.bkh=0;if(S.st===h)return;if(C.VX[h]&&C.VX[S.st]===-C.VX[h])S.st='idle';/* visszafelé a saját járatában, U-kanyar nélkül */if(h==='U'){OREG.up('U');return}OREG.cmd(h)},
 // fölfelé a go() az akna alján U-kanyart kezdene, ezért közvetlenül indul
 up(st){S.st=st;S.ahd='U';S.t=Date.now();S.bkh=0;if(W.ENG)ENG.start()},
 turn(h,to,r){OREG.st='A';const hz=C.VX[h]!==0,v=hz?S.depth:S.x;let g=null;for(const R of D.R){if(r&&R>r)continue;g=DRVC.rest(h,to,R,0);ARC.bd=[hz?1:0,v,v];const ok=ARC.clear(g);ARC.bd=null;if(ok||R===D.R.at(-1)){ARC.df=null;ARC.pl={legs:g,i:0,rem:g[0][1],tgt:to,cur:h,a1:0,R};break}}
  if(to==='U')OREG.up(g[0][0]);else OREG.cmd(to)},
 // sávváltás a telér közepére; ha a kanyar nem fér el, a gép a saját sávjában megy tovább
 lane(m,q){OREG.st='A';const hz={d1:m.h,d2:m.to,s1:0,ex:S.x,ed:q.d};for(const R of D.R){const p=m.p;if(ARC.lane(Object.assign(hz,{R,th:DRVC.sTh(p,R),mid:Math.max(0,p-2*R)}))){S.bkh=0;OREG.cmd(m.h);return}}OREG.run(m.h,C.end(q,OREG.g))},
 // ---- a step()-ből: a szakasz végéig hátralévő út; két szakasz között áll
 cap(d){if(W.ARC&&ARC.pl)return d;return OREG.st==='S'||OREG.st==='G'?S.st===OREG.h?Math.min(d,OREG.rem()):0:OREG.st==='D'?d:0},
 rem(){const h=OREG.h;return Math.max(0,h==='L'?S.x-OREG.tg:h==='R'?OREG.tg-S.x:h==='U'?S.depth-OREG.tg:OREG.tg-S.depth)},
 // szabadesésnél a fordulóponton ér földet, és onnan nem esik tovább (js/tunnels.js)
 floor(f){return OREG.act&&OREG.st==='S'&&OREG.h==='D'?Math.min(f,Math.max(OREG.tg,S.depth)):f},
 held(){return OREG.act===1&&OREG.st==='S'&&OREG.h==='D'&&OREG.tg-S.depth<=D.EPS},
 frame(dt){if(!OREG.act)return;if(W.PAU&&PAU.held)return;OREG.nt-=dt;if(!OREG.alive()){OREG.end();return}
  // a páncél közben meggyengült: megáll, mielőtt a kőzet összeroppantaná (felfelé menet nem)
  if(S.depth>0&&OREG.h!=='U'&&!NET.falling&&SHD.sq>=WRECK.CR_HOLD){OREG.halt();msg(CRH.TX.hold);return}
  if(OREG.st==='E'){if(LIFT.on()){OREG.idle=0;return}if(LIFT.k()===OREG.k&&S.depth>1){S.st='idle';OREG.next();return}OREG.stop(dt);return}
  if(OREG.st==='G'){OREG.ground(dt);return}
  if(NET.falling){OREG.idle=0;return}if(OREG.calm())return;
  if(W.ARC&&ARC.pl&&S.st!=='idle'||W.HYD&&HYD.on()){OREG.idle=0;return}
  if(S.st==='idle'){OREG.stop(dt);return}OREG.idle=0;
  if(OREG.st==='A'){OREG.next();return}
  if(OREG.rem()<=D.EPS){if(OREG.cv)OREG.stay();else if(OREG.m&&OREG.m.fin)OREG.fin();else OREG.next();return}
  if(S.st!==OREG.h||C.VX[OREG.h]&&OREG.m&&Math.abs(S.depth-OREG.m.d)>D.DRIFT_M)OREG.next()},
 /* kőzetütés-veszélynél a gép magától megáll, és a megkezdett szakaszt (ívet is) folytatja, ha a kőzet megnyugodott; igaz, amíg vár */
 calm(){if(!W.GM)return false;const r=GM.ens().rb;if(OREG.wt){if(r>=D.RB[0])return true;OREG.wt=0;const p=W.ARC&&ARC.pl;S.st=p?p.legs[p.i][0]:OREG.h;S.t=Date.now();if(W.ENG)ENG.start();return false}
  if(r<D.RB[1]||S.mode!=='drill'||S.st==='idle')return false;OREG.wt=1;S.st='idle';S.mode='';if(!OREG.told){OREG.told=1;msg('{i:timer} '+L('Feszül a kőzet: a gép megáll, amíg megnyugszik, aztán folytatja.','The rock is under strain: the machine waits until it settles, then carries on.'))}return true},
 // a gép megállt (tele raktér, üzemanyag, kopott fej): a kijelölés megmarad, az irányítás a játékosé
 stop(dt){OREG.idle+=dt||0;if(OREG.idle>D.IDLE_S)OREG.cancel()},
 // a felszínen az aknához vagy a liftbe gurul, majd leereszkedik
 ground(dt){if(S.depth>.01){OREG.next();return}if(OREG.rem()>D.TOP_X&&OREG.h!=='D'){if(S.st!==OREG.h){if(S.st==='idle'&&OREG.idle>0){OREG.stop(dt);return}OREG.idle=D.EPS;OREG.cmd(OREG.h)}return}
  if(OREG.k){const l=LIFT.st();l.s=OREG.k===l.n?0:OREG.k;S.st='idle';OREG.st='E';OREG.idle=0;LIFT.down();if(!LIFT.on())OREG.cancel();return}
  if(OREG.h!=='D'){const x=OREG.tg;S.st='idle';PAD.shift(x-S.x);S.x=x;OREG.h='D';OREG.st='S';OREG.tg=Infinity;OREG.m=null;const q=OREG.cur(),M=OREG.path(q,x,0,'D');if(!M){OREG.end();return}OREG.pts=C.points(M,x,0);OREG.leg(M[0],OREG.halted(M,x,0))}}
};
W.OREG=OREG;
if(W.on)on('frame',dt=>{if(!OREG.act)return;try{OREG.frame(dt)}catch(e){OREG.cancel();if(W.DBG)DBG.err='odafúrás: '+(e.message||e)}});
})(typeof window!=='undefined'?window:globalThis);
