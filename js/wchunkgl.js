/* DrillBear – a sütött kőzetdarabok (js/wchunk.js A és B készlete) és a makett-homály a videokártyán (Pixi), mélyben.
   • Egy darabot ugyanaz a 2D rajzkód süt, egyetlen közös munkavászonra; a kész kép egyszer kerül fel textúrának, utána képkockánként
     csak a sprite-ok helye változik (eddig minden látható darab drawImage-dzsel másolódott a világpufferbe).
   • A két készlet a Pixi-világ jelenetének tetejére kerül (falsáv fölé), a világgal egy rajzban. Izzó rétegnél (HTEX, a két készlet között
     rajzolódik) a B-készlet marad a 2D úton.
   • Makett-homály: a kőzet kis képe (TILT_DS-ed méret) lágy maszkkal a két sávra – a kész világkép visszaolvasása nélkül (js/hd2dfx.js tilt0
     a felszín közelében marad). A sávok és a maszk képlete azonos: tilt0 / mask.
   • Elveszett WebGL-környezet vagy új Pixi-példány: minden darab újra sül. A Pixi textúra-takarítója által elvitt darab hiányzónak számít.
   • Képkockánként nincs foglalás. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('wchunkgl');
const D=W.WCHDATA,cl=(v,a,b)=>v<a?a:v>b?b:v;
const VS='attribute vec2 aP;uniform mat3 projectionMatrix,translationMatrix;uniform vec4 uB;varying vec2 vU;varying float vM;void main(){vU=vec2(aP.x+uB.w,uB.x+aP.y*(uB.y-uB.x));vM=uB.z>.5?1.-aP.y:aP.y;gl_Position=vec4((projectionMatrix*translationMatrix*vec3(aP,1.)).xy,0.,1.);}';
// négy lineáris minta fél képponttal eltolva: lágyabb nagyítás, mint az egyszerű; a maszk: TILT_A·(1−u)^1,6
const FS='precision mediump float;varying vec2 vU;varying float vM;uniform sampler2D uT;uniform vec2 uS;uniform float uA;void main(){vec4 c=(texture2D(uT,vU+uS)+texture2D(uT,vU-uS)+texture2D(uT,vU+vec2(uS.x,-uS.y))+texture2D(uT,vU+vec2(-uS.x,uS.y)))*.25;gl_FragColor=c*(uA*pow(clamp(vM,0.,1.),1.6));}';
const WGL={
 off:false,P:null,app:null,gen:-1,cA:null,cB:null,pA:[],pB:[],cv:null,cx:null,A:false,B:false,all:false,ok:false,tilt:false,rt:null,mT:null,mB:null,mx:null,R:new Float64Array(2),opt:null,
 /* a homály kis képének állapota: kora (képkocka, -1: nincs), a sütések száma, és a kép kamerája (eltolás, lépték, méret) */bq:-1,bu:-1,bc:new Float64Array(5),bx:0,by:0,
 st:{up:0,bl:0},
 // a jelenet elemei (GW.build után, új Pixi-példánynál újra)
 build(P,app,par){WGL.reset();WGL.P=P;WGL.app=app;WGL.gen=W.GFX.gen;WGL.pA.length=WGL.pB.length=0;WGL.cA=new P.Container();WGL.cB=new P.Container();par.addChild(WGL.cA);par.addChild(WGL.cB);
  const n=D.MEM_CH>>1;for(const[c,p]of[[WGL.cA,WGL.pA],[WGL.cB,WGL.pB]])for(let i=0;i<n;i++){const s=new P.Sprite(P.Texture.EMPTY);s.visible=false;c.addChild(s);p.push(s)}
  WGL.rt=null;WGL.mT=WGL.mB=null;WGL.bq=-1;if(P.Mesh&&P.Geometry&&P.Shader&&P.RenderTexture){const geo=new P.Geometry().addAttribute('aP',[0,0,1,0,1,1,0,1],2).addIndex([0,1,2,0,2,3]);
   WGL.rt=P.RenderTexture.create({width:8,height:8});WGL.mx=new P.Matrix();WGL.opt={renderTexture:WGL.rt,clear:true,transform:WGL.mx};
   for(let q=0;q<2;q++){const m=new P.Mesh(geo,P.Shader.from(VS,FS,{uT:WGL.rt,uB:new Float32Array([0,1,q?0:1,0]),uS:new Float32Array(2),uA:0}));m.visible=false;par.addChild(m);if(q)WGL.mB=m;else WGL.mT=m}}},
 ready(){return !WGL.off&&!!WGL.app&&!!W.GFX&&GFX.state==='run'&&GFX.app===WGL.app},
 // minden videokártyás darab eldobása (új környezet)
 reset(){const C=W.WCH;if(!C)return;for(const T of[C.A,C.B])if(T.gl)C.mode(T,false);C.glDrop()},
 sync(){if(WGL.gen!==W.GFX.gen){WGL.reset();WGL.gen=W.GFX.gen}},
 // egy darab: közös munkavászon, saját textúra (js/wchunk.js alloc hívja)
 tile(){if(!WGL.cv){WGL.cv=document.createElement('canvas');WGL.cv.width=WGL.cv.height=D.SZ;WGL.cx=WGL.cv.getContext('2d')}
  const P=WGL.P,b=new P.BaseTexture(WGL.cv,{scaleMode:P.SCALE_MODES.NEAREST,mipmap:P.MIPMAP_MODES.OFF,wrapMode:P.WRAP_MODES.CLAMP});return{cv:WGL.cv,c:WGL.cx,u:0,gl:true,b,tx:new P.Texture(b)}},
 up(t){t.b.update();WGL.app.renderer.texture.bind(t.b,0);WGL.st.up++},
 live(t){return !!(t.b._glTextures&&t.b._glTextures[WGL.app.renderer.CONTEXT_UID])},
 drop(t){try{t.tx.destroy(true)}catch(e){}},
 hide(){if(WGL.cA)WGL.cA.visible=WGL.cB.visible=false;if(WGL.mT)WGL.mT.visible=WGL.mB.visible=false;WGL.A=WGL.B=WGL.all=WGL.tilt=false},
 place(T,p){const C=W.WCH,P=C.P,sc=P.sc,Tc=D.SZ/sc,U0=P.rx*P.K-P.cx,V0=P.ry*P.K-P.cy;let u=0;
  for(let j=T.j0;j<=T.j1;j++)for(let i=T.i0;i<=T.i1;i++){const t=T.map.get(C.key(i,j)),s=p[u];if(!t||!s)continue;u++;if(s.texture!==t.tx)s.texture=t.tx;s.visible=true;s.x=Math.round(P.e+(i*Tc-U0)*sc);s.y=Math.round(P.f+(j*Tc-V0)*sc)}
  for(;u<p.length&&p[u].visible;u++)p[u].visible=false},
 // izzó réteg a képen? (az izzás a két készlet között rajzolódik)
 hot(LY,top,bot){const g=W.THEMEDATA&&THEMEDATA.HTEX&&THEMEDATA.HTEX.GLOW_LY;if(!g)return false;for(let i=0;i<g.length;i++){const l=LY[g[i]];if(l&&l[2]>top&&l[1]<bot)return true}return false},
 /* képkocka, a Pixi-render előtt (js/gfxworld.js): A / B = az adott készlet a videokártyán kész; all = a kőzet 2D rétegciklusára nincs szükség */
 frame(x,dp,w,h,cx,cy,rx,ry,K,Ys,LY,lcc){WGL.hide();const C=W.WCH;WGL.ok=!!C&&C.frame(x,dp,w,h,cx,cy,rx,ry,K,Ys,LY);if(!WGL.ok)return false;C.P.lcc=lcc;
  const g=WGL.ready()&&!!WGL.cA;if(g)WGL.sync();const hot=WGL.hot(LY,ry-cy/K,ry+(h-cy)/K),B=W.GPUB;C.mode(C.A,g);C.mode(C.B,g&&!hot);
  if(!g)return true;const nA=!!(B&&B.off('strat')),nB=!!(B&&B.off('deco'));
  if(!nA&&C.fit(C.A)){WGL.place(C.A,WGL.pA);WGL.cA.visible=WGL.A=true}
  if(!hot&&!nB&&(WGL.A||nA)&&C.fit(C.B)){WGL.place(C.B,WGL.pB);WGL.cB.visible=WGL.B=true}
  WGL.all=WGL.A&&!hot;return true},
 /* a homály két sávja képpontban (js/hd2dfx.js tilt0 képlete): R = [felső, alsó] magasság. H: a világpuffer magassága, k: puffer-képpont / CSS */
 bands(H,k,cy,K,zo,hv){const T=W.THEMEDATA,R=WGL.R,hp=hv*k,q=T.TILT_Q,sz=Number.isFinite(cy)&&K>0?cy*zo:-1,sm=K*T.TILT_SAFE_M*zo;
  R[0]=sz>0?Math.max(0,Math.min(hp*T.TILT_TOP,Math.floor((sz-sm)*k/q)*q)):hp*T.TILT_TOP;R[1]=sz>0?Math.max(0,Math.min(hp*T.TILT_BOT,Math.floor((hp-(sz+sm)*k)/q)*q)):hp*T.TILT_BOT;return R},
 /* a homály előkészítése a fő render előtt: a jelenet kis képe, majd a két maszkolt sáv. Csak ha a teljes statikus kép (A+B) a videokártyán van */
 blur(root,Wd,Hd,s,cy,K,ox,oy,ppm){const F=W.FXG,B=W.GPUB,X=W.HDFX;if(!WGL.mT||!WGL.A||!WGL.B||!X||X.q()<1||!W.THEME||F&&F.tiltOff()||B&&B.off('tilt')){WGL.bq=-1;return false}
  const T=W.THEMEDATA,dpw=THEME.dpw;if(!(dpw>0)||!(s>0)){WGL.bq=-1;return false}const ds=T.TILT_DS*(F?F.tiltK():1),bw=Math.max(8,Math.round(Wd/ds)),bh=Math.max(8,Math.round(Hd/ds)),H0=Hd/dpw,hv=cl(H0-(W.HUDB||0),40,H0),R=WGL.bands(Hd,dpw,cy,K,s/dpw,hv),hp=hv*dpw;
  if(!WGL.keep(Wd,Hd,bw,bh,ox,oy,ppm)){if(WGL.rt.width!==bw||WGL.rt.height!==bh)WGL.rt.resize(bw,bh);WGL.mx.set(bw/Wd,0,0,bh/Hd,0,0);
   WGL.app.renderer.render(root,WGL.opt);WGL.st.bl++}
  WGL.band(WGL.mT,0,R[0],Wd,Hd,bw,bh);WGL.band(WGL.mB,hp-R[1],hp,Wd,Hd,bw,bh);WGL.tilt=true;return true},
 /* v7.49: használható-e még az előző kis kép; igen: bx, by = a mintavétel eltolása (0..1), nem: a mostani kamera feljegyezve. Hibás számnál új kép */
 keep(Wd,Hd,bw,bh,ox,oy,ppm){const c=WGL.bc,b=W.WCH.st.built,dx=ox-c[0],dy=oy-c[1],m=Math.max(Math.abs(dx),Math.abs(dy)),q=WGL.bq;
  if(q>=0&&c[2]===ppm&&c[3]===Wd&&c[4]===Hd&&WGL.rt.width===bw&&WGL.rt.height===bh&&(q<D.TILT_KEEP&&m<=D.TILT_SHIFT*Hd||q<D.TILT_STILL&&m<1&&b===WGL.bu)){WGL.bq=q+1;WGL.bx=-dx/Wd;WGL.by=-dy/Hd;return true}
  c[0]=ox;c[1]=oy;c[2]=ppm;c[3]=Wd;c[4]=Hd;WGL.bu=b;WGL.bq=Number.isFinite(ox)&&Number.isFinite(oy)?0:-1;WGL.bx=WGL.by=0;return false},
 band(m,y0,y1,Wd,Hd,bw,bh){if(!(y1-y0>=1)){m.visible=false;return}m.visible=true;m.x=0;m.y=y0;m.scale.set(Wd,y1-y0);const u=m.shader.uniforms;u.uB[0]=y0/Hd+WGL.by;u.uB[1]=y1/Hd+WGL.by;u.uB[3]=WGL.bx;u.uS[0]=.5/bw;u.uS[1]=.5/bh;u.uA=W.THEMEDATA.TILT_A}
};
W.WGL=WGL;
})(typeof window!=='undefined'?window:globalThis);
