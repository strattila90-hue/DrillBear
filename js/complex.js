/* Drill Up – M.E.D.V.E. ipari komplexum (1. szakasz): parallax háttér, összefüggő kültér, Irányítóközpont és Alkatrészraktár.
   Stílus (prémium újrarajzolás, a depó-jelenethez igazítva): oldalnézeti 2D, réteges árnyalás (színátmenetes lemezek, fény- és árnyékél),
   panelillesztések, szegecsek, sárgaréz szegélyek, zománctáblák, talajárnyék; nappal tükröződő üveg, éjjel meleg ablakfény.
   Az épületek statikus része napszakonként (nappal/éjjel) EGYSZER, gyorsítótárba rajzolódik (méterben, px/m skálán);
   képkockánként csak a mozgó elemek: radar, monitorok, futódaru, targonca, villogók, füst, ventilátorok (sima kitöltések, nincs shadowBlur/filter).
   Funkció: Irányítóközpont -> küldetések (napi/heti kihívások); Alkatrészraktár -> Raktár nézet. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('complex');
const cl=(v,a,b)=>Math.min(b,Math.max(a,v)),OL='#0b0d10';
const CC={x:68,w:16,h:13.6},WH={x:92,w:30,h:11},YARD={x:124,w:16};
const CX={hit:[],cache:{},tiles:{}};
// ---------- segédek (méterben rajzolunk) ----------
function R(c,x,y,w,h,f,lw){c.fillStyle=f;c.fillRect(x,y,w,h);if(lw!==0){c.lineWidth=lw||.12;c.strokeStyle=OL;c.strokeRect(x,y,w,h)}}
function F(c,x,y,w,h,f){c.fillStyle=f;c.fillRect(x,y,w,h)}
function gr(g,st){const n=st.length-1;st.forEach((s,i)=>Array.isArray(s)?g.addColorStop(s[0],s[1]):g.addColorStop(i/n,s));return g}
const lg=(c,y0,y1,st)=>gr(c.createLinearGradient(0,y0,0,y1),st),hg=(c,x0,x1,st)=>gr(c.createLinearGradient(x0,0,x1,0),st);
const srnd=i=>{const s=Math.sin(i*127.1+311.7)*43758.5453;return s-Math.floor(s)};
function hazard(c,x,y,w,h){c.save();c.beginPath();c.rect(x,y,w,h);c.clip();c.fillStyle='#f2b705';c.fillRect(x,y,w,h);c.fillStyle='#16181b';for(let i=-2;i<w/h*2+2;i++){c.beginPath();c.moveTo(x+i*h,y+h);c.lineTo(x+i*h+h*.5,y+h);c.lineTo(x+i*h+h*1.5,y);c.lineTo(x+i*h+h,y);c.closePath();c.fill()}
 c.fillStyle='rgba(255,255,255,.25)';c.fillRect(x,y,w,h*.18);c.fillStyle='rgba(0,0,0,.25)';c.fillRect(x,y+h*.8,w,h*.2);c.restore();c.lineWidth=.06;c.strokeStyle=OL;c.strokeRect(x,y,w,h)}
// szegecssor: árnyék + fej + csillanás
function rivets(c,x0,x1,y,step,col){for(let x=x0;x<=x1+1e-6;x+=step){c.fillStyle='rgba(0,0,0,.45)';c.fillRect(x-.05,y-.03,.13,.11);c.fillStyle=col||'#9aa1aa';c.fillRect(x-.07,y-.07,.12,.12);c.fillStyle='rgba(255,255,255,.55)';c.fillRect(x-.06,y-.06,.05,.05)}}
function bolt(c,x,y,r){c.fillStyle='rgba(0,0,0,.5)';c.beginPath();c.arc(x+.03,y+.04,r,0,7);c.fill();c.fillStyle='#d9b26a';c.beginPath();c.arc(x,y,r,0,7);c.fill();c.fillStyle='rgba(255,255,255,.6)';c.beginPath();c.arc(x-r*.3,y-r*.3,r*.35,0,7);c.fill()}
// talajárnyék a homlokzat előtt (a talaj alatti párnában) + kontakt-sötétítés a fal tövén
function gshadow(c,x0,x1,d){c.fillStyle=lg(c,0,d||.9,['rgba(0,0,0,.5)','rgba(0,0,0,0)']);c.beginPath();c.moveTo(x0-.6,0);c.lineTo(x1+.6,0);c.lineTo(x1+1.6,d||.9);c.lineTo(x0-1.2,d||.9);c.fill()}
function ao(c,x,w,y,h){c.fillStyle=lg(c,y-h,y,['rgba(0,0,0,0)','rgba(0,0,0,.38)']);c.fillRect(x,y-h,w,h)}
// fém burkolat: függőleges színátmenet, panelillesztések, széleken fény/árnyék
function clad(c,x,y,w,h,top,bot,sx,sy){c.fillStyle=lg(c,y,y+h,[top,bot]);c.fillRect(x,y,w,h);
 if(sx)for(let q=x+sx;q<x+w-.05;q+=sx){F(c,q-.035,y,.07,h,'rgba(0,0,0,.34)');F(c,q+.035,y,.04,h,'rgba(255,255,255,.09)')}
 if(sy)for(let r=y+sy;r<y+h-.05;r+=sy){F(c,x,r-.035,w,.07,'rgba(0,0,0,.3)');F(c,x,r+.035,w,.035,'rgba(255,255,255,.08)')}
 c.fillStyle=hg(c,x,x+w,[[0,'rgba(255,255,255,.13)'],[.06,'rgba(255,255,255,0)'],[.85,'rgba(0,0,0,0)'],[1,'rgba(0,0,0,.3)']]);c.fillRect(x,y,w,h)}
// trapézlemez (bordás) burkolat
function corr(c,x,y,w,h,top,bot,st){c.fillStyle=lg(c,y,y+h,[top,bot]);c.fillRect(x,y,w,h);st=st||.4;
 for(let q=x;q<x+w-.02;q+=st){F(c,q,y,st*.22,h,'rgba(255,255,255,.13)');F(c,q+st*.55,y,st*.3,h,'rgba(0,0,0,.2)');F(c,q+st*.85,y,st*.1,h,'rgba(0,0,0,.32)')}
 c.fillStyle=hg(c,x,x+w,[[0,'rgba(255,255,255,.1)'],[.08,'rgba(255,255,255,0)'],[.88,'rgba(0,0,0,0)'],[1,'rgba(0,0,0,.28)']]);c.fillRect(x,y,w,h)}
// tégla
function brick(c,x,y,w,h,base,seed){c.fillStyle=lg(c,y,y+h,[base[0],base[1]]);c.fillRect(x,y,w,h);const bh=.3,bw=.62;let r=0;
 c.save();c.beginPath();c.rect(x,y,w,h);c.clip();
 for(let yy=y+h-bh;yy>y-bh;yy-=bh,r++){const off=r%2?bw/2:0;for(let xx=x-off;xx<x+w;xx+=bw){const v=srnd((seed||1)*97+r*31+Math.round(xx*7));
   if(v>.62){c.fillStyle=v>.86?'rgba(0,0,0,.16)':'rgba(255,220,190,.07)';c.fillRect(xx+.03,yy+.03,bw-.06,bh-.06)}c.fillStyle='rgba(0,0,0,.26)';c.fillRect(xx,yy,.035,bh)}
  c.fillStyle='rgba(0,0,0,.3)';c.fillRect(x,yy,w,.04);c.fillStyle='rgba(255,255,255,.06)';c.fillRect(x,yy+.04,w,.03)}
 c.restore();c.fillStyle=hg(c,x,x+w,[[0,'rgba(255,255,255,.1)'],[.06,'rgba(255,255,255,0)'],[.86,'rgba(0,0,0,0)'],[1,'rgba(0,0,0,.3)']]);c.fillRect(x,y,w,h)}
// ablak: keret, üveg (nappal égbolt-tükröződés, éjjel meleg fény), osztás, párkány
function glass(c,x,y,w,h,N,warm){c.fillStyle=N?lg(c,y,y+h,warm||['#ffe3a0','#ffc266','#e8953a']):lg(c,y,y+h,['#d6ecfa','#8fb9da','#3d5f80']);c.fillRect(x,y,w,h);
 if(!N){c.save();c.beginPath();c.rect(x,y,w,h);c.clip();c.fillStyle='rgba(255,255,255,.28)';c.beginPath();c.moveTo(x+w*.2,y);c.lineTo(x+w*.2+h*.35,y);c.lineTo(x+w*.2-h*.35,y+h);c.lineTo(x+w*.2-h*.7,y+h);c.fill();
  c.fillStyle='rgba(255,255,255,.14)';c.beginPath();c.moveTo(x+w*.62,y);c.lineTo(x+w*.62+h*.18,y);c.lineTo(x+w*.62-h*.52,y+h);c.lineTo(x+w*.62-h*.7,y+h);c.fill();c.restore()}
 else{c.fillStyle='rgba(255,250,220,.35)';c.fillRect(x,y,w,h*.12)}}
function win(c,x,y,w,h,N,cols,rows,o){o=o||{};F(c,x-.12,y-.12,w+.24,h+.24,o.fr||'#1b1e23');glass(c,x,y,w,h,N,o.warm);
 if(o.blind&&N){c.fillStyle='rgba(120,60,20,.25)';c.fillRect(x,y,w,h*o.blind);c.fillStyle='rgba(0,0,0,.12)';for(let q=y+.08;q<y+h*o.blind;q+=.12)c.fillRect(x,q,w,.03)}
 F(c,x,y,w,.1,'rgba(0,0,0,.35)');const mc=o.mc||'#2a2f36';
 for(let i=1;i<(cols||1);i++)F(c,x+i*w/cols-.04,y,.08,h,mc);for(let i=1;i<(rows||1);i++)F(c,x,y+i*h/rows-.04,w,.08,mc);
 if(o.sill!==0){F(c,x-.22,y+h+.1,w+.44,.15,'#8d939b');F(c,x-.22,y+h+.1,w+.44,.04,'rgba(255,255,255,.55)');F(c,x-.22,y+h+.25,w+.44,.06,'rgba(0,0,0,.35)')}}
// zománctábla sárgaréz kerettel
function plaque(c,x,y,w,h,bg,txt,fs,fg,N,dy){dy=dy||0;F(c,x-.1,y-.1,w+.2,h+.2,lg(c,y-.1,y+h+.1,['#f3d48c','#b88a3c','#7a5520']));c.fillStyle=lg(c,y,y+h,bg);c.fillRect(x,y,w,h);
 c.fillStyle='rgba(255,255,255,.18)';c.fillRect(x,y,w,h*.42);c.strokeStyle='rgba(255,240,200,.45)';c.lineWidth=.035;c.strokeRect(x+.1,y+.08,w-.2,h-.16);
 for(const bx of[x+.12,x+w-.12])bolt(c,bx,y+h/2,.05);
 c.font=`bold ${fs}px "Zilla Slab",Georgia,serif`;c.textAlign='center';c.textBaseline='middle';c.fillStyle='rgba(0,0,0,.55)';c.fillText(txt,x+w/2+.04,y+h/2+.05+dy);c.fillStyle=N?'#fff6d8':fg;c.fillText(txt,x+w/2,y+h/2+dy);c.textBaseline='alphabetic'}
// cső (vízszintes vagy függőleges) hengeres árnyalással, karimákkal
function pipeH(c,x0,x1,y,d,col,fl){c.fillStyle=lg(c,y-d/2,y+d/2,[col[0],col[1],col[2]]);c.fillRect(x0,y-d/2,x1-x0,d);F(c,x0,y-d*.32,x1-x0,d*.12,'rgba(255,255,255,.35)');
 if(fl)for(let q=x0+fl/2;q<x1;q+=fl){F(c,q-.06,y-d*.62,.12,d*1.24,col[2]);F(c,q-.06,y-d*.62,.04,d*1.24,'rgba(255,255,255,.3)')}}
function pipeV(c,x,y0,y1,d,col,fl){c.fillStyle=hg(c,x-d/2,x+d/2,[col[1],col[0],col[2]]);c.fillRect(x-d/2,y0,d,y1-y0);F(c,x-d*.22,y0,d*.12,y1-y0,'rgba(255,255,255,.35)');
 if(fl)for(let q=y0+fl/2;q<y1;q+=fl){F(c,x-d*.62,q-.06,d*1.24,.12,col[2]);F(c,x-d*.62,q-.06,d*1.24,.04,'rgba(255,255,255,.3)')}}
function rail(c,x0,x1,y,hh,col){c.strokeStyle=col||'#aeb4bb';c.lineWidth=.07;c.beginPath();for(let q=x0;q<=x1+1e-6;q+=.9){c.moveTo(q,y);c.lineTo(q,y-hh)}c.moveTo(x0,y-hh);c.lineTo(x1,y-hh);c.moveTo(x0,y-hh*.5);c.lineTo(x1,y-hh*.5);c.stroke();
 c.strokeStyle='rgba(255,255,255,.35)';c.lineWidth=.025;c.beginPath();c.moveTo(x0,y-hh-.02);c.lineTo(x1,y-hh-.02);c.stroke()}
function cornice(c,x,y,w,h,col){c.fillStyle=lg(c,y,y+h,[col[0],col[1]]);c.fillRect(x,y,w,h);F(c,x,y,w,.05,'rgba(255,255,255,.4)');F(c,x,y+h,w,.12,'rgba(0,0,0,.35)')}
function sprite(key,wm,hm,pad,fn,N){const K=10,dp=Math.min(2,W.devicePixelRatio||1),k=key+(N?'N':'D')+'@'+dp;let s=CX.cache[k];if(s)return s;
 s=document.createElement('canvas');s.width=Math.ceil((wm+pad*2)*K*dp);s.height=Math.ceil((hm+pad)*K*dp);const c=s.getContext('2d');c.scale(K*dp,K*dp);c.translate(pad,hm);c.lineJoin='round';fn(c,N?1:0);s.pad=pad;s.hm=hm;s.wm=wm;CX.cache[k]=s;return s}
function blit(x,V,s,wx){const K=V.K||10,sx=V.SX(wx)-s.pad*K;x.drawImage(s,sx,V.Ys-s.hm*K,(s.wm+s.pad*2)*K,(s.hm+s.pad)*K)}

// ---------- IRÁNYÍTÓKÖZPONT (statikus) ----------
function ccStatic(c,N){const w=CC.w,h=CC.h;
 gshadow(c,-.4,w+1.6);
 // talapzat
 F(c,-.4,-.7,w+.8,.7,lg(c,-.7,0,['#9a9ea4','#5f636a','#3f4349']));F(c,-.4,-.7,w+.8,.05,'rgba(255,255,255,.45)');hazard(c,-.4,-.22,w+.8,.22);
 // földszint: betonpanel; felső szintek: kékes acél burkolat
 clad(c,0,-4.4,w,3.7,'#6f747b','#4a4e55',2.0,1.2);clad(c,0,-h,w,h-4.4,'#3e4a57','#27303a',1.6,2.3);
 rivets(c,.3,w-.3,-h+.25,.8);
 // lefolyócső a bal élen
 pipeV(c,.3,-h,-.7,.22,['#7a828c','#4a5059','#2b3036'],2.2);
 // födémek sárgaréz élszegéllyel
 for(const y of[-4.4,-9]){cornice(c,-.25,y-.42,w+.5,.42,['#5a626c','#30363e']);F(c,-.25,y-.42,w+.5,.07,'#c79a48')}
 // ---- földszint: bejárat előtetővel, recepció, tábla
 F(c,1.05,-3.75,2.9,3.05,'#15191f');glass(c,1.2,-3.6,2.6,2.9,N,['#fff0c0','#ffd27a','#f0a548']);
 F(c,2.46,-3.6,.08,2.9,'#2a2f36');for(const dx of[1.95,2.95])F(c,dx,-2.4,.08,.6,'#d9b26a');F(c,1.2,-3.6,2.6,.08,'#2a2f36');
 F(c,.7,-.85,3.6,.15,'#8d939b');F(c,.7,-.85,3.6,.04,'rgba(255,255,255,.5)');
 // előtető konzolokkal + cirill felirat a homlokán
 F(c,.6,-4.25,3.8,.42,lg(c,-4.25,-3.83,['#4a525c','#1e2329']));F(c,.6,-4.25,3.8,.05,'#c79a48');F(c,.6,-3.83,3.8,.08,'rgba(0,0,0,.4)');
 c.font='.27px "Zilla Slab",Georgia,serif';c.textAlign='center';c.fillStyle=N?'#ffe8b0':'#bfe1ff';c.fillText('ДИСПЕТЧЕРСКАЯ',2.5,-3.95);
 F(c,2.3,-3.83,.4,.1,N?'#fff3c0':'#9aa1aa');
 // recepció ablaksor
 F(c,4.9,-3.45,10,2.3,'#1a1e24');for(let i=0;i<4;i++)win(c,5.3+i*2.35,-3.15,2,1.7,N,2,1,{blind:.25,sill:0});
 F(c,4.8,-1.2,10.2,.16,'#8d939b');F(c,4.8,-1.2,10.2,.04,'rgba(255,255,255,.5)');
 plaque(c,4.6,-4.3,10.4,.72,['#2a63b8','#163a74'],'IRÁNYÍTÓKÖZPONT',.5,'#ffffff',N);
 // ---- 1. emelet: irányítóterem (belső tér az üvegfalon át)
 F(c,.55,-8.75,w-1.1,4.2,'#14181d');
 F(c,.7,-8.6,w-1.4,3.9,lg(c,-8.6,-4.7,N?['#1b2a3c','#122030','#0b1420']:['#162231','#0e1824','#0a1018']));
 for(let i=0;i<6;i++){F(c,1.3+i*2.4,-8.55,1.4,.08,N?'#e8f4ff':'#7f8e9e')} // mennyezeti lámpák
 F(c,1.25,-8.3,13.5,2.42,'#2a2f36');R(c,1.4,-8.2,13.2,2.2,'#111b29',.06); // monitorfal kerete (a tartalom animált)
 for(let i=0;i<5;i++){const cx=1.2+i*2.85; // pultok: ferde konzollap, láb, kijelzősáv
  c.fillStyle=lg(c,-5.6,-5.05,['#5a6470','#2c333c']);c.beginPath();c.moveTo(cx,-5.05);c.lineTo(cx+.25,-5.6);c.lineTo(cx+2.05,-5.6);c.lineTo(cx+2.3,-5.05);c.fill();
  F(c,cx+.4,-5.5,1.5,.12,'#0d1a26');F(c,cx+.2,-5.05,1.9,.12,'#20262d');F(c,cx+.2,-4.93,.2,.25,'#2b3139');F(c,cx+1.9,-4.93,.2,.25,'#2b3139')}
 for(const px of[2.4,5.3,8.1,11,13.8]){c.fillStyle='#07090d';c.beginPath();c.arc(px,-6.05,.27,0,7);c.fill();c.beginPath();c.moveTo(px-.38,-5.3);c.quadraticCurveTo(px-.36,-5.85,px,-5.82);c.quadraticCurveTo(px+.36,-5.85,px+.38,-5.3);c.fill();
  F(c,px-.08,-6.42,.16,.06,'#3a3f46');F(c,px+.28,-6.15,.06,.2,'#3a3f46')} // operátorok fejhallgatóval
 // üvegtükröződés + osztás
 c.fillStyle=N?'rgba(255,200,120,.05)':'rgba(170,215,250,.13)';c.fillRect(.7,-8.6,w-1.4,3.9);
 if(!N){c.save();c.beginPath();c.rect(.7,-8.6,w-1.4,3.9);c.clip();c.fillStyle='rgba(255,255,255,.1)';for(const q of[2,7.5,12]){c.beginPath();c.moveTo(q,-8.6);c.lineTo(q+1.3,-8.6);c.lineTo(q-1.2,-4.7);c.lineTo(q-2.5,-4.7);c.fill()}c.restore()}
 for(let i=0;i<=6;i++){const px=.7+i*(w-1.4)/6;F(c,px-.09,-8.6,.18,3.9,'#4e5761');F(c,px-.09,-8.6,.05,3.9,'rgba(255,255,255,.25)')}
 F(c,.6,-4.85,w-1.2,.15,'#8d939b');F(c,.6,-4.85,w-1.2,.04,'rgba(255,255,255,.5)');
 // ---- 2. emelet: üvegezett megfigyelő, ferde előtetővel, erkéllyel
 F(c,1.25,-13.05,w-2.5,3.9,'#14181d');
 F(c,1.4,-12.9,w-2.8,3.6,lg(c,-12.9,-9.3,N?['#3a2c1c','#24190f']:['#1a2b40','#0e1a2a']));
 F(c,2.2,-10.6,4,.5,'#4a535e');F(c,9.5,-10.6,4,.5,'#4a535e');F(c,2.2,-10.6,4,.08,'rgba(255,255,255,.3)');F(c,9.5,-10.6,4,.08,'rgba(255,255,255,.3)');
 c.fillStyle='#07090d';c.beginPath();c.arc(7.6,-11.15,.26,0,7);c.fill();F(c,7.32,-10.9,.56,.8,'#07090d');F(c,7.75,-11.3,.35,.14,'#07090d'); // távcsöves figyelő
 F(c,4,-12.4,1.6,.9,N?'#2a4a2a':'#16301c');F(c,4.1,-12.3,1.4,.7,N?'#3fbf6a':'#1f6a3a'); // falitérkép
 if(N){c.fillStyle='rgba(255,190,110,.18)';c.fillRect(1.4,-12.9,w-2.8,1.2)}c.globalAlpha=N?.25:.42;glass(c,1.4,-12.9,w-2.8,3.6,N);c.globalAlpha=1; // áttetsző, tükröződő üveg
 for(let i=0;i<=8;i++){const px=1.4+i*(w-2.8)/8;F(c,px-.06,-12.9,.12,3.6,'#8a939d');F(c,px-.06,-12.9,.04,3.6,'rgba(255,255,255,.4)')}F(c,1.4,-11.2,w-2.8,.08,'#8a939d');
 rail(c,.9,w-.9,-9.35,.95,'#b8bec5');
 c.fillStyle=lg(c,-h-.1,-12.9,['#5d6670','#2b3036']);c.beginPath();c.moveTo(.6,-12.75);c.lineTo(w-.6,-12.75);c.lineTo(w-.2,-h+.05);c.lineTo(.2,-h+.05);c.fill();F(c,.2,-h+.02,w-.4,.06,'#c79a48');
 // tető: párkány, klímagép, berendezés-ház, radar-talapzat, kémény
 cornice(c,-.2,-h-.42,w+.4,.45,['#6a727c','#3a4048']);F(c,-.2,-h-.42,w+.4,.06,'#c79a48');rivets(c,.2,w-.2,-h-.2,1);
 c.fillStyle=lg(c,-h-1.7,-h-.4,['#9aa2ac','#5a626c','#3e454e']);c.fillRect(10.8,-h-1.7,3.6,1.3);F(c,10.8,-h-1.7,3.6,.06,'rgba(255,255,255,.5)');
 for(let i=0;i<3;i++){const fx=11.6+i*1.05,fy=-h-1.05;c.fillStyle='#16191d';c.beginPath();c.arc(fx,fy,.44,0,7);c.fill();c.strokeStyle='#8a929c';c.lineWidth=.06;c.beginPath();c.arc(fx,fy,.44,0,7);c.stroke();c.strokeStyle='rgba(255,255,255,.12)';c.lineWidth=.025;c.beginPath();c.arc(fx,fy,.3,0,7);c.arc(fx,fy,.16,0,7);c.stroke()}
 F(c,10.7,-h-.45,3.8,.08,'#2a2e34');
 clad(c,1.5,-h-1.05,2,.65,'#7b838d','#4a515a',.5,0);F(c,1.5,-h-1.05,2,.05,'rgba(255,255,255,.45)');F(c,2.3,-h-.85,.4,.35,'#1d2127'); // berendezés-ház
 F(c,3.65,-h-.62,1.1,.24,'#3a4048');F(c,3.85,-h-.82,.7,.22,'#5a626c'); // radar-talapzat
 pipeV(c,7.9,-h-1.3,-h-.4,.5,['#8a929c','#565e68','#2f353c']);F(c,7.5,-h-1.42,.8,.14,'#2a2e34');F(c,7.5,-h-1.42,.8,.04,'rgba(255,255,255,.3)');
 // külső lépcsőtorony: keret, karfa, lépcsőfokok, pihenők
 F(c,w,-9.1,1.65,8.4,'rgba(20,24,29,.55)');
 for(const px of[w+.06,w+1.52]){F(c,px,-9.1,.12,8.4,'#4b525a');F(c,px,-9.1,.04,8.4,'rgba(255,255,255,.25)')}
 for(let y=-1;y>-9.1;y-=1.4){F(c,w,y-.08,1.65,.12,'#5a626c');c.strokeStyle='#2e3339';c.lineWidth=.16;c.beginPath();c.moveTo(w+.1,y);c.lineTo(w+1.55,y-1.4);c.stroke();
  c.strokeStyle='#5e666f';c.lineWidth=.05;c.beginPath();for(let k=1;k<6;k++){const t=k/6;c.moveTo(w+.1+t*1.45,y-t*1.4);c.lineTo(w+.1+t*1.45+.24,y-t*1.4)}c.stroke();
  c.strokeStyle='#f2b705';c.lineWidth=.08;c.beginPath();c.moveTo(w+.1,y-.75);c.lineTo(w+1.55,y-2.15);c.stroke()}
 rail(c,w,w+1.6,-9.1,.9,'#f2b705');
 ao(c,0,w,-.7,1);ao(c,0,w,-4.4,.7);ao(c,0,w,-9,.6)}
// ---------- ALKATRÉSZRAKTÁR (statikus) ----------
function whStatic(c,N){const w=WH.w,h=WH.h,cut=12;
 gshadow(c,-.5,w+.5);
 F(c,-.5,-.6,w+1,.6,lg(c,-.6,0,['#9a9ea4','#5f636a','#3f4349']));F(c,-.5,-.6,w+1,.05,'rgba(255,255,255,.45)');
 // fűrészfogas tető: bordás oromzat + bevilágító üvegsávok + vápacsatorna
 for(let i=0;i<5;i++){const x0=i*w/5,x1=(i+1)*w/5;c.save();c.beginPath();c.moveTo(x0,-h);c.lineTo(x1,-h);c.lineTo(x1,-h-2.2);c.closePath();c.clip();
  corr(c,x0,-h-2.3,x1-x0,2.3,'#6a727c','#3c434b',.36);c.fillStyle='rgba(0,0,0,.25)';c.fillRect(x0,-h-.25,x1-x0,.25);c.restore();
  c.strokeStyle='#c9ced3';c.lineWidth=.07;c.beginPath();c.moveTo(x0,-h);c.lineTo(x1,-h-2.2);c.stroke();c.strokeStyle=OL;c.lineWidth=.08;c.beginPath();c.moveTo(x0,-h);c.lineTo(x1,-h-2.2);c.lineTo(x1,-h);c.stroke();
  F(c,x1-.42,-h-2.12,.36,2.1,'#22262c');glass(c,x1-.37,-h-2.05,.28,1.95,N);for(let q=-h-1.6;q<-h;q+=.5)F(c,x1-.37,q,.28,.05,'#22262c');
  F(c,x0-.1,-h-.1,.3,.18,'#2b3036')}
 // ventilátorházak csonkkal
 for(const vx of[4,8]){const ry=-h-2.2*((vx%6)/6);F(c,vx-.25,-h-2.25,.5,ry+h+2.25,'#4a5059');c.fillStyle=lg(c,-h-2.9,-h-2.2,['#9aa2ac','#5a626c']);c.fillRect(vx-.7,-h-2.9,1.4,.7);F(c,vx-.75,-h-2.95,1.5,.1,'#2b3036');
  for(let q=-h-2.75;q<-h-2.25;q+=.12)F(c,vx-.6,q,1.2,.04,'rgba(0,0,0,.35)')}
 // belső hátfal (a vágott részen) — nappal hűvös, éjjel meleg
 F(c,cut,-h,w-cut,h-.6,lg(c,-h,-.6,N?['#3a2e22','#241c16']:['#2a3038','#1a1e23']));
 for(let q=cut+1.4;q<w;q+=2.8){F(c,q,-h,.08,h-.6,'rgba(0,0,0,.35)');F(c,q+.08,-h,.05,h-.6,'rgba(255,255,255,.05)')}
 for(let r=-h+1.2;r<-.6;r+=2.2)F(c,cut,r,w-cut,.05,'rgba(0,0,0,.3)');
 if(!N){c.fillStyle='rgba(255,245,215,.07)';for(let i=2;i<5;i++){const sx=(i+1)*w/5-.3;c.beginPath();c.moveTo(sx,-h);c.lineTo(sx+.3,-h);c.lineTo(sx-4.2,-.6);c.lineTo(sx-6.4,-.6);c.fill()}}
 else{c.fillStyle='rgba(255,200,120,.08)';c.fillRect(cut,-h,w-cut,h-.6)}
 // zárt homlokzat balra: trapézlemez, rozsdafolyások, lábazat
 corr(c,0,-h,cut,h-.6,'#76808a','#4d555e',.4);
 for(let i=0;i<9;i++){const rx=(i*1.37+.3)%cut,ry=-h+.6+(i%4)*2.3,rl=.9+(i%3)*.7;c.fillStyle=lg(c,ry,ry+rl,['rgba(150,75,30,.45)','rgba(150,75,30,0)']);c.fillRect(rx,ry,.16+(i%2)*.1,rl)}
 F(c,0,-1.3,cut,.7,lg(c,-1.3,-.6,['#5a5e64','#3a3e44']));F(c,0,-1.3,cut,.05,'rgba(255,255,255,.3)');
 // gördülőkapu (félig nyitva, mögötte a belső)
 F(c,1.3,-7.25,8.6,6.65,'#1b1f24');
 F(c,1.6,-7.2,8,6.6,lg(c,-7.2,-.6,N?['#2a1e14','#4a3420','#6a4a28']:['#0c0f13','#151a20','#262b31']));
 if(N){c.fillStyle='rgba(255,200,120,.25)';c.beginPath();c.moveTo(1.6,-.6);c.lineTo(9.6,-.6);c.lineTo(9.6,-3.4);c.lineTo(1.6,-3.4);c.fill()}
 for(let k=0;k<4;k++){const bx=2.4+k*1.9,bh=.7+(k%2)*.35;F(c,bx,-.6-bh,1.3,bh,['#7a4e22','#3c5a78','#6a7038','#7a3a2a'][k]);F(c,bx,-.6-bh,1.3,.07,'rgba(255,255,255,.18)');F(c,bx-.1,-.75,1.5,.15,'#5a4630')}
 for(let y=-7.2;y<-3.6;y+=.3){c.fillStyle=lg(c,y,y+.3,['#a7afb8','#7a828c','#5a626b']);c.fillRect(1.6,y,8,.3);F(c,1.6,y+.27,8,.03,'rgba(0,0,0,.45)')}
 hazard(c,1.6,-3.75,8,.18);F(c,1.6,-3.57,8,.06,'#1b1e22');F(c,5.4,-3.55,.4,.12,'#2b3036');
 for(const gx of[1.45,9.6]){F(c,gx,-7.25,.15,6.65,'#3a4048');F(c,gx,-7.25,.04,6.65,'rgba(255,255,255,.25)')}
 c.fillStyle=lg(c,-7.95,-7.2,['#6a727c','#3a4048']);c.fillRect(1.2,-7.95,8.8,.75);F(c,1.2,-7.95,8.8,.06,'rgba(255,255,255,.35)');rivets(c,1.5,9.8,-7.58,.8);
 // ütközőbakok
 for(const bx of[.55,10.05]){for(let k=0;k<5;k++)F(c,bx,-.6-(k+1)*.22,.32,.22,k%2?'#16181b':'#f2b705');F(c,bx,-1.7,.32,.05,'rgba(255,255,255,.4)')}
 // személyi bejáró + lámpa
 F(c,10.35,-2.85,1.15,2.25,'#1b1e23');F(c,10.45,-2.75,.95,2.15,lg(c,-2.75,-.6,['#5a6a7a','#3a4652']));win(c,10.65,-2.5,.55,.5,N,1,1,{sill:0});F(c,11.2,-1.7,.12,.08,'#d9b26a');
 F(c,10.7,-3.25,.45,.18,'#2b3036');F(c,10.75,-3.08,.35,.08,N?'#fff2c0':'#c9ced3');
 // zsalus szellőzők
 for(const vx of[.8,10.2]){F(c,vx,-8.85,1.1,.65,'#2b3036');for(let q=-8.8;q<-8.25;q+=.11){F(c,vx+.05,q,1,.06,'#6a727c');F(c,vx+.05,q+.06,1,.02,'rgba(0,0,0,.5)')}}
 plaque(c,.8,-10.2,10.4,1.2,['#f09a3a','#c25e10'],'ALKATRÉSZRAKTÁR',.58,'#16181b',0,-.16);c.font='.24px "Zilla Slab",Georgia,serif';c.textAlign='center';c.fillStyle='#3a1e06';c.fillText('СКЛАД ЗАПЧАСТЕЙ',6,-9.12);
 // belső: magas polcrendszer ládákkal, hordókkal, raklapokon
 const cols=['#c7742a','#3c6e9e','#7b8a3a','#a33a2a','#c9a24a','#5d6670'];
 for(let r=0;r<3;r++){const y=-1-r*3.1;for(let b=0;b<3;b++){const bx=cut+1+b*5.6;
   for(let k=0;k<4;k++){const ci=(r*7+b*3+k)%cols.length,bh=1.2+((r+b+k)%3)*.35,kx=bx+.2+k*1.2,bar=(r+b*2+k)%5===0;
    F(c,kx-.05,y-.2-.12,1.1,.12,'#8a6a3a');
    if(bar){for(const d of[0,.5]){const cx=kx+.25+d;c.fillStyle=hg(c,cx-.24,cx+.24,['#3a5a2a','#6a9a4a','#2a4020']);c.fillRect(cx-.24,y-.32-bh*.8,.48,bh*.8);F(c,cx-.24,y-.32-bh*.55,.48,.05,'rgba(0,0,0,.4)');F(c,cx-.26,y-.32-bh*.8,.52,.06,'#9aa1aa')}}
    else{c.fillStyle=lg(c,y-.32-bh,y-.32,[cols[ci],cols[(ci+5)%cols.length]]);c.fillRect(kx,y-.32-bh,1,bh);F(c,kx,y-.32-bh,1,bh,cols[ci]);
     c.fillStyle='rgba(0,0,0,.28)';c.fillRect(kx+.8,y-.32-bh,.2,bh);F(c,kx,y-.32-bh,1,.1,'rgba(255,255,255,.25)');F(c,kx+.25,y-.32-bh*.6,.45,.28,'rgba(240,235,220,.75)');
     c.strokeStyle='rgba(0,0,0,.35)';c.lineWidth=.04;c.strokeRect(kx,y-.32-bh,1,bh)}}
   F(c,bx,y-.2,5,.2,'#f2b705');F(c,bx,y-.2,5,.05,'rgba(255,255,255,.5)');F(c,bx,y-.03,5,.03,'rgba(0,0,0,.5)')}}
 for(let b=0;b<=3;b++){const ux=cut+.8+b*5.6;F(c,ux,-10,.22,9.4,'#2f6fb0');F(c,ux,-10,.06,9.4,'rgba(255,255,255,.35)');for(let q=-9.8;q<-.8;q+=.4)F(c,ux+.08,q,.06,.08,'#0e2238')}
 // darupálya (I-gerenda) + függőlámpák
 F(c,cut,-10.25,w-cut,.42,lg(c,-10.25,-9.83,['#ffd54a','#d8a400','#8a6a00']));F(c,cut,-10.25,w-cut,.05,'rgba(255,255,255,.5)');rivets(c,cut+.3,w-.3,-10.04,.9,'#6a5200');
 for(const lx of[15.5,21.2,26.8]){F(c,lx-.03,-9.83,.06,.5,'#22252a');c.fillStyle='#2e3238';c.beginPath();c.moveTo(lx-.4,-9.15);c.lineTo(lx+.4,-9.15);c.lineTo(lx+.18,-9.4);c.lineTo(lx-.18,-9.4);c.fill();F(c,lx-.3,-9.17,.6,.06,N?'#fff1c4':'#9aa1aa')}
 // padló és padlójelölés
 F(c,cut,-.6,w-cut,.06,'rgba(0,0,0,.4)');c.fillStyle='#f2b705';for(let x=cut+.3;x<w;x+=1.2)c.fillRect(x,-.62,.6,.06);
 // a vágás éle: vastag acél I-profil + kontúr
 c.fillStyle=hg(c,cut-.25,cut+.25,['#1c1f24','#4a5059','#2b3036']);c.fillRect(cut-.25,-h,.5,h-.6);F(c,cut-.32,-h,.64,.12,'#1b1e22');F(c,cut-.32,-.72,.64,.12,'#1b1e22');rivets(c,cut,cut,-h+.5,1);for(let q=-h+.6;q<-.8;q+=1)rivets(c,cut-.1,cut+.1,q,.2);
 c.lineWidth=.12;c.strokeStyle=OL;c.strokeRect(0,-h,w,h-.6);
 cornice(c,-.2,-h-.12,w+.4,.2,['#4a5059','#2b3036']);
 ao(c,0,w,-.6,.9)}
// ---------- konténerudvar + rakodórámpa (statikus) ----------
function yardStatic(c,N){const cs=[['#c9562a','#7a2e14','МЕДВЕ'],['#2f6fb0','#163d66','M.E.D.V.E.'],['#6b7448','#3a4026',''],['#9aa1aa','#5a6068','СГ-3']];
 gshadow(c,-.3,20.5,.7);
 // rakodórámpa raklapokkal, ládákkal
 F(c,-.3,-1.1,6.5,1.1,lg(c,-1.1,0,['#8a8e94','#5b5f66','#3f4349']));F(c,-.3,-1.1,6.5,.05,'rgba(255,255,255,.4)');hazard(c,-.3,-1.1,6.5,.2);
 for(let i=0;i<3;i++){const px=.3+i*2;F(c,px,-1.35,1.6,.25,'#6a4e2a');for(let k=0;k<3;k++)F(c,px+.05+k*.72,-1.3,.3,.2,'#4a3418');F(c,px,-1.35,1.6,.05,'rgba(255,255,255,.2)');
  c.fillStyle=lg(c,-2.4,-1.35,['#b8915a','#8a6a3a']);c.fillRect(px+.05,-2.4,1.5,1.05);c.strokeStyle='#5a4020';c.lineWidth=.05;c.strokeRect(px+.05,-2.4,1.5,1.05);c.beginPath();c.moveTo(px+.05,-2.4);c.lineTo(px+1.55,-1.35);c.stroke();F(c,px+.05,-2.4,1.5,.06,'rgba(255,255,255,.25)')}
 // konténerek: bordás oldalfal, ajtó-zárrudak, sarokidomok, felirat
 const box=(x,y,w,h,col,dk,t,seed)=>{F(c,x,y,w,h,lg(c,y,y+h,[col,dk]));
  for(let px=x+.3;px<x+w-.2;px+=.32){F(c,px,y+.18,.1,h-.36,'rgba(255,255,255,.12)');F(c,px+.14,y+.18,.12,h-.36,'rgba(0,0,0,.22)')}
  F(c,x,y,w,.18,'rgba(255,255,255,.18)');F(c,x,y+h-.18,w,.18,'rgba(0,0,0,.35)');
  for(const ex of[x,x+w-.25]){F(c,ex,y,.25,h,dk);F(c,ex+.04,y+.04,.17,.17,'#1d2025');F(c,ex+.04,y+h-.21,.17,.17,'#1d2025')}
  for(const lx of[x+w-1.1,x+w-.7]){F(c,lx,y+.25,.06,h-.5,'#c9ced3');F(c,lx-.06,y+h*.55,.18,.12,'#5a6068')}
  for(let i=0;i<3;i++){const rx=x+.8+srnd(seed+i)*(w-2.4);c.fillStyle=lg(c,y+.3,y+h*.7,['rgba(120,55,20,.45)','rgba(120,55,20,0)']);c.fillRect(rx,y+.25,.14,h*.5)}
  if(t){c.font='bold .42px "Zilla Slab",Georgia,serif';c.textAlign='center';c.fillStyle='rgba(0,0,0,.35)';c.fillText(t,x+w/2-.4+.04,y+h/2+.19);c.fillStyle='rgba(255,255,255,.85)';c.fillText(t,x+w/2-.4,y+h/2+.15)}
  c.lineWidth=.06;c.strokeStyle=OL;c.strokeRect(x,y,w,h)};
 box(7,-2.6,6.1,2.6,cs[0][0],cs[0][1],cs[0][2],1);box(13.3,-2.6,6.1,2.6,cs[1][0],cs[1][1],cs[1][2],5);box(9.5,-5.2,6.1,2.6,cs[2][0],cs[2][1],cs[2][2],9);box(14.8,-5.2,4.9,2.6,cs[3][0],cs[3][1],cs[3][2],13);
 // hordók
 for(const bx of[19.8,20.5]){c.fillStyle=hg(c,bx-.3,bx+.3,['#5a2a1a','#b8462a','#4a1e12']);c.fillRect(bx-.3,-1.1,.6,1.1);F(c,bx-.32,-.8,.64,.06,'#2a1208');F(c,bx-.32,-.35,.64,.06,'#2a1208');F(c,bx-.32,-1.14,.64,.08,'#7a8088')}}

// ---------- parallax háttér (csempék, napszak szerint) ----------
const mixC=(a,b,t)=>{const p=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16)),A=p(a),B=p(b);return'#'+A.map((v,i)=>Math.round(v+(B[i]-v)*t).toString(16).padStart(2,'0')).join('')};
function tile(layer,day,hgt){const db=Math.round(day*8)/8,key=layer+'|'+db+'|'+hgt;let t=CX.tiles[key];if(t)return t;for(const k in CX.tiles)if(k.startsWith(layer+'|'))delete CX.tiles[k];
 const TW=1200,dp=Math.min(1.5,W.devicePixelRatio||1);t=document.createElement('canvas');t.width=TW*dp;t.height=hgt*dp;const c=t.getContext('2d');c.scale(dp,dp);t.tw=TW;t.th=hgt;
 if(layer==='mt'){c.fillStyle=mixC('#0c1428','#5a6f8c',db);c.beginPath();c.moveTo(0,hgt);for(let x=0;x<=TW;x+=20){const y=hgt*(.28+.22*Math.sin(x*.009)+.12*Math.sin(x*.023+1)+.05*Math.sin(x*.07));c.lineTo(x,y)}c.lineTo(TW,hgt);c.fill();
  c.fillStyle=mixC('#2a3448','#eef4fa',db);for(let x=0;x<=TW;x+=20){const y=hgt*(.28+.22*Math.sin(x*.009)+.12*Math.sin(x*.023+1)+.05*Math.sin(x*.07));if(y<hgt*.3){c.beginPath();c.moveTo(x-9,y+8);c.lineTo(x,y);c.lineTo(x+9,y+8);c.fill()}}}
 else if(layer==='fo'){c.fillStyle=mixC('#07120d','#2f5a34',db);c.fillRect(0,hgt*.72,TW,hgt*.28);for(let x=0;x<TW;x+=7){const th=hgt*(.18+.22*((Math.sin(x*1.7)+1)/2));c.beginPath();c.moveTo(x-5,hgt*.78);c.lineTo(x,hgt*.78-th);c.lineTo(x+5,hgt*.78);c.fill()}}
 else{ // ipari sziluettek: kémények, hűtőtorony, daru, gyárcsarnokok
  c.fillStyle=mixC('#0b0e14','#4b5563',db);const G=hgt;
  for(let i=0;i<6;i++){const bx=40+i*200;c.fillRect(bx,G*.62,120,G*.38);for(let s=0;s<4;s++){c.beginPath();c.moveTo(bx+s*30,G*.62);c.lineTo(bx+s*30+30,G*.62);c.lineTo(bx+s*30+30,G*.54);c.fill()}
   c.fillRect(bx+130,G*.2,9,G*.8);if(i%2===0){c.beginPath();c.moveTo(bx+150,G);c.quadraticCurveTo(bx+160,G*.6,bx+156,G*.38);c.lineTo(bx+186,G*.38);c.quadraticCurveTo(bx+182,G*.6,bx+192,G);c.fill()}
   if(i%3===1){c.fillRect(bx-20,G*.15,4,G*.85);c.fillRect(bx-60,G*.15,70,3)}}}
 CX.tiles[key]=t;return t}
function para(V){const x=V.x,w=V.w,Ys=V.Ys,K=V.K||10,day=V.day;if(W.SYARD)SYARD.frame(V);/* v8.28: homokos udvar */if(Ys<40)return;if(W.HSKY&&W.THEME&&THEME.hd()){/* v6.08: a hegyek a térbeli talajsáv hátsó szélén érnek véget (js/hd2dslab.js) */const sl=W.HSLAB&&HSLAB.on?HSLAB.D:0;V.Ys=Ys-sl;try{/* v7.0 7. lépés: a hegyek, az erdősáv, a felhők és a hold a Pixi égbolt-menetből (js/gfxsurf.js); a napsugár utána */if(W.GSURF&&GSURF.sky(V)){if(W.HWX&&HWX.rays)HWX.rays(x,w,V.Ys,day,V.ts)}else HSKY.para(V)}finally{V.Ys=Ys}return}/* v6.00: Dioráma témában havas hegyek és fenyves (js/hd2dsky.js) */
 const layers=[['mt',.08,170],['ind',.22,110],['fo',.38,60]];
 for(const[l,f,hgt]of layers){const t=tile(l,day,Math.round(hgt));let off=-((V.rx*K*f)%t.tw);if(off>0)off-=t.tw;for(let ox=off;ox<w;ox+=t.tw)x.drawImage(t,ox,Ys-t.th,t.tw,t.th)}
 // ipari füst és légiakadály-fények a sziluett kéményein
 const f=.22,hI=110,tw=1200,base=-((V.rx*K*f)%tw);
 for(let ox=base-tw;ox<w+tw;ox+=tw)for(let i=0;i<6;i++){const cxp=ox+40+i*200+134,cy=Ys-hI+hI*.2;if(cxp<-40||cxp>w+40)continue;
  for(let k=0;k<4;k++){const ph=((V.ts/5200)+k/4+i*.13)%1;x.fillStyle=`rgba(${day>.5?'200,200,205':'90,92,100'},${(.35*(1-ph)).toFixed(3)})`;x.beginPath();x.arc(cxp+ph*26,cy-ph*34,3+ph*11,0,7);x.fill()}
  if(Math.floor(V.ts/700+i)%2===0){x.fillStyle='#ff3b2f';x.fillRect(cxp+3,cy-2,2.4,2.4)}}}

// ---------- dinamikus elemek ----------
function ccDyn(x,V,sx,Y0,K){const ts=V.ts,night=V.day<.55&&V.lit!==false,m=v=>v*K,X=v=>sx+v*K,Y=v=>Y0+v*K;
 // monitorfal: térkép, görbék, villogó pontok
 const mx=X(1.4),my=Y(-8.2),mw=m(13.2),mh=m(2.2);x.save();x.beginPath();x.rect(mx+1,my+1,mw-2,mh-2);x.clip();
 x.fillStyle='#08283a';x.fillRect(mx,my,mw,mh);x.fillStyle='rgba(80,220,255,.08)';for(let p=1;p<3;p++)x.fillRect(mx+p*mw/3-1,my,2,mh);x.strokeStyle='rgba(80,220,255,.55)';x.lineWidth=1;
 for(let p=0;p<3;p++){const px0=mx+p*mw/3+4,pw=mw/3-8;x.beginPath();for(let i=0;i<=24;i++){const t=i/24,v=Math.sin(t*9+ts/600+p*2)*.3+Math.sin(t*23+ts/300+p)*.12;const yy=my+mh*.55+v*mh*.6;i?x.lineTo(px0+t*pw,yy):x.moveTo(px0,yy)}x.stroke()}
 x.fillStyle='rgba(255,170,40,.9)';for(let i=0;i<6;i++){if(Math.floor(ts/400+i*1.7)%3)x.fillRect(mx+((i*61)%Math.max(1,mw-6))+3,my+mh*.2+((i*37)%Math.max(1,mh*.5)),2.5,2.5)}
 x.restore();
 // az üvegfal osztása a monitorok előtt
 x.fillStyle='#4e5761';for(let i=1;i<6;i++){const px=X(.7+i*(CC.w-1.4)/6);x.fillRect(px-m(.09),my,m(.18),mh)}
 // konzol-LED-ek
 for(let i=0;i<5;i++){x.fillStyle=Math.floor(ts/300+i)%3?'#35d06a':'#ffb020';x.fillRect(X(1.6+i*2.85),Y(-5.45),2,2)}
 // radar (forgó tányér) + antennaárboc villogóval
 const ra=ts/900,rx=X(4.2),ry=Y(-CC.h-1.6);x.strokeStyle='#3a3f46';x.lineWidth=m(.18);x.beginPath();x.moveTo(rx,Y(-CC.h-.6));x.lineTo(rx,ry);x.stroke();
 x.save();x.translate(rx,ry);x.scale(Math.cos(ra),1);x.fillStyle='#8a929c';x.beginPath();x.ellipse(0,0,m(1.1),m(.45),0,0,7);x.fill();x.fillStyle='#e3e7ec';x.beginPath();x.ellipse(0,-m(.06),m(1.02),m(.36),0,0,7);x.fill();
 x.strokeStyle=OL;x.lineWidth=1;x.beginPath();x.ellipse(0,0,m(1.1),m(.45),0,0,7);x.stroke();x.fillStyle='#3a3f46';x.fillRect(-m(.08),-m(.75),m(.16),m(.7));x.restore();
 const ax=X(2.6);x.strokeStyle='#5d6670';x.lineWidth=m(.1);x.beginPath();x.moveTo(ax,Y(-CC.h-1));x.lineTo(ax,Y(-CC.h-5.5));x.stroke();x.lineWidth=Math.max(1,m(.05));x.beginPath();for(let i=1;i<4;i++){x.moveTo(ax-m(.4),Y(-CC.h-1-i*1.2));x.lineTo(ax+m(.4),Y(-CC.h-1-i*1.2))}x.moveTo(ax-m(.35),Y(-CC.h-1));x.lineTo(ax,Y(-CC.h-2.6));x.lineTo(ax+m(.35),Y(-CC.h-1));x.stroke();
 if(W.BLK?BLK(ts,600):Math.floor(ts/600)%2){x.fillStyle='#ff3b2f';x.beginPath();x.arc(ax,Y(-CC.h-5.7),m(.18),0,7);x.fill();if(night)V.GL.push({x:ax,y:Y(-CC.h-5.7),r:m(2),c:'255,60,40',i:.5})}else{x.fillStyle='#5a1a14';x.beginPath();x.arc(ax,Y(-CC.h-5.7),m(.15),0,7);x.fill()}
 // klíma ventilátorok
 for(let i=0;i<3;i++){const fx=X(11.6+i*1.05),fy=Y(-CC.h-1.05),a=ts/120+i;x.strokeStyle='#5a626c';x.lineWidth=Math.max(1.2,m(.1));x.beginPath();for(let b=0;b<3;b++){const q=a+b*2.09;x.moveTo(fx,fy);x.lineTo(fx+Math.cos(q)*m(.36),fy+Math.sin(q)*m(.36))}x.stroke();x.fillStyle='#c9ced3';x.fillRect(fx-1,fy-1,2,2)}
 // éjjel: meleg ablakfény, hideg monitorfény
 if(night){V.lamp(X(8),Y(-6.6),m(9),.75);V.lamp(X(8),Y(-11),m(8),.6);V.lamp(X(2.5),Y(-2),m(4),.6);V.lamp(X(9.8),Y(-2.3),m(6),.55);
  V.GL.push({x:X(8),y:Y(-7.1),r:m(7),c:'80,200,255',i:.18});V.GL.push({x:X(8),y:Y(-11),r:m(6),c:'255,190,110',i:.12});V.GL.push({x:X(2.5),y:Y(-3.7),r:m(2.2),c:'255,220,150',i:.35})}}
const WV=[4,WH.h+2.55,8,WH.h+2.55];/* a tetőventilátorok helye: x, z */
function whDyn(x,V,sx,Y0,K,P){P=P||WV;const ts=V.ts,night=V.day<.55&&V.lit!==false,m=v=>v*K,X=v=>sx+v*K,Y=v=>Y0+v*K,cut=12;
 // futódaru-híd a darupályán, futómacska, kötél, horog, láda
 const t=(Math.sin(ts/4200)+1)/2,bx=X(cut+1+t*(WH.w-cut-4)),dropT=(Math.sin(ts/1900)+1)/2,hy=Y(-9.6+dropT*4.2);
 x.fillStyle='#e0a800';x.fillRect(bx-m(1.4),Y(-10.6),m(2.8),m(.5));x.fillStyle='#ffd54a';x.fillRect(bx-m(1.4),Y(-10.6),m(2.8),m(.1));x.fillStyle='#8a6a00';x.fillRect(bx-m(1.4),Y(-10.18),m(2.8),m(.08));
 x.strokeStyle=OL;x.lineWidth=1;x.strokeRect(bx-m(1.4),Y(-10.6),m(2.8),m(.5));x.fillStyle='#16181b';for(let i=0;i<4;i++)x.fillRect(bx-m(1.25)+i*m(.75),Y(-10.5),m(.35),m(.08));
 x.fillStyle='#3a3f46';x.fillRect(bx-m(.45),Y(-10.15),m(.9),m(.35));
 x.fillStyle=(W.BLK?BLK(ts,250):Math.floor(ts/250)%2)?'#ffb020':'#7a4a08';x.fillRect(bx-m(.2),Y(-10.9),m(.4),m(.3));
 x.strokeStyle='#15171a';x.lineWidth=1;x.beginPath();x.moveTo(bx-m(.15),Y(-9.8));x.lineTo(bx-m(.15),hy);x.moveTo(bx+m(.15),Y(-9.8));x.lineTo(bx+m(.15),hy);x.stroke();
 x.fillStyle='#3a3f46';x.fillRect(bx-m(.35),hy,m(.7),m(.3));x.fillStyle='#f2b705';x.fillRect(bx-m(.35),hy,m(.7),m(.07));
 x.fillStyle='#c7742a';x.fillRect(bx-m(.6),hy+m(.35),m(1.2),m(.9));x.fillStyle='rgba(255,255,255,.2)';x.fillRect(bx-m(.6),hy+m(.35),m(1.2),m(.1));x.fillStyle='rgba(0,0,0,.25)';x.fillRect(bx+m(.4),hy+m(.35),m(.2),m(.9));x.strokeStyle=OL;x.strokeRect(bx-m(.6),hy+m(.35),m(1.2),m(.9));
 // targonca a padlón (oda-vissza), emelő villa, kezelő
 const ft=(Math.sin(ts/3100+1)+1)/2,fx=X(cut+1.5+ft*(WH.w-cut-6)),fy=Y(-.6),dir=Math.cos(ts/3100+1)>0?1:-1;
 x.fillStyle='#2b2e33';x.fillRect(fx-dir*m(.95)-(dir>0?0:m(.35)),fy-m(1.25),m(.35),m(.95)); // ellensúly
 x.fillStyle='#f2b705';x.fillRect(fx-m(.9),fy-m(1.1),m(1.8),m(.8));x.fillStyle='#ffd54a';x.fillRect(fx-m(.9),fy-m(1.1),m(1.8),m(.1));x.fillStyle='rgba(0,0,0,.3)';x.fillRect(fx-m(.9),fy-m(.42),m(1.8),m(.12));
 x.strokeStyle='#2b2e33';x.lineWidth=Math.max(1,m(.08));x.strokeRect(fx-m(.65),fy-m(2.05),m(1.1),m(.95));
 x.fillStyle='#14161a';x.beginPath();x.arc(fx-m(.1),fy-m(1.55),m(.14),0,7);x.fill();x.fillRect(fx-m(.22),fy-m(1.42),m(.26),m(.32));
 x.fillStyle='#15171a';x.beginPath();x.arc(fx-m(.55),fy-m(.25),m(.28),0,7);x.arc(fx+m(.55),fy-m(.25),m(.28),0,7);x.fill();x.fillStyle='#8a929c';x.beginPath();x.arc(fx-m(.55),fy-m(.25),m(.11),0,7);x.arc(fx+m(.55),fy-m(.25),m(.11),0,7);x.fill();
 const lift=(Math.sin(ts/900)+1)/2*m(.8);x.fillStyle='#5d6670';x.fillRect(fx+dir*m(.95),fy-m(2.1),m(.12)*dir,m(2));x.fillRect(fx+dir*m(.95),fy-m(.35)-lift,dir*m(.8),m(.1));
 if(W.BLK?BLK(ts,350):Math.floor(ts/350)%2){x.fillStyle='#ff9a1a';x.fillRect(fx-m(.15),fy-m(2.2),m(.25),m(.15))}
 // tetőventilátorok
 for(let i=0;i<4;i+=2){const cxp=X(P[i]),cyp=Y(-P[i+1]),a=ts/90+4+i*2;x.strokeStyle='#1a1d21';x.lineWidth=1.4;x.beginPath();for(let b=0;b<4;b++){const q=a+b*1.57;x.moveTo(cxp,cyp);x.lineTo(cxp+Math.cos(q)*m(.45),cyp+Math.sin(q)*m(.18))}x.stroke()}
 if(night){V.lamp(X(20),Y(-6),m(10),.7);V.lamp(X(5.6),Y(-2),m(5),.5);for(const lx of[15.5,21.2,26.8])V.GL.push({x:X(lx),y:Y(-9.1),r:m(1.6),c:'255,225,160',i:.4});V.GL.push({x:X(10.95),y:Y(-3),r:m(1.4),c:'255,225,160',i:.4})}}
function outdoor(x,V){const K=V.K||10,Ys=V.Ys,X=v=>V.SX(v),ts=V.ts,night=V.day<.55&&V.lit!==false;
 // betonút a komplexum előtt (szegéllyel, dilatációs hézagokkal)
 const a=X(64),b=X(200);if(b<-20||a>V.w+20)return;if(!(W.SITEB&&SITEB.on)){/* v8.28: a homokos udvaron az utat és a vágányt a festett elülső csík adja */x.fillStyle='#6d7176';x.fillRect(a,Ys-K*.12,b-a,K*.5);x.fillStyle='#8c9096';x.fillRect(a,Ys-K*.12,b-a,K*.1);x.fillStyle='rgba(0,0,0,.25)';x.fillRect(a,Ys+K*.34,b-a,K*.04);
 x.fillStyle='#f2b705';for(let v=64;v<200;v+=3){const p=X(v);if(p>-10&&p<V.w+10){x.fillRect(p,Ys+K*.12,K*1.4,K*.06);x.fillStyle='rgba(0,0,0,.25)';x.fillRect(p+K*2.2,Ys-K*.02,1,K*.36);x.fillStyle='#f2b705'}}
 // iparvasút a raktár előtt (sín + talpfák)
 const r0=X(86),r1=X(148);x.fillStyle='#3a2e24';for(let v=86;v<148;v+=.9){const p=X(v);if(p>-10&&p<V.w+10)x.fillRect(p,Ys+K*.28,K*.45,K*.18)}x.fillStyle='#9aa3ad';x.fillRect(r0,Ys+K*.22,r1-r0,K*.09);x.fillStyle='#d4d9de';x.fillRect(r0,Ys+K*.22,r1-r0,Math.max(1,K*.025));}
 // csőhíd az irányítóközpont és a raktár között (rácsos híd, árnyalt csövek); a tetős épületeknél a képen van
 const p0=X(CC.x+CC.w+1.6),p1=X(WH.x);if(p1>p0&&!(W.SITEB&&SITEB.on)){x.fillStyle='#3a3f46';x.fillRect(p0,Ys-K*8.25,p1-p0,K*.3);x.fillStyle='#6a727c';x.fillRect(p0,Ys-K*8.25,p1-p0,K*.06);
  x.strokeStyle='#4b5057';x.lineWidth=Math.max(1,K*.07);x.beginPath();for(let v=CC.x+CC.w+1.6;v<WH.x;v+=1.2){x.moveTo(X(v),Ys-K*7.95);x.lineTo(X(v+.6),Ys-K*8.25);x.lineTo(X(v+1.2),Ys-K*7.95)}x.stroke();
  for(const[o,col,hi]of[[7.65,'#c9562a','#f08a5a'],[7.25,'#2f6fb0','#6aa8e8'],[6.9,'#9aa1aa','#e1e5ea']]){x.fillStyle=col;x.fillRect(p0,Ys-K*o-K*.14,p1-p0,K*.28);x.fillStyle=hi;x.fillRect(p0,Ys-K*o-K*.1,p1-p0,Math.max(1,K*.05));x.fillStyle='rgba(0,0,0,.3)';x.fillRect(p0,Ys-K*o+K*.08,p1-p0,K*.06)}
  for(const v of[CC.x+CC.w+2.2,WH.x-.6]){x.fillStyle='#3a3f46';x.fillRect(X(v)-K*.15,Ys-K*8,K*.3,K*8);x.fillStyle='rgba(255,255,255,.18)';x.fillRect(X(v)-K*.15,Ys-K*8,K*.06,K*8);x.fillStyle='#2b3036';x.fillRect(X(v)-K*.3,Ys-K*.3,K*.6,K*.3)}}
 // reflektoroszlopok
 if(!(W.SITEB&&SITEB.on))for(const v of[64.5,89,159.6,185]){const p=X(v);if(p<-40||p>V.w+40)continue;x.fillStyle='#2e3033';x.fillRect(p-K*.12,Ys-K*12,K*.24,K*12);x.fillStyle='rgba(255,255,255,.15)';x.fillRect(p-K*.12,Ys-K*12,K*.06,K*12);x.fillStyle='#2b2e33';x.fillRect(p-K*.3,Ys-K*.5,K*.6,K*.5);x.fillStyle='#2e3033';x.fillRect(p-K*.9,Ys-K*12.2,K*1.8,K*.35);
  for(let i=0;i<3;i++){x.fillStyle='#1d2024';x.fillRect(p-K*.85+i*K*.6,Ys-K*12.65,K*.55,K*.5);x.fillStyle=night?'#fff3c0':'#9aa3ad';x.fillRect(p-K*.8+i*K*.6,Ys-K*12.6,K*.45,K*.4)}if(night){V.lamp(p,Ys-K*12,K*16,.85);V.GL.push({x:p,y:Ys-K*12.4,r:K*3,c:'255,235,170',i:.35})}}
 // biztonsági kerítés (dróthálós szakaszok) az udvar mögött
 const f0=X(187),f1=X(204);if(f1>f0&&!(W.YBK&&YBK.on)/* v8.61: a gép sínjén állt; az udvaron festett kerítés van */){x.strokeStyle='rgba(150,160,170,.7)';x.lineWidth=1;x.beginPath();for(let v=187;v<204;v+=.6){const p=X(v);x.moveTo(p,Ys);x.lineTo(p+K*.6,Ys-K*2.2);x.moveTo(p+K*.6,Ys);x.lineTo(p,Ys-K*2.2)}x.stroke();x.fillStyle='#5d6670';for(let v=187;v<=204;v+=3)x.fillRect(X(v)-1,Ys-K*2.4,2,K*2.4);x.fillRect(f0,Ys-K*2.4,f1-f0,2)}}

CX.world=function(V){if(typeof S==='undefined'||typeof document==='undefined'||!document.createElement)return;const x=V.x,Ys=V.Ys,K=V.K||10;CX.hit=[];if(!(Ys>-300&&Ys<V.h+200))return;
 outdoor(x,V);
 if(W.SITEB&&SITEB.on){/* v8.28: a tetős épületek már kint vannak az udvaron (render/sitebld.js); itt csak a kattintható terület */let q=SITEB.hit('cc');if(q)CX.hit.push(q);q=SITEB.hit('wh');if(q)CX.hit.push(q);return}
 const cc=V.SX(CC.x),wh=V.SX(WH.x),yd=V.SX(YARD.x),N=V.day<.55&&V.lit!==false;
 if(W.HSLAB){HSLAB.bld(x,V,CC.x,CC.x+CC.w,CC.h,12,2);HSLAB.bld(x,V,WH.x,WH.x+WH.w,WH.h,14,3)}/* v6.08: mélység (Dioráma) */
 if(cc<V.w+40&&cc+(CC.w+3)*K>-40){blit(x,V,sprite('cc',CC.w+2,CC.h+6.2,1,ccStatic,N),CC.x);ccDyn(x,V,cc,Ys,K);CX.hit.push({id:'cc',x:cc,y:Ys-CC.h*K,w:CC.w*K,h:CC.h*K})}
 if(wh<V.w+40&&wh+WH.w*K>-40){blit(x,V,sprite('wh',WH.w,WH.h+3,1,whStatic,N),WH.x);whDyn(x,V,wh,Ys,K);CX.hit.push({id:'wh',x:wh,y:Ys-WH.h*K,w:WH.w*K,h:WH.h*K})}
 if(yd<V.w+40&&yd+YARD.w*K>-40)blit(x,V,sprite('yd',YARD.w+5,5.4,1,yardStatic,N),YARD.x)};

// ---------- funkció: kártya ----------
function card(id){if(typeof document==='undefined'||!document.getElementById)return;let c=document.getElementById('cxCard');if(!c){c=document.createElement('div');c.id='cxCard';document.body.appendChild(c)}
 let h='';if(id==='cc'){const q=W.QS&&QS.html?QS.html():'';h=`<div class="srh"><b>{i:radio} Irányítóközpont</b><button class="du-btn du-btn--secondary du-btn--icon du-btn--compact srx" aria-label="Bezár" onclick="document.getElementById('cxCard').style.display='none'">{i:close}</button></div><div class="mu">Küldetések és feladatok: a napi és heti kihívások állása. Teljesítéskor a jutalom automatikusan jár.</div><div class="cxq">${q}</div>`}
 else{h=`<div class="srh"><b>{i:box} Alkatrészraktár</b><button class="du-btn du-btn--secondary du-btn--icon du-btn--compact srx" aria-label="Bezár" onclick="document.getElementById('cxCard').style.display='none'">{i:close}</button></div><div class="mu">Alkatrészek és nyersanyagok: a rakomány, a készletek és az eladás.</div><div class="row" style="margin-top:8px"><button class="du-btn du-btn--primary b" onclick="document.getElementById('cxCard').style.display='none';tab=2;view()">{i:box} Raktár megnyitása</button></div>`}
 c.innerHTML=h;c.style.display='block';try{beep(560,.05,.05,'triangle')}catch(e){}}
CX.card=card;CX.dyn={cc:ccDyn,wh:whDyn};CX.lib={R,F,hazard,rivets,bolt,sprite,blit,OL,mixC,lg,hg,srnd,gshadow,ao,clad,corr,brick,glass,win,plaque,pipeH,pipeV,rail,cornice};W.CX=CX;
if(W.on){on('world.sky',V=>{try{para(V)}catch(e){if(W.DBG)DBG.err='complex-sky: '+(e.message||e)}});on('world.back',V=>{try{CX.world(V)}catch(e){if(W.DBG)DBG.err='complex: '+(e.message||e)}})}
if(typeof document!=='undefined'&&document.addEventListener){let dn=null;document.addEventListener('pointerdown',e=>{dn=e.target&&e.target.id==='cv'?{x:e.clientX,y:e.clientY,t:Date.now()}:null},true);
 document.addEventListener('pointerup',e=>{if(!dn||!e.target||e.target.id!=='cv')return;const d=dn;dn=null;if(Math.hypot(e.clientX-d.x,e.clientY-d.y)>9||Date.now()-d.t>600)return;if(W.ZM&&(ZM.t>1||ZM.z>1.02))return;if(W.LOOK&&LOOK.busy())return;
  const r=e.target.getBoundingClientRect(),px0=(window.DESK?DESK.pt(e.clientX-r.left):e.clientX-r.left),py0=(window.DESK?DESK.pt(e.clientY-r.top):e.clientY-r.top),[px,py]=W.LOOK?LOOK.map(px0,py0):[px0,py0];if(W.SITEB&&SITEB.front(px,py))return;for(const H of CX.hit)if(px>=H.x&&px<=H.x+H.w&&py>=H.y&&py<=H.y+H.h){card(H.id);break}},true)}
})(typeof window!=='undefined'?window:globalThis);
