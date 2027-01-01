/* Drill Up – a felszín PixiJS-rétege (v7.0, 7. lépés), 2/2: a TALAJ- és BÁZIS-menet (a C2D fűszegély helyén, a járatok előtt).
   Sorrend: talajsáv (ground_turf, a domborzatot követő háló, a világhoz rögzített UV) -> depóvágány (rail_track, ugyanígy, 10–700 m)
   -> depócsarnok + készlet -> trafó -> műhely -> üzemanyag-tartály -> díszek, munkás -> vonat (mozdony, kocsik, rakomány) -> fenyők.
   A mozdulatlan épületek egyszer sülnek kész textúrába (RenderTexture, a képernyőhöz illő BAKE_PPM-lépcső px/m-rel): újra csak szint- (trafó), lámpa- (műhely)
   vagy nyelvváltáskor (feliratok, HU/EN), illetve új Pixi-példánynál. Képkockánként épületenként 1 sprite, a tint a napszak.
   A C2D a fényeket, a kattintható területeket, a táblákat, a szikrákat és a jelzőfényeket továbbra is maga rajzolja (GSURF.gOn alatt
   a szerkezetet kihagyja). Képkockánként nincs foglalás: a hálók pufferei, a spritek és a színek egyszer készülnek. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('gfxbase');
const D=W.GSDATA,G0=()=>W.GSURF;
const L=(hu,en)=>{try{return W.I18N&&I18N.lang!=='hu'?en:hu}catch(e){return hu}};
const BK=Object.freeze(['shed','trafo','ws','tank']);
const rnd=n=>((Math.sin(n*127.1)*43758.5)%1+1)%1;// = index.html rnd (a fák helye ugyanaz)
const GBASE={lim:-1,mis:0,nb:0,B:{},n:{pine:0,car:0},yb:0,tp:0,ppm:48,
 // egy háló (talaj vagy vágány): MESH_MAX pontpár, háromszögsáv
 strip(P,tex){const N=D.MESH_MAX,v=new Float32Array(N*4),uv=new Float32Array(N*4),ix=new Uint16Array((N-1)*6);
  for(let i=0;i<N-1;i++){const a=i*2,o=i*6;ix[o]=a;ix[o+1]=a+1;ix[o+2]=a+2;ix[o+3]=a+1;ix[o+4]=a+3;ix[o+5]=a+2}
  const me=new P.SimpleMesh(tex,v,uv,ix,P.DRAW_MODES.TRIANGLES);me.autoUpdate=false;return{me,v,uv,vb:me.geometry.getBuffer('aVertexPosition'),ub:me.geometry.getBuffer('aTextureCoord')}},
 part(P,k,ax,ay){const s=new P.Sprite(G0().sub('parts',D.PARTS[k]));s.anchor.set(ax,ay);s.pk=k;return s},
 build(P){const C=P.Container,r=new C(),S=G0();GBASE.r=r;GBASE.P=P;
  GBASE.turf=GBASE.strip(P,S.T.turf);GBASE.rail=GBASE.strip(P,S.T.rail);GBASE.road=GBASE.strip(P,P.Texture.WHITE);GBASE.road.me.visible=false;GBASE.roadT=null;r.addChild(GBASE.turf.me);r.addChild(GBASE.road.me);r.addChild(GBASE.rail.me);
  GBASE.B={};for(const k of BK){const s=new P.Sprite(P.Texture.WHITE);s.visible=false;GBASE.B[k]={s,key:-1,rt:null,m0:0,top:0,wm:1,hm:1};}
  r.addChild(GBASE.B.shed.s);GBASE.stock=new P.Sprite(P.Texture.WHITE);GBASE.stock.tint=S.hx(D.SHED.STOCK_C);r.addChild(GBASE.stock);
  r.addChild(GBASE.B.trafo.s);r.addChild(GBASE.B.ws.s);r.addChild(GBASE.B.tank.s);
  GBASE.dec=[];for(let i=0;i<D.DECOR.length;i++){const s=GBASE.part(P,D.DECOR[i][0],.5,1);s.wm=D.DECOR[i][1];r.addChild(s);GBASE.dec.push(s)}
  const wk=GBASE.part(P,'worker',.5,1);wk.wm=D.WORKER_X;r.addChild(wk);GBASE.dec.push(wk);
  if(W.GYARD)GYARD.build(P,r);// v7.16 F4/F5: olajtartály, depólánc (render/gfxyard.js) – a vonat mögött
  GBASE.car=[];GBASE.load=[];const hp=D.PARTS.hopper,pp=D.PARTS.pebbles;for(let i=0;i<D.TRAIN.MAX;i++){const c=GBASE.part(P,'hopper',.5,1),q=GBASE.part(P,'pebbles',.5,1);q.tint=S.hx(D.TRAIN.LOAD_C);q.position.set(0,-hp[3]*.74);q.width=D.TRAIN.LOAD_W*hp[2];q.height=q.width*pp[3]/pp[2];q.visible=false;r.addChild(c);c.addChild(q);GBASE.car.push(c);GBASE.load.push(q)}
  GBASE.loco=GBASE.part(P,'loco',.5,1);r.addChild(GBASE.loco);
  if(W.GSITE)GSITE.build(P,r);// 7b: labor, fúróállomás, indítóállás, ablakfény (js/gfxsite.js)
  GBASE.pine=[];for(let i=0;i<D.PINE_MAX;i++){const s=new P.Sprite(S.T.pine);s.anchor.set(.5,D.PINE_BASE_V);s.visible=false;r.addChild(s);GBASE.pine.push(s)}
  GBASE.pc=S.col('pine');GBASE.nightT=S.hx(D.TURF_NIGHT);GBASE.nightR=S.hx(D.RAIL_NIGHT);return r},
 // ---- sütés: egy épület kész textúrába (csak kulcsváltáskor) ----
 bake(k,key,m0,top,wm,hm,fill){const B=GBASE.B[k],P=GBASE.P,G=W.GFX,S=G0();if(B.key===key&&B.rt&&B.g===(G?G.gen|0:0))return B;if(GBASE.lim>=0&&--GBASE.lim<0){GBASE.lim=0;GBASE.mis++;return B}/* v8.62: próbakörben csak ennyi épület sülhet, a többi a következő képkockákra marad */const ppm=GBASE.ppm,c=new P.Container();
  try{fill(c,P,m0,top);c.scale.set(ppm,ppm);c.position.set(0,0);
   const tw=Math.ceil(wm*ppm),th=Math.ceil(hm*ppm);if(!B.rt)B.rt=P.RenderTexture.create({width:tw,height:th,resolution:1});else if(B.rt.width!==tw||B.rt.height!==th)B.rt.resize(tw,th);
   G.app.renderer.render(c,{renderTexture:B.rt,clear:true});B.s.texture=B.rt;B.key=key;B.g=G?G.gen|0:0;B.m0=m0;B.top=top;B.wm=wm;B.hm=hm;S.st.bake++;GBASE.nb++}
  finally{/* v8.34: a feliratok saját vászna is felszabadul – eddig minden újrasütés ott hagyta a memóriában */try{for(let i=c.children.length-1;i>=0;i--){const t=c.children[i];if(P.Text&&t instanceof P.Text){c.removeChild(t);t.destroy(true)}}}catch(e){}try{c.destroy({children:true,texture:false,baseTexture:false})}catch(e){}}return B},
 // a sütés segédei (méterben; X: a bal széltől, Y: a tetőtől lefelé)
 tile(c,P,k,x,y,w,h,tm,tint){const t=new P.TilingSprite(G0().T[k],w,h);t.position.set(x,y);const s=tm/(G0().T[k].width||256);t.tileScale.set(s,s);if(tint!=null)t.tint=tint;c.addChild(t);return t},
 rect(c,P,x,y,w,h,tint){const s=new P.Sprite(P.Texture.WHITE);s.position.set(x,y);s.width=w;s.height=h;s.tint=tint;c.addChild(s);return s},
 pt(c,P,k,x,yb,sc,tint){const p=D.PARTS[k],s=GBASE.part(P,k,.5,1);s.position.set(x,yb);s.width=p[4]*(sc||1);s.height=p[5]*(sc||1);if(tint!=null)s.tint=tint;c.addChild(s);return s},
 /* v8.20: a műhely homlokzatán a név helyett (azt a gép előtti tábla írja ki) réz fogaskerék két szárnnyal; hm: a magassága (m) */
 crest(c,P,x,y,hm){const s=hm*.5,X=x,Y=y,g=new P.Graphics(),T=D.CREST;for(let k=0;k<2;k++){const o=k?0:.07*s,C=k?T.C:T.EDGE,e=k?0:.05*s;g.beginFill(C);
   for(let i=0;i<T.N;i++){const a=i/T.N*Math.PI*2,q=.17,r=1.02*s+e,b=.74*s;g.drawPolygon([X+Math.cos(a-q)*b,Y+o+Math.sin(a-q)*b,X+Math.cos(a-q*.7)*r,Y+o+Math.sin(a-q*.7)*r,X+Math.cos(a+q*.7)*r,Y+o+Math.sin(a+q*.7)*r,X+Math.cos(a+q)*b,Y+o+Math.sin(a+q)*b])}
   g.drawCircle(X,Y+o,.8*s+e);for(const f of[-1,1])for(let i=0;i<3;i++){const w=(4.4-i*1.1)*s,x0=1.45*s;g.drawRect(f>0?X+x0:X-x0-w,Y+o+(i-1)*.5*s-.09*s-e/2,w,.18*s+e)}g.endFill()}
  g.beginFill(T.EDGE);g.drawCircle(X,Y,.42*s);g.endFill();g.beginFill(T.HI);g.drawCircle(X,Y,.2*s);g.endFill();c.addChild(g)},
 text(c,P,str,x,y,hm,fillC){const ppm=GBASE.ppm,t=new P.Text(str,{fontFamily:D.FONT,fontSize:Math.round(hm*ppm),fontWeight:'bold',fill:fillC||'#ffffff',stroke:'#1a1410',strokeThickness:Math.max(1,Math.round(hm*ppm*.12))});
  t.anchor.set(.5,.5);t.position.set(x,y);t.scale.set(1/ppm,1/ppm);c.addChild(t);return t},
 fWS(lit){return(c,P,m0,top)=>{const S=G0(),w=D.WS,X=m=>m-m0,Y=z=>top-z,x0=w.X0,pg=D.GAIN.panel;
  /* v7.17: a festett műhelykép (render/scene.js), éjjel a fényréteggel; a felirat a kép fatábláján (HU/EN) */
  if(W.SCN&&SCN.ws(c,P,X,Y,lit,(tx,ty,hm)=>GBASE.crest(c,P,tx,ty,hm)))return;
  GBASE.pt(c,P,'chimney',X(x0+w.CHIM_X),Y(w.H),1);
  GBASE.tile(c,P,'brick',X(x0),Y(w.H),w.W,w.H,D.BRICK_M);
  const g=new P.Graphics(),M=new P.Matrix();M.scale(D.PANEL_M/(S.T.panel.width||256),D.PANEL_M/(S.T.panel.width||256));
  g.beginTextureFill({texture:S.T.panel,color:S.gainH(S.hx(w.ROOF_C),pg),matrix:M});const pts=[X(x0-.8),Y(w.H)];
  for(let i=0;i<w.TEETH;i++){pts.push(X(x0+3+i*8),Y(w.ROOF),X(x0+7+i*8),Y(w.H))}pts.push(X(x0+w.W+.8),Y(w.H));g.drawPolygon(pts).endFill();c.addChild(g);
  for(let i=0;i<w.WIN_X.length;i++)GBASE.pt(c,P,'win',X(x0+w.WIN_X[i]+1.2),Y(w.WIN_Y),1,lit?S.hx(D.LIT_WIN):null);
  const sg=w.SIGN;GBASE.rect(c,P,X(x0+sg[0]),Y(sg[1]+sg[3]),sg[2],sg[3],S.hx(w.SIGN_C));GBASE.crest(c,P,X(x0+sg[0]+sg[2]/2),Y(sg[1]+sg[3]/2),sg[3]*.7);
  GBASE.pt(c,P,'door',X(x0+w.DOOR_X+D.PARTS.door[4]/2),Y(0),1,lit?S.hx(D.LIT_DOOR):null)}},
 fTank(){return(c,P,m0,top)=>{const p=D.PARTS.boiler,x=D.TANK.X0+p[4]/2-m0;GBASE.pt(c,P,'boiler',x,top,1)/* a név a táblán van: render/bldsign.js */}},
 fTrafo(lv){return(c,P,m0,top)=>{const S=G0(),T=D.TRAFO,X=m=>T.X0+m-m0,Y=z=>top-z,f=T.FENCE,pc=S.hx(T.POLE_C);
  GBASE.rect(c,P,X(f[0]),Y(.3),f[1]-f[0],.3,S.hx(T.CONC_C));for(let m=f[0];m<=f[1]+1e-6;m+=1)GBASE.rect(c,P,X(m)-.05,Y(f[2]),.1,f[2],pc);
  for(const z of [1.2,f[2]])GBASE.rect(c,P,X(f[0]),Y(z),f[1]-f[0],.08,pc);
  GBASE.pt(c,P,'trafo',X(T.T1+D.PARTS.trafo[4]/2),Y(.3),1);if(lv>=2)GBASE.pt(c,P,'trafo',X(T.T2+D.PARTS.trafo[4]*T.T2K/2),Y(.3),T.T2K);
  GBASE.tile(c,P,'lattice',X(T.MAST_X-T.MAST_W/2),Y(T.MAST_H),T.MAST_W,T.MAST_H,T.MAST_W,S.gainH(S.hx(T.MAST_C),D.GAIN.lattice));
  GBASE.rect(c,P,X(T.MAST_X-T.ARM[0]/2),Y(T.MAST_H+T.ARM[1]),T.ARM[0],T.ARM[1],S.hx(T.ARM_C));
  for(let i=0;i<T.INS.length;i++)GBASE.rect(c,P,X(T.MAST_X+T.INS[i])-.08,Y(T.MAST_H),.16,.6,S.hx(T.INS_C))}},
 fShed(){return(c,P,m0,top)=>{if(W.FRB&&FRB.part(c,P,'sf',m=>m-m0,z=>top-z))return;/* v8.28: a csarnok új homlokzata */const S=G0(),H=D.SHED,X=m=>m-m0,Y=z=>top-z,pg=D.GAIN.panel;
  GBASE.tile(c,P,'panel',X(H.X0),Y(H.Y0+H.H),H.W,H.H,D.PANEL_M,S.gainH(S.hx(H.WALL_C),pg));
  const g=new P.Graphics(),M=new P.Matrix(),k=D.PANEL_M/(S.T.panel.width||256);M.scale(k,k);g.beginTextureFill({texture:S.T.panel,color:S.gainH(S.hx(H.ROOF_C),pg),matrix:M});
  g.drawPolygon([X(H.X0-H.EAVE),Y(H.Y0+H.H),X(H.X0+H.W/2),Y(H.ROOF),X(H.X0+H.W+H.EAVE),Y(H.Y0+H.H)]).endFill();c.addChild(g)}},
 // a sütött kulcsok (egész szám: nincs szövegfoglalás)
 lang(){try{return W.I18N&&I18N.lang!=='hu'?1:0}catch(e){return 0}},
 // a sütés lépcsője az eszköz-px/m-hez (K · a világ-puffer nagyítása): a legkisebb, ami ≥ annál (a 4 lépcső indexe a kulcs része)
 pick(K){const Q=D.BAKE_PPM,d=K*G0().k;let i=0;while(i<Q.length-1&&Q[i]<d)i++;GBASE.ppm=Q[i];return i},
 bakeAll(lit,K){const S=G0(),lg=GBASE.lang(),v=(S.ver*4+GBASE.pick(K))*4;let lv=1;try{lv=W.SRF?SRF.lv('tr'):1}catch(e){}
  GBASE.bake('ws',v+(lit?1:0)+lg*2,D.WS.X0-1,D.WS.H+6.6,D.WS.W+2,D.WS.H+6.6,lit?GBASE.fWSl:GBASE.fWSd);
  GBASE.bake('tank',v+lg,D.TANK.X0,D.PARTS.boiler[5],D.PARTS.boiler[4],D.PARTS.boiler[5],GBASE.fTk);
  GBASE.bake('trafo',v+(lv>=2?1:0),D.TRAFO.X0-.6,D.TRAFO.MAST_H+.6,D.TRAFO.MAST_X+D.TRAFO.ARM[0]/2+1,D.TRAFO.MAST_H+.6,lv>=2?GBASE.fTr2:GBASE.fTr1);
  GBASE.bake('shed',v,D.SHED.X0-D.SHED.EAVE,D.SHED.ROOF,D.SHED.W+2*D.SHED.EAVE,D.SHED.ROOF,GBASE.fSh)},
 place(k,V,tint){const B=GBASE.B[k],s=B.s,K=V.K,x0=V.cx+(B.m0-V.rx)*K,w=B.wm*K;s.visible=x0+w>-20&&x0<V.w+20;if(!s.visible)return 1e9;
  s.x=x0;s.y=V.Ys-B.top*K;s.width=w;s.height=B.hm*K;s.tint=tint;return s.y},
 // a HSLAB mélység-dobozai a sütött épületek MÖGÉ (a C2D ezeket a homlokzat előtt rajzolta; GSURF.gOn alatt ott kimaradnak)
 pre(x,V){const H=W.HSLAB;if(!H||!H.on||!V)return;if(W.FRB&&FRB.on){/* v8.28: a tetők, oldalfalak már kint vannak (render/frontbld.js) */if(W.GSITE)GSITE.pre(x,V);return}try{H.bld(x,V,-46,-24,5.6,10,0);H.bld(x,V,-21,-15.4,3.2,2.6,1);const T=D.TRAFO.X0;H.bld(x,V,T+.4,T+3.4,2.9,2.4,5);if((W.SRF?SRF.lv('tr'):1)>=2)H.bld(x,V,T+5.2,T+7.75,2.5,2,5);if(W.GSITE)GSITE.pre(x,V)}catch(e){}},
 gy(m,V,hill){return hill&&W.HILL?V.Ys-(HILL.E(m)-HILL.e0)*V.K:V.Ys},
 // a domborzatot követő sáv: a világhoz rögzített u, függőleges kihúzás (fű, talpfa függőleges marad)
 band(Sb,V,hill,m0,m1,per,up,dn,vb){const K=V.K,N=D.MESH_MAX,v=Sb.v,uv=Sb.uv;if(!(m1>m0)){Sb.me.visible=false;return 0}
  const st=Math.max(D.TURF_STEP_PX/K,(m1-m0)/(N-2)),base=Math.floor(m0/per)*per;let i=0,ym=1e9,yb=-1e9;
  for(let m=m0;i<N;i++,m+=st){const mm=m>m1?m1:m,x=V.cx+(mm-V.rx)*K,y=GBASE.gy(mm,V,hill),o=i*4,u=(mm-base)/per;
   v[o]=x;v[o+1]=y-up;v[o+2]=x;v[o+3]=y+dn;uv[o]=u;uv[o+1]=D.UV_EPS;uv[o+2]=u;uv[o+3]=vb-D.UV_EPS;if(y-up<ym)ym=y-up;if(y+dn>yb)yb=y+dn;if(mm>=m1){i++;break}}
  for(let j=i;j<N;j++){const o=j*4,p=(i-1)*4;v[o]=v[p];v[o+1]=v[p+1];v[o+2]=v[p+2];v[o+3]=v[p+3];uv[o]=uv[p];uv[o+1]=uv[p+1];uv[o+2]=uv[p+2];uv[o+3]=uv[p+3]}
  Sb.vb.update();Sb.ub.update();Sb.me.visible=true;if(yb>GBASE.yb)GBASE.yb=yb;return ym},
 roadBand(V,hill,mL,mR,day){const R=W.SCNDATA&&SCNDATA.ROAD,Sb=GBASE.road,S=G0();if(!Sb)return;Sb.me.alpha=GBASE.turf.me.alpha;/* v8.28: az udvaron nincs aszfaltút */if(!R||!W.SCN||!SCN.ok('road')){Sb.me.visible=false;return}
  if(!GBASE.roadT){const P=GBASE.P,t=P.Texture.from(SCN.I.road);if(t.baseTexture&&P.WRAP_MODES)t.baseTexture.wrapMode=P.WRAP_MODES.REPEAT;GBASE.roadT=t;Sb.me.texture=t;GBASE.roadN=S.hx(R.NIGHT)}
  const th=R.M[1]*V.K,a=Math.max(mL,R.X[0]),b=Math.min(mR,R.X[1]);if(!(b>a)){Sb.me.visible=false;return}GBASE.band(Sb,V,hill,a,b,R.M[0],th*R.GND_V,th*(1-R.GND_V),1);Sb.me.tint=S.mix(GBASE.roadN,0xffffff,day)},
 // a talaj- és bázis-menet: true = a Pixi rajzolta (a C2D fűszegély, épületszerkezet, vágány, vonat és fenyők kimarad)
 ground(x,V,hill){const S=G0();S.gOn=false;if(!V||!S.want()||!GBASE.r)return false;const K=V.K||10,Ys=V.Ys,rx=V.rx;
  if(!(K>0)||!Number.isFinite(Ys)||!Number.isFinite(rx)||Ys+D.TURF_M[1]*K<0||Ys-20*K>V.h)return false;
  /* v7.16 F3: a bázis sávja előre sütött 2D csempékből (render/surfbake.js) – Pixi-render és visszaolvasás nélkül */if(W.SBK&&SBK.ground(x,V,hill)){S.gOn=true;return true}
  if(hill&&GBASE.bare(V)){/* v8.34: a homokos domboldalon a Pixi-sávok teljesen átlátszók – egy egész képernyős WebGL-menet és másolás marad ki */S.gOn=true;return true}
  if(!S.prep(x,V.zo))return false;S.back();const top=GBASE.lay(V,hill);
  S.blit(x,GBASE.r,top-2,GBASE.yb+2);S.st.gnd++;S.gOn=true;return true},
 // nincs mit rajzolni: a homok teljes erővel takarja a füvet, utat, sínt, a bázis épületei és a vonat a képen kívül vannak
 bare(V){const Z=D.SBAKE.ZONE,Y=W.SYARD;if(!Y||!(Y.A>=1))return false;const mL=V.rx-(V.cx+60)/V.K,mR=V.rx+(V.w-V.cx+60)/V.K;if(mR>Z[0]-6&&mL<Z[1]+60/* a legtöbb kocsis vonat vége */)return false;
  try{const p=W.DEP?DEP.trainPhase():null;if(p&&p.f>0&&p.f<1)return false}catch(e){return false}return true},
 // az elrendezés (a sütés is ezt használja): a talaj, a vágány, az épületek, a vonat és a fenyők helye; a tető y-a (CSS px)
 lay(V,hill){const S=G0(),K=V.K||10,Ys=V.Ys,w=V.w,rx=V.rx,cx=V.cx;
  const day=S.cl(Number.isFinite(V.day)?V.day:1,0,1),dn=S.grey(1-D.NIGHT_K*(1-day)),mL=rx-(cx+20)/K,mR=rx+(w-cx+20)/K;let top=Ys;GBASE.yb=Ys;
  // talaj
  const th=D.TURF_M[1]*K,gv=D.TURF_GND_V,y1=GBASE.band(GBASE.turf,V,hill,mL,mR,D.TURF_M[0],th*gv,th*(1-gv),1);GBASE.turf.me.tint=S.mix(GBASE.nightT,0xffffff,day);GBASE.turf.me.alpha=W.SYARD?SYARD.grass(!!(W.SBK&&V===SBK.Vb)):1;/* v8.28: a homokos udvaron nincs fű */
  top=Math.min(top,y1);
  // v7.17: földút a bázis előtt (render/scene.js képe; amíg nincs meg, nincs út)
  GBASE.roadBand(V,hill,mL,mR,day);
  // vágány
  const rh=D.RAIL_M*2*K,y2=GBASE.band(GBASE.rail,V,hill,Math.max(mL,D.RAIL_X[0]),Math.min(mR,D.RAIL_X[1]),D.RAIL_M,D.RAIL_TOP_M*K,rh-D.RAIL_TOP_M*K,1);GBASE.rail.me.tint=S.mix(GBASE.nightR,0xffffff,day);GBASE.rail.me.alpha=GBASE.turf.me.alpha;/* v8.28: az udvaron a festett sín látszik (SYARD elülső csíkja) */
  void y2;
  // sütött épületek
  let lit=day<.55&&!(W.SFL&&SFL.cur);try{lit=lit&&(!W.SRF||SRF.on('ws'))}catch(e){}GBASE.bakeAll(lit,K);
  /* a C2D csak a téglafalat sötétíti éjjel (NIGHT_K); a fém épületeket alig (NIGHT_K_MET) */
  const dm=S.grey(1-D.NIGHT_K_MET*(1-day));for(let i=0;i<BK.length;i++)top=Math.min(top,GBASE.place(BK[i],V,BK[i]==='ws'?dn:dm));
  // depó: készlet (a C2D helyén), díszek, munkás
  {const H=D.SHED,s=GBASE.stock,q=H.STOCK;let f=0;try{f=Math.min(1,W.DEP?DEP.stock()/DEP.val('s'):0)}catch(e){}if(!(f>=0))f=0;
   s.visible=GBASE.B.shed.s.visible;s.x=cx+(H.X0+q[0]-rx)*K;s.width=q[1]*K;const hz=q[3]+q[4]*f;s.y=Ys-(q[2]+hz)*K;s.height=hz*K;s.tint=S.mix(S.hx(H.STOCK_C)&0x7f7f7f,S.hx(H.STOCK_C),day)}
  for(let i=0;i<GBASE.dec.length;i++){const s=GBASE.dec[i],p=D.PARTS[s.pk],X=cx+(s.wm-rx)*K;s.visible=X>-40&&X<w+40;if(!s.visible)continue;s.x=X;s.y=Ys;s.width=p[4]*K;s.height=p[5]*K;s.tint=dn}
  if(W.GYARD&&GYARD.built)top=Math.min(top,GYARD.draw(V,dm,GBASE.lang()));
  top=Math.min(top,GBASE.train(V,hill,dn));
  if(W.GSITE&&GSITE.built)top=Math.min(top,GSITE.draw(V,day,dm,GBASE.lang()));
  top=Math.min(top,GBASE.pines(V,hill,day));return top},
 // a depó vonata (depot.js oldalnézet): kocsik + mozdony a terepen, rakomány, ha tele
 train(V,hill,dn){const T=D.TRAIN;let N=3,Ph=null;try{N=3+(W.DEP?DEP.lv('v'):0);Ph=W.DEP?DEP.trainPhase():null}catch(e){}N=Math.min(N,GBASE.car.length);
  const f=Ph&&Number.isFinite(Ph.f)?Ph.f:0,wl=T.WL,pos=T.HOME0+(N+1)*wl+f*T.RUN,ld=!!(Ph&&Ph.loaded),hp=D.PARTS.hopper,lp=D.PARTS.loco;let nc=0;GBASE.tp=1e9;
  for(let i=0;i<GBASE.car.length;i++){const c=GBASE.car[i];if(i>=N||f>=1){c.visible=false;continue}
   GBASE.put(c,pos-T.LOCO_K*wl-T.GAP-(i+1)*(wl+T.GAP)+T.GAP,wl,hp[5]/hp[4],V,hill,dn);GBASE.load[i].visible=ld;if(c.visible)nc++}
  if(f<1)GBASE.put(GBASE.loco,pos-T.LOCO_K*wl,T.LOCO_K*wl,lp[5]/lp[4],V,hill,dn);else GBASE.loco.visible=false;GBASE.n.car=nc;return GBASE.tp},
 put(s,m0,len,hk,V,hill,dn){const K=V.K,mc=m0+len/2,X=V.cx+(mc-V.rx)*K,H=W.HILL;s.visible=X>-len*K&&X<V.w+len*K;if(!s.visible)return;
  s.x=X;s.y=GBASE.gy(mc,V,hill)-D.TRAIN.WHEEL_UP*K;s.rotation=hill&&H?-Math.atan(H.g(mc)):0;s.width=len*K;s.height=len*hk*K;s.tint=dn;if(s.y-s.height<GBASE.tp)GBASE.tp=s.y-s.height},
 // fenyők: ugyanaz a hely, magasság és mélység, mint a C2D ciklusban (index.html), csak a kép más
 pines(V,hill,day){const K=V.K,rx=V.rx,w=V.w,cx=V.cx,Ys=V.Ys,S=G0(),H=W.HILL,SL=W.HSLAB,TS=W.THEMEDATA&&THEMEDATA.HSLAB;let u=0,top=1e9;const fa=W.SYARD?1-SYARD.A:1;/* v8.28: a homokos udvarral együtt eltűnnek */
  const tint=S.gainH(S.mix(GBASE.pc[0],GBASE.pc[1],day),D.GAIN.pine);
  for(let k=Math.floor((rx-w/K)/11)-1;k<=(rx+w/K)/11+1&&u<GBASE.pine.length&&fa>.01;k++){const m=k*11+rnd(k)*6;if(m>D.PINE_FREE[0]&&m<D.PINE_FREE[1])continue;const Em=H?H.E(m):0;
   if(W.VOL&&Math.abs(Math.abs(m)-1000)<205)continue;if(Em>70&&Math.abs(m)>600)continue;let tx=cx+(m-rx)*K,hh=60+rnd(k+5)*60,Yt=Ys-(Em-(H?H.e0:0))*K;
   if(!hill&&SL&&SL.on&&TS){const dq=SL.dep(k);Yt-=dq*SL.D;hh*=1-.3*dq;tx=cx+(m-rx)*K*(1-TS.PAR*dq)}
   const ph=hh*D.PINE_HK;if(tx<-ph||tx>w+ph)continue;const s=GBASE.pine[u++];s.visible=true;s.alpha=fa;s.x=tx;s.y=Yt;s.height=ph;s.width=ph*D.PINE_AR;s.tint=tint;if(Yt-ph<top)top=Yt-ph}
  for(let i=u;i<GBASE.pine.length;i++)GBASE.pine[i].visible=false;GBASE.n.pine=u;return top}
};
// a sütő-függvények egyszer készülnek (a képkocka nem hoz létre closure-t)
GBASE.fWSl=GBASE.fWS(true);GBASE.fWSd=GBASE.fWS(false);GBASE.fTk=GBASE.fTank();GBASE.fTr1=GBASE.fTrafo(1);GBASE.fTr2=GBASE.fTrafo(2);GBASE.fSh=GBASE.fShed();
W.GBASE=GBASE;
})(typeof window!=='undefined'?window:globalThis);
