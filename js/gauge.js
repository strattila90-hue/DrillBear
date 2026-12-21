/* Drill Up – jobb szélső mélységjelző: réteg-létra (minden réteg látható, rétegen belül logaritmikus), valós arányú csík,
   és egy felirat arról, melyik rétegben vagyunk (név, mélység, hőmérséklet, nyomás, a réteg alja).
   v6.15 D: réz-üveg műszercső. A keret, a szegecsek, a végkupakok, az üvegfény, a rétegtextúrák, a réteghatár-feliratok, a valós arányú csík
   és a rekordzászló egy előre megrajzolt háttérvászonra (OffscreenCanvas) kerülnek; csak méret-, lépték-, téma- vagy rekordváltáskor rajzolódnak újra.
   Képkockánként: a háttér egy drawImage-dzsel, az aktív réteg kiemelése, a mélységkapszula (gyorsítótárazott sprite + ragyogás) és a kártya –
   új objektum, tömb vagy closure nélkül (a kártya szövege legfeljebb THEMEDATA.DSCALE.CARD_HZ-szer frissül). Paraméterek: data/theme.js (DSCALE). */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('gauge');
const SHORT=['Talaj','Üledék','Üledékes kőzet','Gránit-kéreg','Bazalt-kéreg','Felső köpeny','Átmeneti zóna','Alsó köpeny','D″ réteg','Külső mag','Belső mag'];
const TICK=['3 m','400 m','4 km','20 km','35 km','410 km','660 km','2700 km','2890 km','5150 km'];
const RULER_L=64,RULER_LBL=26; // v5.96: a skála hátterének szélessége a jobb széltől; az alsó felirat + keret helye a HAZA gomb fölött
const GG_XGAP=10,GG_XGAP_MINW=600; // v5.96: a réteg-kártya bezáró x-e (r=9) ne lógjon a skála feliratira (keskeny kijelzőn a középső minitérkép miatt nincs eltolás)
const R6=6371e3,TAU=Math.PI*2,AVOID=['sz','lab'],LBL_FONT='bold 11px "IBM Plex Sans",system-ui,sans-serif';
const cl=(v,a,b)=>v<a?a:v>b?b:v,DS=()=>W.THEMEDATA&&W.THEMEDATA.DSCALE;
const hs=i=>{const v=Math.sin(i*127.1+311.7)*43758.5453;return v-Math.floor(v)};
// a „kevesebb mozgás” rendszerbeállítás: a MediaQueryList egyszer készül, képkockánként csak a .matches olvasódik
let MQ=null;try{MQ=W.matchMedia?W.matchMedia('(prefers-reduced-motion: reduce)'):null}catch(e){MQ=null}
const calm=()=>!!(MQ&&MQ.matches);/* v7.25.2: csak a telefon „kevesebb mozgás” beállítása (a Nyugodt kép megszűnt) */
// vászon a gyorsítótárhoz: OffscreenCanvas, ha van; különben rejtett <canvas>; Node alatt nincs (közvetlen rajz)
function mkCanvas(w,h){try{if(typeof OffscreenCanvas==='function')return new OffscreenCanvas(w,h)}catch(e){}
 try{if(typeof document!=='undefined'&&document.createElement){const c=document.createElement('canvas');if(c&&c.getContext){c.width=w;c.height=h;return c}}}catch(e){}return null}
const rr=(c,x,y,w,h,r)=>{c.beginPath();if(c.roundRect)c.roundRect(x,y,w,h,r);else c.rect(x,y,w,h)};
// geometria (újrahasznosított), a háttér-gyorsítótár és a kártya állapota
const G={w:0,h:0,bx:0,y0:0,y1:0,H:0,px0:0};
const C={cv:null,ok:false,w:-1,y0:-1,y1:-1,s:-1,gl:0,gt:0,gb:0,thd:-1,fy:-2,t:-1e9,ox:0,oy:0,cw:0,ch:0,n:0,builds:0,
 sp:null,spS:-1,spW:0,spH:0,gw:null};
const K={i:-1,t:-1e9,dq:NaN,l0:'',l1:'',l2:'',w:0};
const POS={i:0,p:0,L:null};
const GG={
 L:null,LH:-1,LN:-1,C,K,
 // a rétegek magassága a valós vastagsággal arányos (a vékony kéregrétegek legalább MINH képpont magasak, a maradék helyet a valós vastagság osztja el).
 // v6.15 D: magasságonként egyszer számol (képkockánként nem foglal)
 lay(H){if(GG.L&&GG.LH===H&&GG.LN===LY.length)return GG.L;const n=LY.length,D=DS(),MINH=D?D.MINH:11,th=LY.map(l=>l[2]-l[1]);let fixed=0,real=0;const small=th.map(t=>t/R6*H<MINH);th.forEach((t,i)=>{if(small[i])fixed+=MINH;else real+=t});
  const hs2=th.map((t,i)=>small[i]?MINH:t/real*(H-fixed));const off=[0];for(let i=0;i<n;i++)off.push(off[i]+hs2[i]);GG.L={hs:hs2,off,small};GG.LH=H;GG.LN=n;return GG.L},
 // hol áll a mélység a létrán (0..1); újrahasznosított eredmény
 pos(d,H){H=H||600;d=Number.isFinite(d)?Math.max(0,d):0;const n=LY.length;let i=0;for(;i<n-1;i++)if(d<LY[i][2])break;const L=GG.lay(H),l=LY[i],t=L.small[i]?Math.log1p(Math.max(0,d-l[1]))/Math.log1p(l[2]-l[1]):Math.max(0,d-l[1])/(l[2]-l[1]);
  POS.i=i;POS.p=(L.off[i]+L.hs[i]*Math.min(1,Math.max(0,t)))/H;POS.L=L;return POS},
 fd(m){return m>=1e6?(m/1e3).toFixed(0).replace(/\B(?=(\d{3})+$)/g,' ')+' km':m>=1e3?(m/1e3).toFixed(m>=1e5?0:1).replace('.',',')+' km':Math.round(m)+' m'},
 // a cső helye: jobb szélen, a HAZA gomb fölött ér véget
 geo(V,D){const w=V.w,h=V.h,hb=W.DESK&&DESK.hb,y1=hb&&hb.x2>w-RULER_L&&hb.y<h-D.BOTTOM+RULER_LBL?Math.min(h-D.BOTTOM,hb.y-RULER_LBL):h-D.BOTTOM;
  G.w=w;G.h=h;G.y0=D.TOP;G.y1=y1;G.H=y1-D.TOP;G.bx=w-D.RIGHT-D.TW;G.px0=G.bx-D.FRAME-D.LBL_W-4;return G},
 // a feliratok helye (a háttérrel együtt): átfedés nélkül, a rekordzászló és a jobb oldali műszersor (GRR) környéke kimarad.
 // out: [y, index] párok (index −1 = „0”); visszaadja a darabszámot. A teszt is ezt használja.
 labels(g,D,fy,out){const L=GG.lay(g.H),n=LY.length,GR=W.GRR&&W.GRR.r>g.bx-D.LBL_W&&W.GRR.l<g.bx?W.GRR:null,gap=D.LBL_GAP;let k=0,last=-1e9;
  const free=y=>!(fy>=0&&Math.abs(y-3-fy)<D.FLAG_GAP)&&!(GR&&y>GR.t-3&&y<GR.b+8);
  {const y=g.y0+3;if(free(y)){out[k++]=y;out[k++]=-1;last=y}}
  for(let i=0;i<TICK.length&&i<n-1;i++){const y=g.y0+L.off[i+1]+3;if(y-last<gap||!free(y))continue;if(y>g.y1-2)continue;out[k++]=y;out[k++]=i;last=y}return k},
 // a háttér megrajzolása (ritkán). direct: a hívó vásznára, a meglévő transzformációval (tartalék út, teszt)
 build(c,s,fy,direct){const D=DS(),g=G,L=GG.lay(g.H),n=LY.length,bx=g.bx,TW=D.TW,y0=g.y0,y1=g.y1,H=g.H,F=D.FRAME,B=D.BRASS,w=g.w;
  if(!direct){c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,C.cv.width,C.cv.height);c.setTransform(s,0,0,s,-C.ox*s,-C.oy*s)}else c.save();
  // panel a feliratok alatt
  c.fillStyle='rgba(8,10,12,.5)';rr(c,g.px0,y0-F-D.CAP_H-8,w-1-g.px0,H+2*(F+D.CAP_H)+30,7);c.fill();
  // rétegek textúrával, a cső belsejébe vágva
  c.save();c.beginPath();c.rect(bx,y0,TW,H);c.clip();
  for(let i=0;i<n;i++)GG.tex(c,i,bx,y0+L.off[i],TW,L.hs[i],D);
  // réteghatárok: sötét vonal + világos él
  for(let i=1;i<n;i++){const y=Math.round(y0+L.off[i]);c.fillStyle='rgba(0,0,0,.6)';c.fillRect(bx,y-.5,TW,1);c.fillStyle='rgba(255,255,255,.22)';c.fillRect(bx,y+.5,TW,1)}
  // üveg: oldalsó árnyék, csillanó sáv, belső fény
  {const gg=c.createLinearGradient(bx,0,bx+TW,0);gg.addColorStop(0,'rgba(0,0,0,.5)');gg.addColorStop(.22,'rgba(0,0,0,0)');gg.addColorStop(.3,'rgba(255,255,255,.26)');gg.addColorStop(.42,'rgba(255,255,255,.04)');gg.addColorStop(.75,'rgba(0,0,0,0)');gg.addColorStop(1,'rgba(0,0,0,.45)');c.fillStyle=gg;c.fillRect(bx,y0,TW,H);
   c.fillStyle='rgba(255,255,255,.35)';c.fillRect(bx+3,y0+2,1,H-4);c.fillStyle='rgba(255,255,255,.12)';c.fillRect(bx+TW-4,y0+4,1,H-8)}
  c.restore();
  // rézkeret (fény–árnyék színátmenettel) + belső sötét él
  {const gb=c.createLinearGradient(bx-F,0,bx+TW+F,0);gb.addColorStop(0,B[1]);gb.addColorStop(.12,B[0]);gb.addColorStop(.25,B[2]);gb.addColorStop(.75,B[2]);gb.addColorStop(.88,B[0]);gb.addColorStop(1,B[1]);
   c.strokeStyle=gb;c.lineWidth=F;rr(c,bx-F/2,y0-F/2,TW+F,H+F,3);c.stroke();c.strokeStyle='rgba(20,12,4,.85)';c.lineWidth=1;c.strokeRect(bx-.5,y0-.5,TW+1,H+1);
   // végkupakok: hengeres rézgyűrűk, sötét hornyok, fogantyú
   for(const top of[true,false]){const yC=top?y0-F-D.CAP_H:y1+F,xC=bx-F-2,wC=TW+2*F+4,gc=c.createLinearGradient(xC,0,xC+wC,0);gc.addColorStop(0,B[2]);gc.addColorStop(.3,B[0]);gc.addColorStop(.6,B[1]);gc.addColorStop(1,B[3]);
    c.fillStyle=gc;rr(c,xC,yC,wC,D.CAP_H,2);c.fill();c.fillStyle='rgba(0,0,0,.45)';c.fillRect(xC,yC+(top?D.CAP_H*.62:D.CAP_H*.3),wC,1);c.fillStyle='rgba(255,240,190,.5)';c.fillRect(xC+1,yC+1,wC-2,1);
    const kx=bx+TW/2-3,ky=top?yC-3:yC+D.CAP_H;c.fillStyle=B[2];c.fillRect(kx,ky,6,3);c.fillStyle=B[0];c.fillRect(kx+1,ky+(top?0:2),4,1)}
   // szegecsek mindkét oldalon
   for(let y=y0+D.RIV_STEP/2;y<y1-4;y+=D.RIV_STEP)for(const x of[bx-F/2,bx+TW+F/2]){c.fillStyle=B[3];c.beginPath();c.arc(x,y,1.5,0,TAU);c.fill();c.fillStyle=B[0];c.fillRect(x-.6,y-.9,1,1)}
   // a réteghatárok rézrovátkái a keret bal oldalán
   c.fillStyle=B[0];for(let i=1;i<n;i++){const y=Math.round(y0+L.off[i]);c.fillRect(bx-F-3,y-.5,3,1)}}
  // feliratok: 9 px félkövér, sötét körvonallal (erős kontraszt), átfedés nélkül
  {const out=GG._lb,k=GG.labels(g,D,fy,out),xr=bx-F-5;c.font=LBL_FONT;c.textAlign='right';c.textBaseline='alphabetic';c.lineJoin='round';c.lineWidth=2.6;c.strokeStyle='rgba(6,5,3,.95)';c.fillStyle='#f6ecd2';
   for(let j=0;j<k;j+=2){const t=out[j+1]<0?'0':TICK[out[j+1]];c.strokeText(t,xr,out[j]);c.fillText(t,xr,out[j])}
   const yb=y1+F+D.CAP_H+12;c.strokeText('6371 km',w-3,yb);c.fillText('6371 km',w-3,yb);C.n=k/2}
  // valós arányú csík: a teljes Föld lineárisan – látszik, mennyire vékony a kéreg
  {const rx=bx+TW+F+2,rw=D.STRIP_W;c.fillStyle='rgba(255,255,255,.12)';c.fillRect(rx,y0,rw,H);for(let i=0;i<n;i++){const l=LY[i];c.fillStyle=D.LAYERS[i]?D.LAYERS[i][0]:l[4];c.fillRect(rx,y0+l[1]/R6*H,rw,Math.max(.6,(l[2]-l[1])/R6*H))}}
  // rekordzászló: arany zászló a cső bal oldalán + szaggatott vonal a csövön
  if(fy>=0){c.fillStyle='rgba(255,210,63,.85)';for(let x=bx+1;x<bx+TW-1;x+=4)c.fillRect(x,fy-.5,2,1);
   c.fillStyle='#2a1c06';c.beginPath();c.moveTo(bx-F-1,fy-5);c.lineTo(bx-F-1,fy+5);c.lineTo(bx-F-13,fy);c.closePath();c.fill();
   c.fillStyle='#ffd23f';c.beginPath();c.moveTo(bx-F-2,fy-4);c.lineTo(bx-F-2,fy+4);c.lineTo(bx-F-11,fy);c.closePath();c.fill();c.fillStyle='#fff6c8';c.fillRect(bx-F-6,fy-1,2,1)}
  if(direct)c.restore();C.builds++},
 _lb:new Float64Array(64),
 // rétegtextúra (csak a háttér építésekor): determinisztikus minta rétegenként
 tex(c,i,x,y,w,h,D){const P=D.LAYERS[i]||[LY[i][4],'#000','#fff','sed'],k=P[3],a=P[0],dk=P[1],lt=P[2];c.fillStyle=a;c.fillRect(x,y,w,h);if(h<1)return;const R=j=>hs(i*977+j);
  if(k==='soil'){for(let j=0;j<h*w/14;j++){c.fillStyle=R(j)<.5?dk:lt;const px=x+R(j+.3)*w,py=y+R(j+.7)*h;c.beginPath();c.arc(px,py,.6+R(j+.9)*1.2,0,TAU);c.fill()}}
  else if(k==='sed'||k==='strata'){const st=k==='sed'?3:5;for(let yy=y,j=0;yy<y+h;yy+=st,j++){c.fillStyle=j%2?dk:lt;c.globalAlpha=k==='sed'?.35:.45;c.fillRect(x,yy+R(j)*1.5,w,k==='sed'?1:2)}c.globalAlpha=1}
  else if(k==='gran'){for(let j=0;j<h*w/3;j++){c.fillStyle=R(j)<.45?dk:R(j)<.8?lt:'#e8e2da';c.fillRect(x+R(j+.2)*w,y+R(j+.6)*h,1,1)}}
  else if(k==='bas'){for(let j=0;j<h*w/16;j++){c.fillStyle=R(j)<.8?dk:lt;c.beginPath();c.arc(x+R(j+.2)*w,y+R(j+.6)*h,.5+R(j+.4)*1.1,0,TAU);c.fill()}}
  else if(k==='grain'){for(let j=0;j<h*w/7;j++){c.fillStyle=R(j)<.5?dk:lt;c.globalAlpha=.55+.45*R(j+.1);c.fillRect(x+R(j+.2)*w,y+R(j+.6)*h,2,2)}c.globalAlpha=1}
  else if(k==='dense'){c.globalAlpha=.35;c.fillStyle=dk;for(let yy=y-w;yy<y+h;yy+=4){c.beginPath();c.moveTo(x,yy);c.lineTo(x+w,yy+w);c.lineTo(x+w,yy+w+1.4);c.lineTo(x,yy+1.4);c.fill()}
   c.globalAlpha=1;for(let j=0;j<h*w/9;j++){c.fillStyle=R(j)<.6?dk:lt;c.fillRect(x+R(j+.2)*w,y+R(j+.6)*h,1,1)}}
  else if(k==='flow'){const gf=c.createLinearGradient(x,0,x+w,0);gf.addColorStop(0,dk);gf.addColorStop(.5,lt);gf.addColorStop(1,dk);c.globalAlpha=.55;c.fillStyle=gf;c.fillRect(x,y,w,h);c.globalAlpha=.7;c.strokeStyle=lt;c.lineWidth=1;
   for(let yy=y+4,j=0;yy<y+h;yy+=7,j++){c.beginPath();for(let xx=0;xx<=w;xx+=2){const py=yy+Math.sin(xx*.5+j*1.7)*1.6;xx?c.lineTo(x+xx,py):c.moveTo(x,py)}c.stroke()}c.globalAlpha=1}
  else if(k==='glow'){const gr=c.createRadialGradient(x+w/2,y+h,1,x+w/2,y+h,Math.max(h,w));gr.addColorStop(0,lt);gr.addColorStop(.45,a);gr.addColorStop(1,dk);c.fillStyle=gr;c.fillRect(x,y,w,h)}
  // a réteg tetején finom fény, alján árnyék
  c.fillStyle='rgba(255,255,255,.14)';c.fillRect(x,y,w,1);c.fillStyle='rgba(0,0,0,.25)';c.fillRect(x,y+h-1,w,1)},
 // a mélységkapszula sprite-ja (test + ragyogás), léptékváltáskor egyszer
 sprite(s,D){const cw=D.TW+D.CAP_W,ch=D.CAP_HT,gw=cw+26,gh=ch+22;C.spW=cw;C.spH=ch;C.spS=s;C.sp=mkCanvas(Math.ceil(cw*s)+2,Math.ceil(ch*s)+2);C.gw=mkCanvas(Math.ceil(gw*s),Math.ceil(gh*s));
  if(C.gw){const c=C.gw.getContext('2d');c.setTransform(s,0,0,s,0,0);const g=c.createRadialGradient(gw/2,gh/2,1,gw/2,gh/2,gw/2);g.addColorStop(0,'rgba(255,214,120,.95)');g.addColorStop(.35,'rgba(255,170,60,.45)');g.addColorStop(1,'rgba(255,140,30,0)');
   c.fillStyle=g;c.save();c.translate(gw/2,gh/2);c.scale(1,gh/gw);c.beginPath();c.arc(0,0,gw/2,0,TAU);c.restore();c.fill()}
  if(C.sp){const c=C.sp.getContext('2d');c.setTransform(s,0,0,s,s,s);GG.capsule(c,0,0,cw,ch,D)}},
 // a kapszula: réz test, üvegablak, izzó középvonal, két szegecs
 capsule(c,x,y,cw,ch,D){const B=D.BRASS,g=c.createLinearGradient(0,y,0,y+ch);g.addColorStop(0,B[0]);g.addColorStop(.45,B[1]);g.addColorStop(1,B[3]);c.fillStyle=g;rr(c,x,y,cw,ch,ch/2);c.fill();
  c.strokeStyle='#1c1206';c.lineWidth=1;c.stroke();c.fillStyle='#120c06';rr(c,x+4,y+2.5,cw-8,ch-5,(ch-5)/2);c.fill();
  c.fillStyle='#fff4c8';c.fillRect(x+5,y+ch/2-.75,cw-10,1.5);c.fillStyle='rgba(255,255,255,.55)';c.fillRect(x+ch/2,y+1,cw-ch,1);
  c.fillStyle=B[3];c.beginPath();c.arc(x+2.3,y+ch/2,1,0,TAU);c.arc(x+cw-2.3,y+ch/2,1,0,TAU);c.fill()},
 draw(V){const x=V.x;if(W.PN&&!PN.vis('gg'))return;if(typeof S==='undefined'||typeof LY==='undefined'||!x)return;const D=DS();if(!D)return;const d=Math.max(0,typeof ry==='number'&&Number.isFinite(ry)?ry:(Number.isFinite(S.depth)?S.depth:0));
  const g=GG.geo(V,D);if(!(g.H>=D.MIN_H)||!(g.w>0))return;const H=g.H,bx=g.bx,TW=D.TW,y0=g.y0,ts=Number.isFinite(V.ts)?V.ts:0;
  // rekord: a zászló képpontja (egész), ha mélyebben jártunk már, mint most
  const best=Number.isFinite(S.max)?S.max:0,fy=best>0.5?Math.round(y0+GG.pos(best,H).p*H):-1;
  // háttér: újrarajzolás méret-, lépték-, téma-, GRR- vagy rekordváltáskor (a rekord miatt legfeljebb FLAG_HZ-szer)
  const s=x.canvas&&x.canvas.width>0&&V.w>0?x.canvas.width/V.w:1,GR=W.GRR,thd=W.THEME&&THEME.hd&&THEME.hd()?1:0,gl=GR?GR.l:0,gt=GR?GR.t:0,gb=GR?GR.b:0;
  const geoCh=C.w!==g.w||C.y0!==y0||C.y1!==g.y1||C.s!==s||C.thd!==thd||C.gl!==gl||C.gt!==gt||C.gb!==gb,flagCh=C.fy!==fy&&ts-C.t>=1000/D.FLAG_HZ;
  if(geoCh||flagCh||!C.ok){C.w=g.w;C.y0=y0;C.y1=g.y1;C.s=s;C.thd=thd;C.gl=gl;C.gt=gt;C.gb=gb;C.fy=fy;C.t=ts;
   C.ox=g.px0-1;C.oy=y0-D.FRAME-D.CAP_H-12;const cw=g.w-C.ox,ch=g.y1+D.FRAME+D.CAP_H+18-C.oy,pw=Math.ceil(cw*s),ph=Math.ceil(ch*s);
   if(!C.cv||C.cv.width!==pw||C.cv.height!==ph){C.cv=pw>0&&ph>0?mkCanvas(pw,ph):null}C.cw=C.cv?C.cv.width/s:cw;C.ch=C.cv?C.cv.height/s:ch;
   C.ok=!!C.cv;if(C.cv){try{GG.build(C.cv.getContext('2d'),s,fy,false)}catch(e){C.ok=false}}}
  x.save();
  if(C.ok)x.drawImage(C.cv,C.ox,C.oy,C.cw,C.ch);else GG.build(x,s,C.fy,true);
  // aktív réteg: világosítás + fehér keret (képkockánként, olcsó)
  const ps=GG.pos(d,H),LAY=ps.L,i0=ps.i,ly=y0+LAY.off[i0],lh=LAY.hs[i0],my=y0+ps.p*H;
  x.fillStyle='rgba(255,255,255,.16)';x.fillRect(bx,ly,TW,lh-1);x.strokeStyle='rgba(255,255,255,.85)';x.lineWidth=1;x.strokeRect(bx+.5,ly+.5,TW-1,Math.max(1,lh-2));
  // a valós arányú csík jelölője
  x.fillStyle='#fff';x.fillRect(bx+TW+D.FRAME+1,y0+Math.min(1,d/R6)*H-.7,D.STRIP_W+2,1.4);
  // mélységkapszula: ragyogás („kevesebb mozgás” beállításnál állandó) + test
  if(C.spS!==s)GG.sprite(s,D);
  const ga=calm()?.7:.55+.3*Math.sin(ts/1000*TAU*D.GLOW_HZ),cx=bx+TW/2;
  if(C.gw){x.globalAlpha=ga;x.drawImage(C.gw,cx-C.gw.width/s/2,my-C.gw.height/s/2,C.gw.width/s,C.gw.height/s);x.globalAlpha=1}
  if(C.sp)x.drawImage(C.sp,cx-C.spW/2-1,my-C.spH/2-1,C.sp.width/s,C.sp.height/s);else GG.capsule(x,cx-(TW+D.CAP_W)/2,my-D.CAP_HT/2,TW+D.CAP_W,D.CAP_HT,D);
  GG.card(x,V,D,d,ps.i,my,ts);
  x.restore()},
 // a réteg-kártya: név, mélység, hőmérséklet/nyomás. A szöveg legfeljebb CARD_HZ-szer (vagy rétegváltáskor) épül újra.
 card(x,V,D,d,i,my,ts){const L=LY[i],y0=G.y0,y1=G.y1,bx=G.bx;
  if(K.i!==i||ts-K.t>=1000/D.CARD_HZ){const T=W.VOL?VOL.tm(S.x,d,lerp(TT,d)):lerp(TT,d),Pg=lerp(PT,d);K.i=i;K.t=ts;
   K.l0=SHORT[i]||L[0];K.l1=d<1?'Felszín':GG.fd(d)+' mélyen';K.l2='{i:temp} '+Math.round(T)+' °C · '+(Pg<1?Math.round(Pg*1000)+' MPa':Pg.toFixed(Pg<10?1:0).replace('.',',')+' GPa');
   x.font='bold 11px "JetBrains Mono",ui-monospace,monospace';let m=x.measureText(K.l0).width;x.font='11px "IBM Plex Sans",system-ui,sans-serif';m=Math.max(m,x.measureText(K.l1).width);x.font='11px "IBM Plex Sans",system-ui,sans-serif';m=Math.max(m,x.measureText(K.l2).width);K.w=m+26}
  const bw2=K.w,bh=3*14+8,right=G.px0-D.CARD_GAP;let by=Math.min(Math.max(my-bh/2,y0-10),y1+14-bh),bxx=right-(V.w>=GG_XGAP_MINW?GG_XGAP:0)-bw2;
  for(let a=0;a<AVOID.length;a++){const id=AVOID[a],q=W.PN?PN.rc(id):(id==='sz'&&W.SZ&&SZ.rect?SZ.rect(V):null);if(q&&bxx<q.x+q.w+4&&bxx+bw2>q.x-4&&by<q.y+q.h+4&&by+bh>q.y-4){const dn=q.y+q.h+6;by=dn+bh<=y1+14?dn:Math.max(y0-10,q.y-bh-6)}}
  if(W.PN&&!PN.vis('gg'))return;if(W.PN)PN.reg('gg',bxx,by,bw2,bh);
  x.fillStyle='rgba(10,12,14,.78)';x.strokeStyle=L[4];x.lineWidth=1.2;rr(x,bxx,by,bw2,bh,6);x.fill();x.stroke();
  // összekötő: a kártyától a skála paneljéig (a feliratoszlopot nem keresztezi), ott réz nyílhegy a kapszula magasságában
  const cy=Math.min(Math.max(my,by+6),by+bh-6),pe=G.px0+1;x.strokeStyle='rgba(255,228,170,.55)';x.lineWidth=1;x.beginPath();x.moveTo(bxx+bw2,cy);x.lineTo(bxx+bw2+3,cy);x.lineTo(pe-4,my);x.stroke();
  x.fillStyle=D.BRASS[0];x.beginPath();x.moveTo(pe,my);x.lineTo(pe-5,my-3.5);x.lineTo(pe-5,my+3.5);x.closePath();x.fill();
  x.textAlign='left';x.textBaseline='alphabetic';x.font='bold 11px "JetBrains Mono",ui-monospace,monospace';x.fillStyle='#ffffff';x.fillText(K.l0,bxx+7,by+14);
  x.font='11px "IBM Plex Sans",system-ui,sans-serif';x.fillStyle='#f2eadb';x.fillText(K.l1,bxx+7,by+28);x.font='11px "IBM Plex Sans",system-ui,sans-serif';x.fillStyle='#ffcf9a';x.fillText(K.l2,bxx+7,by+42)}
};
W.GG=GG;
if(typeof W.on==='function')on('hud',V=>{try{GG.draw(V)}catch(e){DBG.err='gauge: '+(e.message||e)}});
})(window);
