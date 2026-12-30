/* render/tubes.js – v8.37: a telefonos műszerek a játékkép szélén (TUB, tulajdonosi döntés). Bal oldalt a nyomás és a hő, jobb oldalt a raktár és a fúrófej
   egy-egy közös, középen osztott csőben; felül a fekvő gázpalack (koppintásra leereszt). A csőre koppintva a régi, élő képes kettős óra nyílik meg nagyban (DIAL).
   A keret, az üveg és a folyadék egyszer sül; képkockánként csak a változott cső rajzolódik, foglalás nélkül. Az értékek a CDK.insData-ból jönnek.
   Számok: data/tubes.js, szabályok: core/gfx/tubes.js, kinézet: ui/screens/tubes.css. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('tubes');
const D=W.TUBD,C=W.TUBC,TAU=Math.PI*2,$=id=>document.getElementById(id),L=(p)=>W.I18N&&I18N.lang!=='hu'?p[1]:p[0],NO={t:'–',s:0};
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.round(w));c.height=Math.max(1,Math.round(h));return c};
const rr=(x,a,b,w,h,r)=>{x.beginPath();if(x.roundRect)x.roundRect(a,b,w,h,r);else x.rect(a,b,w,h)};
const lin=(x,a,b,c,d,s)=>{const g=x.createLinearGradient(a,b,c,d);for(let i=0;i<s.length;i++)g.addColorStop(i/(s.length-1),s[i]);return g};
const BRS=['#5a3a14','#f0cf8d','#b28a4d','#6b4a20','#2a1906'];
/* ---- sütés ---- */
// a cső üres háttere, a két folyadékcsík (alap, veszély) és a fedőréteg; w×h CSS képpont, z a képpontsűrűség
function bake(w,h,z,ka,kb,ra,rb,sq){const R=sq?[w/2,w/2,5,5]:w/2,Rm=sq?[w/2-D.RIM,w/2-D.RIM,3,3]:w/2-D.RIM,m=D.RIM,iw=w-2*m,ih=h-2*m,hw=(iw-D.SPINE)/2,a=mk(w*z,h*z),f=mk(w*z,h*z),s=[];let x=a.getContext('2d');if(!x)return null;x.scale(z,z);
 x.fillStyle='#1c1108';rr(x,0,0,w,h,R);x.fill();x.fillStyle=lin(x,0,0,w,0,BRS);rr(x,.8,.8,w-1.6,h-1.6,R);x.fill();x.fillStyle='#0b0f0d';rr(x,m,m,iw,ih,Rm);x.fill();
 for(let i=0;i<2;i++){const c=mk(hw*2*z,ih*z),q=c.getContext('2d');q.scale(z,z);for(let b=0;b<2;b++){q.fillStyle=lin(q,b*hw,0,b*hw+hw,0,b?D.BAD:D.COL[i?kb:ka]);q.fillRect(b*hw,0,hw,ih)}s.push(c)}
 // fedőréteg: osztás, piros sáv, középső rézléc, üvegfény, a keret belső árnyéka
 x=f.getContext('2d');x.scale(z,z);x.save();rr(x,m,m,iw,ih,Rm);x.clip();
 for(let i=0;i<2;i++){const red=(i?rb:ra)||1,X=i?w-m:m,u=i?-1:1;x.fillStyle='rgba(255,70,45,.75)';x.fillRect(i?X-2:X,m,2,ih*(1-red));for(let k=1;k<D.TICKS;k++){const v=k/D.TICKS,y=m+ih*(1-v),l=k%5?4:8;x.fillStyle=v>=red?'#ff6a4c':'rgba(233,220,192,.8)';x.fillRect(u>0?X:X-l,y-.6,l,1.2)}}
 x.fillStyle='rgba(0,0,0,.6)';x.fillRect(w/2-D.SPINE/2-1,m,D.SPINE+2,ih);x.fillStyle=lin(x,0,m,0,h-m,['#e3c58c','#b28a4d','#7a5626']);x.fillRect(w/2-D.SPINE/2,m,D.SPINE,ih);
 for(let i=0;i<2;i++){const X=i?w/2+D.SPINE/2:m;x.fillStyle=lin(x,X,0,X+hw,0,['rgba(255,255,255,.02)','rgba(255,255,255,.2)','rgba(255,255,255,.02)']);x.fillRect(X+hw*.42,m,hw*.3,ih)}
 x.strokeStyle='rgba(0,0,0,.75)';x.lineWidth=2.4;rr(x,m,m,iw,ih,Rm);x.stroke();x.restore();return{w,h,z,m,hw,ih,R:Rm,a,f,s}}
function bakeB(z){const B=D.BOT,w=B.W,h=B.H,c=mk(w*z,h*z),x=c.getContext('2d');if(!x)return null;x.scale(z,z);const y0=4,y1=h-4,my=h/2;
 x.beginPath();x.moveTo(14,y0);x.lineTo(142,y0);x.quadraticCurveTo(158,y0,163,my-4);x.lineTo(170,my-4);x.lineTo(170,my+4);x.lineTo(163,my+4);x.quadraticCurveTo(158,y1,142,y1);x.lineTo(14,y1);x.quadraticCurveTo(3,y1,3,my);x.quadraticCurveTo(3,y0,14,y0);x.closePath();
 x.fillStyle=lin(x,0,y0,0,y1,['#565d63','#dfe6ea','#8f9aa3','#4b555e','#1c2126']);x.fill();x.save();x.clip();if(W.DPLR)DPLR.soil(x,0,0,w,h,.6);x.restore();x.strokeStyle='#0d0b09';x.lineWidth=1.5;x.stroke();
 for(const X of[20,136]){x.fillStyle=lin(x,0,3,0,h-3,BRS);x.fillRect(X,3.5,7,h-7);x.strokeStyle='#2a1906';x.lineWidth=1;x.strokeRect(X,3.5,7,h-7)}
 x.fillStyle=lin(x,0,my-6,0,my+6,BRS);x.fillRect(168,my-6,8,12);x.strokeRect(168,my-6,8,12);
 x.fillStyle='#0b0f0d';rr(x,B.X-1.5,B.Y-1.5,B.L+3,B.D+3,B.D/2+1.5);x.fill();x.strokeStyle='#c08a3e';x.lineWidth=1.6;x.stroke();
 const g=mk(B.L*z,B.D*3*z),q=g.getContext('2d');q.scale(z,z);for(let i=0;i<3;i++){q.fillStyle=lin(q,0,i*B.D,0,(i+1)*B.D,D.GAS[i]);rr(q,0,i*B.D,B.L,B.D,B.D/2);q.fill()}return{z,c,g}}
/* ---- a csövek állapota ---- */
const T=[0,1].map(i=>({i,k:D.PAIR[i],v:[NaN,NaN],p:[-1,-1],b:[0,0],sp:null,cv:null})),BT={sp:null,cv:null,q:-1,rot:0};
const reduced=()=>!!(W.NAT&&NAT.reduced&&NAT.reduced());
let box=null,ac=9,def=null;
const get=k=>{if(!def||!def[k]){def={};const A=W.GAU?GAU.DEF:[];for(let i=0;i<A.length;i++)def[A[i].k]=A[i]}return def[k]};
const val=k=>{const d=get(k);let v=0;try{v=d?d.v():0}catch(e){}return v};
const lab=k=>`<span class="tbV" id="tbV_${k}"><small>${L(D.LAB[k])}</small><b>–</b></span>`;
const BTN=i=>!!(i?W.DEP&&DEP.compress:W.GTK),ICO=['M9 21v-6h6v6M12 15v-3M6 12h12M12 9V2M8.6 5.4 12 2l3.4 3.4M6 8.5 3 5.5M18 8.5l3-3','M4 3h16M12 3v6M8.8 6.4 12 9.6l3.2-3.2M5 13h14v7H5zM5 16.5h14'];
const TUB={on:false,open:-1,go:0/* a prés még ennyi ideig dolgozik, mp */,T,
 // csöves elrendezés-e; a html.tub osztály rejti el a pult óráit (ui/screens/tubes.css)
 fit(){const o=!(W.DESK&&DESK.wide)&&C.on(W.innerWidth||0,W.innerHeight||0),ch=o!==TUB.on;TUB.on=o;const e=document.documentElement;if(e&&e.classList&&e.classList.toggle)e.classList.toggle('tub',o);if(ch&&!o)TUB.close();return o},
 // a jelek helye: a csövek között (a „?” jel, a napi rengés és a telér nyila)
 keep(x,w,r){return TUB.on?C.keep(x,w,r):x},
 ins(){return TUB.on?D.INSET:0},
 /* v8.37 (tulajdonosi döntés): a csövek alján egy-egy alacsony gomb, bármikor nyomható: balra a nyomáscsökkentés (GTK.tap), jobbra a raktár tömörítése (DEP.compress) */
 btn(i){const k=i?'press':'vent';return`<button type="button" class="du-ctl tuV" id="${i?'tuP':'tuV'}" aria-label="${i?L(D.LAB.press):W.I18N&&I18N.lang!=='hu'?'Pressure relief':'Nyomáscsökkentés'}"><i><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICO[i]}"/></svg></i></button><span class="tbN">${L(D.LAB[k])}</span>`},
 html(){let h='';for(let i=0;i<2;i++){const k=D.PAIR[i];h+=`<div class="tbT tb${i?'R':'L'}" id="tb${i}"><button type="button" class="du-ctl tbO" aria-label="${L(D.LAB[k[0]])} · ${L(D.LAB[k[1]])}"><canvas></canvas></button>${BTN(i)?TUB.btn(i):''}${lab(k[0])}${lab(k[1])}</div>`}
  return h+(W.GTK?`<button type="button" class="du-ctl tbG" id="tbG" aria-label="${W.I18N&&I18N.lang!=='hu'?'Blow off the gas tank':'Gáztartály lefúvatása'}"><canvas></canvas><b id="tbGV"></b></button>`:'')},
 // a játéktér újraépülhet: ilyenkor a műszerek is újra a helyükre kerülnek
 mount(){const st=$('stage');if(!st||!st.appendChild||!st.querySelector)return false;const lg=W.I18N?I18N.lang:'hu';if(box&&box.parentNode===st&&box.isConnected&&box._l===lg)return true;if(box&&box.remove)box.remove();
  box=document.createElement('div');box.id='tub';box._l=lg;box.innerHTML=TUB.html();box.addEventListener('pointerdown',e=>e.stopPropagation());box.addEventListener('click',TUB.tap);st.appendChild(box);
  for(let i=0;i<2;i++){const t=T[i],b=$('tb'+i);t.cv=b&&b.querySelector('canvas');t.p[0]=t.p[1]=-1}const g=$('tbG');BT.cv=g&&g.firstElementChild;BT.q=-1;TUB.open=-1;return true},
 tap(e){const t=e.target&&e.target.closest?e.target:null;if(!t)return;e.stopPropagation();if(t.closest('#tbG,#tuV')){GTK.tap();return}if(t.closest('#tuP')){if(DEP.compress()){TUB.go=D.PRESS_S;ac=9}return}if(t.closest('.xb')){TUB.close();return}
  const c=t.closest('#tbCv');if(c){const d=get(CDK.gSide(c,e.clientX));if(d&&d.tap){TUB.close();try{d.tap()}catch(_){}}return}
  const b=t.closest('.tbT');if(b){const i=b.id==='tb1'?1:0;if(TUB.open===i)TUB.close();else TUB.show(i)}},
 // a nagy, élő képes óra
 show(i){TUB.close();if(!box)return;const k=D.PAIR[i],a=get(k[0]),b=get(k[1]);if(!a||!b)return;const p=document.createElement('div');p.id='tbC';p.innerHTML=`<button type="button" class="du-btn du-btn--secondary du-btn--icon xb" aria-label="${W.I18N&&I18N.lang!=='hu'?'Close':'Bezár'}">{i:close}</button><canvas id="tbCv" data-k="${k[0]}" data-b="${k[1]}"></canvas>`;box.appendChild(p);TUB.open=i;try{if(W.FEEL)FEEL.hap(8)}catch(e){}},
 close(){const p=typeof document!=='undefined'&&$('tbC');TUB.open=-1;if(p&&p.remove){p.remove();return true}return false},
 // egy cső: csak akkor rajzol, ha a szint vagy a veszélyfok változott
 tube(t,I,dt,force){const cv=t.cv;if(!cv)return;const ka=t.k[0],kb=t.k[1],oa=I[ka]||NO,ob=I[kb]||NO,a=C.ease(t.v[0],val(ka),dt),b=C.ease(t.v[1],val(kb),dt),sa=oa.s>=2?1:0,sb=ob.s>=2?1:0;t.v[0]=a;t.v[1]=b;
  if(!force&&t.sp&&a===t.p[0]&&b===t.p[1]&&sa===t.b[0]&&sb===t.b[1])return;
  const w=cv.offsetWidth,h=cv.offsetHeight,z=Math.min(D.SS_MAX,Math.max(1,W.devicePixelRatio||1));if(!(w>12&&h>40))return;let s=t.sp;
  if(!s||s.w!==w||s.h!==h||s.z!==z){const da=get(ka),db=get(kb);s=t.sp=bake(w,h,z,ka,kb,da&&da.red,db&&db.red,BTN(t.i))}if(!s)return;if(cv.width!==s.a.width||cv.height!==s.a.height){cv.width=s.a.width;cv.height=s.a.height}
  t.p[0]=a;t.p[1]=b;t.b[0]=sa;t.b[1]=sb;const x=cv.getContext('2d');x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,cv.width,cv.height);x.drawImage(s.a,0,0);x.setTransform(z,0,0,z,0,0);
  x.save();rr(x,s.m,s.m,w-2*s.m,s.ih,s.R);x.clip();for(let i=0;i<2;i++){const v=i?b:a,H=s.ih*v,q=s.s[i],X=i?w/2+D.SPINE/2:s.m;if(!(H*z>=1))continue;x.drawImage(q,(i?sb:sa)*q.width/2,q.height-H*z,q.width/2,H*z,X,s.m+s.ih-H,s.hw,H);x.fillStyle='rgba(255,255,255,.65)';x.fillRect(X,s.m+s.ih-H,s.hw,1.4)}x.restore();
  x.setTransform(1,0,0,1,0,0);x.drawImage(s.f,0,0)},
 bottle(dt,force){const cv=BT.cv;if(!cv||!W.GTK||!GTK.live())return;const v=C.lvl(GTK.v()),st=GTK.stage(),on=GTK.on;if(on&&!reduced())BT.rot+=dt*D.BOT.SPIN;const q=Math.round(v*300)*4+st;if(!force&&!on&&q===BT.q)return;BT.q=on?-1:q;
  const z=Math.min(D.SS_MAX,Math.max(1,W.devicePixelRatio||1)),B=D.BOT;if(!BT.sp||BT.sp.z!==z)BT.sp=bakeB(z);const s=BT.sp;if(!s)return;if(cv.width!==s.c.width||cv.height!==s.c.height){cv.width=s.c.width;cv.height=s.c.height}
  const x=cv.getContext('2d');x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,cv.width,cv.height);x.drawImage(s.c,0,0);x.setTransform(z,0,0,z,0,0);const w=B.L*v;
  if(w>=1){x.save();rr(x,B.X,B.Y,B.L,B.D,B.D/2);x.clip();x.drawImage(s.g,0,st*B.D*z,Math.max(1,w*z),B.D*z,B.X,B.Y,w,B.D);x.restore()}
  // a piros kézikerék élből; nyitáskor forog
  const h=B.H-4,k=.55+.45*Math.abs(Math.cos(BT.rot));x.fillStyle='#4a120c';rr(x,177,2+h*(1-k)/2,9,h*k,4);x.fill();x.fillStyle='#d23a22';rr(x,178,3+h*(1-k)/2,7,h*k-2,3);x.fill();x.fillStyle='#ff9a86';x.fillRect(180,5+h*(1-k)/2,1.6,Math.max(1,h*k-7))},
 card(I,dt){const c=$('tbCv');if(!c||!W.DIAL)return;const t=T[TUB.open],a=t&&get(t.k[0]),b=t&&get(t.k[1]);if(!a||!b)return;DIAL.draw(c,a,b,t.v[0],t.v[1],I[t.k[0]]||NO,I[t.k[1]]||NO,false,dt)},
 text(I){for(let i=0;i<2;i++)for(let j=0;j<2;j++){const k=T[i].k[j],e=$('tbV_'+k),o=I[k]||NO;if(!e)continue;CDK.set(e,'c','tbV s'+o.s,'className');CDK.set(e.lastChild,'t',k==='pres'&&o.n?o.n+' '+o.u/* rövidebb, 3 jegy */:o.m||o.t)}
  for(let i=0;i<2;i++){const o=Math.max((I[T[i].k[0]]||NO).s,(I[T[i].k[1]]||NO).s);CDK.set($('tb'+i),'b','tbT tb'+(i?'R':'L')+(o>=2?' bad':''),'className')}
  const q=$('tuV');if(q&&W.GTK)CDK.set(q,'p','du-ctl tuV'+(GTK.on?' go':'')+(W.NTF?NTF.cls(GTK.stage()===2&&!GTK.on):''),'className');
  const c=$('tuP');if(c){const f=DEP.fresh()>D.FRESH_KG;CDK.set(c,'p','du-ctl tuV tuP'+(TUB.go>0?' go':f?'':' off')+(W.NTF?NTF.cls(f&&(I.cargo||NO).s===2):''),'className')}
  const g=$('tbG');if(g&&W.GTK){const s=GTK.stage();CDK.set(g,'g','du-ctl tbG'+(s===2?' full':'')+(W.NTF?NTF.cls(s===2&&!GTK.on):''),'className');CDK.set($('tbGV'),'t',s===2&&!GTK.on?GTK.word():L(D.LAB.gas)+' '+GTK.bar())}},
 // ~30 képkocka/mp, a CDK.gauges hívja (js/drillui.js)
 frame(dt,force){if(!TUB.on||!TUB.mount())return;const I=CDK._I||CDK.insData();TUB.tube(T[0],I,dt,force);TUB.tube(T[1],I,dt,force);TUB.bottle(dt,force);if(TUB.open>=0)TUB.card(I,dt);if(TUB.go>0)TUB.go-=dt;ac+=dt;if(ac<.25)return;ac=0;TUB.text(I);
  // méretváltás (elfordítás, a pult magassága): a következő képkocka újraméri
  for(let i=0;i<2;i++){const t=T[i],s=t.sp;if(s&&t.cv&&(t.cv.offsetWidth!==s.w||t.cv.offsetHeight!==s.h))t.p[0]=-1}}
};
W.TUB=TUB;
if(typeof document!=='undefined'&&document.documentElement){TUB.fit();if(W.addEventListener)W.addEventListener('resize',()=>{try{TUB.fit()}catch(e){}})}
})(typeof window!=='undefined'?window:globalThis);
