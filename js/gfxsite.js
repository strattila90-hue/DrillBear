/* Drill Up – az oldalnézeti telephely PixiJS-rétege (v7.0, 7b kör): vizsgálati központ, SG-3 fúróállomás, indítóállás portáldaruval,
   és az éjjeli ablakfény. A GBASE talaj/bázis-menetébe épül (a vonat után, a fenyők előtt):
    – a három építmény mozdulatlan része egyszer sül kész textúrába (GBASE.bake: kulcs = lépcső, szint, lámpa, nyelv), képkockánként 1 sprite;
    – a fúrótorony csigasora (horogblokk + két kötél) képkockánként mozog a toronyban;
    – az ablakok fölött enyhe additív derengés (ADD keverés, előre lefoglalt spritek; Nyugodt képben visszafogott, nappal nincs).
   A portáldaru futómacskája, kötelei és horga a gép ELŐTT van (a C2D-ben a world.front-ban), ezért külön, kis menetben rajzolódik
   (GSITE.hook: egy render, egy sáv-drawImage). A C2D a lámpákat, a villogó jelzőfényeket, a forgó parabolaantennát, a füstöt,
   a kattintható területeket és a táblácskákat továbbra is maga rajzolja; a szerkezetet GSITE.drew(k) alatt kihagyja.
   Képkockánként nincs foglalás: a sütő-függvények és a spritek egyszer készülnek. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('gfxsite');
const D=W.GTDATA,SD=W.GSDATA;if(!D||!SD)return;
const L=(hu,en)=>{try{return W.I18N&&I18N.lang==='en'?en:hu}catch(e){return hu}};
const G0=()=>W.GSURF,GB=()=>W.GBASE,cl=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t;
const KS=Object.freeze(['lab','rig','pad']);
const GSITE={on:{lab:false,rig:false,pad:false},st:{bake:0,front:0,glow:0},ng:0,lv:{lab:0,rig:0},
 // ---- felépítés (GBASE.build hívja, a vonat után, a fenyők előtt) ----
 build(P,r){const S=G0(),B=GB().B;GSITE.P=P;
  if(!GSITE.hz)GSITE.hz=GSITE.hazTex(P);if(!GSITE.gt)GSITE.gt=GSITE.glowTex(P);
  for(let i=0;i<KS.length;i++){const s=new P.Sprite(P.Texture.WHITE);s.visible=false;B[KS[i]]={s,key:-1,rt:null,m0:0,top:0,wm:1,hm:1};r.addChild(s)}
  // a fúrótorony csigasora
  const R=D.RIG,rb=GSITE.rb={c:new P.Container(),k:[],b:null};for(let i=0;i<2;i++){const q=new P.Sprite(P.Texture.WHITE);q.tint=S.hx(R.CABLE_C);q.anchor.set(.5,0);rb.c.addChild(q);rb.k.push(q)}
  rb.b=new P.Sprite(P.Texture.WHITE);rb.b.tint=S.hx(R.BLOCK[2]);rb.c.addChild(rb.b);rb.c.visible=false;r.addChild(rb.c);
  // ablakfény
  GSITE.gl=[];for(let i=0;i<D.GLOW.MAX;i++){const q=new P.Sprite(GSITE.gt);q.anchor.set(.5,.5);q.blendMode=P.BLEND_MODES.ADD;q.visible=false;r.addChild(q);GSITE.gl.push(q)}
  GSITE.glC=[S.hx(D.GLOW.LIT_C),S.hx(D.GLOW.DIM_C)];
  // a portáldaru mozgó része (külön gyökér, a gép előtt)
  const PD=D.PAD,f=GSITE.fr=new P.Container(),rc=(c)=>{const q=new P.Sprite(P.Texture.WHITE);q.tint=S.hx(c);f.addChild(q);return q};
  GSITE.rope=[];for(let i=0;i<PD.ROPE.length;i++){const q=rc(PD.ROPE_C);q.anchor.set(.5,0);GSITE.rope.push(q)}
  GSITE.tr=[rc(PD.TROL[2]),rc(PD.TROL[3]),rc('#4b5057')];GSITE.tw=[];for(let i=0;i<4;i++){const q=GB().part(P,'wheel',.5,.5);q.tint=0x55585e;f.addChild(q);GSITE.tw.push(q)}
  GSITE.blk=rc(PD.BLOCK[2]);GSITE.bh=new P.TilingSprite(GSITE.hz,1,1);f.addChild(GSITE.bh);GSITE.hk=GB().part(P,'hook',.5,0);f.addChild(GSITE.hk);GSITE.built=true},
 // sárga-fekete csík (45°), ismétlődő csempe; a sötét ablak-derengés kör alakú színátmenet
 hazTex(P){const d=W.document,c=d&&d.createElement?d.createElement('canvas'):null;if(!c)return P.Texture.WHITE;const n=64;c.width=c.height=n;const g=c.getContext('2d');if(!g)return P.Texture.WHITE;
  g.fillStyle=D.HAZ_C[0];g.fillRect(0,0,n,n);g.fillStyle=D.HAZ_C[1];for(let o=-n;o<=n;o+=n){g.beginPath();g.moveTo(o,n);g.lineTo(o+n/2,n);g.lineTo(o+n*1.5,0);g.lineTo(o+n,0);g.closePath();g.fill()}
  const t=P.Texture.from(c);t.baseTexture.wrapMode=P.WRAP_MODES.REPEAT;return t},
 glowTex(P){const d=W.document,c=d&&d.createElement?d.createElement('canvas'):null;if(!c)return P.Texture.WHITE;const n=D.GLOW.PX;c.width=c.height=n;const g=c.getContext('2d');if(!g)return P.Texture.WHITE;
  const q=g.createRadialGradient(n/2,n/2,0,n/2,n/2,n/2);q.addColorStop(0,'rgba(255,255,255,1)');q.addColorStop(.35,'rgba(255,255,255,.55)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(0,0,n,n);return P.Texture.from(c)},
 // ---- a sütés segédei (méterben, X: a sütött kép bal szélétől, Y: a tetejétől lefelé) ----
 haz(c,P,x,y,w,h){const t=new P.TilingSprite(GSITE.hz,w,h);t.position.set(x,y);const k=D.HAZ_M/64;t.tileScale.set(k,k);c.addChild(t);return t},
 tex(c,P,k,x,y,w,h,tm,tint){return GB().tile(c,P,k,x,y,w,h,tm,tint)},
 win(c,P,x,y,w,h,lit){const s=GB().part(P,'win',0,0);s.position.set(x,y);s.width=w;s.height=h;if(lit)s.tint=G0().hx(SD.LIT_WIN);c.addChild(s);return s},
 circ(c,P,x,y,r,col){const g=new P.Graphics();g.beginFill(G0().hx(col));g.drawCircle(x,y,r);g.endFill();c.addChild(g);return g},
 pnl(col){return G0().gainH(G0().hx(col),SD.GAIN.panel)},
 // színes felület: alapszín + a szürke textúra az átlagára erősítve, félig átlátszón (az átlag a C2D színe marad, a textúra részletet ad)
 skin(c,P,k,x,y,w,h,tm,col,gain){GB().rect(c,P,x,y,w,h,G0().hx(col));const t=GSITE.tex(c,P,k,x,y,w,h,tm,G0().gainH(G0().hx(col),gain));t.alpha=D.SKIN_A;return t},
 // vizsgálati központ (surface.js lab, l ≥ 1)
 fLab(l,lit){return(c,P,m0,top)=>{const A=D.LAB,R=GB().rect,X=m=>A.X+m-m0,Y=z=>top-z,S=G0(),bx=A.BX,zt=A.Z0+A.BH;
  R(c,P,X(A.BASE[0]),Y(A.BASE[2]),A.BASE[1],A.BASE[2],S.hx(A.BASE_C));
  for(let i=0;i<A.LEGS.length;i++){const lx=bx+A.LEGS[i];R(c,P,X(lx),Y(A.Z0),A.LEG[0],A.Z0-A.BASE[2]+.1,S.hx(A.LEG[1]));R(c,P,X(lx-.3),Y(A.BASE[2]+A.FOOT[1]),A.FOOT[0],A.FOOT[1],S.hx(A.LEG[1]))}
  for(let i=0;i<A.WHEELS.length;i++){const w=A.WHEEL;GSITE.circ(c,P,X(bx+A.WHEELS[i]),Y(w[0]),w[1],w[3]);GSITE.circ(c,P,X(bx+A.WHEELS[i]),Y(w[0]),w[2],w[4])}
  const T=A.TOW;R(c,P,X(bx+T[0]),Y(T[1]+T[3]),T[2],T[3],S.hx(T[4]));R(c,P,X(bx+T[0]-.2),Y(T[1]+.5),.3,.8,S.hx(T[4]));
  GSITE.skin(c,P,'panel',X(bx),Y(zt),A.BW,A.BH,SD.PANEL_M,A.BODY_C,SD.GAIN.panel);
  R(c,P,X(bx),Y(A.BAND[0]+A.BAND[1]),A.BW,A.BAND[1],S.hx(A.BAND[2]));R(c,P,X(bx),Y(A.STRIPE[0]+A.STRIPE[1]),A.BW,A.STRIPE[1],S.hx(A.STRIPE[2]));
  const Wn=A.WIN;for(let i=0;i<Wn[2];i++)GSITE.win(c,P,X(bx+Wn[0]+i*Wn[1]),Y(zt-.9),Wn[3],Wn[4],lit);
  const Dr=A.DOOR;R(c,P,X(bx+Dr[0]),Y(Dr[1]+Dr[3]),Dr[2],Dr[3],S.hx(Dr[4]));R(c,P,X(bx+Dr[0]+1),Y(Dr[1]+1.6),.3,.2,0xd8dde0);
  for(let i=0;i<3;i++)GSITE.tex(c,P,'wood',X(bx-.2-i*.5),Y(A.Z0-i*.4),.6,.2,D.WOOD_M);
  GB().pt(c,P,'vent',X(bx+A.VENT[0]+A.VENT[1]/2),Y(zt),A.VENT[1]/SD.PARTS.vent[4]);
  const M=A.MAST;R(c,P,X(bx+M[0]),Y(zt+M[2]),M[1],M[2],S.hx(M[3]));
  const sg=A.SIGN;R(c,P,X(bx+sg[0]),Y(sg[2]+sg[3]),sg[1],sg[3],S.hx(sg[4]));GB().text(c,P,L('VIZSGÁLATI KÖZPONT','RESEARCH CENTER'),X(bx+sg[0]+sg[1]/2),Y(sg[2]+sg[3]/2),sg[3]*.62);
  if(l>=2){const Mo=A.MOD,mx=bx+Mo[0];GSITE.skin(c,P,'panel',X(mx),Y(zt+Mo[2]),Mo[1],Mo[2],SD.PANEL_M,Mo[3],SD.GAIN.panel);R(c,P,X(mx),Y(zt+.4),Mo[1],.4,S.hx(A.BAND[2]));
   const mw=A.MOD_WIN;for(let i=0;i<mw[2];i++)GSITE.win(c,P,X(mx+mw[0]+i*mw[1]),Y(zt+Mo[2]-.6),mw[3],mw[4],lit);
   const so=A.SOLAR;for(let i=0;i<3;i++){const q=R(c,P,X(mx+so[0]+i*so[1]),Y(so[2]),so[3],so[4],S.hx(so[6]));q.rotation=so[5]}}
  if(l>=3){const dm=A.DISH_MAST;R(c,P,X(bx+dm[0]),Y(zt+dm[2]),dm[1],dm[2]-.2,S.hx(M[3]))}
  // mintatároló állvány (fa)
  const k=A.RACK,rx=k[0];GSITE.tex(c,P,'wood',X(rx),Y(2.6),k[1],k[3],D.WOOD_M);GSITE.tex(c,P,'wood',X(rx),Y(1.4),k[1],k[3],D.WOOD_M);
  GSITE.tex(c,P,'wood',X(rx+.1),Y(2.6),.2,2.6,D.WOOD_M);GSITE.tex(c,P,'wood',X(rx+k[1]-.3),Y(2.6),.2,2.6,D.WOOD_M);
  for(let r=0;r<2;r++)for(let i=0;i<4;i++)R(c,P,X(rx+.4+i*.7),Y(2.3-r*1.2),.5,.7,S.hx(A.RACK_BOX[(i+r*2)%5]))}},
 // indítóállás (pad.js _dr)
 fPad(lit){return(c,P,m0,top)=>{const A=D.PAD,R=GB().rect,X=m=>A.X+m-m0,Y=z=>top-z,S=G0(),yl=S.gainH(S.hx(A.LEG_C),SD.GAIN.lattice);
  const sl=A.SLAB;R(c,P,X(sl[0]),Y(0),sl[1],sl[2],S.hx(A.SLAB_C));R(c,P,X(sl[0]),Y(-sl[2]),sl[1],.2,0x6d7176);R(c,P,X(sl[0]),Y(0),sl[1],.08,0xa9adb3);GSITE.haz(c,P,X(sl[0]),Y(0),sl[1],.3);
  const we=A.WELL;R(c,P,X(-.9),Y(.25),1.8,.3,S.hx(we[2]));R(c,P,X(-.5),Y(.55),1,.3,S.hx(we[3]));R(c,P,X(we[0]),Y(.28),we[1],.08,0xd9dde2);
  for(let i=0;i<A.LEGS.length;i++){const lx=A.LEGS[i];R(c,P,X(lx-1),Y(.3),2,.3,0x5d6168);R(c,P,X(lx-1),Y(.3),2,.06,0x8b9097);
   GSITE.tex(c,P,'lattice',X(lx-A.LEG_W/2),Y(A.LEG_H),A.LEG_W,A.LEG_H-.3,SD.LATTICE_M[0]*A.LEG_W/2,yl);R(c,P,X(lx-.75),Y(14.62),1.5,.12,0x8a6a00)}
  const bm=A.BEAM,zb=bm[2]+bm[3];GSITE.skin(c,P,'panel',X(bm[0]),Y(zb),bm[1],bm[3],SD.PANEL_M,A.BEAM_C,SD.GAIN.panel);
  R(c,P,X(bm[0]),Y(zb),bm[1],.1,S.hx(A.BEAM_HI));R(c,P,X(bm[0]),Y(bm[2]+.12),bm[1],.12,S.hx(A.BEAM_LO));
  GSITE.haz(c,P,X(bm[0]),Y(zb),A.HAZ_END,bm[3]);GSITE.haz(c,P,X(bm[0]+bm[1]-A.HAZ_END),Y(zb),A.HAZ_END,bm[3]);
  const cb=A.CAB,cw=A.CAB_WIN;R(c,P,X(cb[0]),Y(bm[2]),cb[1],bm[2]-cb[2],S.hx(cb[4]));R(c,P,X(cb[0]),Y(bm[2]),cb[1],.1,0xffd23f);R(c,P,X(cb[0]-.2),Y(cb[2]+.1),cb[1]+.4,.15,0x5d6168);
  R(c,P,X(cw[0]),Y(cw[2]+cw[3]),cw[1],cw[3],S.hx(lit?A.WIN_LIT:A.WIN_C));
  const q=A.CW;for(let i=0;i<3;i++)R(c,P,X(q[0]),Y(bm[2]-i*.75),q[1],q[3],S.hx(i%2?q[4]:q[5]));
  for(let i=0;i<A.MASTS.length;i++)R(c,P,X(A.MASTS[i]),Y(17),.12,1.3,0x3c3f45);
  const sg=A.SIGN,st=S.hx(A.SIGN_T);R(c,P,X(sg[0]),Y(sg[2]+sg[3]),sg[1],sg[3],S.hx(A.SIGN_C));R(c,P,X(sg[0]),Y(sg[2]+sg[3]),sg[1],.08,st);R(c,P,X(sg[0]),Y(sg[2]+.08),sg[1],.08,st);
  R(c,P,X(sg[0]),Y(sg[2]+sg[3]),.08,sg[3],st);R(c,P,X(sg[0]+sg[1]-.08),Y(sg[2]+sg[3]),.08,sg[3],st);GB().text(c,P,L('INDÍTÓÁLLÁS','LAUNCH PAD'),X(0),Y(sg[2]+sg[3]/2),sg[3]*.62,A.SIGN_T)}},
 // SG-3 fúróállomás (rig.js world, lv ≥ 1)
 fRig(lv,nm,lit){return(c,P,m0,top)=>{const A=D.RIG,R=GB().rect,X=m=>A.X+m-m0,Y=z=>top-z,S=G0(),H=A.H0+A.HK*lv,bw=A.BW0+A.BWK*lv,z0=A.TOWER_Z;
  const g=A.GND;R(c,P,X(g[0]),Y(g[2]),g[1],g[2],S.hx(g[3]));
  const h=A.HALL;GSITE.skin(c,P,'panel',X(h[0]),Y(h[2]+h[3]),h[1],h[3],SD.PANEL_M,h[4],SD.GAIN.panel);
  const hw=A.HALL_WIN;for(let i=0;i<4;i++)GSITE.win(c,P,X(hw[0]+i*hw[2]),Y(2),hw[3],hw[4],lit);
  const p=A.PUMP;GSITE.skin(c,P,'panel',X(p[0]),Y(p[2]+p[3]),p[1],p[3],SD.PANEL_M,p[4],SD.GAIN.panel);
  GSITE.skin(c,P,'roof',X(h[0]-.2),Y(h[2]+h[3]+A.ROOF_H),h[1]+.4,A.ROOF_H,D.ROOF_M,A.ROOF_C,D.GAIN.roof).alpha=1;GSITE.skin(c,P,'roof',X(p[0]-.2),Y(p[2]+p[3]+A.ROOF_H*.8),p[1]+.4,A.ROOF_H*.8,D.ROOF_M,A.ROOF_C,D.GAIN.roof).alpha=1;
  // rácsos torony (trapéz, rács-textúrával), piros-fehér sávok
  const gr=new P.Graphics(),tc=S.hx(A.TOWER_C);gr.lineStyle(A.LEG_LW,tc,1);gr.moveTo(X(-bw),Y(z0));gr.lineTo(X(-A.TOP_W),Y(z0+H));gr.moveTo(X(bw),Y(z0));gr.lineTo(X(A.TOP_W),Y(z0+H));
  gr.lineStyle(A.BRACE_LW,tc,.85);for(let i=0;i<A.BAYS;i++){const t0=i/A.BAYS,t1=(i+1)/A.BAYS,y0=Y(z0+H*t0),y1=Y(z0+H*t1),a0=lerp(bw,A.TOP_W,t0),a1=lerp(bw,A.TOP_W,t1);
   gr.moveTo(X(-a0),y0);gr.lineTo(X(a1),y1);gr.moveTo(X(a0),y0);gr.lineTo(X(-a1),y1);gr.moveTo(X(-a1),y1);gr.lineTo(X(a1),y1)}c.addChild(gr);
  for(let i=0;i<4;i++){const t=(i*2+1)/8,z=z0+H*t,a=lerp(bw,A.TOP_W,t);R(c,P,X(-a),Y(z+A.BAND_H/2),a*2,A.BAND_H,S.hx(A.BANDS[i%2?1:0]))}
  const f=A.FLOOR;R(c,P,X(f[0]),Y(f[2]+f[3]),f[1],f[3],S.hx(f[4]));R(c,P,X(f[0]),Y(f[2]),f[1],.4,0xb3261e);
  const cr=A.CROWN;R(c,P,X(-cr[0]/2),Y(z0+H+.7),cr[0],cr[1],S.hx(cr[2]));GSITE.circ(c,P,X(-.3),Y(z0+H+.2),.16,'#9aa3ad');GSITE.circ(c,P,X(.3),Y(z0+H+.2),.16,'#9aa3ad');
  const sg=A.SIGN,zs=z0+H+2.2;R(c,P,X(-sg[0]/2),Y(zs+sg[1]),sg[0],sg[1],S.hx(sg[2]));GB().text(c,P,'SG-3 · '+nm,X(0),Y(zs+sg[1]/2),sg[1]*.62,sg[3])}},
 // ---- képkocka: a három építmény a talaj/bázis-menetben (a GBASE.ground hívja a vonat után); a tető y-a (CSS px) ----
 draw(V,day,tint,lg){const S=G0(),Bs=GB(),K=V.K,on=GSITE.on;on.lab=on.rig=on.pad=false;GSITE.rb.c.visible=false;let top=1e9;if(!GSITE.built)return top;
  const base=(S.ver*4+Bs.pick(K))*64,night=day<D.GLOW.DAY_ON&&!(W.SFL&&SFL.cur);
  // labor
  let l=0;try{l=W.SRF?SRF.lv('lab')|0:0}catch(e){}GSITE.lv.lab=l;const lab=GB().B.lab;
  if(l>=1){let lt=night;try{lt=lt&&SRF.on('lab')}catch(e){}const A=D.LAB,F=GSITE.fL[(Math.min(l,3)-1)*2+(lt?1:0)];
   Bs.bake('lab',base+Math.min(l,3)*4+(lt?2:0)+lg,A.X-1,A.TOP,21,A.TOP,F);top=Math.min(top,Bs.place('lab',V,tint));on.lab=lab.s.visible}else lab.s.visible=false;
  // fúróállomás
  let rv=0,nm='';try{rv=W.RIG?RIG.st().lv|0:0;nm=rv?RIG.rig()[0]:''}catch(e){rv=0}GSITE.lv.rig=rv;const rg=GB().B.rig;
  if(rv>=1){const A=D.RIG,H=A.H0+A.HK*rv,tp=A.TOWER_Z+H+2.2+A.SIGN[1]+.3;if(GSITE.rnm[rv]!==nm){GSITE.rnm[rv]=nm;GSITE.fR[rv*2]=GSITE.fRig(rv,nm,false);GSITE.fR[rv*2+1]=GSITE.fRig(rv,nm,true)}
   Bs.bake('rig',base+rv*2+(night?1:0),A.X-4.2,tp,12.4,tp,GSITE.fR[rv*2+(night?1:0)]);top=Math.min(top,Bs.place('rig',V,tint));on.rig=rg.s.visible;if(on.rig)GSITE.block(V,rv,tint)}else rg.s.visible=false;
  // indítóállás
  {const A=D.PAD;Bs.bake('pad',base+(night?1:0)+lg*2,A.X-A.W/2,A.TOP,A.W,A.TOP+A.BELOW,night?GSITE.fPl:GSITE.fPd);top=Math.min(top,Bs.place('pad',V,tint));on.pad=GB().B.pad.s.visible}
  GSITE.glow(V,day);return top},
 // a csigasor (rig.js: tb = Ys − 30 − H·f px, f = 0,45 + 0,2·sin(ts/2000) fúrás közben, különben 0,55)
 block(V,lv,tint){const A=D.RIG,K=V.K,H=A.H0+A.HK*lv,dr=W.RIG&&RIG.ph==='drill',f=dr?.45+.2*Math.sin((V.ts||0)/2000):.55,zt=3+H*f,zc=A.TOWER_Z+H+.2,x0=V.cx+(A.X-V.rx)*K,rb=GSITE.rb;
  rb.c.visible=true;for(let i=0;i<2;i++){const q=rb.k[i];q.x=x0+A.CABLE[i]*K;q.y=V.Ys-zc*K;q.width=Math.max(1,A.CABLE_W*K);q.height=Math.max(0,(zc-zt)*K);q.tint=tint}
  const b=rb.b,B=A.BLOCK;b.x=x0-B[0]/2*K;b.y=V.Ys-zt*K;b.width=B[0]*K;b.height=B[1]*K},
 // éjjeli ablakfény: a sütött ablakok fölött, ADD keveréssel (nappal nincs; Nyugodt képben gyengébb)
 glow(V,day){const G=D.GLOW,n0=W.SFL&&SFL.cur?0:cl((G.DAY_ON-day)/(G.DAY_ON*.5),0,1),ck=W.CALM&&CALM.v?G.CALM_K:1;GSITE.ng=0;
  if(n0>0){let ws=false,lb=false;try{ws=!W.SRF||SRF.on('ws');lb=!W.SRF||SRF.on('lab')}catch(e){}const w=SD.WS,pw=SD.PARTS.win;
   if(GB().B.ws.s.visible){for(let i=0;i<w.WIN_X.length;i++)GSITE.g1(V,w.X0+w.WIN_X[i]+1.2,w.WIN_Y+pw[5]/2,pw[4],pw[5],ws,n0*ck);const dp=SD.PARTS.door;GSITE.g1(V,w.X0+w.DOOR_X+dp[4]/2,dp[5]*.45,dp[4]*.7,dp[5]*.7,ws,n0*ck*.6)}
   if(GSITE.on.lab){const A=D.LAB,zt=A.Z0+A.BH,Wn=A.WIN;for(let i=0;i<Wn[2];i++)GSITE.g1(V,A.X+A.BX+Wn[0]+i*Wn[1]+Wn[3]/2,zt-.9-Wn[4]/2,Wn[3],Wn[4],lb,n0*ck);
    if(GSITE.lv.lab>=2){const mw=A.MOD_WIN,mx=A.X+A.BX+A.MOD[0];for(let i=0;i<mw[2];i++)GSITE.g1(V,mx+mw[0]+i*mw[1]+mw[3]/2,zt+A.MOD[2]-.6-mw[4]/2,mw[3],mw[4],lb,n0*ck)}}
   if(GSITE.on.rig){const A=D.RIG,hw=A.HALL_WIN;for(let i=0;i<4;i++)GSITE.g1(V,A.X+hw[0]+i*hw[2]+hw[3]/2,2-hw[4]/2,hw[3],hw[4],true,n0*ck)}
   if(GSITE.on.pad){const cw=D.PAD.CAB_WIN;GSITE.g1(V,D.PAD.X+cw[0]+cw[1]/2,cw[2]+cw[3]/2,cw[1],cw[3],true,n0*ck)}}
  for(let i=GSITE.ng;i<GSITE.gl.length;i++)GSITE.gl[i].visible=false;GSITE.st.glow=GSITE.ng},
 g1(V,m,z,w,h,lit,a){if(GSITE.ng>=GSITE.gl.length)return;const G=D.GLOW,K=V.K,X=V.cx+(m-V.rx)*K;if(X<-60||X>V.w+60)return;const q=GSITE.gl[GSITE.ng++];
  q.visible=true;q.x=X;q.y=V.Ys-z*K;q.width=(w+G.R)*K;q.height=(h+G.R)*K;q.tint=GSITE.glC[lit?0:1];q.alpha=a*(lit?G.LIT_A:G.DIM_A)},
 // a C2D kihagyja-e a szerkezetet (ebben a képkockában a Pixi rajzolta)
 drew(k){const S=G0();return!!(S&&S.gOn&&GSITE.on[k])},
 // a portáldaru futómacskája, kötelei és horga a gép előtt (pad.js front: hx, hy a horog, bx a kilengett horog x-e, ty a gerenda alja; CSS px)
 hook(x,V,hx,hy,bx,ty,K){const S=G0();if(!GSITE.built||!GSITE.drew('pad')||!S||!S.prep(x,V.zo))return false;const A=D.PAD,T=A.TROL,day=Number.isFinite(V.day)?cl(V.day,0,1):1,tn=S.grey(1-SD.NIGHT_K_MET*(1-day));
  const t0=GSITE.tr[0],t1=GSITE.tr[1],t2=GSITE.tr[2];t0.position.set(hx-T[0]/2*K,ty-.05*K);t0.width=T[0]*K;t0.height=T[1]*K;t1.position.set(t0.x,t0.y);t1.width=t0.width;t1.height=.12*K;
  t2.position.set(hx-.6*K,ty+.7*K);t2.width=1.2*K;t2.height=.3*K;t0.tint=t2.tint=tn;
  for(let i=0;i<4;i++){const q=GSITE.tw[i];q.position.set(hx+(-.65+i*.43)*K,ty-.02*K);q.width=q.height=.3*K}
  for(let i=0;i<GSITE.rope.length;i++){const q=GSITE.rope[i],o=A.ROPE[i],x0=hx+o*K,y0=ty+.95*K,x1=bx+o*K*.7,y1=hy+.05*K,dx=x1-x0,dy=y1-y0;
   q.position.set(x0,y0);q.width=Math.max(1,A.ROPE_W*K);q.height=Math.sqrt(dx*dx+dy*dy);q.rotation=-Math.atan2(dx,dy)}
  const b=GSITE.blk,B=A.BLOCK;b.position.set(bx-B[0]/2*K,hy);b.width=B[0]*K;b.height=B[1]*K;b.tint=tn;
  const h=GSITE.bh;h.position.set(bx-.42*K,hy+.45*K);h.width=.84*K;h.height=.4*K;const hk=D.HAZ_M*K/64;h.tileScale.set(hk,hk);h.tilePosition.set(-h.x,0);
  const k=GSITE.hk,p=SD.PARTS.hook;k.position.set(bx,hy+.75*K);k.height=A.HOOK_H*K;k.width=A.HOOK_H*K*p[4]/p[5];k.tint=tn;
  S.blit(x,GSITE.fr,Math.min(ty,hy)-K,Math.max(ty,hy)+A.HOOK_H*K+K);GSITE.st.front++;return true},
 // a HSLAB mélység-dobozai a sütött építmények mögé (GBASE.pre hívja; a C2D GSITE.drew alatt kihagyja őket)
 pre(x,V){const H=W.HSLAB;if(!H||!H.on||!V)return;let l=0;try{l=W.SRF?SRF.lv('lab')|0:0}catch(e){}
  if(l>=1)H.bld(x,V,D.LAB.X+1,D.LAB.X+13,4.6,3,4,.8);const X=D.PAD.X,g=D.PAD.LEGS[1];H.post(x,V,X-g,.8,16.6,6,7);H.post(x,V,X+g,.8,16.6,6,7);H.bld(x,V,X-15,X+15,17.6,6,7,16.6);H.bld(x,V,X-10,X+10,.5,7,6)}
};
// a sütő-függvények egyszer készülnek (a képkocka nem hoz létre closure-t); a torony neve a szinthez kötött, szintváltáskor készül újra
GSITE.fL=[];for(let l=1;l<=3;l++){GSITE.fL.push(GSITE.fLab(l,false));GSITE.fL.push(GSITE.fLab(l,true))}
GSITE.fPd=GSITE.fPad(false);GSITE.fPl=GSITE.fPad(true);GSITE.fR=[];GSITE.rnm=[];
W.GSITE=GSITE;
})(typeof window!=='undefined'?window:globalThis);
