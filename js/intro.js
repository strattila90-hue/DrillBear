/* DrillUp Core Quest – bevezető animáció új játékosnak (~32 s, bármikor kihagyható).
   1) Miért vagy itt: a Föld metszete, lüktető mag, a küldetés (6371 km).
   2) Hajnal a bázison: a kezelőszemélyzet odasétál a M.E.D.V.E.-hez és beszáll (a játék SAJÁT géprajzával: mach()).
   3) Indítás: füst, fények, hidraulika-hang, rezgés.  4) A gép fúrási helyzetbe áll, a fej a földbe mar.
   5) Belső nézet (a kabinból): forgó fúrófej, repülő törmelék, suhanó rétegek, pörgő mélységmérő – és a játék lényege.
   Egyszer jelenik meg automatikusan (localStorage du_intro), utána a Beállításokból újra lejátszható; az oktató utána indul. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('intro');
const cl=(v,a,b)=>v<a?a:v>b?b:v,ease=t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2,h1=n=>{const s=Math.sin(n*12.9898+78.233)*43758.5453;return s-Math.floor(s)};
const DUR=32,SUB=[[0,6,'A Föld magja 6371 km mélyen rejtőzik – még soha senki nem jutott le oda.'],[6,10.5,'Te vagy a M.E.D.V.E. fúrógép parancsnoka. A legénység hajnalban indul.'],[10.5,14,'Beszállás… ajtók zárva, rendszerek ellenőrizve.'],[14,19,'Kazán begyújtva – a gőz és a hidraulika életre kel.'],[19,23,'A gép fúrási helyzetbe áll. Indulhat a fúrás!'],[23,28,'Gyűjts ásványokat, add el őket, és fejleszd a gépet: erősebb fej, páncél, hajtás.'],[28,32,'Rétegről rétegre, egyre mélyebbre – a cél a Föld középpontja. Jó szerencsét!']];
const INTRO={on:false,t0:0,last:0,cv:null,el:null,snd:{},
 done(){try{return localStorage.getItem('du_intro')==='1'}catch(e){return true}},
 mark(){try{localStorage.setItem('du_intro','1')}catch(e){}},
 // régi játékos (már van haladása / látta az oktatót): ne kapja meg automatikusan
 auto(){if(INTRO.on||INTRO.done())return;try{if((typeof S!=='undefined'&&(S.max>30||S.depth>5))||localStorage.getItem('du_tut')==='1'){INTRO.mark();return}}catch(e){}
  if(!document.getElementById('cv')||document.getElementById('mm'))return;INTRO.start()},
 start(){if(INTRO.on||typeof document==='undefined')return;INTRO.on=true;INTRO.t0=performance.now();INTRO.snd={};try{aInit()}catch(e){}
  const el=document.createElement('div');el.id='introOv';el.innerHTML='<canvas id="introCv"></canvas><div id="introSub"></div><button class="du-btn du-btn--secondary du-btn--compact" id="introSkip" aria-label="Kihagyás">Kihagyás {i:skip}</button>';document.body.appendChild(el);INTRO.el=el;INTRO.cv=el.querySelector('canvas');
  el.querySelector('#introSkip').addEventListener('click',e=>{e.stopPropagation();INTRO.end()});
  const loop=ts=>{if(!INTRO.on)return;try{INTRO.frame(ts)}catch(e){if(W.DBG)DBG.err='intro: '+(e.message||e);INTRO.end();return}requestAnimationFrame(loop)};requestAnimationFrame(loop)},
 end(){if(!INTRO.on)return;INTRO.on=false;INTRO.mark();const el=INTRO.el;INTRO.el=null;if(el){el.classList.add('out');setTimeout(()=>{try{el.remove()}catch(e){}},500)}},
 once(k,f){if(INTRO.snd[k])return;INTRO.snd[k]=1;try{f()}catch(e){}},
 frame(ts){const c=INTRO.cv,el=INTRO.el;if(!c)return;const dp=Math.min(2,W.devicePixelRatio||1),w=c.clientWidth||innerWidth,h=c.clientHeight||innerHeight;
  if(c.width!==Math.round(w*dp)||c.height!==Math.round(h*dp)){c.width=Math.round(w*dp);c.height=Math.round(h*dp)}
  const x=c.getContext('2d'),t=Math.max(0,(ts-INTRO.t0)/1000);if(t>=DUR){INTRO.end();return}x.setTransform(dp,0,0,dp,0,0);
  if(t<6)INTRO.s1(x,w,h,t);else if(t<23)INTRO.s2(x,w,h,t);else INTRO.s5(x,w,h,t-23);
  // áttűnések
  const fade=Math.max(t<.6?1-t/.6:0,Math.abs(t-6)<.4?1-Math.abs(t-6)/.4:0,Math.abs(t-23)<.45?1-Math.abs(t-23)/.45:0,t>DUR-1.2?(t-(DUR-1.2))/1.2:0);
  if(fade>0){x.fillStyle=`rgba(0,0,0,${cl(fade,0,1)})`;x.fillRect(0,0,w,h)}
  // filmes utómunka: villanások, vignetta, szemcse, letterbox, címkártyák
  const F=W.CUT&&CUT.fx;if(F){x.setTransform(dp,0,0,dp,0,0);if(t>14&&t<14.35)F.flash(x,w,h,(1-(t-14)/.35)*.55,'#ffb060');if(t>22.85&&t<23.35)F.flash(x,w,h,1-Math.abs(t-23.05)/.3,'#fff');
   F.vign(x,w,h,.55);F.grain(x,w,h,.08);const b=F.bars(x,w,h,ease(cl(t/.9,0,1)));
   if(t>6.5&&t<9.6)F.title(x,w,h,b,'M.E.D.V.E.','MÉLYFÚRÓ EGYSÉG · BÁZIS · HAJNAL 05:40',Math.min(1,(t-6.5)/.6,(9.6-t)/.5));
   if(t>16.8&&t<19.6)F.title(x,w,h,b,'NYOMÁS: 12 BAR','KAZÁN ÜZEMKÉSZ · HIDRAULIKA RENDBEN',Math.min(1,(t-16.8)/.5,(19.6-t)/.5),'#ffcf8a');
   if(t>23.4&&t<26.4)F.title(x,w,h,b,'FÚRÁS INDÍTVA','CÉL: A FÖLD MAGJA · 6371 KM',Math.min(1,(t-23.4)/.5,(26.4-t)/.5))}
  // felirat
  const s=SUB.find(q=>t>=q[0]&&t<q[1]),sub=document.getElementById('introSub');if(sub){sub.classList.toggle('hi',t>=23);/* kabinnézetben a műszerfal fölött */const tx=s?s[2]:'';if(sub._s!==tx){sub._s=tx;sub.textContent=tx;sub.classList.remove('in');void sub.offsetWidth;if(tx)sub.classList.add('in')}}},
 // ---- 1) a Föld metszete ----
 s1(x,w,h,t){x.fillStyle='#05060a';x.fillRect(0,0,w,h);for(let i=0;i<90;i++){x.fillStyle=`rgba(255,255,255,${.25+.5*h1(i*3)*(.6+.4*Math.sin(t*2+i))})`;x.fillRect(h1(i)*w,h1(i+7)*h,1.4,1.4)}
  const cx=w/2,cy=h*.44,R=Math.min(w,h)*.33*(1+.04*t),zz=1+Math.pow(cl((t-4.5)/1.5,0,1),3)*11;x.save();x.translate(cx,cy-R);x.scale(zz,zz);x.translate(-cx,-(cy-R));/* a végén becsapódó ráközelítés a fúrás helyére */const cols=['#3b7fd6','#7f4e1f','#c46767','#398231','#c34c15','#ff9410','#ffde80'],rr=[1,.97,.94,.86,.55,.35,.19];
  x.save();x.beginPath();x.arc(cx,cy,R,0,7);x.clip();for(let i=0;i<cols.length;i++){x.fillStyle=cols[i];x.beginPath();x.arc(cx,cy,R*rr[i],0,7);x.fill()}
  // kivágott negyed: a rétegek látszanak; a mag lüktet
  const p=.5+.5*Math.sin(t*3),g=x.createRadialGradient(cx,cy,0,cx,cy,R*.3);g.addColorStop(0,`rgba(255,255,230,${.9})`);g.addColorStop(1,'rgba(255,200,80,0)');x.fillStyle=g;x.beginPath();x.arc(cx,cy,R*(.24+.04*p),0,7);x.fill();x.restore();
  x.strokeStyle='rgba(255,255,255,.25)';x.lineWidth=1.5;x.beginPath();x.arc(cx,cy,R,0,7);x.stroke();
  // fúrási vonal a felszíntől a magig
  const L=cl((t-1.5)/3.5,0,1);x.strokeStyle='#ffd27a';x.lineWidth=3;x.setLineDash([6,5]);x.beginPath();x.moveTo(cx,cy-R);x.lineTo(cx,cy-R+R*L);x.stroke();x.setLineDash([]);
  x.fillStyle='#ffd27a';x.beginPath();x.arc(cx,cy-R+R*L,5,0,7);x.fill();x.restore();
  x.textAlign='center';x.fillStyle='#f3d48a';x.font=`bold ${Math.round(Math.min(w,h)*.075)}px "Zilla Slab",Georgia,serif`;x.globalAlpha=cl(Math.min(t/1.2,(5.2-t)/.7),0,1);x.fillText('DRILLBEAR™',cx,h*.12);x.font=`${Math.round(Math.min(w,h)*.032)}px "Zilla Slab",Georgia,serif`;x.fillStyle='#e8dcc4';x.fillText('CORE QUEST · 6371 km',cx,h*.12+Math.min(w,h)*.05);x.globalAlpha=1;x.textAlign='left';
  INTRO.once('s1',()=>{if(typeof beep==='function')beep(220,.6,.04,'sine')})},
 // ---- 2–4) a bázison: séta, beszállás, indítás, felállás ----
 s2(x,w,h,t){const K=Math.min(w/16,h/12,30),gy=h*.64,mx=w*.5+K*6.6,day=cl((t-6)/10,0,1);/* a gép középen, álló telefonon is nagy */
  // filmes kameraállások (vágásokkal): nagytotál -> a legénység követése -> alsó gépállás az ajtónál -> kipufogó-közeli -> totál -> drámai felállás -> becsapódó ráközelítés
  const p0=ease(cl((t-6.3)/3.6,0,1)),wx0=-K*1.5+(mx-K*8.6+K*1.5)*p0;let z=1,fx=w*.5,fy=h*.5,ro=0,shk=0;
  if(t<9){z=1+(t-6)*.03}else if(t<11.4){z=2.1;fx=wx0+K*.8;fy=gy-K*1.4}else if(t<14){z=2.5+(t-11.4)*.06;fx=mx-K*8.6;fy=gy-K*2.6;ro=-.035}
  else if(t<16.6){z=2.8-(t-14)*.15;fx=mx-K*11.2;fy=gy-K*5;shk=1.6}else if(t<19){z=1.15+(t-16.6)*.03;fy=h*.52;shk=.8}
  else if(t<22.3){const u=(t-19)/3.3;z=1.4+u*.75;fx=mx-K*6.6;fy=gy-K*1.6;ro=.05*(1-u);shk=.6}else{z=2.15+Math.pow((t-22.3)/.7,2)*2;fx=mx-K*6.6;fy=gy-K*.8;shk=3}
  x.save();if(W.CUT&&CUT.fx)CUT.fx.cam(x,w,h,z,fx,fy,ro,shk);
  // hajnali ég, hegyek, talaj
  let g=x.createLinearGradient(0,0,0,gy);g.addColorStop(0,`rgb(${30+40*day|0},${30+70*day|0},${60+100*day|0})`);g.addColorStop(1,`rgb(${200+40*day|0},${120+60*day|0},${80+40*day|0})`);x.fillStyle=g;x.fillRect(0,0,w,gy);
  x.fillStyle=`rgba(255,200,120,${.8})`;x.beginPath();x.arc(w*.2,gy-10+30*(1-day),K*2.2,0,7);x.fill();
  x.fillStyle='#3a3340';x.beginPath();x.moveTo(0,gy);for(let i=0;i<=12;i++)x.lineTo(i*w/12,gy-K*(2.5+2*h1(i*3)));x.lineTo(w,gy);x.fill();
  g=x.createLinearGradient(0,gy,0,h);g.addColorStop(0,'#6b4a2a');g.addColorStop(1,'#2a1d10');x.fillStyle=g;x.fillRect(0,gy,w,h-gy);x.fillStyle='#4f9a3c';x.fillRect(0,gy-2,w,4);
  // műhely sziluett + indítóállás
  {const wx=mx-K*24;x.fillStyle='#2b2724';x.fillRect(wx,gy-K*7,K*8,K*7);x.fillStyle='#b8302c';x.fillRect(wx+K,gy-K*6.4,K*5,K*.8);x.fillStyle=`rgba(255,214,110,${.9-.6*day})`;for(let i=0;i<3;i++)x.fillRect(wx+K*(1+i*2.2),gy-K*3.6,K*1.2,K*1)}/* a műhely a gép mögött, balra */
  x.fillStyle='#8c9096';x.fillRect(mx-K*16,gy,K*18,K*.5);
  // a gép: a játék saját rajza (mach)
  const tE=t-14,on=tE>0,er=ease(cl((t-19)/3.4,0,1)),ang=er*Math.PI/2;let sh=0;if(on&&t<19)sh=Math.sin(t*60)*.6*cl(tE,0,1);
  const bite=cl((t-21.6)/1.4,0,1);x.save();x.translate(mx-er*K*6.6+sh,gy-K*2*(1-er)+bite*K*1.2);x.rotate(ang);x.scale(K,K);/* felálláskor a fej a talajon marad, majd belemar */
  try{if(typeof mach==='function')mach(x,{ts:t*1000,ph:on?t*.6:0,sp:on?t*(2+8*er):0,sk:3.2,dr:er>.6,act:on,lit2:on,lw:()=>[0,0],GL:[],lamp:()=>{},dep:0,heat:0,ht:(typeof S!=='undefined'?S.u.f:0),stroke:0,trk:on?t*.3:0,pv:0,grip:1,hyd:on&&t<19?.7:.2})}catch(e){}
  x.restore();
  // a legénység: két alak sétál a géphez, felmászik és beszáll
  for(let i=0;i<2;i++){const st=6.3+i*.8,p=cl((t-st)/3.6,0,1),cx0=-K*1.5+i*K*.8,cxd=mx-K*8.6-i*K*.6,px=cx0+(cxd-cx0)*ease(p),climb=cl((t-st-3.7)/1.2,0,1),py=gy-climb*K*2.4;
   if(t>st+5.1)continue;INTRO.worker(x,px,py,K*.95,p<1?Math.sin(t*9+i):0,i)}
  if(t>10.6&&t<11)INTRO.once('door',()=>{if(typeof clank==='function')clank(.5)});
  if(on){INTRO.once('ign',()=>{try{if(typeof clank==='function')clank(.6);if(typeof hiss==='function')hiss(.5);if(W.MX&&MX.hum)MX.hum(50,110,4,.12,8)}catch(e){}});
   // füst és fények
   for(let i=0;i<14;i++){const ph=(t*.45+h1(i))%1,sx=mx-K*11.2+Math.sin(i+t)*K*.4,sy=gy-K*4.3-ph*K*6;x.fillStyle=`rgba(${120+60*day|0},${120+60*day|0},${125+60*day|0},${.45*(1-ph)})`;x.beginPath();x.arc(sx,sy,K*(.4+ph*1.4),0,7);x.fill()}}
  if(t>19)INTRO.once('erect',()=>{if(W.MX&&MX.hum)MX.hum(60,130,3.2,.12,6);if(typeof hiss==='function')hiss(.6)});
  if(t>22.2){INTRO.once('bite',()=>{if(typeof scr==='function')scr(.8,900,200,.5)});for(let i=0;i<20;i++){const a=h1(i)*3.14,r=(t-22.2)*K*6*h1(i+3);x.fillStyle='#6b4a2a';x.fillRect(mx-K*6.6+Math.cos(a)*r,gy-Math.sin(a)*r*.6,3,3)}}
  x.restore()},
 worker(x,px,py,s,ph,i){x.save();x.translate(px,py);x.strokeStyle='#1a1a22';x.lineWidth=s*.16;x.lineCap='round';
  x.beginPath();x.moveTo(0,-s*.9);x.lineTo(-s*.25*ph,0);x.moveTo(0,-s*.9);x.lineTo(s*.25*ph,0);x.stroke();
  x.fillStyle=i?'#2f6fb0':'#e8742a';x.fillRect(-s*.22,-s*1.8,s*.44,s*.95);x.fillStyle='#f0c8a0';x.beginPath();x.arc(0,-s*2.05,s*.2,0,7);x.fill();
  x.fillStyle='#f0b020';x.beginPath();x.arc(0,-s*2.15,s*.23,Math.PI,0);x.fill();x.fillRect(-s*.3,-s*2.17,s*.6,s*.06);x.restore()},
 // ---- 5) belső nézet: a kabinból előre ----
 s5(x,w,h,t){const cx=w/2,cy=h*.42,hit=t>3.45?Math.max(0,1-(t-3.45)*1.4):0,brk=t>5.9&&t<7.3?1-Math.abs(t-6.2)/1.1:0,shk=(Math.sin(t*47)*1.6+Math.sin(t*23)*1.1)*(1+hit*7),depth=Math.min(6371000,Math.pow(t,3)*18+t*30);
  x.save();x.translate(shk,shk*.6);
  // alagút: táguló, rétegszínű gyűrűk (a mélységgel változó szín)
  x.fillStyle='#0a0705';x.fillRect(-4,-4,w+8,h+8);const cols=(typeof LY!=='undefined'?LY.map(l=>l[4]):['#7f4e1f','#be964e','#a9a98b','#c46767']);
  for(let i=14;i>=0;i--){const z=((i+t*2.2)%15)/15,r=Math.pow(z,2.2)*Math.max(w,h)*1.1+8,ci=Math.min(cols.length-1,Math.floor((depth/400)+i/5)%cols.length);x.fillStyle=cols[ci];x.globalAlpha=.25+.55*z;x.beginPath();
   for(let k=0;k<=20;k++){const a=k/20*6.2832,rr=r*(1+.06*Math.sin(a*5+i));k?x.lineTo(cx+Math.cos(a)*rr,cy+Math.sin(a)*rr*.8):x.moveTo(cx+Math.cos(a)*rr,cy+Math.sin(a)*rr*.8)}x.closePath();x.fill()}
  x.globalAlpha=1;
  // áttörés egy ismeretlen, kristályos üregbe
  if(brk>0){x.globalCompositeOperation='lighter';const g=x.createRadialGradient(cx,cy,0,cx,cy,Math.max(w,h)*.7);g.addColorStop(0,`rgba(140,230,255,${.55*brk})`);g.addColorStop(1,'rgba(120,80,255,0)');x.fillStyle=g;x.fillRect(-4,-4,w+8,h+8);
   for(let i=0;i<14;i++){const a=h1(i+200)*6.28,r=Math.max(w,h)*(.25+.3*h1(i+201)),px=cx+Math.cos(a)*r,py=cy+Math.sin(a)*r*.8;x.fillStyle=`rgba(${i%2?190:120},${i%2?130:220},255,${.7*brk})`;x.save();x.translate(px,py);x.rotate(a+1.57);x.beginPath();x.moveTo(-8,0);x.lineTo(0,-40*(.6+h1(i)));x.lineTo(8,0);x.closePath();x.fill();x.restore()}
   x.globalCompositeOperation='source-over';INTRO.once('brk',()=>{if(typeof ding==='function')ding();if(W.MX&&MX.hum)MX.hum(80,160,2,.08,5)})}
  // sebességvonalak
  x.strokeStyle='rgba(255,230,190,.14)';x.lineWidth=1.5;for(let i=0;i<22;i++){const a=h1(i+300)*6.28,ph=(t*1.6+h1(i+301))%1,r0=Math.max(w,h)*(.15+ph*.6),r1=r0+Math.max(w,h)*.12*ph;x.beginPath();x.moveTo(cx+Math.cos(a)*r0,cy+Math.sin(a)*r0*.8);x.lineTo(cx+Math.cos(a)*r1,cy+Math.sin(a)*r1*.8);x.stroke()}
  // a fúrófej elölről: forgó spirálfogak, izzó középpont
  const R=Math.min(w,h)*.2,sp=t*9;let g=x.createRadialGradient(cx,cy,R*.1,cx,cy,R);g.addColorStop(0,'#e8ecf0');g.addColorStop(.6,'#8a929a');g.addColorStop(1,'#2a2e33');x.fillStyle=g;x.beginPath();x.arc(cx,cy,R,0,7);x.fill();
  x.strokeStyle='#1b1d20';x.lineWidth=R*.08;for(let k=0;k<6;k++){x.beginPath();for(let s=0;s<=12;s++){const u=s/12,a=sp+k*1.047+u*2.2,rr=R*u;s?x.lineTo(cx+Math.cos(a)*rr,cy+Math.sin(a)*rr):x.moveTo(cx,cy)}x.stroke()}
  x.fillStyle='#ffd27a';for(let k=0;k<6;k++)for(const u of[.45,.7,.92]){const a=sp+k*1.047+u*2.2;x.beginPath();x.arc(cx+Math.cos(a)*R*u,cy+Math.sin(a)*R*u,R*.045,0,7);x.fill()}
  g=x.createRadialGradient(cx,cy,0,cx,cy,R*.35);g.addColorStop(0,'rgba(255,170,60,.8)');g.addColorStop(1,'rgba(255,120,30,0)');x.fillStyle=g;x.beginPath();x.arc(cx,cy,R*.35,0,7);x.fill();
  // repülő törmelék és szikrák a kamera felé
  for(let i=0;i<40;i++){const ph=(t*(.7+h1(i)*.8)+h1(i+5))%1,a=h1(i+9)*6.2832,r=R*.9+ph*ph*Math.max(w,h)*.7,s=1+ph*7;x.fillStyle=i%4?`rgba(120,90,60,${1-ph*.6})`:`rgba(255,200,90,${1-ph})`;x.fillRect(cx+Math.cos(a)*r,cy+Math.sin(a)*r*.8,s,s*.8)}
  // a kamera felé repülő kőtömb (2,8–3,45 s), majd becsapódás
  if(t>2.8&&t<3.45){const k=(t-2.8)/.65,s=Math.pow(k,3)*Math.max(w,h)*.9+8;x.fillStyle='#2a1d12';x.beginPath();for(let i=0;i<9;i++){const a=i/9*6.28+k,rr=s*(.75+.25*h1(i+400));i?x.lineTo(cx+w*.08*(1-k)+Math.cos(a)*rr,cy-h*.04+Math.sin(a)*rr):x.moveTo(cx+w*.08*(1-k)+Math.cos(a)*rr,cy-h*.04+Math.sin(a)*rr)}x.closePath();x.fill();x.fillStyle='rgba(255,255,255,.06)';x.beginPath();x.arc(cx+w*.08*(1-k)-s*.25,cy-h*.04-s*.25,s*.3,0,7);x.fill()}
  if(t>3.45)INTRO.once('hit',()=>{if(typeof clank==='function')clank(.9);if(typeof scr==='function')scr(.9,160,40,.9,1);if(typeof alarm3==='function')alarm3();try{if(W.FEEL)FEEL.hap([40,30,60])}catch(e){}});
  x.restore();
  // repedt szélvédő a becsapódás után
  if(t>3.45){x.strokeStyle='rgba(230,240,255,.55)';x.lineWidth=1.3;const ix=w*.62,iy=h*.3;for(let i=0;i<11;i++){const a=h1(i+500)*6.28;let px=ix,py=iy;x.beginPath();x.moveTo(px,py);for(let s2=1;s2<=4;s2++){px+=Math.cos(a+(h1(i*7+s2)-.5)*.7)*Math.min(w,h)*.07;py+=Math.sin(a+(h1(i*5+s2)-.5)*.7)*Math.min(w,h)*.07;x.lineTo(px,py)}x.stroke()}
   x.strokeStyle='rgba(230,240,255,.3)';for(let r=1;r<=2;r++){x.beginPath();x.arc(ix,iy,Math.min(w,h)*.05*r,0,7);x.stroke()}}
  if(hit>0){x.fillStyle=`rgba(255,255,255,${hit*.8})`;x.fillRect(0,0,w,h)}
  if(t>3.45&&t<6.2){x.fillStyle=`rgba(255,30,10,${.16*(.5+.5*Math.sin(t*12))})`;x.fillRect(0,0,w,h)}
  // kabin: fémkeret, ablakosztás, szegecsek
  x.fillStyle='#17120d';x.fillRect(0,0,w,h*.08);x.fillRect(0,0,w*.06,h);x.fillRect(w*.94,0,w*.06,h);
  x.beginPath();x.moveTo(w*.06,h*.08);x.lineTo(w*.2,h*.08);x.lineTo(w*.06,h*.3);x.closePath();x.fill();x.beginPath();x.moveTo(w*.94,h*.08);x.lineTo(w*.8,h*.08);x.lineTo(w*.94,h*.3);x.closePath();x.fill();
  x.fillStyle='rgba(255,255,255,.04)';x.fillRect(w*.06,h*.08,w*.88,h*.62);
  x.fillStyle='#c9a26a';for(let i=0;i<12;i++){x.beginPath();x.arc(w*.03,h*(.1+i*.07),2,0,7);x.arc(w*.97,h*(.1+i*.07),2,0,7);x.fill()}
  // műszerfal: három analóg műszer + mélységszámláló
  const dy=h*.6;g=x.createLinearGradient(0,dy,0,h);g.addColorStop(0,'#3a2a18');g.addColorStop(1,'#120c07');x.fillStyle=g;x.fillRect(0,dy,w,h-dy);x.fillStyle='#9a7232';x.fillRect(0,dy,w,3);
  const gR=Math.min(w*.095,h*.08);[[.13,'NYOMÁS',.55+.08*Math.sin(t*3)],[.87,'FORDULAT',.7+.05*Math.sin(t*7)]].forEach(([fx,lab,v])=>{const gx=w*fx,gyy=dy+h*.12;x.fillStyle='#b8862f';x.beginPath();x.arc(gx,gyy,gR,0,7);x.fill();x.fillStyle='#f4ead2';x.beginPath();x.arc(gx,gyy,gR*.84,0,7);x.fill();
   const a=Math.PI*.75+Math.PI*1.5*v;x.strokeStyle='#1b1410';x.lineWidth=2.5;x.beginPath();x.moveTo(gx,gyy);x.lineTo(gx+Math.cos(a)*gR*.7,gyy+Math.sin(a)*gR*.7);x.stroke();x.fillStyle='#e8d9b8';x.font=`bold ${Math.max(9,gR*.28|0)}px "Zilla Slab",Georgia,serif`;x.textAlign='center';x.fillText(lab,gx,gyy+gR+12)});
  const dw=Math.min(w*.46,h*.3),dh=Math.min(h*.07,dw*.26),dx=w/2-dw/2,dyy=dy+h*.08;x.fillStyle='#0b0f0a';x.fillRect(dx,dyy,dw,dh);x.strokeStyle='#9a7232';x.lineWidth=2;x.strokeRect(dx,dyy,dw,dh);
  x.fillStyle='#7cf09a';x.font=`bold ${Math.round(dh*.52)}px "JetBrains Mono",ui-monospace,monospace`;x.textAlign='center';x.fillText((depth<1000?depth.toFixed(1)+' m':(depth/1000).toFixed(2)+' km'),w/2,dyy+dh*.72);x.fillStyle='#e8d9b8';x.font=`bold ${Math.max(9,dh*.3|0)}px "Zilla Slab",Georgia,serif`;x.fillText('MÉLYSÉG',w/2,dyy-6);x.textAlign='left';
  INTRO.once('fps',()=>{if(typeof scr==='function')scr(1.2,700,180,.5);if(W.MX&&MX.hum)MX.hum(45,70,8,.1,10)})}
};
W.INTRO=INTRO;
if(W.on){let a=0;on('frame',dt=>{a+=dt;if(a>1){a=0;try{INTRO.auto()}catch(e){}}})}
})(typeof window!=='undefined'?window:globalThis);
