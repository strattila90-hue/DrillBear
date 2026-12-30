/* Drill Up – v6.10 Dioráma: véletlen időjárás a felszínen. Napsütés (derült ég), eső, vihar
   (szél, sűrű eső, villám és mennydörgés) és havazás (a talajon megmaradó hóréteg) váltja egymást véletlenszerűen;
   egy-egy időjárás DUR másodpercig tart, a váltás TR másodperc alatt átúszik. Csak a felszín fölött látszik (a felszín
   vonaláig), a föld alatt semmi. Az eső a gépről lemossa a sarat (HWX.wet -> js/hd2dmud.js). „Kevesebb mozgás” rendszerbeállításnál nincs
   villanás. Képkockánként nincs foglalás: a csapadék előre lefoglalt Float32Array-ben él. Adatok: THEMEDATA.HWX. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('hd2dweather');
const D=()=>W.THEMEDATA&&W.THEMEDATA.HWX;
const hs=i=>{const v=Math.sin(i*127.1+311.7)*43758.5453;return v-Math.floor(v)};
const cl=(v,a,b)=>v<a?a:v>b?b:v;
const SUN=0,RAIN=1,STORM=2,SNOW=3;
let P=null;// csapadék: x (0..1), y (0..1), sebesség-szorzó, fázis
function pool(n){if(P&&P.length>=n*4)return P;P=new Float32Array(n*4);for(let i=0;i<n;i++){P[i*4]=Math.random();P[i*4+1]=Math.random();P[i*4+2]=.7+.6*Math.random();P[i*4+3]=Math.random()*6.2832}return P}
const H={cur:SUN,nxt:-1,f:0,t:0,fl:0,bx:.5,bs:1,th:-1,snow:0,damp:0,rnd:Math.random,
 // az időjárás erőssége (0..1) a váltást is figyelembe véve
 k(i){return (H.cur===i?1-H.f:0)+(H.nxt===i?H.f:0)},
 // mennyire esik (a sár lemosásához): eső 1, vihar 1,4 -> korlátozva 1
 wet(){return cl(H.k(RAIN)+1.4*H.k(STORM),0,1)},
 kind(){return ['sun','rain','storm','snow'][H.nxt>=0&&H.f>.5?H.nxt:H.cur]},
 /* v8.36 (tulajdonosi döntés): valódi naponta legfeljebb egyszer jön csapadék (eső, vihar vagy hó), egyébként süt a nap. A nap jele: localStorage du_rain */
 day(){const d=new Date();return d.getFullYear()*1e4+(d.getMonth()+1)*100+d.getDate()},
 last:null,seen(){if(H.last===null){H.last=0;try{H.last=+localStorage.getItem('du_rain')||0}catch(e){}}return H.last},
 mark(){H.last=H.day();try{localStorage.setItem('du_rain',String(H.last))}catch(e){}},
 // következő időjárás: csapadék után napsütés; napsütés után csak akkor csapadék (súlyozott véletlennel), ha ma még nem volt
 pick(){const t=D(),w=t.W;if(H.cur!==SUN)return SUN;if(H.seen()===H.day()||H.rnd()>=t.DAY_P)return SUN;H.mark();let s=0;for(let i=0;i<w.length;i++)if(i!==H.cur)s+=w[i];let r=H.rnd()*s;for(let i=0;i<w.length;i++){if(i===H.cur)continue;r-=w[i];if(r<=0)return i}return RAIN},
 set(i){if(i>=0&&i<4){H.cur=i;H.nxt=-1;H.f=0;H.t=0}},
 upd(dt){const t=D();if(!t||!(dt>0)||!Number.isFinite(dt))return;const d=Math.min(dt,t.DT_MAX);
  if(H.t<=0&&H.nxt<0){if(H.t===0&&H.cur===SUN&&!H.st){H.st=1;H.t=t.DUR[0]+(t.DUR[1]-t.DUR[0])*H.rnd();return}const n=H.pick();if(n===H.cur){H.t=t.DUR[0]+(t.DUR[1]-t.DUR[0])*H.rnd();return}H.nxt=n;H.f=0}
  if(H.nxt>=0){H.f+=d/t.TR;if(H.f>=1){H.cur=H.nxt;H.nxt=-1;H.f=0;H.t=t.DUR[0]+(t.DUR[1]-t.DUR[0])*H.rnd()}}else H.t-=d;
  // hó a talajon: havazáskor gyűlik, különben olvad
  H.snow=cl(H.snow+d*(H.k(SNOW)>.5?t.SNOW_UP:-t.SNOW_DN),0,1);
  /* v8.28: a homok nedvessége: esőben gyorsan nő, lassan szárad (render/yardwx.js) */const Q=W.YARDDATA&&YARDDATA.WX;if(Q)H.damp=cl(H.damp+d*(H.wet()>.3?Q.UP:-Q.DN),0,1);
  // villám (viharban), utána késleltetett mennydörgés
  H.fl=Math.max(0,H.fl-d*t.FLASH_DEC);const s=H.k(STORM);if(s>.5&&H.rnd()<t.BOLT_P*d){H.fl=1;H.bx=.1+.8*H.rnd();H.bs=1+Math.floor(H.rnd()*999);H.th=t.THUNDER_D[0]+(t.THUNDER_D[1]-t.THUNDER_D[0])*H.rnd()}
  if(H.th>=0){H.th-=d;if(H.th<0){try{if(W.MX&&MX.noise){MX.noise(220,50,2.4,.22,.7,0);MX.thud(.35,45)}}catch(e){}}}},
 // v8.22: a borultság 0..1 (a napsütés 0, a vihar 1); az égre a render/skybake.js SKB.cast rajzolja
 cast(){const t=D();if(!t||!t.CAST)return 0;const k=t.CAST.K,v=H.k(RAIN)*k[0]+H.k(STORM)*k[1]+H.k(SNOW)*k[2];return Number.isFinite(v)?cl(v,0,1):0},
 /* v7.16: a hósáv takarása 0..1 egy képernyő-x-nél: a nyitott aknák (a felszínről induló függőleges járatok és a felszín közelében fúró gép) fölött
    nincs hó, a szélén lágyan (SNOW_FEATHER_PX) jön vissza; a felszínen dolgozó gép körül letaposott (SNOW_TRAMPLE). Foglalás nélkül: HX előre lefoglalt. */
 HX:new Float32Array(16),hn:0,mx:NaN,mw:0,
 holes(V,t){let n=0;const HX=H.HX,mx=Math.min(t.SNOW_HOLES,HX.length);H.mx=NaN;H.mw=0;
  const K=V.K,ox=Number.isFinite(V.cx)&&Number.isFinite(V.rx)&&K>0?V.cx-V.rx*K:NaN;if(!Number.isFinite(ox)){H.hn=0;return 0}
  try{const tn=typeof S!=='undefined'&&S.tn,w=V.w||0;if(tn)for(let i=0;i<tn.length&&n<mx;i++){const a=tn[i];if(a[0]!==a[2]||Math.min(a[1],a[3])>t.SNOW_HOLE_D||Math.max(a[1],a[3])<=0)continue;const X=a[0]*K+ox;if(X>-40&&X<w+40)HX[n++]=X}
   if(typeof S!=='undefined'&&Number.isFinite(V.ry)&&V.ry>-1&&V.ry<t.SNOW_TRAMPLE_RY){H.mx=V.cx;H.mw=t.SNOW_TRAMPLE_M*K;if(V.ry>.05&&n<mx)HX[n++]=V.cx}}catch(e){}
  H.hn=n;return n},
 cover(px,n,t){let c=1;const HX=H.HX,hw=t.SNOW_HOLE_PX,f=t.SNOW_FEATHER_PX;for(let i=0;i<n;i++){const d=Math.abs(px-HX[i]);if(d<hw+f){const u=d<=hw?0:(d-hw)/f;if(u<c)c=u}}
  if(H.mw>0){const d=Math.abs(px-H.mx);if(d<H.mw){const v=t.SNOW_TRAMPLE+(1-t.SNOW_TRAMPLE)*(d/H.mw)*(d/H.mw);if(v<c)c=v}}return c},
 /* v7.49: a talaj képernyő-magassága (y, képpont) a domboldalon: G[i] az i·GND_DX x-nél; y = Ys − (E(m) − e0)·K, m = rx + (px − cx)/K (mint a drawF domb-vonala).
    gn: a minták száma, 0 = sík talaj (y = Ys mindenütt). gt/gb: a látható talaj legmagasabb és legmélyebb pontja. Foglalás nélkül: G előre lefoglalt. */
 G:new Float32Array(1026),gn:0,gt:0,gb:0,gy0:0,gdx:8,
 ground(V,t){const w=V.w,K=V.K,Ys=V.Ys,G=H.G;H.gn=0;H.gy0=H.gt=H.gb=Ys;
  if(!W.HILL||!(K>0)||!Number.isFinite(V.cx)||!Number.isFinite(V.rx)||!(w>0)||!HILL.vis(V.rx-V.cx/K,V.rx+(w-V.cx)/K))return 0;
  const dx=Math.max(t.GND_DX,w/(G.length-3)),n=Math.ceil(w/dx)+2,e0=Number.isFinite(HILL.e0)?HILL.e0:0;let a=1e9,b=-1e9;
  for(let i=0;i<n;i++){let y=Ys-(HILL.E(V.rx+(i*dx-V.cx)/K)-e0)*K;if(!Number.isFinite(y))y=Ys;G[i]=y;if(y<a)a=y;if(y>b)b=y}
  if(b-a<.5&&Math.abs(a-Ys)<.5)return 0;H.gdx=dx;H.gn=n;H.gt=a;H.gb=b;return n},
 // a talaj y-ja egy képernyő-x-nél (lineáris a minták között, a széleken túl állandó)
 gy(px){const n=H.gn;if(!n||!Number.isFinite(px))return H.gy0;const u=cl(px/H.gdx,0,n-1),i=Math.min(n-2,u|0),G=H.G;return G[i]+(G[i+1]-G[i])*(u-i)},
 // az ég kitöltése a talaj vonaláig (borulat, villanás)
 sky(x,w,yb){if(!H.gn){x.fillRect(0,0,w,yb);return}x.beginPath();x.moveTo(0,0);for(let i=0;i<H.gn;i++)x.lineTo(i*H.gdx,H.G[i]);x.lineTo((H.gn-1)*H.gdx,0);x.closePath();x.fill()},
 // a világ elülső rétegére (index.html 'world.front'): V = {x,w,h,Ys,day,ts}
 draw(V){const t=D();if(!t||!V||!V.x)return;const x=V.x,w=V.w,Ys=V.Ys,day=Number.isFinite(V.day)?cl(V.day,0,1):1;if(!(w>0)||!Number.isFinite(Ys))return;
  if(W.HILL?!HILL.seen(Ys,V.K,4):Ys<=4)return;/* mélyben a domb-vonal számítása sem fut */H.ground(V,t);if(H.gb<=4)return;
  /* yb: a csapadék mélysége (sűrűség), hp: az esés ismétlődési magassága – állandó, hogy a talaj mozgásakor (mászás, süllyedés) a cseppek ne ugráljanak */
  const hp=V.h>0?V.h:H.gb,yb=Math.max(1,Math.min(H.gn?(H.gt+H.gb)/2:Ys,hp)),dn=hp/yb,r=H.k(RAIN),s=H.k(STORM),n=H.k(SNOW),u=H.k(SUN),ts=Number.isFinite(V.ts)?V.ts:0,ga=x.globalAlpha,op=x.globalCompositeOperation,lw=x.lineWidth;
  // borult ég: szürke fátyol a felszín fölött
  const ov=r*t.VEIL[0]+s*t.VEIL[1]+n*t.VEIL[2];if(ov>.005){x.globalAlpha=ov;x.fillStyle=n>r+s?t.VEIL_SNOW:t.VEIL_C;H.sky(x,w,yb)}
  // eső és vihar: ferde csíkok egyetlen útvonalban
  const ri=cl(r+s,0,1);if(ri>.01){const N=Math.floor(t.RAIN_N*cl(r+s*t.STORM_N,0,t.STORM_N)*dn),p=pool(t.POOL),sp=t.RAIN_V*(1+s*.4),wd=t.WIND*(.3+s),L=t.RAIN_L*(1+s*.5),tt=ts/1000;
   x.globalAlpha=t.RAIN_A*ri*(.7+.3*day);x.strokeStyle=t.RAIN_C;x.lineWidth=1;x.beginPath();
   for(let i=0;i<N&&i*4<p.length;i++){const o=i*4,yy=((p[o+1]+tt*sp*p[o+2]/hp)%1)*hp,xx=((p[o]*w+yy*wd)%(w+40))-20;if(yy>H.gy(xx))continue;x.moveTo(xx,yy);x.lineTo(xx-wd*L,yy-L)}x.stroke();
   // fröccsenés a talajon (a lejtőn is, a lejtéssel döntve)
   x.globalAlpha=t.RAIN_A*ri;x.beginPath();for(let i=0;i<t.SPLASH;i++){const q=Math.floor(tt*t.SPLASH_HZ)+i*31,px=hs(q)*w,ph=(tt*t.SPLASH_HZ)%1,rr=1+ph*3;x.moveTo(px-rr,H.gy(px-rr)-ph*2);x.lineTo(px,H.gy(px)-1-ph*3);x.lineTo(px+rr,H.gy(px+rr)-ph*2)}x.stroke()}
  // havazás: lassan hulló, imbolygó pelyhek
  if(n>.01){const N=Math.floor(t.SNOW_N*n*dn),p=pool(t.POOL),tt=ts/1000;x.globalAlpha=t.SNOW_A*n;x.fillStyle=t.SNOW_C;
   for(let i=0;i<N&&i*4<p.length;i++){const o=i*4,yy=((p[o+1]+tt*t.SNOW_V*p[o+2]/hp)%1)*hp,xx=((p[o]*w+Math.sin(tt*t.SNOW_SW+p[o+3])*t.SNOW_AMP)%w+w)%w,z=p[o+2]>1.1?2:1.4;if(yy>H.gy(xx))continue;x.fillRect(xx,yy,z,z)}}
  // hóréteg a talajon
  if(H.snow>.02&&H.gt<(V.h||1e9)&&!(W.SYARD&&SYARD.A>.5)){/* v8.28: az udvaron a hó a festett lapokra sül */const nh=H.holes(V,t);x.globalAlpha=Math.min(1,H.snow*1.4);x.fillStyle=t.SNOW_C;x.beginPath();x.moveTo(0,H.gy(0)+1);for(let px=0;px<=w+8;px+=8)x.lineTo(px,H.gy(px)-H.snow*t.SNOW_H*(.7+.3*Math.sin(px*.07+(V.rx||0)))*H.cover(px,nh,t));if(H.gn)for(let px=w+8;px>0;px-=8)x.lineTo(px,H.gy(px)+1);else x.lineTo(w+8,Ys+1);x.closePath();x.fill()}
  // villám: villanás és cikcakkos csatorna a felhőtől a felszínig
  if(H.fl>.02){const calm=!!(W.NAT&&NAT.reduced&&NAT.reduced());if(!calm){x.globalCompositeOperation='lighter';x.globalAlpha=H.fl*t.FLASH_A;x.fillStyle=t.FLASH_C;H.sky(x,w,yb)}
   if(H.fl>.35){const bx=H.bx*w,seg=t.BOLT_SEG,by=Math.max(0,Math.min(H.gy(bx),hp));x.globalCompositeOperation='lighter';for(let pass=0;pass<2;pass++){x.globalAlpha=(pass?1:.35)*H.fl;x.strokeStyle=t.FLASH_C;x.lineWidth=pass?1.8:6;x.beginPath();x.moveTo(bx,0);
    for(let i=1;i<=seg;i++)x.lineTo(bx+(hs(H.bs*7+i)-.5)*t.BOLT_JIT*(i<seg?1:0),by*i/seg);x.stroke()}}
   x.globalCompositeOperation='source-over'}
  x.globalAlpha=ga;x.globalCompositeOperation=op;x.lineWidth=lw}
};
W.HWX=H;
if(W.on){on('frame',dt=>{try{if(W.THEME&&THEME.hd())H.upd(dt)}catch(e){if(W.DBG)DBG.err='időjárás: '+(e.message||e)}});on('world.front',V=>{try{if(W.THEME&&THEME.hd())H.draw(V)}catch(e){if(W.DBG)DBG.err='időjárás: '+(e.message||e)}})}
})(typeof window!=='undefined'?window:globalThis);
