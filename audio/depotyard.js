/* audio/depotyard.js – a Depó hangképe (D2A), v8.14: a hang onnan szól, ahol a képen történik (balra–jobbra, távolsággal halkulva), nagyítva közelebb jön.
   Az események a kép közös órájából jönnek (DLV.L.ev, DLV.C.ev, DLV.ev, a szerelvény helye), így hang és kép egyszerre szól. Egyszerre legfeljebb SOUND.VOICES egyszeri hang.
   Hangszerek: audio/depotinst.js (D2I); hangerő, elsőbbség: data/depotyard.js SOUND; számítás: core/game/depotsound.js (DSNC). A hangerő-beállítást követi, más lapon elnémul. */
(function(W){
'use strict';
const I=W.D2I,D=W.DYDATA,Q=W.DSNC,N=W.DLIN,C=W.DCRW,Y=W.DYRD;if(!I||!D||!Q||!N||!C||!Y)return;
const S0=D.SOUND,G=S0.G,X=D.LINE.X,O=D.POST,B=D.CREW,V=W.DEPOT2.SCENE,TR=W.DEPOT2.TRUCK,PH=C.PH,LN=['hydr','rig','rock','belt','train','truck','furn','water','grind','weld','grain'],R={},P=new Float32Array(S0.VOICES),E=new Float32Array(S0.VOICES),NV=[],cl=(v,a,b)=>v>a?(v<b?v:b):a;
for(const k of LN)R[k]={n:null,g:null,p:null,v:0,x:0,y:0,a:0,b:0,z:0};
let c0=null,bus=null,nv=0,tl=0,seen=-9,hot=false,off0=NaN,sp=0,sd=0,jd=0,aw0=0,br=false,mv=false,gr=false,sh=0,vw={x:0,y:0,w:1,h:1,z:1};
const ctx=()=>A.ac||(typeof AC!=='undefined'?AC:null),vol=()=>A.ac?1:typeof S!=='undefined'&&S.set&&S.set.vol>0?cl(S.set.vol/100,0,1):0,now=()=>A.ac?A.at:ctx().currentTime;
const A={
 ac:null/* felvételhez: másik hangkörnyezet (OfflineAudioContext) és az idő benne */,at:0,err:'',
 ok(){const c=ctx();return!!c&&vol()>0&&(!!A.ac||c.state==='running')},
 // közös kimenet; hangkörnyezet-váltáskor minden újraépül
 out(){const c=ctx();if(c!==c0){c0=c;bus=c.createGain();bus.gain.value=0;bus.connect(c.destination);nv=0;NV.length=0;for(const k of LN){R[k].n=null;R[k].z=0}}return bus},
 view(){const s=W.D2S;if(s&&s.v&&s.b){vw.x=s.v.x;vw.y=s.v.y;vw.z=s.v.z;vw.w=s.b.w/s.v.z;vw.h=s.b.h/s.v.z}},
 lvl(x,y){return Q.gain(x,y,vw.x,vw.w,vw.y,vw.h,vw.z)},
 // egyszeri hang a kép (x, y) pontjából; wait s múlva; q további szorzó; v8.67: 'rec' a felvétel (p a neve, r a sebessége)
 play(k,x,y,p,wait,q,r){const g=G[k],f=I.ONE[k];if(!g||!f||!A.ok())return false;const v=A.lvl(x,y)*g[0]*(q===undefined?1:q);if(v<.006)return false;const o=A.out(),t=now()+(wait||0)+.005;
  for(let i=nv-1;i>=0;i--)if(E[i]<=t)A.drop(i,0);const s=Q.slot(g[1],P,nv);if(s<0)return false;if(s<nv)A.drop(s,t);const c=c0,m=c.createGain(),n=c.createStereoPanner?c.createStereoPanner():null;m.gain.value=v;if(n){n.pan.value=Q.pan(x,vw.x,vw.w);m.connect(n);n.connect(o)}else m.connect(o);
  P[nv]=g[1];E[nv]=t+Math.max(k==='rec'&&p?W.DRECD.ONE[p]/(r||1):I.DUR[k],k==='whistle'||k==='winch'||k==='brake'?Math.abs(p||0)+.4:0);NV[nv]=m;nv++;try{f(c,m,t,1,p,r)}catch(e){A.err=k+': '+(e.message||e)}return true},
 // hely felszabadítása; t > 0: a még szóló hang gyorsan elhal
 drop(i,t){const m=NV[i];if(t&&m)try{m.gain.setTargetAtTime(0,t,.03)}catch(e){}nv--;P[i]=P[nv];E[i]=E[nv];NV[i]=NV[nv];NV[nv]=null},
 // folyamatos hang célértéke; a következő frissítéskor jut érvényre
 loop(k,v,x,y,a,b){const r=R[k];r.v=v;r.x=x;r.y=y;r.a=a||0;r.b=b||0},
 loops(dt){const t=now(),o=A.out(),T=S0.T_LOOP;for(let i=0;i<LN.length;i++){const k=LN[i],r=R[k],v=r.v>0?r.v*G[k][0]*A.lvl(r.x,r.y):0;
   if(!r.n){if(v<.003)continue;r.g=c0.createGain();r.g.gain.value=0;r.p=c0.createStereoPanner?c0.createStereoPanner():null;if(r.p){r.g.connect(r.p);r.p.connect(o)}else r.g.connect(o);r.n=(W.D2R&&D2R.loop(k,c0,r.g,t))||I.LOOP[k](c0,r.g,t);r.n.set(t,1,r.a,r.b)}
   if(v<.003){r.z+=dt;r.g.gain.setTargetAtTime(0,t,T*1.5);if(r.z>S0.T_FREE)A.free(k,t);continue}r.z=0;r.g.gain.setTargetAtTime(v,t,T*1.5);if(r.p)r.p.pan.setTargetAtTime(Q.pan(r.x,vw.x,vw.w),t,T);r.n.set(t,1,r.a,r.b)}},
 free(k,t){const r=R[k];if(!r.n)return;r.n.stop(t+.1);const p=r.p||r.g;try{setTimeout(()=>{try{p.disconnect()}catch(e){}},400)}catch(e){}r.n=null;r.g=r.p=null;r.z=0},
 // képkockánként a rajz után (render/depot2/scene.js)
 frame(dt){if(!A.ok()||!W.DLV)return;if(!A.ac&&W.D2R)D2R.load(ctx());/* v8.47: amíg a hangminták készülnek, csend van, nem akadás */if(!A.ac&&I.prep(ctx(),D.SOUND.PREP_MS))return;A.view();const t=now();seen=t;if(!hot||c0!==ctx()){hot=true;A.out()}tl-=dt;A.events();A.train(dt);A.steady(dt);if(tl<=0){tl=S0.T_LOOP;bus.gain.setTargetAtTime(vol()*S0.MASTER,t,.12);A.loops(S0.T_LOOP)}},
 // ---- események ----
 events(){const L=W.DLV.L,c=W.DLV.C,e=L.ev,V1=N.EV,k=C.EV,h=L.h;
  if(e){if(e&V1.HIT)A.play('hammer',X[1],10.6,N.blows(h)-1);if(e&V1.HOOK)A.play('clank',O.HOOK_X,9.8,.2,0,.6);if(e&V1.LIFT)A.play('winch',O.HOIST[0],0,3.3);if(e&V1.SET)A.play('set',B.STACK,0,0);if(e&V1.MOVE)A.play('winch',X[1],11,2.6,0,.55);if(e&V1.SINK)A.play('set',V.MOLD[Math.max(0,L.rel)],9,1,0,.5);
   if(e&V1.TAP)A.play('tap',V.TAP_X-1.6,4);if(e&V1.POUR)A.play('pour',V.MOLD[cl((L.q-N.CAST0)/N.CELL|0,0,3)],6.4);if(e&V1.COKE){A.play('coke',O.CHUTE,11,1.2);A.play('coke',O.FUNNEL,12,1.2,.05)}}
  if(c.ev){if(c.ev&k.OFF)A.play('clank',c.cx,0,.8);if(c.ev&k.TIP){A.play('charge',B.HATCH,1.4)}if(c.ev&k.FITTED){A.play('clank',c.sx,-2,.5);A.play('wrench',c.sx,-2,0,.3)}if(c.ev&k.LOAD)A.play('set',B.STACK,0,0,0,.6);if(c.ev&k.DONE)A.play('wrench',c.sx,-2)}
  const q=W.DLV.ev;if(q){if(q&1)A.play('arm',O.SIGNALMAN,10,0);if(q&2)A.play('arm',O.SIGNAL,5,1);if(q&4)A.play('birds',V.SILO_X,-6)}
  // targoncák: fordulás előtt csengő; lapátolás a kokszrakásnál
  const kt=L.tk%Y.HALF,b=kt>TR.T_WAIT;if(b&&A.bk===false)A.play('bell',TR.X_R-3,11);A.bk=b;const K=W.D2K,H=W.D2O&&W.D2O.SH;if(K&&H){const u=K.T%H/H,d=u>.14;if(d&&!sh&&(L.coke<=D.COKE.MAX-1||kt>0))A.play('shovel',O.LOADER,12);sh=d}},
 bk:true,
 // ---- szerelvény: füttyszó, kapcsok, kipufogás a megtett út szerint, sínillesztések, fék ----
 train(dt){const F=W.DLF,o=F.off(),aw=W.DEP.trainAway(),k=W.D2T?W.D2T.tier():0,kd=k<3?0:k<7?1:2,l=W.DEPOT2.TRAIN.LOCO[k],x=Number.isFinite(o)?Y.loco(V.SILO_X,o)+l.L*.6:0,y=8,xm=x-10;
  const id=aw?S.tw.t0:0;if(id!==aw0){if(id&&Date.now()-id<1500){A.whistle(x,kd,.9);A.play('couple',xm,9.5,5,.55);br=false}aw0=id}
  if(!Number.isFinite(o)){off0=NaN;sp=0;br=false;A.loop('train',0,0,0);return}
  const back=!Number.isFinite(off0);let d=back?0:o-off0;if(!(Math.abs(d)<3))d=0;off0=o;const v=dt>0?Math.abs(d)/dt:0;sp+=(v-sp)*Math.min(1,dt*6);
  if(aw&&back&&o<0)A.whistle(x,kd,.45);// beérkezik
  if(aw&&o<0&&o>-7&&!br){br=true;A.play('brake',xm,9,2)}
  if(!br&&!aw&&W.DLV.ev&2&&W.DLV.arm>.5)A.play('bell',O.SIGNAL,8,0,.3,2);const go=sp>.12;if(mv&&!go){A.play('couple',xm,9.5,aw||o<=0?5:3,0,.8);if(kd===0)A.play('steam',x,9,.9)}mv=go;const u=cl(sp/9,0,1);
  if(kd===0&&go){let r=.6;for(let i=0;i<l.W.length;i++)if(l.W[i][2]){r=l.W[i][1];break}sd+=Math.abs(d);const q=Math.PI*r/2/* negyed fordulat: négy kipufogás körönként */;if(sd>=q){sd=sd%q;A.play('chuff',x+3,4,u,0,1-.35*u)}}
  jd+=Math.abs(d);if(jd>=4.1){jd%=4.1;A.play('clank',xm+6,9.6,.7,0,.35*Math.min(1,.4+u));A.play('clank',xm+6,9.6,.7,cl(.5/Math.max(1,sp),.05,.3),.25*Math.min(1,.4+u))}
  A.loop('train',go||kd?1:0,xm+6,8.5,u,kd);const q=F.F,on=q.g>.6&&q.k<F.n&&q.f<1;if(on&&!gr){const u=W.DRECD&&DRECD.DUMP;if(!(u&&W.D2R&&D2R.has(u[0])&&A.play('rec',V.SILO_X,8.6,u[0],0,G.dump[0]*u[2]*(1-.6*cl(q.f,0,1)),u[1])))A.play('dump',V.SILO_X,8.6,q.f)}if(!on&&gr)A.play('clank',V.SILO_X,7,.9,.12,.5);gr=on;A.loop('grain',on?1:0,V.SILO_X,7.6,cl(q.f,0,1))},
 whistle(x,k,d){A.play('whistle',x,5.5,k===0?d:-d);W.DLV.whistle()},
 // ---- folyamatos hangok ----
 rb:.2,
 steady(dt){const L=W.DLV.L,c=W.DLV.C,F=W.DLF,h=L.h,ar=F.seen&&F.arr<1?F.arr:-1,q=N.fire(L.q),p=c.pause?-1:c.ph;A.loop('rig',ar>=0?.3+2.8*ar*(1-ar):0,-6+V.ARR[0]*(1-ar)*.6,-1,4*ar*(1-ar));if(ar>=0){A.rb-=dt;if(A.rb<=0){A.rb=1.1;A.play('bell',-6+V.ARR[0]*(1-ar)*.6,-3,0,0,1.6)}}else A.rb=.2;A.loop('furn',.5+.5*q,-5.15,5.5,q);
  const on=L.p1&&h>6.6||L.p2&&h<4.7;A.loop('water',on?1:0,X[2],10,L.p2&&h<3?1-h/3:0);A.loop('belt',F.b0<1&&!F.stall?1:0,11,-3);
  const a=c.up>=1&&p===PH.CUT&&c.t>.25,g=c.up>=1&&p===PH.GRIND;A.loop('grind',a||g?1:c.up>=1&&p===PH.CUT?.6:0,c.sx,-2.3,a?.75+.25*Math.sin(c.t*2.6):g?.9:0);A.loop('weld',c.up>=1&&p===PH.WELD&&c.t%1.7>.25?1:0,c.sx,-2.3);
  const t=L.tk%Y.HALF;A.loop('truck',L.tk%Y.HALF>0?1:.35,8,11,t>TR.T_WAIT?1:0)},
 // ---- a képkocka vége: másik lapon néhány tizedmásodperc múlva csend, aztán a folyamatos hangok felszabadulnak ----
 // v8.47: a hangminták előre, a bázison állva, amikor a Depó képei már készen vannak (js/depotrig.js nyomán)
 pc:null,warm(){const c=ctx();if(A.ac||!c||A.pc===c||!(vol()>0)||c.state!=='running'||!W.D2K||!D2K.ready)return;if(!I.prep(c,D.SOUND.PREP_MS)&&(!W.D2R||D2R.load(c)))A.pc=c},
 tick(){A.warm();if(!hot||A.ac)return;const c=ctx();if(!c||c!==c0)return;const t=c.currentTime,idle=t-seen;if(idle<.35&&vol()>0)return;bus.gain.setTargetAtTime(0,t,.08);off0=NaN;mv=false;if(idle>1.5||!(vol()>0)){for(const k of LN)if(R[k].n)A.free(k,t);hot=false}}
};
W.D2A=A;
if(W.on)W.on('frame',()=>{try{A.tick()}catch(e){A.err=e.message||String(e)}});
})(typeof window!=='undefined'?window:globalThis);
