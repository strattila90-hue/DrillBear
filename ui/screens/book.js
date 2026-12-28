/* DrillBear™ – a könyv a játékban (v7.42): szöveg nélküli történet. A Tudás fül tetején egy képkártya nyitja.
   Az utolsó lap addig rajzolódik ki, ameddig a gép már lejutott; minden réteghez egy megelevenedő metszet tartozik (data/book.js).
   Koppintás a rétegre: a metszete; koppintás a képre: a következő. A középpontot elérve a mag felizzik, és lejátssza a zárófilmet.
   Mentés: S.bk = a lapon legutóbb látott mélység (m); ebből tudja, mi új. A rajz: render/bookdesk.js, render/bookpage.js, a könyv kinyílása: render/bookopen.js, stílus: ui/screens/book.css. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('book');
const D=W.BOOKD,F=W.FTL,P=W.PAGE,K=W.DESK2,O=W.OPENBK,TAU=Math.PI*2,END=6371e3-50,STEP=1/30;
const err=e=>{try{DBG.err='könyv: '+(e&&e.message||e)}catch(_){}};
const num=v=>typeof v==='number'&&isFinite(v)&&v>0?v:0;
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const name=i=>{const n=LY[i][0];try{return W.I18N&&I18N.lang!=='hu'?I18N.tr(n):n}catch(e){return n}};
// hang: a film papír- és ceruzazöreje a játék hangerejével
const snd=(n,x,d,v)=>{try{const vol=S.set.vol;if(!AC||AC.state!=='running'||!(vol>0)||!W.FINST)return;const g=AC.createGain();g.gain.value=vol/100*1.5;g.connect(AC.destination);FINST.I[n](AC,g,AC.currentTime+.02,x,d,v);setTimeout(()=>{try{g.disconnect()}catch(e){}},(d+(FINST.TAIL[n]||1)+.6)*1e3)}catch(e){}};
// ---- egy könyvnézet: a teljes képernyős és a kártyán lévő kicsi is ilyen ----
const mkv=(cv,top,side)=>{const w=cv.clientWidth,h=cv.clientHeight;if(!(w>20&&h>20))return null;const dp=Math.min(2,W.devicePixelRatio||1);cv.width=Math.round(w*dp);cv.height=Math.round(h*dp);const L=K.lay(w,h,top,side);return{cv,q:cv.getContext('2d'),w,h,dp,L,A:null,B:null,E:mk(1,1),fr:0,to:0,u:1,len:1,sel:0,old:-1,fd:1,et:0,dep:0,gl:0,O:null,op:0}};
// a mozdulatlan rész: asztal, könyv, a szelet d mélységig; bk: asztal nélkül, átlátszó háttérrel (a nyitáshoz)
const still=(V,d,bk)=>{const c=mk(V.cv.width,V.cv.height),q=c.getContext('2d');q.setTransform(V.dp,0,0,V.dp,0,0);if(!bk)K.wood(q,V.w,V.h);K.book(q,V.L);K.frame(q,V.L);P.draw(q,V.L.g,d);return c};
// a lap kirajzolása fr mélységtől to mélységig (m); u: 0–1
const go=(V,fr,to)=>{V.fr=fr;V.to=to;V.B=still(V,to);const n=P.count(to)-P.count(fr),m=Math.abs(P.rad(fr)-P.rad(to));if(m<.006){V.A=null;V.u=1;return}V.A=still(V,fr);V.u=0;V.len=Math.min(8,1.1+m*3+n*.55)};
const engrave=(V,i,a,res)=>{if(!(a>0))return;const id=D.LEG[i],w=D.WIN[id],n=w[1]-w[0],G=W.FSTG,e=V.L.e,p=V.et*w[2],t=w[0]===0?p%n:w[0]+n*(.5-.5*Math.cos(p*Math.PI/n)),q=V.q,c=G.calm,r=G.res;if(!G.gl)G.art();G.calm=true;G.res=res;G.begin(V.E,t,Math.round(e[2]),Math.round(e[3]));FSC[id](t,9);G.vign(.3);G.calm=c;G.res=r;q.globalAlpha=a;q.imageSmoothingEnabled=false;q.drawImage(V.E,e[0],e[1],e[2],e[3]);q.imageSmoothingEnabled=true;q.globalAlpha=1};
// lágy, melegfényű folt
const glow=(q,x,y,r,a)=>{if(a<=0)return;const g=W.FSTG.gl;if(!g)return;q.globalCompositeOperation='lighter';q.globalAlpha=Math.min(1,a);q.drawImage(g[0],x-r,y-r,r*2,r*2);q.globalAlpha=1;q.globalCompositeOperation='source-over'};
// a lap mozgó részei: metszet, mutató kéz, gép, ceruza, izzás
const live=(V,t,res)=>{const q=V.q,L=V.L,g=L.g,w=V.w,h=V.h,r1=P.rad(V.to),dr=V.u<1&&V.A,r=dr?P.rad(V.fr)+(r1-P.rad(V.fr))*V.u:r1;
 if(V.fd<0)engrave(V,V.old,-V.fd,res);else engrave(V,V.sel,V.fd,res);
 // a kiválasztott réteg jele: kis mutató kéz a lap szélén, mint a régi könyvekben
 const core=V.sel>=P.CORE,rm=(P.RK[V.sel]+Math.max(P.RK[V.sel+1],Math.min(r,P.RK[V.sel])))/2,ma=core?-Math.PI/2:-g.a-.03,mr=core?P.RK[P.CORE]:rm;if(core){q.strokeStyle=D.INK;q.lineWidth=2.6*g.k;q.beginPath();q.arc(g.cx,g.cy,P.RK[V.sel]*g.R,0,TAU);q.stroke()}K.hand(q,g.cx+Math.sin(ma)*mr*g.R-(core?7*g.k:0),g.cy-Math.cos(ma)*mr*g.R,core?0:ma,g.k);
 const y=g.cy-(dr?r:P.rad(V.dep))*g.R;P.rig(q,g.cx,y,.66*g.k);
 // a ceruza a lap széle felől érkezik
 if(dr&&!V.O){const am=r>P.RK[P.CORE]?g.a:Math.PI*.5,a=Math.sin(t*7.3)*am*.86,o=1-F.ss(V.u*V.len,0,.45),X=g.cx+Math.sin(a)*r*g.R+o*L.pw*.8,Y=g.cy-Math.cos(a)*r*g.R+o*L.pw*.3;K.pencil(q,X,Y+Math.sin(t*31)*1.2,Math.max(.55,L.pw/390))}
 // kész a lap: a mag a szív ütemére izzik
 if(V.to>=END&&V.u>=1){const b=Math.pow(.5+.5*Math.sin(t*2.6),3);glow(q,g.cx,g.cy,g.R*(.2+.03*b),.34+.3*b)}if(V.gl>0){const z=V.gl*V.gl;glow(q,g.cx,g.cy,Math.max(w,h)*(.12+1.3*z),V.gl*1.4);glow(q,g.cx,g.cy,Math.max(w,h)*z,z);q.fillStyle='#fff6dc';q.globalAlpha=Math.max(0,z*1.5-.5);q.fillRect(0,0,w,h);q.globalAlpha=1}};
const paint=(V,t,res)=>{const q=V.q,L=V.L,g=L.g,w=V.w,h=V.h;if(V.O){O.draw(V,V.O,V.op,live,t,res);return}q.setTransform(V.dp,0,0,V.dp,0,0);
 if(V.u<1&&V.A){const a=P.rad(V.fr),r=a+(P.rad(V.to)-a)*V.u;q.drawImage(V.A,0,0,w,h);q.save();q.beginPath();q.rect(L.m[0]-40,L.m[1]-20,L.m[2]+80,L.m[3]+40);q.arc(g.cx,g.cy,Math.max(.01,r*g.R),0,TAU);q.clip('evenodd');q.drawImage(V.B,0,0,w,h);q.restore()}else q.drawImage(V.B,0,0,w,h);live(V,t,res)};
const BOOK={on:false,el:null,V:null,M:null,t:0,ac:0,ss:0,cn:-1,last:null,END,
 max(){try{return num(S.max)}catch(e){return 0}},seen(){try{return num(S.bk)}catch(e){return 0}},dep(){try{return Math.min(num(S.depth),BOOK.max())}catch(e){return 0}},
 // van-e a lapon új réteg (az egyetlen jelzés: egy pont a Tudás fülön)
 news(){return P.count(BOOK.max())>P.count(BOOK.seen())},
 card(){BOOK.M=null;return`<button type="button" class="du-btn du-tile bookC${BOOK.news()?' ntf':''}" onclick="BOOK.open()" aria-label="Könyv"><canvas id="bookMini" aria-hidden="true"></canvas>${BOOK.news()?'<span class="ok nw">{i:dot}</span>':''}</button>`},
 open(){if(BOOK.on||typeof document==='undefined'||!document.body)return false;try{aInit()}catch(e){}const el=document.createElement('div');el.id='bookOv';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label','Könyv');
  el.innerHTML='<canvas id="bookCv" tabindex="0" role="slider" aria-label="Réteg" aria-valuemin="1"></canvas><button type="button" class="du-btn du-btn--secondary du-btn--icon du-btn--compact bookF" aria-label="Bevezető animáció újra">{i:film}</button><button type="button" class="du-btn du-btn--secondary du-btn--icon du-btn--compact bookX" aria-label="Bezárás">{i:close}</button>';
  try{BOOK.last=document.activeElement}catch(e){}document.body.appendChild(el);BOOK.el=el;BOOK.on=true;const cv=el.querySelector('canvas');
  el.querySelector('.bookX').addEventListener('click',()=>BOOK.close());el.querySelector('.bookF').addEventListener('click',()=>{if(W.INTRO)INTRO.start()});cv.addEventListener('click',BOOK.tap);
  if(!BOOK.size(BOOK.seen())){BOOK.close();return false}BOOK.unfold();try{S.bk=Math.max(BOOK.seen(),BOOK.max())}catch(e){}BOOK.dot();try{cv.focus({preventScroll:true})}catch(e){}return true},
 // csukva kerül elénk, és kinyílik; „kevesebb mozgás” beállításnál rögtön nyitva van
 unfold(){const V=BOOK.V;if(W.NAT&&NAT.reduced&&NAT.reduced()){snd('pag',0,.5,.9);return}try{V.O=O.make(V,still(V,V.A?V.fr:V.to,true));V.op=0;V.fd=0;O.draw(V,V.O,0,live,BOOK.t,112)}catch(e){V.O=null;V.fd=1;err(e)}},
 close(){if(!BOOK.on)return;BOOK.on=false;const el=BOOK.el;BOOK.el=BOOK.V=null;if(el){el.classList.add('out');setTimeout(()=>{try{el.remove()}catch(e){}if(!BOOK.on&&!BOOK.M&&!(W.INTRO&&(INTRO.on||INTRO.pr)))W.FSTG.free()},260)}snd('pag',0,.35,.6);
  BOOK.M=null;try{const b=document.querySelector('.bookC'),o=b&&b.querySelector('.ok');if(o)o.remove();if(b)b.classList.remove('ntf');const l=BOOK.last;if(l&&l.focus&&document.contains(l))l.focus({preventScroll:true})}catch(e){}BOOK.last=null},
 // méret (nyitáskor, elforgatáskor): a gombok alatti/melletti helyre
 size(fr){const cv=BOOK.el.querySelector('canvas'),x=BOOK.el.querySelector('.bookX'),f=BOOK.el.querySelector('.bookF'),w=cv.clientWidth,o=BOOK.V,V=mkv(cv,x.offsetTop+x.offsetHeight+14,Math.max(w-x.offsetLeft,f.offsetLeft+f.offsetWidth)+12);if(!V)return false;const to=BOOK.max();V.dep=BOOK.dep();go(V,Math.min(fr,to),to);V.sel=o?o.sel:P.count(V.u<1?V.fr:to)-1;if(V.sel>=P.N)V.sel=P.N-1;BOOK.V=V;BOOK.aria();return true},
 aria(){const V=BOOK.V,cv=V&&V.cv;if(!cv)return;cv.setAttribute('aria-valuemax',String(Math.min(P.N,P.count(V.to))));cv.setAttribute('aria-valuenow',String(V.sel+1));cv.setAttribute('aria-valuetext',name(V.sel))},
 pick(i,quiet){const V=BOOK.V;if(!V||i===V.sel||i<0||i>=Math.min(P.N,P.count(V.to)))return false;V.old=V.fd<0?V.old:V.sel;V.fd=V.fd<0?V.fd:-Math.max(.05,V.fd);V.sel=i;if(!quiet)snd('pag',0,.32,.55);BOOK.aria();return true},
 tap(e){const V=BOOK.V;if(!V||V.gl>0)return;if(V.O){V.O=null;return}const r=V.cv.getBoundingClientRect(),x=(e.clientX-r.left)*V.w/Math.max(1,r.width),y=(e.clientY-r.top)*V.h/Math.max(1,r.height),b=V.L.e,n=Math.min(P.N,P.count(V.to));if(V.u<1){V.u=1;V.A=null;BOOK.pick(n-1,true);BOOK.done();return}
  if(x>b[0]&&x<b[0]+b[2]&&y>b[1]&&y<b[1]+b[3]){BOOK.pick((V.sel+1)%n);return}const i=P.hit(V.L.g,x,y);if(i===P.N-1&&V.to>=END){BOOK.light();return}if(i>=0)BOOK.pick(i)},
 key(e){if(!BOOK.on||(W.INTRO&&INTRO.on))return;const k=e.key,V=BOOK.V;if(k==='Escape'){e.preventDefault();e.stopPropagation();BOOK.close();return}if(k==='Tab')return;if(V&&V.O)V.O=null;const d=k==='ArrowDown'||k==='ArrowRight'?1:k==='ArrowUp'||k==='ArrowLeft'?-1:0,on=e.target===(V&&V.cv);if(d){e.preventDefault();BOOK.pick(V.sel+d)}else if(on&&(k==='Enter'||k===' ')){e.preventDefault();if(V.to>=END&&V.sel===P.N-1)BOOK.light()}else if(!on&&(k==='Enter'||k===' '))return;e.stopPropagation()},
 // a mag fénye elönti a lapot, és indul a zárófilm
 // aki már feljutott a túloldalra, a teljes zárófilmet kapja; a középpontnál csak az elejét
 film(){try{return S.ct?'fin':'mid'}catch(e){return'mid'}},
 light(){const V=BOOK.V;if(!V||V.gl>0||!W.INTRO||!W.FILM.FIN)return;V.gl=.01;try{const P=BOOK.film()==='fin'?FILM.FIN:FILM.MID;W.FSTG.load().then(ok=>ok&&W.FSTG.more(P));FSCORE.use(P);FSCORE.prep(typeof AC!=='undefined'&&AC||null)}catch(e){err(e)}snd('ris',60,1.5,.5)},
 fin(){const V=BOOK.V;if(V)V.gl=0},
 done(){const V=BOOK.V;V.dep=BOOK.dep();if(V.to>=END&&V.fr<END)BOOK.light()},
 dot(){try{if(typeof nav==='function')nav()}catch(e){}},
 // nyitás előtt, a csukott könyv alatt készül el minden, ami később megakasztaná: a takart képek és a Föld-metszet egyszeri számításai
 step(s){const V=BOOK.V;BOOK.t+=s;V.et+=s;if(V.O){if(!O.warm(V,V.O)){if(V.O.n===1&&P.count(V.to)>D.LEG.indexOf('earth'))FSC.warm();O.draw(V,V.O,0,live,BOOK.t,112);return}const a=V.op,b=V.op=a+s;for(const e of O.SND)if(a<=e[0]&&b>e[0])snd(e[1],e[2],e[3],e[4]);if(b>=O.DUR)V.O=null;if(b>O.SHOW&&!V.L.land)V.fd=Math.min(1,V.fd+s*2.6);paint(V,BOOK.t,112);return}
  if(V.fd<1)V.fd=V.fd<0?Math.min(.001,V.fd+s*4.5):Math.min(1,V.fd+s*2.6);
  if(V.u<1){V.u=Math.min(1,V.u+s/V.len);const r=P.rad(V.fr)+(P.rad(V.to)-P.rad(V.fr))*V.u;let i=0;while(i<P.N-1&&r<=P.RK[i+1]+1e-6)i++;BOOK.pick(i,true);BOOK.ss-=s;if(BOOK.ss<=0){BOOK.ss=.42;snd('scr',17+Math.sin(BOOK.t*9)*4,.3,.5)}if(V.u>=1){V.A=null;BOOK.done()}}
  else{V.dep+=(BOOK.dep()-V.dep)*Math.min(1,s*3);if(V.gl>0){V.gl+=s/1.7;if(V.gl>=1){V.gl=0;INTRO.start(BOOK.film());return}}
   // fúrás közben nyitva hagyott könyv: a rajz követi a gépet
   const m=BOOK.max();if(m>V.to&&P.rad(V.to)-P.rad(m)>.008){go(V,V.to,m);try{S.bk=m}catch(e){}BOOK.aria()}}
  paint(V,BOOK.t,112)},
 // a kártya kicsi könyve: csak a Tudás fülön, ritkább képpel; új réteget még nem mutat, azt a nyitás rajzolja ki
 mini(s){const cv=document.getElementById('bookMini');if(!cv){BOOK.M=null;return}let V=BOOK.M;if(!V||V.cv!==cv||V.w!==cv.clientWidth){V=mkv(cv,0,10);if(!V)return;const d=BOOK.news()?BOOK.seen():BOOK.max();go(V,d,d);V.sel=Math.min(P.N,P.count(d))-1;V.dep=Math.min(BOOK.dep(),d);BOOK.M=V}const r=cv.getBoundingClientRect();if(r.bottom<0||r.top>W.innerHeight)return;V.et+=s;paint(V,V.et,74)},
 frame(dt){const n=P.count(BOOK.max());if(n!==BOOK.cn){if(BOOK.cn>0&&n>BOOK.cn)BOOK.dot();BOOK.cn=n}if(typeof tab==='undefined'||(!BOOK.on&&tab!==4))return;BOOK.ac+=dt>0?dt:0;const st=BOOK.on?(BOOK.V&&BOOK.V.O?STEP/2:STEP):STEP*2.6;if(BOOK.ac<st*.95)return;const s=Math.min(.12,BOOK.ac);BOOK.ac=0;try{BOOK.on?BOOK.step(s):BOOK.mini(s)}catch(e){err(e);if(BOOK.on)BOOK.close()}}
};
W.BOOK=BOOK;
if(typeof document!=='undefined'&&document.addEventListener)document.addEventListener('keydown',BOOK.key,true);
if(W.addEventListener)W.addEventListener('resize',()=>{if(BOOK.on)try{BOOK.size(BOOK.V?BOOK.V.to:0)}catch(e){err(e)}});
if(W.on)on('frame',BOOK.frame);
})(typeof window!=='undefined'?window:globalThis);
