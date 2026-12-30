/* DrillBear – odafúrás (OREG, v8.29): a gép magától a kijelölt telérhez megy és végigfúrja. Számok: data/oredrive.js (ORGD), útvonal: core/game/oreroute.js (ORRC),
   a telér: js/orefind.js (OREF), a gomb és az okok: ui/screens/orefind.js (OREFU). Terv: docs/TERV_muhely3.md 4.
   Minden szakasz végén a tényleges helyről újratervez. Bármelyik iránygomb, az ÁLL és a HAZA azonnal visszaadja az irányítást (go(), JOY.again).
   A bázisról a legközelebbi kész aknán vagy a LIFT-tel megy le. A step() lépésenként csak a hátralévő távolságot nézi (cap), foglalás nélkül. Mentésbe nem kerül. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('oredrive');
const D=W.ORGD,C=W.ORRC,L=(hu,en)=>W.I18N&&I18N.lang!=='hu'?en:hu,at=(d,f)=>{const o=S.depth;S.depth=d;try{return f()}finally{S.depth=o}};
const OREG={act:0,own:0,n:0,g:1,both:0,st:'',m:null,h:'',tg:0,k:0,idle:0,wt:0,told:0,pts:null,
 // ---- terv
 top(){return S.depth<=D.TOP_M},
 dir(){const s=S.st;if(s.length===1&&s in C.VX)return s;if(S.ahd in C.VX)return S.ahd;const t=S.tr&&S.tr.at(-1);return t&&t[0]in C.VX?t[0]:'D'},
 // melyik oldalra, és kell-e mindkét vége: a már kifúrt oldalt kihagyja
 aim(q,x,d){let g=C.side(q,x),b=C.inside(q,x)?1:0;if(b&&Math.abs(d-q.d)<=q.w)for(const s of[g,-g])if(NET.free(C.end(q,s)-s*D.R[1],d)){g=-s;b=0;break}return[g,b]},
 // egy kiindulópont útja: {M, x, d, fr: friss fúrás hossza, df: a friss rész kezdete}
 from(q,x,d,h,x0){const a=OREG.aim(q,x,d),M=C.route(q,x,d,h,a[0],a[1],D.R[0]);if(!M)return null;let fr=C.len(M);const m=M[0],b=M.at(-1);if(b.bk)fr-=C.inside(q,x)?Math.abs(C.end(q,a[0])-x):0;let f=0;if(m.t==='S')f=Math.min(m.s,NET.reach(x,d,C.VX[m.h],C.VY[m.h]));if(d<D.TOP_M&&f<D.TOP_M)f=0;return{M,x,d,h,g:a[0],both:a[1],fr:Math.max(0,fr-f),df:d+C.VY[m.h]*f,k:0,x0:x0===undefined?x:x0}},
 // a legrövidebb friss úttal járó kiindulás; a felszínről a kész aknák és a LIFT megállói közül
 plan(q){if(!OREG.top()){let x=S.x;if(W.LIFT&&LIFT.k())x=Math.max(x,LIFTDATA.HALL_W);return OREG.from(q,x,S.depth,x===S.x?OREG.dir():'R')}
  let b=null;const put=o=>{if(o&&(!b||o.fr<b.fr))b=o},lz=W.LIFT&&LIFT.n()>0?LIFTDATA.NOSE+LIFTDATA.PULL:-1;
  if(S.depth>.01)return OREG.from(q,S.x,S.depth,'D');
  for(const t of S.tn)if(t[0]===t[2]&&Math.min(t[1],t[3])<=.5&&Math.abs(t[0])>lz)put(OREG.from(q,t[0],0,'D'));
  if(lz>0){const k0=Math.floor(q.d/LIFTDATA.STEP_M);for(let k=Math.max(1,k0);k<=k0+1;k++)if(k<=LIFT.n()&&LIFT.safe(k)&&LIFT.holds(k)&&S.cash>=LIFT.fare(k)){const o=OREG.from(q,LIFTDATA.HALL_W,LIFTC.depth(k),'R');if(o){o.k=k;put(o)}}}
  if(!b||Math.abs(S.x)>lz){const o=OREG.from(q,S.x,0,'D');put(o)}return b},
 // ---- akadályok: '' ha indulhat, különben az ok
 cave(o){if(!W.CAV)return false;let x=o.x,d=o.df;for(const m of o.M){if(m.bk)break;const p=D.CAVE_PAD;for(const c of CAV.near(Math.min(x,m.x)-p,Math.max(x,m.x)+p,Math.min(d,m.d)-p,Math.max(d,m.d)+p))if(C.hits(c,x,d,m.x,m.d,p))return true;x=m.x;d=m.d}return false},
 why(q,o){if(!q)return'none';if(!o)return'far';if(BIT.broken())return'bit';
  let lo=o.df,hi=o.df,hd=0;for(const m of o.M){lo=Math.min(lo,m.d);hi=Math.max(hi,m.d)}for(let i=0;i<LY.length;i++)if(LY[i][1]<hi&&LY[i][2]>lo){hd=Math.max(hd,HR[i])}
  if(hd>HD[S.u.f][1])return'hard';if(hd>BIT.cap())return'bit';/* a kopás miatt gyenge */if(ORB.room()<=D.ROOM_KG)return'room';
  const v=at(q.d,()=>PACE.here(calc()));if(!(o.fr<=v*D.T_MAX))return'far';
  const r=Math.min(1.2,hd/HD[S.u.f][1]);if(S.hw+o.fr*100/BIT.life(S.u.f)*(.12+1.6*r*r)/.264/PACEP.deep(q.d)*(W.BCH?BCH.k('w'):1)>D.WEAR_MAX)return'bit';
  const f0=S.fuel;let m=0;try{if(OREG.top()&&S.set.auto&&base())S.fuel=Math.max(f0,FRNG.full());m=at(q.d,()=>FRNG.m())}finally{S.fuel=f0}if(m<o.fr*D.FUEL_K)return'fuel';
  return OREG.cave(o)?'cave':''},
 // a térképnek: a terv, az ok és a pontok
 look(){const q=W.OREF&&OREF.mark();if(!q)return OREG.see=null;const o=OREG.plan(q);OREG.pts=o?C.points(o.M,o.x,o.d):null;return OREG.see={r:OREG.why(q,o),k:o?o.k:0,o}},see:null,
 // a felszínen állva vagy a mélyben; szabadesés, csörlő, felállítás közben nem
 ready(){return!(NET.falling||W.WIN&&WIN.on()||W.LIFT&&LIFT.on()||W.SFP&&SFP.on()||W.DMG&&DMG.gone&&DMG.gone())&&S.st!=='H'},
 // ---- indulás, vége
 start(){const s=OREG.look();if(OREG.act||!s||s.r||!OREG.ready())return false;const q=OREF.mark(),o=OREG.plan(q);if(W.GRN&&GRN.act)GRN.cancel();
  OREG.act=1;OREG.n=q.n;OREG.g=o.g;OREG.both=o.both;OREG.idle=0;OREG.wt=OREG.told=0;OREG.k=o.k;if(W.JOY){JOY.dir=null;JOY.snapX=null;JOY.gl=null;JOY.g=0}
  if(OREG.top()&&S.depth<=.01){if(S.set.auto&&base()&&at(q.d,()=>FRNG.m())<o.fr*D.FUEL_K)FRNG.top();OREG.st='G';OREG.tg=o.k?LIFT.face()*LIFTDATA.NOSE:o.x;OREG.h=OREG.tg<S.x?'L':'R'}
  else{if(W.ARC){ARC.pl=null;ARC.df=null}OREG.next()}
  if(OREG.act)msg('{i:pick} '+L('Odafúrás: a gép magától megy a telérhez. Bármelyik iránygomb visszaadja az irányítást.','Auto drilling: the machine drives itself to the vein. Any direction button gives you back control.'));return!!OREG.act},
 cancel(){OREG.act=OREG.wt=0;OREG.st='';OREG.m=null},
 halt(){const a=OREG.act;OREG.cancel();if(a)go('idle')},
 cmd(s){OREG.own=1;try{W.go(s)}finally{OREG.own=0}if(S.st==='idle'&&s!=='idle')OREG.cancel()},
 end(){const q=OREF.mark();OREG.cancel();go('idle');if(q)msg('{i:pick} '+L('A gép a telér végére ért.','The machine has reached the end of the vein.'))},
 // ---- szakaszok
 next(){const q=OREF.mark();if(!q||q.n!==OREG.n){OREG.end();return}if(W.LIFT&&LIFT.k()&&S.x<LIFTDATA.HALL_W-D.EPS){OREG.m=null;OREG.run('R',LIFTDATA.HALL_W);return}
  const M=C.route(q,S.x,S.depth,OREG.dir(),OREG.g,OREG.both,D.R[0]);if(!M){OREG.end();return}const m=OREG.m=M[0];OREG.pts=C.points(M,S.x,S.depth);
  if(m.t==='S'){if(m.s<=D.EPS)OREG.fin();else OREG.run(m.h,C.VX[m.h]?m.x:m.d)}else if(m.t==='A')OREG.turn(m.h,m.to);else OREG.lane(m,q)},
 fin(){if(OREG.both){OREG.both=0;OREG.g=-OREG.g;OREG.next()}else OREG.end()},
 run(h,tg){OREG.st='S';OREG.h=h;OREG.tg=tg;S.bkh=0;if(S.st===h)return;if(C.VX[h]&&C.VX[S.st]===-C.VX[h])S.st='idle';/* visszafelé a saját járatában, U-kanyar nélkül */if(h==='U'){OREG.up('U');return}OREG.cmd(h)},
 // fölfelé a go() az akna alján U-kanyart kezdene, ezért közvetlenül indul
 up(st){S.st=st;S.ahd='U';S.t=Date.now();S.bkh=0;if(W.ENG)ENG.start()},
 turn(h,to){OREG.st='A';const hz=C.VX[h]!==0,v=hz?S.depth:S.x;let g=null;for(const R of D.R){g=DRVC.rest(h,to,R,0);ARC.bd=[hz?1:0,v,v];const ok=ARC.clear(g);ARC.bd=null;if(ok||R===D.R.at(-1)){ARC.df=null;ARC.pl={legs:g,i:0,rem:g[0][1],tgt:to,cur:h,a1:0,R};break}}
  if(to==='U')OREG.up(g[0][0]);else OREG.cmd(to)},
 // sávváltás a telér közepére; ha a kanyar nem fér el, a gép a saját sávjában megy tovább
 lane(m,q){OREG.st='A';const hz={d1:m.h,d2:m.to,s1:0,ex:S.x,ed:q.d};for(const R of D.R){const p=m.p;if(ARC.lane(Object.assign(hz,{R,th:DRVC.sTh(p,R),mid:Math.max(0,p-2*R)}))){S.bkh=0;OREG.cmd(m.h);return}}OREG.run(m.h,C.end(q,OREG.g))},
 // ---- a step()-ből: a szakasz végéig hátralévő út; két szakasz között áll
 cap(d){if(W.ARC&&ARC.pl)return d;return OREG.st==='S'||OREG.st==='G'?S.st===OREG.h?Math.min(d,OREG.rem()):0:OREG.st==='D'?d:0},
 rem(){const h=OREG.h;return Math.max(0,h==='L'?S.x-OREG.tg:h==='R'?OREG.tg-S.x:h==='U'?S.depth-OREG.tg:OREG.tg-S.depth)},
 // szabadesésnél a fordulóponton ér földet, és onnan nem esik tovább (js/tunnels.js)
 floor(f){return OREG.act&&OREG.st==='S'&&OREG.h==='D'?Math.min(f,Math.max(OREG.tg,S.depth)):f},
 held(){return OREG.act===1&&OREG.st==='S'&&OREG.h==='D'&&OREG.tg-S.depth<=D.EPS},
 frame(dt){if(!OREG.act)return;if(W.PAU&&PAU.held)return;const q=OREF.mark();if(!q||q.n!==OREG.n){OREG.end();return}
  if(OREG.st==='E'){if(LIFT.on()){OREG.idle=0;return}if(LIFT.k()===OREG.k&&S.depth>1){S.st='idle';OREG.next();return}OREG.stop(dt);return}
  if(OREG.st==='G'){OREG.ground(dt);return}
  if(NET.falling){OREG.idle=0;return}if(OREG.calm())return;
  if(W.ARC&&ARC.pl&&S.st!=='idle'||W.HYD&&HYD.on()){OREG.idle=0;return}
  if(S.st==='idle'){OREG.stop(dt);return}OREG.idle=0;
  if(OREG.st==='A'){OREG.next();return}
  if(OREG.rem()<=D.EPS){if(OREG.m&&OREG.m.fin)OREG.fin();else OREG.next();return}
  if(S.st!==OREG.h||C.VX[OREG.h]&&OREG.m&&Math.abs(S.depth-OREG.m.d)>D.DRIFT_M)OREG.next()},
 /* kőzetütés-veszélynél a gép magától megáll, és a megkezdett szakaszt (ívet is) folytatja, ha a kőzet megnyugodott; igaz, amíg vár */
 calm(){if(!W.GM)return false;const r=GM.ens().rb;if(OREG.wt){if(r>=D.RB[0])return true;OREG.wt=0;const p=W.ARC&&ARC.pl;S.st=p?p.legs[p.i][0]:OREG.h;S.t=Date.now();if(W.ENG)ENG.start();return false}
  if(r<D.RB[1]||S.mode!=='drill'||S.st==='idle')return false;OREG.wt=1;S.st='idle';S.mode='';if(!OREG.told){OREG.told=1;msg('{i:timer} '+L('Feszül a kőzet: a gép megáll, amíg megnyugszik, aztán folytatja.','The rock is under strain: the machine waits until it settles, then carries on.'))}return true},
 // a gép megállt (tele raktér, üzemanyag, kopott fej): a kijelölés megmarad, az irányítás a játékosé
 stop(dt){OREG.idle+=dt||0;if(OREG.idle>D.IDLE_S)OREG.cancel()},
 // a felszínen az aknához vagy a liftbe gurul, majd leereszkedik
 ground(dt){if(S.depth>.01){OREG.next();return}if(OREG.rem()>D.TOP_X&&OREG.h!=='D'){if(S.st!==OREG.h){if(S.st==='idle'&&OREG.idle>0){OREG.stop(dt);return}OREG.idle=D.EPS;OREG.cmd(OREG.h)}return}
  if(OREG.k){const l=LIFT.st();l.s=OREG.k===l.n?0:OREG.k;S.st='idle';OREG.st='E';OREG.idle=0;LIFT.down();if(!LIFT.on())OREG.cancel();return}
  if(OREG.h!=='D'){const x=OREG.tg;S.st='idle';PAD.shift(x-S.x);S.x=x;OREG.h='D';OREG.st='S';OREG.tg=Infinity;OREG.m=null;const q=OREF.mark(),M=C.route(q,x,0,'D',OREG.g,OREG.both,D.R[0]);if(!M){OREG.end();return}OREG.m=M[0];OREG.pts=C.points(M,x,0);OREG.run('D',M[0].d)}}
};
W.OREG=OREG;
if(W.on)on('frame',dt=>{if(!OREG.act)return;try{OREG.frame(dt)}catch(e){OREG.cancel();if(W.DBG)DBG.err='odafúrás: '+(e.message||e)}});
})(typeof window!=='undefined'?window:globalThis);
