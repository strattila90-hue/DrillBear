/* Drill Up – indítóállás (fúróplatform) a bázison, portáldaruval.
   Lefelé fúrni csak az indítóállásról lehet: ha a gép ráállt, a portáldaru horga megfogja a gép farkát, a platform közepére (a kútfejre)
   húzza, és a hidraulikus felállítóval együtt fúrási helyzetbe emeli. A felszínre is csak itt lehet kijönni (új aknán felfelé fúrva);
   a hazaút ([home]) amúgy is ide vezet, ahol a daru visszafekteti a gépet a platformra.
   A rajz: betonlap a kútfejjel, sárga-fekete szegély, „INDÍTÓÁLLÁS” tábla, két sárga daruláb, gerenda, futómacska, kötél és horog. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('pad');
const cl=(v,a,b)=>Math.min(b,Math.max(a,v)),ease=t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;
const PAD={X:0,TOL:6,MIN:2,LEG:11.5,sx0:null,told:0,
 at(x){return Math.abs((x==null?S.x:x)-PAD.X)<=PAD.TOL},
 // fúrás indítása a felszínen: csak az indítóállásról
 // nyitott világ: bárhol lehet fúrni (a gép beépített hidraulikus felállítója mindenhol felállítja; a platformon a daru segít)
 canDrill(){return true},
 refuse(){const d=PAD.X-S.x;try{toast('{i:crane} Fúrni csak az indítóállásról lehet: állj rá a platformra ('+(d>0?'jobbra {i:play} ':'{i:left} balra ')+Math.round(Math.abs(d))+' m), ott a daru fúrási helyzetbe emeli a gépet.')}catch(e){}},
 noSurf(){try{if(W.ARC)ARC.pl=null}catch(e){}if(Date.now()-PAD.told<4000)return;PAD.told=Date.now();const d=PAD.X-S.x;try{toast('{i:crane} A felszínre csak az indítóállásnál lehet kijönni: fúrj vízszintesen a platform alá ('+(d>0?'jobbra {i:play} ':'{i:left} balra ')+Math.round(Math.abs(d))+' m)'+(S.tr.length?', vagy menj haza ({i:home}).':'.'))}catch(e){}},
 // a vízszintes elmozdulás a hazaút-listába is bekerül (így a [home] pontosan visszatalál)
 shift(d){if(!d)return;S.x+=d;const k=d>0?'R':'L',o=d>0?'L':'R',a=Math.abs(d),tp=S.tr.at(-1);
  if(tp&&tp[0]===k)tp[1]+=a;else if(tp&&tp[0]===o){tp[1]-=a;if(tp[1]<-1e-9){S.tr.pop();S.tr.push([k,-tp[1]])}else if(tp[1]<1e-6)S.tr.pop()}else S.tr.push([k,a])},
 // felállítás közben a daru a platform közepére húzza a gépet
 sim(){const q=W.HYD&&HYD.seq;if(q&&q.dir>0&&S.depth<=.01&&PAD.at(S.x)){if(PAD.sx0===null)PAD.sx0=S.x;const tx=PAD.sx0+(PAD.X-PAD.sx0)*ease(cl(q.p/.6,0,1));PAD.shift(tx-S.x)}else PAD.sx0=null},
 // ---- rajz
 // statikus réteg (talp, lábak, gerenda, fülke, ellensúly) egyszer egy offscreen vászonra; kulcs: K és dpr. Origó: (sx,Ys), 32×19 m
 _st(K,d){const key=K+'|'+d;if(PAD._c&&PAD._c.key===key)return PAD._c.cv;if(typeof document==='undefined'||typeof document.createElement!=='function')return null;const cv=document.createElement('canvas');cv.width=Math.ceil(32*K*d);cv.height=Math.ceil(19*K*d);const c=cv.getContext('2d');
  c.setTransform(d,0,0,d,0,0);c.translate(16*K,17.5*K);PAD._dr(c,K);PAD._c={key,cv};return cv},
 _dr(c,K){const R=(a,b,w,h,f)=>{c.fillStyle=f;c.fillRect(a*K,b*K,w*K,h*K)},C=(a,b,r,f)=>{c.fillStyle=f;c.beginPath();c.arc(a*K,b*K,r*K,0,7);c.fill()},
   haz=(a,b,w,h)=>{c.save();c.beginPath();c.rect(a*K,b*K,w*K,h*K);c.clip();R(a,b,w,h,'#f2b705');c.fillStyle='#1a1a1a';for(let p=a-h;p<a+w;p+=.9){c.beginPath();c.moveTo(p*K,(b+h)*K);c.lineTo((p+.45)*K,(b+h)*K);c.lineTo((p+.45+h)*K,b*K);c.lineTo((p+h)*K,b*K);c.fill()}c.restore()};
  // betonlap + sárga-fekete szegély + kútfej
  R(-12.7,0,25.4,.9,'#8c9096');R(-12.7,.9,25.4,.2,'#6d7176');R(-12.7,0,25.4,.08,'#a9adb3');haz(-12.7,0,25.4,.3);
  R(-.9,-.25,1.8,.3,'#4b5057');R(-.5,-.55,1,.3,'#c8261c');R(-1.1,-.28,2.2,.08,'#d9dde2');
  // két rácsos (K-rácsos) láb talplemezzel, csavarokkal
  const ph=14.2/8;for(const lx of[-11.5,11.5]){R(lx-1,-.3,2,.3,'#5d6168');R(lx-1,-.3,2,.06,'#8b9097');for(const bx of[-.8,-.35,.35,.8])C(lx+bx,-.15,.07,'#2b2d31');
   c.strokeStyle='#c99a00';c.lineWidth=Math.max(1,K*.13);c.beginPath();for(let i=0;i<8;i++){const y0=-.3-i*ph,y1=y0-ph,ym=(y0+y1)/2;c.moveTo((lx-.5)*K,ym*K);c.lineTo((lx+.5)*K,y0*K);c.moveTo((lx-.5)*K,ym*K);c.lineTo((lx+.5)*K,y1*K);c.moveTo((lx-.5)*K,y1*K);c.lineTo((lx+.5)*K,y1*K)}c.stroke();
   R(lx-.65,-14.5,.2,14.2,'#e0a800');R(lx+.45,-14.5,.2,14.2,'#e0a800');R(lx-.65,-14.5,.07,14.2,'#ffd23f');R(lx+.45,-14.5,.07,14.2,'#ffd23f');
   for(let i=0;i<=8;i++)C(lx-.55,-.3-i*ph,.06,'#6b5200'),C(lx+.55,-.3-i*ph,.06,'#6b5200');R(lx-.75,-14.62,1.5,.12,'#8a6a00')}
  // szekrényes gerenda: gradiens, felső/alsó öv, szegecssor, bordák, sárga-fekete vég
  const bg=c.createLinearGradient(0,-15.8*K,0,-14.5*K);bg.addColorStop(0,'#ffd23f');bg.addColorStop(.55,'#e8b412');bg.addColorStop(1,'#b88a00');c.fillStyle=bg;c.fillRect(-15.4*K,-15.8*K,30.8*K,1.3*K);
  R(-15.4,-15.8,30.8,.1,'#fff0a0');R(-15.4,-14.62,30.8,.12,'#7a5c00');R(-15.4,-15.8,30.8,.05,'#8a6a00');c.strokeStyle='rgba(110,80,0,.55)';c.lineWidth=Math.max(1,K*.07);c.beginPath();for(let p=-14.4;p<15.4;p+=2.4){c.moveTo(p*K,-15.7*K);c.lineTo(p*K,-14.6*K)}c.stroke();
  for(let p=-15.1;p<15.3;p+=.6){C(p,-15.55,.06,'#7a5c00');C(p,-14.8,.06,'#7a5c00')}haz(-15.4,-15.8,2.7,1.3);haz(12.7,-15.8,2.7,1.3);
  // kezelőfülke (bal vég): test, tető, ablak, korlát
  R(-15.2,-14.5,2.9,2.5,'#b88a00');R(-15.2,-14.5,2.9,.1,'#ffd23f');R(-15.4,-12.1,3.3,.15,'#5d6168');R(-14.9,-14.1,1.9,1.15,'#18232d');R(-14.9,-14.1,1.9,.12,'#3a4650');
  c.fillStyle='rgba(255,255,255,.16)';c.beginPath();c.moveTo(-14.9*K,-14.1*K);c.lineTo(-14.1*K,-14.1*K);c.lineTo(-14.9*K,-13.3*K);c.fill();R(-12.85,-13.8,.4,1.7,'#8a6a00');
  // ellensúly (jobb vég): beton tömbök, akasztók
  for(let i=0;i<3;i++){R(12.7,-14.5+i*.75,2.6,.7,i%2?'#6a6e75':'#767a82');R(12.7,-14.5+i*.75,2.6,.06,'#9a9ea6')}R(12.9,-14.9,.15,.45,'#3c3f45');R(15,-14.9,.15,.45,'#3c3f45');
  // jelzőlámpa-árbocok
  R(-15.05,-17,.12,1.3,'#3c3f45');R(14.93,-17,.12,1.3,'#3c3f45');
  },
 back(V){const x=V.x,Ys=V.Ys,K=V.K||10;if(!(Ys>-260&&Ys<V.h+120))return;const sx=V.SX(PAD.X),L=V.SX(PAD.X-PAD.LEG),R=V.SX(PAD.X+PAD.LEG);if(R<-60||L>V.w+60)return;
  const PXS=!!(W.GSITE&&GSITE.drew('pad'));/* v7.0 7b: Pixi-módban a szerkezet, a tábla, a fülke fénye és a mélységdobozok a js/gfxsite.js sütött képe */
  if(W.HSLAB&&!PXS){const H=HSLAB;H.post(x,V,PAD.X-PAD.LEG,.8,16.6,6,7);H.post(x,V,PAD.X+PAD.LEG,.8,16.6,6,7);H.bld(x,V,PAD.X-15,PAD.X+15,17.6,6,7,16.6);H.bld(x,V,PAD.X-10,PAD.X+10,.5,7,6)}/* v6.08: a portáldaru hátsó lábai és gerendája, a betonlap mélysége */
  const d=(x.getTransform?x.getTransform().a:1)||1,top=Ys-K*14.5;let cv=null;if(!PXS)try{cv=PAD._st(K,d)}catch(e){}if(PXS){}else if(cv)x.drawImage(cv,sx-16*K,Ys-17.5*K,32*K,19*K);else try{x.save();x.translate(sx,Ys);PAD._dr(x,K);x.restore()}catch(e){}
  // éjjel a fülke ablaka kivilágítva
  const night=V.day!=null&&V.day<.55&&V.lit!==false;if(night&&!PXS){x.fillStyle='rgba(255,214,120,.8)';x.fillRect(sx-14.9*K,Ys-14.1*K,1.9*K,1.15*K);x.fillStyle='rgba(255,214,120,.12)';x.fillRect(sx-15.6*K,Ys-14.5*K,3.7*K,3*K)}
  // villogó piros akadályjelző lámpák a gerenda végén
  const on=W.BLK?BLK(V.ts,600):Math.floor(V.ts/600)%2;for(const bx of[sx-15*K,sx+15*K]){if(on){x.fillStyle='rgba(255,59,47,.22)';x.beginPath();x.arc(bx,Ys-17.2*K,K*.8,0,7);x.fill()}x.fillStyle=on?'#ff3b2f':'#6a1410';x.beginPath();x.arc(bx,Ys-17.2*K,K*.28,0,7);x.fill()}
  // tábla
  if(!PXS){x.fillStyle='rgba(16,18,24,.85)';x.fillRect(sx-K*3.4,top+K*.3,K*6.8,K*1.3);x.strokeStyle='#e0a800';x.lineWidth=Math.max(1,K*.08);x.strokeRect(sx-K*3.4,top+K*.3,K*6.8,K*1.3);x.fillStyle='#ffd23f';x.font='bold '+Math.round(K*.85)+'px "Zilla Slab",Georgia,serif';x.textAlign='center';x.fillText('INDÍTÓÁLLÁS',sx,top+K*1.25);x.textAlign='left'}
  PAD._g={L,R,top,K,sx,Ys}},
 front(V){const g=PAD._g;if(!g||!V.lw)return;const x=V.x,K=g.K,q=W.HYD&&HYD.seq,on=q&&S.depth<=.01&&PAD.at(S.x);let hx,hy;
  if(on){const t=V.lw(-11.2,0);hx=cl(t[0],g.L+K,g.R-K);hy=t[1]-K*1.45}else{hx=g.sx-K*5;hy=g.top+K*4}
  // kötél lengése: a macska mozgásával ellentétes irányba késik, csillapodva
  const w=PAD._w||(PAD._w={hx,s:0});const dx=hx-w.hx;w.hx=hx;w.s=Math.abs(dx)>K*3?0:cl(w.s*.9-dx*.5,-K*.7,K*.7);const sw=q?w.s+Math.sin(V.ts/380)*K*.03:Math.sin(V.ts/1300)*K*.05,bx=hx+sw,ty=g.top;
  if(W.GSITE&&GSITE.hook(x,V,hx,hy,bx,ty,K))return;/* v7.0 7b: a futómacska, a kötelek és a horog Pixi-n (külön, a gép előtti menetben) */
  // futómacska: keret, kerekek a gerenda alsó övén
  x.fillStyle='#2b2d31';x.fillRect(hx-K*.9,ty-K*.05,K*1.8,K*.75);x.fillStyle='#e0a800';x.fillRect(hx-K*.9,ty-K*.05,K*1.8,K*.12);x.fillStyle='#4b5057';x.fillRect(hx-K*.6,ty+K*.7,K*1.2,K*.3);
  for(const o of[-.65,-.2,.2,.65]){x.fillStyle='#15171a';x.beginPath();x.arc(hx+o*K,ty-K*.02,K*.15,0,7);x.fill();x.fillStyle='#8b9097';x.beginPath();x.arc(hx+o*K,ty-K*.02,K*.06,0,7);x.fill()}
  // kötélcsigasor: 4 ág acélkötél a macskától a horogszerkezetig
  x.strokeStyle='#23262b';x.lineWidth=Math.max(1,K*.09);x.beginPath();for(const o of[-.36,-.12,.12,.36]){x.moveTo(hx+o*K,ty+K*.95);x.quadraticCurveTo(hx+o*K+sw*.25,(ty+hy)/2,bx+o*K*.7,hy+K*.05)}x.stroke();
  x.strokeStyle='rgba(200,205,212,.35)';x.lineWidth=Math.max(1,K*.03);x.stroke();
  // csigaház + sárga-fekete csíkos horogtest + horog
  x.fillStyle='#2b2d31';x.fillRect(bx-K*.55,hy,K*1.1,K*.45);for(const o of[-.25,.25]){x.fillStyle='#9aa0a8';x.beginPath();x.arc(bx+o*K,hy+K*.2,K*.14,0,7);x.fill()}
  x.save();x.beginPath();x.rect(bx-K*.42,hy+K*.45,K*.84,K*.4);x.clip();x.fillStyle='#f2b705';x.fillRect(bx-K*.42,hy+K*.45,K*.84,K*.4);x.fillStyle='#1a1a1a';for(let p=-.9;p<.5;p+=.4){x.beginPath();x.moveTo(bx+p*K,hy+K*.85);x.lineTo(bx+(p+.2)*K,hy+K*.85);x.lineTo(bx+(p+.6)*K,hy+K*.45);x.lineTo(bx+(p+.4)*K,hy+K*.45);x.fill()}x.restore();
  x.strokeStyle='#bfc3c9';x.lineWidth=Math.max(1.5,K*.12);x.lineCap='round';x.beginPath();x.moveTo(bx,hy+K*.85);x.lineTo(bx,hy+K*1.02);x.stroke();x.beginPath();x.arc(bx,hy+K*1.25,K*.22,-Math.PI*.55,Math.PI*.95);x.stroke();x.lineCap='butt'}};
W.PAD=PAD;
if(W.on){on('sim',()=>{try{if(typeof S!=='undefined')PAD.sim()}catch(e){}});
 on('world.back',V=>{try{PAD.back(V)}catch(e){if(W.DBG)DBG.err='pad: '+(e.message||e)}});
 on('world.front',V=>{try{PAD.front(V)}catch(e){if(W.DBG)DBG.err='pad2: '+(e.message||e)}})}
})(typeof window!=='undefined'?window:globalThis);
