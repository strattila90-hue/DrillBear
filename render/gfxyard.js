/* Drill Up v7.16 F4/F5 – a felszín új, mozdulatlan díszletei a GBASE talaj- és bázis-menetében (Pixi, sütött textúrák):
    – F4: olajtartály az SG-3 fúróállomás mellett, cső a kútfejhez, töltőkar a vágány fölé (data/gfxsurf.js OIL);
    – F5: a depólánc a meglévő épületek mögött, fizikai sorrendben: rakodógép -> garat -> szalag -> konténerudvar -> portáldaru
      (a kocsik és a mozdony a daru alatt állnak, ez a GBASE vonata: TRAIN.HOME0) (data/gfxsurf.js YARD).
   Csak látvány: nincs kattintás, nincs mozgás (a daru áll, K3), nincs villogás (Nyugodt kép). A szerkezet egyszer sül (GBASE.bake,
   kulcs: lépcső, nyelv, Pixi-példány), képkockánként szeletenként egy sprite; a bázis-csempékbe (render/surfbake.js) is így kerül.
   Képkockánként nincs foglalás: a sütő-függvények egyszer készülnek. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('gfxyard');
const D=W.GSDATA;if(!D||!D.OIL||!D.YARD)return;
const L=(hu,en)=>{try{return W.I18N&&I18N.lang!=='hu'?en:hu}catch(e){return hu}};
const G0=()=>W.GSURF,GB=()=>W.GBASE;
const YK=Object.freeze(['oil','yd1','yd2']);
const GYARD={built:false,st:{draw:0},
 // felépítés (GBASE.build hívja, a vonat után, a GSITE előtt: a fúróállomás csarnoka takarja a cső végét)
 build(P,r){const B=GB().B;for(let i=0;i<YK.length;i++){const s=new P.Sprite(P.Texture.WHITE);s.visible=false;B[YK[i]]={s,key:-1,rt:null,m0:0,top:0,wm:1,hm:1};r.addChild(s)}GYARD.built=true},
 poly(c,P,pts,col,alpha){const g=new P.Graphics();g.beginFill(col,alpha==null?1:alpha);g.drawPolygon(pts);g.endFill();c.addChild(g);return g},
 line(c,P,x0,y0,x1,y1,w,col){const g=new P.Graphics();g.lineStyle(w,col,1);g.moveTo(x0,y0);g.lineTo(x1,y1);c.addChild(g);return g},
 circ(c,P,x,y,r,col){const g=new P.Graphics();g.beginFill(col);g.drawCircle(x,y,r);g.endFill();c.addChild(g);return g},
 // F4: olajtartály + cső + töltőkar
 fOil(){return(c,P,m0,top)=>{const O=D.OIL,S=G0(),R=GB().rect,X=m=>m-m0,Y=z=>top-z,r=O.D/2,z0=O.BASE[0],z1=z0+O.H,col=S.hx(O.C),rib=S.hx(O.RIB_C);
  R(c,P,X(O.X-r-O.BASE[1]),Y(z0),O.D+2*O.BASE[1],z0,0x74777a);R(c,P,X(O.X-r-O.BASE[1]),Y(z0),O.D+2*O.BASE[1],.06,0xa9adb3);
  // cső a fúróállomás kútfejéhez, középen piros tolózár
  const p=O.PIPE,pc=S.hx(O.PIPE_C);R(c,P,X(p[0]),Y(p[2]+p[3]/2),p[1]-p[0],p[3],pc);R(c,P,X(p[0]),Y(p[2]+p[3]/2),p[1]-p[0],p[3]*.3,0x8a9097);
  const vm=(p[0]+p[1])/2;R(c,P,X(vm-.18),Y(p[2]+p[3]),.36,p[3]*2,S.hx(O.VALVE_C));R(c,P,X(vm-.03),Y(p[2]+p[3]+.35),.06,.35,pc);R(c,P,X(vm-.25),Y(p[2]+p[3]+.4),.5,.08,S.hx(O.VALVE_C));
  // töltőkar a vágány fölé (oszlop, vízszintes kar, lefelé álló töltőcső)
  const a=O.ARM;R(c,P,X(a[0]-a[3]/2),Y(a[1]),a[3],a[1]-p[2],pc);R(c,P,X(a[0]-a[3]/2),Y(a[1]+a[3]/2),a[2],a[3],pc);R(c,P,X(a[0]+a[2]-a[3]),Y(a[1]),a[3],.7,pc);
  // palást: alapszín, függőleges bordák, két sárga gyűrű, kupola
  R(c,P,X(O.X-r),Y(z1),O.D,O.H,col);for(let m=O.X-r+.42;m<O.X+r-.1;m+=.85)R(c,P,X(m),Y(z1),.05,O.H,rib);
  R(c,P,X(O.X-r),Y(z1),.35,O.H,S.mix(col,0x000000,.25));R(c,P,X(O.X+r-.5),Y(z1),.5,O.H,S.mix(col,0x000000,.35));R(c,P,X(O.X-r+.5),Y(z1),.25,O.H,S.mix(col,0xffffff,.3));
  for(let i=0;i<O.BAND.length;i++)R(c,P,X(O.X-r),Y(z0+O.BAND[i]+.07),O.D,.14,S.hx(O.BAND_C));
  const dp=[];for(let i=0;i<=16;i++){const t=Math.PI*i/16;dp.push(X(O.X-r*Math.cos(t)),Y(z1+O.DOME*Math.sin(t)))}GYARD.poly(c,P,dp,S.mix(col,0xffffff,.12));R(c,P,X(O.X-r),Y(z1+.02),O.D,.08,rib);
  // létra a jobb oldalon
  const ld=O.LAD,lx=X(O.X+r-ld[0]+.6);R(c,P,lx,Y(z1+.6),.05,O.H+.6-.2,0x4b5055);R(c,P,lx+ld[1],Y(z1+.6),.05,O.H+.6-.2,0x4b5055);for(let z=z0+.4;z<z1+.5;z+=.4)R(c,P,lx,Y(z),ld[1],.04,0x4b5055);
  GB().text(c,P,L('OLAJ','OIL'),X(O.X-.2),Y(z0+O.H*.55),O.SIGN,'#2a2d31')}},
 // F5/1: rakodógép, garat, szalag
 fYd1(){return(c,P,m0,top)=>{const Y5=D.YARD,S=G0(),R=GB().rect,X=m=>m-m0,Y=z=>top-z,dk=0x2b2e33;
  // rakodógép (a garat felé néz)
  const l=Y5.LD,x=l.X,b=l.BODY,cb=l.CAB,lc=S.hx(l.C);R(c,P,X(x+b[0]),Y(b[1]+b[3]),b[2],b[3],lc);R(c,P,X(x+b[0]),Y(b[1]+.2),b[2],.2,dk);
  R(c,P,X(x+cb[0]),Y(cb[1]+cb[3]),cb[2],cb[3],S.hx(l.CAB_C));R(c,P,X(x+cb[0]+.2),Y(cb[1]+cb[3]-.2),cb[2]-.4,cb[3]*.55,S.hx(l.WIN_C));R(c,P,X(x+cb[0]-.1),Y(cb[1]+cb[3]+.1),cb[2]+.2,.12,dk);
  R(c,P,X(x+b[0]-.4),Y(b[1]+b[3]-.2),.5,.9,lc);GB().pt(c,P,'vent',X(x+b[0]+.5),Y(b[1]+b[3]),.5);
  const a=l.ARM;GYARD.line(c,P,X(x+a[0]),Y(a[1]),X(x+a[2]),Y(a[3]),.32,lc);GYARD.line(c,P,X(x+a[0]),Y(a[1]+.8),X(x+a[2]-.2),Y(a[3]+.7),.14,dk);
  const k=l.BUCKET,bx=X(x+k[0]),by=Y(k[1]);GYARD.poly(c,P,[bx,by,bx+k[2],by,bx+k[2]+.25,by-k[3],bx+.15,by-k[3]*.8],S.hx('#6d6f73'));R(c,P,bx+k[2]-.1,by-.12,.4,.12,0x9aa0a6);
  for(let i=-1;i<=1;i+=2){const w=GB().part(P,'wheel',.5,.5);w.position.set(X(x+i*l.WH[0]),Y(l.WH[2]));w.width=w.height=l.WH[2]*2;w.tint=0x3a3c40;c.addChild(w)}
  // garat (tölcsér lábakon)
  const h=Y5.HOP,hc=S.hx(h.C),hw=h.W/2,nw=h.NECK/2;for(let i=0;i<h.LEGS.length;i++)R(c,P,X(h.X+h.LEGS[i]-.1),Y(h.Z_NECK+.6),.2,h.Z_NECK+.6,0x5d6168);
  R(c,P,X(h.X-hw+.1),Y(1.2),h.W-.2,.12,0x5d6168);GYARD.poly(c,P,[X(h.X-hw),Y(h.TOP),X(h.X+hw),Y(h.TOP),X(h.X+nw),Y(h.Z_NECK),X(h.X-nw),Y(h.Z_NECK)],hc);
  GYARD.poly(c,P,[X(h.X+hw-.5),Y(h.TOP),X(h.X+hw),Y(h.TOP),X(h.X+nw),Y(h.Z_NECK),X(h.X+nw-.2),Y(h.Z_NECK)],S.mix(hc,0,.3));
  R(c,P,X(h.X-nw),Y(h.Z_NECK),h.NECK,h.Z_NECK-D.YARD.BELT.Z0+.1,S.mix(hc,0,.2));R(c,P,X(h.X-hw-.1),Y(h.TOP+.2),h.W+.2,.25,S.hx(h.RIM_C));
  // szállítószalag (ferde, lábakon, görgővel a két végén)
  const e=Y5.BELT,bc=S.hx(e.C),t=e.TH,x0=X(e.X0),y0=Y(e.Z0),x1=X(e.X1),y1=Y(e.Z1);
  for(let i=0;i<e.LEGS.length;i++){const f=e.LEGS[i],m=e.X0+(e.X1-e.X0)*f,z=e.Z0+(e.Z1-e.Z0)*f;R(c,P,X(m-.08),Y(z),.16,z,0x5d6168);R(c,P,X(m+.5),Y(z-.2),.1,z-.2,0x5d6168)}
  GYARD.poly(c,P,[x0,y0-t/2,x1,y1-t/2,x1,y1+t/2,x0,y0+t/2],bc);GYARD.line(c,P,x0,y0-t/2,x1,y1-t/2,.08,S.hx('#8a6a3a'));
  GYARD.circ(c,P,x0,y0,t*.75,S.hx(e.ROLL_C));GYARD.circ(c,P,x1,y1,t*.75,S.hx(e.ROLL_C))}},
 // F5/2: konténerudvar és portáldaru (a futómacska áll, alatta függő konténer a kocsik fölött)
 fYd2(){return(c,P,m0,top)=>{const Y5=D.YARD,S=G0(),R=GB().rect,X=m=>m-m0,Y=z=>top-z,q=Y5.CY,bw=q.BOX[0],bh=q.BOX[1];
  const box=(m,z,ci)=>{const col=S.hx(q.COL[ci%q.COL.length]),x=X(m),y=Y(z+bh);R(c,P,x,y,bw,bh,col);for(let u=q.RIB;u<bw-.1;u+=q.RIB)R(c,P,x+u,y+.12,.06,bh-.24,S.mix(col,0,.3));
   R(c,P,x,y,bw,.12,S.mix(col,0xffffff,.25));R(c,P,x,y+bh-.12,bw,.12,S.mix(col,0,.4));R(c,P,x,y,.14,bh,S.mix(col,0,.35));R(c,P,x+bw-.14,y,.14,bh,S.mix(col,0,.35))};
  for(let i=0;i<q.STACK.length;i++){const s=q.STACK[i];box(q.X0+s[0],s[1]*bh,s[2])}
  const k=Y5.CR,cc=S.hx(k.C),yl=S.gainH(cc,D.GAIN.lattice);
  for(const m of[k.X0,k.X1]){GB().tile(c,P,'lattice',X(m-k.LEG/2),Y(k.H),k.LEG,k.H,D.LATTICE_M[0]*k.LEG/2,yl);R(c,P,X(m-.7),Y(.3),1.4,.3,0x5d6168)}
  const b=k.BEAM,zb=k.H+b[2];R(c,P,X(k.X0+b[0]),Y(zb),b[1],b[2],cc);R(c,P,X(k.X0+b[0]),Y(zb),b[1],.1,S.mix(cc,0xffffff,.3));R(c,P,X(k.X0+b[0]),Y(k.H+.12),b[1],.12,S.mix(cc,0,.35));
  if(W.GSITE&&GSITE.hz&&GSITE.hz!==P.Texture.WHITE){GSITE.haz(c,P,X(k.X0+b[0]),Y(zb),.8,b[2]);GSITE.haz(c,P,X(k.X0+b[0]+b[1]-.8),Y(zb),.8,b[2])}
  const tr=k.TROL;R(c,P,X(tr[0]-tr[1]/2),Y(k.H),tr[1],tr[2],0x4b5057);for(let i=-1;i<=1;i+=2)R(c,P,X(tr[0]+i*.35-.03),Y(k.H-tr[2]),.06,k.H-tr[2]-k.HOOK_Z-.3,0x1e2024);
  GB().pt(c,P,'hook',X(tr[0]),Y(k.HOOK_Z),.5,0x55585e);const lc=S.hx(k.LOAD_C),hx=X(tr[0]-bw/2),hy=Y(k.HOOK_Z);R(c,P,hx,hy,bw,bh,lc);
  for(let u=q.RIB;u<bw-.1;u+=q.RIB)R(c,P,hx+u,hy+.12,.06,bh-.24,S.mix(lc,0,.3));R(c,P,hx,hy,bw,.12,S.mix(lc,0xffffff,.25));
  const sg=k.SIGN,sx=(k.X0+k.X1)/2-sg[0]/2;R(c,P,X(sx),Y(zb+sg[1]+.1),sg[0],sg[1],S.hx(sg[2]));GB().text(c,P,L('DEPÓ','DEPOT'),X(sx+sg[0]/2),Y(zb+.1+sg[1]/2),sg[1]*.62,sg[3])}},
 // képkocka (GBASE.lay hívja): a három szelet sütve, elhelyezve; a tető y-a (CSS px)
 draw(V,tint,lg){if(!GYARD.built)return 1e9;const Bs=GB(),S=G0(),base=((S.ver*4+Bs.pick(V.K))*4)*2+lg,O=D.OIL,Y5=D.YARD;let top=1e9;
  if(W.RIG&&!RIG.here())Bs.B.oil.s.visible=false;/* v7.67: az SG-3 tartálya a túloldalon nincs */else{Bs.bake('oil',base,O.BOX[0],O.BASE[0]+O.H+O.DOME+.4,O.BOX[1],O.BASE[0]+O.H+O.DOME+.4,GYARD.fO);top=Math.min(top,Bs.place('oil',V,tint))}
  if(W.YBK&&YBK.on)Bs.B.yd1.s.visible=Bs.B.yd2.s.visible=false;/* v8.60: a gép sínje szabad: a festett konténerek az udvaron állnak (data/yard.js PROPS) */else for(let i=0;i<2;i++){const bk=Y5.BAKE[i];Bs.bake(YK[i+1],base,bk[0],Y5.TOP,bk[1],Y5.TOP,i?GYARD.fY2:GYARD.fY1);top=Math.min(top,Bs.place(YK[i+1],V,tint))}
  GYARD.st.draw++;return top}
};
// a sütő-függvények egyszer készülnek (a képkocka nem hoz létre closure-t)
GYARD.fO=GYARD.fOil();GYARD.fY1=GYARD.fYd1();GYARD.fY2=GYARD.fYd2();
W.GYARD=GYARD;
})(typeof window!=='undefined'?window:globalThis);
