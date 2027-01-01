/* DrillBear – a főmenü indító fúrófeje. Egy koppintás (vagy Enter / Szóköz): a fej felpörög, a hegyétől felizzik, lefelé indul és áttöri a mellette lévő
   gombokat, majd a kép alján kifut és indul a játék (MM2.go). Koppintással átugorható. A játékból visszatérve ugyanez visszafelé: a fej feljön, a gombok
   darabjai összeállnak; közben a gombok már nyomhatók. „Kevesebb mozgás” beállításnál csak rövid áttűnés. Rajz: render/mmmach.js, adatok: data/mmdrill.js.
   A gombtörés: js/mmshard.js. Nyugalomban a fej IDLE_FPS-sel forog.
   v8.46: a gép a térbeli modell felülnézete, az indító gomb az elülső törzsbe süllyesztett, benyomódó lap (KEY); induláskor a kormányhengerek előretolják az elülső törzset (JOINT). */
(function(W){'use strict';
W.MODS=W.MODS||[];W.MODS.push('mmdrill');
const D=W.MMDDATA,C=D.CONE,cl=(v,a,b)=>v<a?a:v>b?b:v,fin=(v,d)=>Number.isFinite(v)?v:d,q=s=>document.querySelector(s);
const F=7,P=new Float32Array(D.SPARKS*F);let pi=0;
const MMD={
 mode:0,t:0,ph:0,heat:0,back:false,raf:0,last:0,lastD:0,s:0,hit:0,clock:0,wv:0,hold:0,ex:0,// mode: 0 nyugalom, 1 indulás, 2 visszatérés
 // ---- tiszta számítás ----
 half(y){const P=C.P;y=fin(y,0);if(y<=P[0][0])return D.HULL;for(let i=1;i<P.length;i++)if(y<P[i][0]){const a=P[i-1],b=P[i];return a[1]+(b[1]-a[1])*(y-a[0])/(b[0]-a[0])}return 0},
 // induláskor ennyit tolnak a hengerek (d): előbb az elülső törzs lép, a hátsó utánahúzódik
 ext(t){return D.JOINT.S*Math.max(0,Math.sin(Math.PI*cl(fin(t,0)/D.JOINT.T,0,1)))},
 // az almenük belső élének távolsága a középvonaltól: boltív a gép körül
 edge(y){const e=C.Y+C.H,k=cl((fin(y,e)-D.ARC.Y)/(e-D.ARC.Y),0,1);return D.GAP+D.HULL*(1-Math.pow(k,D.ARC.POW))},
 // egy gomb belső éle pontokban, a gomb legszélesebb pontjától mérve: [y arány, behúzás (d)]
 arc(row,n){const r=D.ROWS[row],m=MMD.edge(r[0]+r[1]),q=[];for(let i=0;i<=n;i++)q.push([i/n,MMD.edge(r[0]+r[1]*i/n)-m]);return q},
 clip(row,side,px){const P=MMD.arc(row,D.ARC_N).map(q=>{const v=`calc(var(--d)*${q[1].toFixed(2)} + ${px}px)`;return(side<0?`calc(100% - ${v})`:v)+' '+(q[0]*100).toFixed(1)+'%'});return'polygon('+(side<0?['5% 0',...P,'5% 100%','0 86%','0 14%']:['95% 0','100% 14%','100% 86%','95% 100%',...P.reverse()]).join(',')+')'},
 /* v8.35: a gép mögött beomló járat: a törmelék a gép hátuljával együtt halad lefelé, így nem marad üres hasadék. f: süllyedés (0…1); visszatéréskor ugyanez visszafelé */
 fillY(f){return cl(D.MACH.Y-D.FILL.UP+cl(fin(f,0),0,1)*D.DROP-D.FILL.Y,0,D.FILL.H)},
 fill(f){const y=MMD.fillY(f),E=D.FILL.EDGE,n=E.length-1;if(!(y>0))return'inset(0 0 100% 0)';let s='polygon(0 0,100% 0';for(let i=n;i>=0;i--)s+=`,${(i/n*100).toFixed(1)}% ${(cl((y+E[i])/D.FILL.H,0,1)*100).toFixed(1)}%`;return s+')'},
 // indulás: [süllyedés 0…1, forgás 1/s, hő 0…1, áttetszőség] az idő szerint
 pose(t,o){const p=cl(fin(t,0),0,D.RUN_S),a=cl(p/D.SPIN_S,0,1),b=cl((p-D.SPIN_S*.8)/(D.RUN_S-D.SPIN_S*.8),0,1);o[0]=b*b*(1.6-.6*b);o[1]=D.IDLE_RPS+(D.MAX_RPS-D.IDLE_RPS)*a*a;o[2]=D.IDLE_HEAT+(1-D.IDLE_HEAT)*a*(2-a);o[3]=1-cl((p-(D.RUN_S-D.FADE_S))/D.FADE_S,0,1);return o},o:[0,0,0,1],
 // mekkora süllyedésnél törik a sor
 hitAt(i){return D.HITS[i]},
 calm(){return!!(W.NAT&&NAT.reduced&&NAT.reduced())},
 // ---- a gombsor ----
 btn(row,side,cls,act,ic,tx,ex){const r=D.ROWS[row],a=MMD.edge(r[0]),b=MMD.edge(r[0]+r[1]);return`<button class="du-btn du-btn--secondary m3b pr ${side<0?'l':'r'} r${row}${cls?' '+cls:''}" style="--y:${r[0]};--h:${r[1]};--i:${b.toFixed(2)};--s:${Math.max(0,a-b).toFixed(2)};--p:${Math.max(0,MMD.edge(r[0]+r[1]*D.TXT_Y)-b).toFixed(2)};--cp:${MMD.clip(row,side,0)};--ci:${MMD.clip(row,side,1.5)}" onclick="${act}"${ex||''}>${ic}<span>${tx}</span></button>`},
 // t: a gomb egyetlen felirata; hosszú feliratnál kisebb betű
 html(t,B){const K=D.KEY,H=K.HIT;return`<div class="m3dz"><div class="m3di" style="--dH:${D.H};--dW:${D.W};--dR:${D.RIDER.HEAD}">${B}<canvas id="m3sk" aria-hidden="true" style="--su:${D.SHARD_BOX[0]-D.ROWS[0][0]};--sd:${D.SHARD_BOX[1]}"></canvas><div class="m3bf" id="m3bf" aria-hidden="true" style="--y:${D.FILL.Y};--w:${D.FILL.W};--h:${D.FILL.H};clip-path:${MMD.fill(0)}"></div><div class="m3dw" id="m3dw" style="--sh:${D.SHAFT};--mw:${W.MMMACH?MMMACH.W.toFixed(2):36};--mt:${D.MACH.Y}"><canvas id="m3dr" aria-hidden="true"></canvas><canvas id="m3rd" aria-hidden="true" onclick="MMD.wave()" style="--ru:${D.RIDER.UP};--rd:${D.RIDER.DOWN};--rh:${D.RIDER.HALF}"></canvas><button class="du-btn du-btn--primary m3go" id="m3go" onclick="MMD.start()" style="--hy:${H[0]};--hh:${H[1]};--hw:${H[2]};--kw:${K.W};--kh:${K.H};--ky:${(K.Y-K.H/2-H[0]).toFixed(2)}"><span class="m3gi"><span class="m3gk${t.length>10?' lg':''}"><i class="ar" aria-hidden="true"></i><span class="t">${t}</span></span></span></button></div></div></div><canvas id="m3fx" aria-hidden="true"></canvas>`},
 // a bányász integet, ha rákoppintanak (a játék nem indul el tőle)
 wave(){if(MMD.mode||MMD.wv>0)return;MMD.wv=D.RIDER.WAVE_S;MMD.hap(12)},
 rider(s){const c=q('#m3rd');if(!c||!c.getContext||!W.MMRD)return;const V=D.RIDER,w=Math.round(V.HALF*2*s),h=Math.round((V.UP+V.DOWN)*s);if(c.width!==w||c.height!==h){c.width=w;c.height=h}const x=c.getContext('2d');if(x){const o=MMRD.pose(MMD.clock,MMD.hold,MMD.wv,MMD.calm(),MMRD.o),t=MMD.calm()?0:MMD.clock;if(D.SIL&&W.MMSL)MMSL.draw(x,s,w/2,(V.UP+D.SIL.SINK)*s,o,D.SIL.C);else MMRD.draw(x,s,w/2,V.UP*s,o,t)}},
 root(){return q('#mm .m3')},
 left(){if(MMD.mode!==1&&!MMD.back)MMD.back=true;MMD.clear()},
 clear(){if(W.MMSH)MMSH.clear();MMD.mode=0;MMD.wv=0;MMD.hold=0;MMD.t=0;MMD.hit=0;MMD.s=0;for(let i=0;i<P.length;i+=F)P[i+4]=0},
 // a menü kirajzolása után
 after(){MMD.clear();if(W.MMSH)MMSH.warm();if(W.MMMACH)MMMACH.warm();MMD.heat=D.IDLE_HEAT;if(MMD.back&&!MMD.calm()&&MMD.root()){MMD.back=false;MMD.mode=2;MMD.t=0;MMD.reb();MMD.snd('back')}else MMD.back=false;MMD.place(MMD.mode===2?1:0);MMD.wake()},
 start(){if(MMD.mode===1)return MMD.end();if(MMD.mode===2)MMD.clear();const r=MMD.root();MMD.mode=1;MMD.t=0;MMD.hit=0;MMD.hap(MMD.calm()?20:[20,40,20,40,30]);if(!MMD.calm()){MMD.snd('go');if(r)r.classList.add('run')}MMD.wake()},
 end(){if(MMD.mode!==1)return;MMD.clear();MMD.back=true;MM2.go()},
 snd(k){try{if(typeof aInit==='function')aInit();if(typeof AC!=='undefined'&&AC&&AC.state==='suspended')AC.resume();if(!W.MX)return;
  if(k==='go'){MX.hum(44,230,D.RUN_S,.17,15,.1);MX.noise(300,2600,D.RUN_S,.1,.8,.1,true);MX.thud(.3,72)}else if(k==='hit'){MX.thud(.55,64);MX.noise(5200,900,.35,.16,1,.05)}else{MX.hum(180,44,D.BACK_S,.1,15,.1);MX.noise(1800,300,D.BACK_S,.05,.8,.1,true)}}catch(e){}},
 hap(p){if(W.NAT&&NAT.hap)NAT.hap(p)},
 // egy gomb széttörik / összeáll (js/mmshard.js); delay: ms
 shat(b,rev,delay){if(W.MMSH)MMSH.add(b,rev,delay/1000)},
 reb(){for(const b of document.querySelectorAll('#mm .m3b'))MMD.shat(b,true,b.classList.contains('r2')?60:b.classList.contains('r1')?170:280)},
 // a fej helye: f 0 (fent) … 1 (a képen kívül)
 place(f){const w=q('#m3dw');if(!w)return;const g=q('#m3go'),e=MMD.ex=MMD.mode===1?MMD.ext(MMD.t):0;if(g&&g.style)g.style.transform=e>0?`translateY(${e*MMD.unit()}px)`:'';const b=q('#m3bf');if(b&&b.style)b.style.clipPath=MMD.fill(f);const u=MMD.unit();w.style.transform=f>0?`translate3d(${MMD.mode===1?(Math.random()-.5)*u*.7:0}px,${f*D.DROP*u}px,0)`:MMD.mode===1?`translate3d(${(Math.random()-.5)*u*.8}px,${(Math.random()-.5)*u*.5}px,0)`:''},
 unit(){const e=q('#mm .m3di');return e&&e.clientHeight?e.clientHeight/D.H:4},
 paint(){const c=q('#m3dr');if(!c||!c.getContext||!W.MMMACH)return;const dp=Math.min(W.Gov&&Gov.dust&&!Gov.dust()?D.LOW_DPR:2,W.devicePixelRatio||1),s=MMD.unit()*dp,w=Math.round(MMMACH.W*s),h=Math.round(MMMACH.H*s);if(w<10)return;if(c.width!==w||c.height!==h){c.width=w;c.height=h}const x=c.getContext('2d');if(x)MMMACH.draw(x,w,h,s,MMD.ph,MMD.heat,MMD.clock,MMD.calm(),MMD.ex);/* a bányász lassan mozog: elég minden második kocka */if(MMD.mode||MMD.wv>0||(MMD.odd=!MMD.odd))MMD.rider(s)},odd:false,
 // ---- szikra és por ----
 emit(x,y,n,k){for(let i=0;i<n;i++){const o=pi*F,a=-Math.PI*(.05+Math.random()*.9),v=(k?120:220)+Math.random()*(k?160:420);pi=(pi+1)%D.SPARKS;P[o]=x+(Math.random()-.5)*24;P[o+1]=y;P[o+2]=Math.cos(a)*v;P[o+3]=Math.sin(a)*v;P[o+4]=P[o+5]=.35+Math.random()*.6;P[o+6]=k?-(4+Math.random()*9):1+Math.random()*1.6}},
 fx(dt){const c=q('#m3fx');if(!c||!c.getContext)return;const w=c.clientWidth,h=c.clientHeight;if(w<10)return;if(c.width!==w||c.height!==h){c.width=w;c.height=h}const x=c.getContext('2d');if(!x)return;x.clearRect(0,0,w,h);x.lineCap='round';
  for(let o=0;o<P.length;o+=F){if(!(P[o+4]>0))continue;P[o+4]-=dt;const k=P[o+4]/P[o+5],d=P[o+6]<0;if(k<=0)continue;P[o+3]+=(d?160:900)*dt;P[o]+=P[o+2]*dt;P[o+1]+=P[o+3]*dt;
   if(d){x.globalAlpha=k*.4;x.fillStyle='#8a7358';x.beginPath();x.arc(P[o],P[o+1],-P[o+6]*(1.8-k),0,6.283);x.fill()}else{x.globalAlpha=k;x.strokeStyle=k>.6?'#fff0b8':'#ff9a30';x.lineWidth=P[o+6];x.beginPath();x.moveTo(P[o],P[o+1]);x.lineTo(P[o]-P[o+2]*.03,P[o+1]-P[o+3]*.03);x.stroke()}}x.globalAlpha=1},
 wake(){if(MMD.raf||typeof requestAnimationFrame!=='function')return;MMD.last=0;MMD.raf=requestAnimationFrame(MMD.frame)},
 frame(ts){const M=MMD;M.raf=0;if(!W.MM2||!MM2.on()||!M.root()){M.clear();return}M.raf=requestAnimationFrame(M.frame);const dt=M.last?cl((ts-M.last)/1000,0,.1):0;M.last=ts;M.step(dt,ts)},
 step(dt,ts){const M=MMD,o=M.o,r=M.root();M.clock=(M.clock+dt)%1e4;if(M.wv>0)M.wv=Math.max(0,M.wv-dt);M.hold=M.mode===1?cl(M.t/D.RIDER.GRAB_S,0,1):M.mode===2?cl((D.BACK_S-M.t)/D.RIDER.GRAB_S,0,1):0;
  if(!M.mode){let fps=W.Gov&&Gov.dust&&!Gov.dust()?D.LOW_FPS:D.IDLE_FPS;/* v8.46: ha senki nem nyúl hozzá, a játékkal együtt ritkul (js/mobfit.js) */if(W.MOB&&(MOB.sv||MOB.rs)&&MOB.lim)fps=Math.min(fps,MOB.lim());if(MM2.cur&&M.s)return;if(ts-M.lastD<1000/fps-4)return;const d=M.s?Math.min(.2,(ts-M.lastD)/1000):0;M.lastD=ts;M.s=1;if(!M.calm())M.ph=(M.ph+d*D.IDLE_RPS*6.2832)%6.2832;M.heat=D.IDLE_HEAT*(M.calm()?1:1+.35*Math.sin(M.clock*2.1));M.paint();return}
  M.t+=dt;if(W.MMSH)MMSH.step(dt);const u=M.unit();
  if(M.mode===1){if(M.calm()){if(r)r.style.opacity=String(cl(1-M.t/D.CALM_S,0,1));if(M.t>=D.CALM_S)M.end();return}
   M.pose(M.t,o);M.ph=(M.ph-0+dt*o[1]*6.2832)%6.2832;M.heat=o[2];M.place(o[0]);M.paint();const z=q('#mm .m3di'),fc=q('#m3fx');if(r){const lo=q('#mm .m3lo');if(lo&&lo.style)lo.style.setProperty('--p',o[2].toFixed(3));const m=q('#mm');if(o[3]<1&&m)m.style.opacity=o[3].toFixed(3)}
   if(z&&fc&&z.getBoundingClientRect){const a=z.getBoundingClientRect(),b=fc.getBoundingClientRect(),cx=a.left-b.left+a.width/2,ty=a.top-b.top+(C.Y+C.H+M.ex+o[0]*D.DROP)*u;if(M.t>D.SPIN_S*.5&&ty<b.height+60)M.emit(cx,ty,3,0);
    const fy=M.fillY(o[0]);if(fy>0&&fy<D.FILL.H)/* a beomló kő pora */M.emit(cx+(Math.random()-.5)*u*26,a.top-b.top+(D.FILL.Y+fy)*u,2,1);
    while(M.hit<D.ROWS.length&&o[0]>=M.hitAt(M.hit)){for(const e of document.querySelectorAll('#mm .m3b.r'+M.hit))M.shat(e,false,0);const y=a.top-b.top+(D.ROWS[M.hit][0]+D.ROWS[M.hit][1]/2)*u;for(const k of[-1,1]){M.emit(cx+k*u*18,y,14,0);M.emit(cx+k*u*22,y,9,1)}M.snd('hit');M.hap(45);M.hit++}}
   M.fx(dt);if(M.t>=D.RUN_S)M.end();return}
  // visszatérés: ugyanaz a mozgás visszafelé
  const k=1-cl(M.t/D.BACK_S,0,1);M.heat=D.IDLE_HEAT+(1-D.IDLE_HEAT)*k*k;M.ph=(M.ph-dt*(D.MAX_RPS*k)*6.2832+62.832)%6.2832;M.place(k*k*(1.6-.6*k));M.paint();M.fx(dt);if(M.t>=D.BACK_S){M.mode=0;M.t=0;M.s=0;M.place(0);M.fx(1)}}
};
if(typeof document!=='undefined'&&document.addEventListener)document.addEventListener('pointerdown',e=>{if(MMD.mode===1&&MMD.t>.25){e.preventDefault();e.stopPropagation();MMD.end()}},true);
W.MMD=MMD;
})(typeof window!=='undefined'?window:globalThis);
