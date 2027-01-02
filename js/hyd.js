/* Drill Up – hidraulikus felállító a felszínen (HYD).
   A gép fekve halad, a fúráshoz viszont függőlegesen kell állnia. v8.67 (tulajdonosi döntés): a gép önmagát állítja fel, daru és külső keret nélkül:
   az orr a talajra ereszkedik, a hátsó lánctalp a helyén marad, és a vázára ülő két teleszkópos henger feltolja a testet; a végén a hengerek behúzzák a lánctalpat az aknájába. A szög a henger hosszából, az idő és a nyomás
   a gép tömegéből jön (core/physics/erect.js, számok: data/erect.js), a rajz: render/erector.js. Külön költsége nincs: a szivattyút a motor hajtja, a munka pár deciliter üzemanyag.
   • Föld alatt (vagy ha már függőleges) nincs várakozás. A mozgás a felállítás alatt áll; a [stop] (állj) gombbal sem szakad meg: a gép nem marad félig felállva.
   • Beállítások -> „Hidraulikus felállító" (S.set.erect === 0 -> a régi viselkedés: a gép azonnal, lassan billen).
   • Pose nincs mentve: a betöltött játékban a felszínen vízszintes, föld alatt függőleges. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('hyd');
const cl=(v,a,b)=>Math.max(a,Math.min(b,v)),D=W.ERECTDATA,E=W.ERC,PH=D.PH,PRE=PH.LEG+PH.CLAMP,LF=1-PRE-PH.LOCK-PH.OUT;// PRE: az oldás és a retesz ideje, LF: az emelésé (a teljes idő arányában)
const HYD={pose:null,seq:null,told:0,A:null,okT:0,
 on(){return !!HYD.seq},
 enabled(){try{return S.set.erect!==0}catch(e){return true}},
 /* v8.35: új gép (pusztulás, gépvesztés) vagy új játékállás: a régi gép félbemaradt vagy befejezett felállítása nem maradhat meg; a kép is azonnal a helyére áll */
 own:null,
 reset(){if(W.WBAY)WBAY.reset();if(W.ABR)ABR.reset();if(HYD.seq){HYD.seq=null;HYD.snd(false)}HYD.okT=0;if(W.WIN){WIN.seq=null;WIN.post=0}if(typeof S==='undefined'||!S)return;HYD.own=S;HYD.pose=S.depth>1.5?1:0;try{ang=HYD.pose?Math.PI/2:0;yaw=0;rx=S.x;ry=S.depth;pSX=S.x;pSY=S.depth;if(W.HILL&&!(S.depth>0)){HILL.e0=HILL.E(S.x);S.e0=+HILL.e0.toFixed(3)}}catch(e){}},
 sync(){if(typeof S==='undefined'||!S)return;if(HYD.own!==S){if(HYD.own)HYD.reset();HYD.own=S}if(HYD.pose===null)HYD.pose=S.depth>1.5?1:0;if(!HYD.seq&&S.depth>1.5)HYD.pose=1},
 // az aktuális szög: 0 = vízszintes, π/2 = függőleges (lefelé néz)
 // a szekvencia a gép tényleges (éppen látható) szögéből indul, így a kép sosem ugrik
 ang(){const q=HYD.seq;if(!q)return HYD.pose>=.5?HYD.side()*Math.PI/2:0;return (q.sd||1)*E.move(q.a0||0,q.dir>0?Math.PI/2:0,E.lift(q.p,q.dir))},
 // v7.32: a gép oldala (1: jobbra néz, −1: balra) – a felállítás ezen az oldalon történik; flat(): fekszik, és a felállító még nem indult
 side(){try{return typeof yaw!=='undefined'&&Math.cos(yaw)<0?-1:1}catch(e){return 1}},
 flat(){return HYD.enabled()&&!HYD.seq&&!(HYD.pose>=.5)&&!(W.NET&&NET.falling)},
 cur(){try{const a=Math.abs(ang);return isFinite(a)?cl(a,0,Math.PI/2):(HYD.pose>=.5?Math.PI/2:0)}catch(e){return HYD.pose>=.5?Math.PI/2:0}},
 mass(){try{const m=mass();return m>0&&isFinite(m)?m:D.M0}catch(e){return D.M0}},
 // a munkahengerek nyomása most, Pa (a tömegből és a szögből); csak emelés közben
 press(){const q=HYD.seq;if(!q)return 0;const u=E.clamp(q.dir<0?1-q.p:q.p);return u>0?E.press(q.m,Math.abs(HYD.ang()))*u:0},
 /* ms: a teljes idő, ha a hívó szabja meg (csörlő). Félbeszakított mozdulatnál a talpak már lent vannak: a visszafordulás azonnal indul */
 start(dir,ms){const a0=HYD.cur(),old=HYD.seq,m=HYD.mass(),a1=dir>0?Math.PI/2:0,k=Math.abs(E.len(a1)-E.len(a0))/(E.len(Math.PI/2)-E.len(0)),st=dir>0?D.STOW.UP_S:D.STOW.DN_S,bt=E.time(m)*(1-PH.OUT)/LF*(dir>0?1:D.DOWN_K)*(.35+.65*k),dur=ms>0?ms:(bt+st)*1000,kt=ms>0?PH.OUT:st/(bt+st)/* v8.72: a lánctalp mozgásának saját ideje van */,/* félbeszakítva onnan folytatja visszafelé, ahol tart: a lánctalp a talajon van, vagy ugyanannyira behúzva */p0=!old?0:dir>0?HYD.bog()<1?1-old.p:PRE:HYD.bog()<1?1-old.p:PH.LOCK+PH.OUT;
  HYD.seq={dir,a0,sd:HYD.side(),m,k:kt,t0:Date.now()-E.when(p0,kt,dir)*dur,dur,p:p0,v:0};S.mode='';
  if(!HYD.told){HYD.told=1;try{toast(dir>0?'{i:hammer} Önálló felállás: a gép a hátsó lánctalpáról függőlegesre tolja magát…':'{i:hammer} A gép lefekszik a hidraulikán…')}catch(e){}}
  try{aInit()}catch(e){}if(W.ABRR)ABRR.load();if(W.ABRS)ABRS.load();HYD.snd(true);try{clank(.3)}catch(e){}HYD.steam(6)},
 /* v8.72: a retesz és az aknába érés (lefekvéskor az ajtó és a retesz oldása) koppan egyet; q.v: az előző helyzet */
 marks(q){const u=E.bay(q.p,q.dir),T=D.STOW.T,a=q.v;q.v=u;if(q.dir>0?a<T[0]&&u>=T[0]:a>T[0]&&u<=T[0]){try{clank(.22)}catch(e){}HYD.steam(3)}if(q.dir>0?a<T[2]&&u>=T[2]:a>T[2]&&u<=T[2]){try{clank(.4)}catch(e){}HYD.steam(5)}},
 // v7.32: a lefekvés vége – a gép a földre ér (js/touchdown.js)
 down(q){if(q.hit||q.dir>0||!((q.a0||0)>.5))return;q.hit=1;if(W.TDN&&S.depth<=1){let m=0;try{m=mass()}catch(e){}TDN.hit(S.x,q.sd,m)}},
 finish(){const q=HYD.seq;HYD.down(q);HYD.pose=q.dir>0?1:0;HYD.seq=null;HYD.okT=q.dir>0?Date.now():0;/* zöld lámpa: render/erector.js */HYD.snd(false);try{clank(.25)}catch(e){}HYD.steam(8)},
 steam(n){try{if(W.STM&&STM.puff)STM.puff(-9,1.3,n,{vy:-.8,sp:2.6,r:5,l:1.4,col:'225,228,232'})}catch(e){}},
 // v8.74: áll a gép a felszínen, de már nem indul lefelé
 lost(){return S.st==='idle'&&S.depth<=.02&&HYD.pose>=.5&&!HYD.seq&&!S.bkh&&HYD.enabled()&&!(W.NET&&NET.falling)&&!(W.WIN&&WIN.on())&&!(W.SFP&&SFP.on())&&!(W.LIFT&&LIFT.bay&&LIFT.bay())&&!(W.DMG&&DMG.gone&&DMG.gone())},
 // a step() elején hívja: igaz = a gép áll (felállítás / lefekvés közben)
 step(dt){try{
  if(typeof S==='undefined'||!S)return false;HYD.sync();
  const q=HYD.seq;
  if(q){/* v6.11: ha menet közben más irányt kér (pl. LE után JOBBRA), a mozdulat azonnal visszafordul a látható szögből – nem fejezi be a felállást, és nem indul el félig/teljesen felállva */
   const want=S.st==='D'?1:(S.st==='L'||S.st==='R'||S.st==='H')?-1:0;if(want&&want!==q.dir&&S.depth<=1&&!(W.NET&&NET.falling)){HYD.start(want);return true}
   q.p=E.prog((Date.now()-q.t0)/q.dur,q.k,q.dir);HYD.marks(q);S.mode='';if(E.lift(q.p,q.dir)>=.97)HYD.down(q);
   if(Math.random()<dt*10&&q.p<.95)HYD.steam(1);
   if(q.p>=1&&!(W.ABR&&ABR.hold(q))/* v8.74: a fúvókák még egyenesbe hozzák */){HYD.finish();return q.dir>0&&!!W.NET&&NET.openBelow(S.x,S.depth)/* v7.59: kész akna fölött a következő lépés már zuhanás */}return true}
  if(!HYD.enabled()||(W.NET&&NET.falling))return false;
  const st=S.st,surf=S.depth<=1;
  // v8.74: felállás közben megállítva a felszínen álló gépet semmi nem tartja: szabályosan visszafekszik
  if(HYD.lost()){HYD.start(-1);return true}
  if(W.ENG&&!ENG.ready())return false;
  if(surf&&st==='D'&&HYD.pose<.5){if(W.GRN&&GRN.piv)return true;/* előbb befejezi a helybenfordulást */HYD.start(1);return true}
  // lefekvés: csak ha a gép már nem fordul (a fordulás közben a szög nem ugorhat); a haza-úton is megvárja a fordulás végét
  let turning=false;try{turning=!!(tl&&Date.now()-ldt<400)}catch(e){}
  // v6.11: álló (függőleges) gép a felszínen sosem indul vízszintesen – fordulás közben is lefekszik előbb (a látható szögből indul, nem ugrik)
  if(surf&&(st==='L'||st==='R'||st==='H')&&HYD.pose>=.5&&(!turning||HYD.cur()>.3)){HYD.start(-1);return true}
  return false}catch(e){if(W.DBG)DBG.err='hyd: '+(e.message||e);HYD.seq=null;return false}},
 // hang: halk hidraulika-zümmögés, a hangnyomással együtt emelkedik
 snd(on){try{if(typeof AC==='undefined'||!AC||!(S.set.vol>0))return;
  if(on){const o=AC.createOscillator(),g=AC.createGain(),f=AC.createBiquadFilter(),t=AC.currentTime,d=(HYD.seq?HYD.seq.dur*(1-HYD.seq.p):3000)/1000,v=S.set.vol/100;o.type='sawtooth';f.type='lowpass';f.frequency.value=420;
   o.frequency.setValueAtTime(58,t);o.frequency.linearRampToValueAtTime(96,t+d*.6);o.frequency.linearRampToValueAtTime(64,t+d);
   g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.07*v,t+.3);g.gain.setValueAtTime(.07*v,t+d-.4);g.gain.linearRampToValueAtTime(0,t+d);
   o.connect(f);f.connect(g);g.connect(AC.destination);o.start(t);o.stop(t+d+.1);HYD.A=o}}catch(e){}},
 // v6.15 B: a terep képernyő-magassága egy képernyő-x helyen (a talaj rajzával azonos képlet: index.html, hp[])
 gy(V,px){const Y=V.Ys;if(!W.HILL||!(V.K>0)||!Number.isFinite(px))return Y;const y=Y-(HILL.E(V.rx+(px-V.cx)/V.K)-HILL.e0)*V.K;return Number.isFinite(y)?y:Y},
 // a lánctalp dőlése (rad) a két vége alatti talajból, korlátozva; sík talajon 0
 frameRot(ga,gb,dx,mx){if(!(Math.abs(dx)>1e-6))return 0;const r=Math.atan((gb-ga)/dx);return Number.isFinite(r)?cl(r,-mx,mx):0},
 // v8.67: a hátsó lánctalp helyzete: 0 a test aknájában … 1 a talajon (csak mozgás közben)
 bog(){const q=HYD.seq;return q?1-E.bay(q.p,q.dir):0}
};
W.HYD=HYD;
if(W.on)on('sim',()=>{if(HYD.seq||typeof S!=='undefined'&&S&&HYD.lost())HYD.step(0)});
})(typeof window!=='undefined'?window:globalThis);
