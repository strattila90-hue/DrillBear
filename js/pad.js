/* Drill Up – indítóállás (fúróplatform) a bázison, 
   Lefelé fúrni csak az indítóállásról lehet: ha a gép ráállt, a portáldaru horga megfogja a gép farkát, a platform közepére (a kútfejre)
   húzza, és a hidraulikus felállítóval együtt fúrási helyzetbe emeli. A felszínre is csak itt lehet kijönni (új aknán felfelé fúrva);
   a hazaút ([home]) amúgy is ide vezet, ahol a daru visszafekteti a gépet a platformra.
   A rajz: betonlap a kútfejjel és a LIFT talapzata (v8.22: a sárga portáldaru megszűnt, a gépet a js/gantry.js bakdaruja fogja). */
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
 // statikus réteg (talp, lábak, gerenda, fülke, ellensúly) egyszer egy offscreen vászonra; kulcs: K és dpr. Origó: (sx,Ys), 32×4 m
 _st(K,d){const key=K+'|'+d;if(PAD._c&&PAD._c.key===key)return PAD._c.cv;if(typeof document==='undefined'||typeof document.createElement!=='function')return null;const cv=document.createElement('canvas');cv.width=Math.ceil(32*K*d);cv.height=Math.ceil(4*K*d);const c=cv.getContext('2d');
  c.setTransform(d,0,0,d,0,0);c.translate(16*K,2.5*K);PAD._dr(c,K);PAD._c={key,cv};return cv},
 _dr(c,K){const R=(a,b,w,h,f)=>{c.fillStyle=f;c.fillRect(a*K,b*K,w*K,h*K)},C=(a,b,r,f)=>{c.fillStyle=f;c.beginPath();c.arc(a*K,b*K,r*K,0,7);c.fill()},
   haz=(a,b,w,h)=>{c.save();c.beginPath();c.rect(a*K,b*K,w*K,h*K);c.clip();R(a,b,w,h,'#f2b705');c.fillStyle='#1a1a1a';for(let p=a-h;p<a+w;p+=.9){c.beginPath();c.moveTo(p*K,(b+h)*K);c.lineTo((p+.45)*K,(b+h)*K);c.lineTo((p+.45+h)*K,b*K);c.lineTo((p+h)*K,b*K);c.fill()}c.restore()};
  // betonlap + sárga-fekete szegély + kútfej
  R(-12.7,0,25.4,.9,'#55514a');R(-12.7,.9,25.4,.2,'#3a3732');R(-12.7,0,25.4,.08,'#7a756b');
  // a LIFT talapzata (render/lift.js)
  if(W.LIFTR){c.save();c.scale(K,K);LIFTR.deck(c);c.restore()}
  },
 // v8.22: a sárga portáldaru megszűnt; a lap és a talapzat maradt
 back(V){const x=V.x,Ys=V.Ys,K=V.K||10;if(!(Ys>-260&&Ys<V.h+120))return;const sx=V.SX(PAD.X);if(sx+16*K<-60||sx-16*K>V.w+60)return;if(W.GSITE&&GSITE.drew('pad'))return;/* v7.0 7b: Pixi-módban a js/gfxsite.js sütött képe */
  if(W.HSLAB&&!(W.FRB&&FRB.on))HSLAB.bld(x,V,PAD.X-10,PAD.X+10,.5,7,6);
  const d=(x.getTransform?x.getTransform().a:1)||1;let cv=null;try{cv=PAD._st(K,d)}catch(e){}if(cv)x.drawImage(cv,sx-16*K,Ys-2.5*K,32*K,4*K);else try{x.save();x.translate(sx,Ys);PAD._dr(x,K);x.restore()}catch(e){}}};
W.PAD=PAD;
if(W.on){on('sim',()=>{try{if(typeof S!=='undefined')PAD.sim()}catch(e){}});
 on('world.back',V=>{try{PAD.back(V)}catch(e){if(W.DBG)DBG.err='pad: '+(e.message||e)}})}
})(typeof window!=='undefined'?window:globalThis);
