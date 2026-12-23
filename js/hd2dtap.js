/* DrillUp v7.31 – csapolás az öntödében: rajz (tulajdonos). Logika: core/physics/tapping.js (TAP), adat: data/tapping.js (TAPDATA).
   static(c,t,K,ls): olvasztó (a Depó szintjével nő), csapolóblokk, tűzálló csatorna lejtéssel, salakfogó gát, salakcsatorna és -teknő,
                     elágazások és üstök állványon – a mozdulatlan (gyorsítótárazott / Pixi-módban sütött) rétegbe.
   dyn(c,t,K,tt,ls,px,dk): képkockánként – a csapolónyílás megnyílik, fehér-sárga sugár tör elő, a fém a csatornában folyik
                     (fehér-sárga mag, narancs és vörös szél, sötét kéreg izzó repedésekkel), a salak a gátnál különválik és a teknőbe folyik,
                     az üstök sorban megtelnek, a csatorna fölött hőremegés. px = Pixi-mód: ott a szikrákat, a füstöt és a fényeket
                     a js/gfxtap.js rajzolja előre létrehozott sprite-készletből; enélkül (C2D) itt, ugyanabból a számításból.
   Képkockánként nem foglal: a részecske-eredmények előre foglalt Float32Array-be, a fényfolt-kép egyszer készül. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('hd2dtap');
const hs=i=>{const v=Math.sin(i*91.3+47.7)*43758.5453;return v-Math.floor(v)};
const STL=['#5a6068','#3e434a','#767c85'],IRN=['#3a3c40','#26282c','#55585e'],REF=['#9a7a62','#7a5c48','#b8977c'],CON=['#6e6a62','#5a564e','#8a857a'],BAND=['#77808a','#4a4f58','#8a939e'];
const PT=new Float32Array(5);
// a geometria (m): ide írja a geo(); a js/gfxtap.js is ezt olvassa
const G={fx:0,fy:0,r:0,h:0,yS:0,yE:0,len:0,n:1,yD:0,hy:0,hz:0,tier:0};
function geo(ls){const D=W.TAPDATA,T=W.TAP;if(!D||!T)return false;const L=T.layout(ls);G.tier=L.tier;G.fx=D.FURN[0];G.fy=D.FURN[1];G.r=L.r;G.h=L.h;G.len=L.len;G.n=L.n;
 G.yS=G.fy+G.r+.1;G.yE=G.yS+G.len;G.yD=G.yS+G.len*D.SLAG_AT;G.hy=G.fy+G.r+.22;G.hz=D.HOLE_Z;return true}
const zr=y=>{const D=W.TAPDATA;return D.RUN_Z[0]+(D.RUN_Z[1]-D.RUN_Z[0])*Math.max(0,Math.min(1,(y-G.yS)/Math.max(G.len,1e-6)))};
const ly=k=>G.yE-W.TAPDATA.LADLE_END-k*W.TAPDATA.LADLE_STEP;
// a fényfolt képe (egyszer, lustán): sugárirányú átmenet
let LC=null;
function lightCanvas(){if(LC)return LC;const d=W.document;if(!d||!d.createElement)return null;const c=d.createElement('canvas'),n=64;c.width=c.height=n;const g=c.getContext&&c.getContext('2d');if(!g)return null;
 const gr=g.createRadialGradient(n/2,n/2,0,n/2,n/2,n/2);gr.addColorStop(0,'rgba(255,190,110,1)');gr.addColorStop(.35,'rgba(255,140,60,.55)');gr.addColorStop(1,'rgba(255,90,30,0)');g.fillStyle=gr;g.fillRect(0,0,n,n);LC=c;return c}
// a folyam eleje (m a csatorna elejétől) az utolsó TAP.at() szerint
function front(){const D=W.TAPDATA,T=W.TAP,P=D.PH_S,o=D.OPEN_RAMP;let tc=0;if(T.p===0)tc=Math.max(0,(T.k-(1-o)))*P[0];else if(T.p===1)tc=P[0]*o+T.k*P[1];else return G.len;return Math.min(G.len,tc*D.FLOW_V_MS)}
// a csatornában álló fém szintje (1 teli … a maradék)
function level(){const T=W.TAP;return T.p<2?1:T.p===2?Math.max(.35,T.flow):.35}
const HT={G,geo,lightCanvas,front,level,
 static(c,t,K,ls){const D=W.TAPDATA;if(!K||!geo(ls))return;const fx=G.fx,fy=G.fy,r=G.r,h=G.h,w=D.RUN_W,J=K.PJ;
  // olvasztó: talapzat, acélköpeny abroncsokkal, kúpos sapka, elszívó
  K.box(c,fx-r-.35,fy-r-.35,0,2*r+.7,2*r+.7,.5,CON);K.cylV(c,fx,fy,.5,r,h,STL);for(let i=1;i<4;i++)K.cylV(c,fx,fy,.5+i*h/4,r+.06,.14,BAND);
  K.cylV(c,fx,fy,.5+h,r*.6,1.1,IRN);K.box(c,fx-.2,fy-.2,.5+h+1.1,.4,.4,1.6+G.tier*.4,IRN);
  // csapolóblokk a +y oldalon (a nyílás a dyn-ben)
  K.box(c,fx-.5,fy+r-.2,.3,1,.42,1.25,REF);
  // csatorna: tűzálló teknő, belül sötét (üres) bélés
  K.box(c,fx-w/2-.18,G.yS,0,w+.36,G.len+.2,D.RUN_Z[0]+.18,REF);
  K.quad(c,'#2a1a14',fx-w/2,G.yS,zr(G.yS)+.01,fx+w/2,G.yS,zr(G.yS)+.01,fx+w/2,G.yE,zr(G.yE)+.01,fx-w/2,G.yE,zr(G.yE)+.01);
  // salakfogó gát, salakcsatorna (−x) és teknő
  const SP=D.SLAG_POT,sy=G.yD-.45;K.box(c,SP[0]+SP[1]*.6,sy-.2,0,fx-w/2-.18-(SP[0]+SP[1]*.6),.4,.5,REF);K.cylV(c,SP[0],sy,0,SP[1],SP[2],IRN);
  K.box(c,fx-w/2-.1,G.yD-.12,0,w+.2,.24,zr(G.yD)+.32,REF);
  // elágazások és üstök
  for(let k=0;k<G.n;k++){const y=ly(k),x0=fx+w/2+.18,x1=D.LADLE_X-D.LADLE_R*.7;K.box(c,x0,y-.22,0,x1-x0,.44,.5,REF);K.quad(c,'#2a1a14',x0,y-.12,.51,x1,y-.12,.51,x1,y+.12,.51,x0,y+.12,.51);
   K.box(c,D.LADLE_X-D.LADLE_R-.1,y-D.LADLE_R-.1,0,2*D.LADLE_R+.2,2*D.LADLE_R+.2,.25,CON);K.cylV(c,D.LADLE_X,y,.25,D.LADLE_R,D.LADLE_H,IRN);K.cylV(c,D.LADLE_X,y,.25+D.LADLE_H-.12,D.LADLE_R+.05,.12,BAND);
   J.p(D.LADLE_X,y,.25+D.LADLE_H);c.fillStyle='#141210';c.beginPath();c.ellipse(J.X,J.Y,D.LADLE_R*J.s*1.2,D.LADLE_R*J.s*.6,0,0,6.2832);c.fill()}},
 dyn(c,t,K,tt,ls,px,dk){const D=W.TAPDATA,T=W.TAP;if(!K||!geo(ls))return;T.at(tt);const J=K.PJ,C=D.COL,fx=G.fx,w=D.RUN_W,fl=T.flow,s=J.s,rm=!!(W.NAT&&NAT.reduced&&NAT.reduced());
  // csapolónyílás: kifúrják (sötét -> izzó), folyáskor fehér-sárga, záráskor agyagdugó
  if(T.p<3){const o=T.open,hw=.14+.16*o;J.p(fx,G.hy,G.hz);if(T.p===0){c.fillStyle=C[3];c.globalAlpha=.5*o;c.beginPath();c.ellipse(J.X,J.Y,hw*s*1.8,hw*s*1.3,0,0,6.2832);c.fill()}// a kifúrt nyílás körül izzik a tűzálló anyag
   c.fillStyle=T.p===0&&fl<.02?C[4]:C[T.col(T.temp(0,0))];c.globalAlpha=.4+.6*Math.max(o,fl);c.beginPath();c.ellipse(J.X,J.Y,hw*s*1.3,hw*s*.9,0,0,6.2832);c.fill();c.globalAlpha=1;if(T.p===2){c.fillStyle='#6a4a34';c.globalAlpha=T.k;c.beginPath();c.ellipse(J.X,J.Y,hw*s*1.3,hw*s*.9,0,0,6.2832);c.fill();c.globalAlpha=1}}
  // a kitörő sugár: a nyílásból a csatorna elejére
  if(fl>.01){const y1=G.yS+.45,z1=zr(y1)+.02;for(let k=0;k<2;k++){c.strokeStyle=k?C[0]:C[2];c.lineWidth=Math.max(1,s*(k?.16:.34)*(.4+.6*fl));c.beginPath();K.mv(c,fx,G.hy,G.hz);K.ln(c,fx,G.hy+.18,G.hz-.12);K.ln(c,fx,y1-.1,z1+.15);K.ln(c,fx,y1,z1);c.stroke()}}
  // a fém a csatornában: szakaszonként szél és mag (hő szerint), kéreg izzó repedésekkel, salak a gát előtt, fényes csíkok
  const fr=front(),lv=level(),NS=14,seg=G.len/NS,v=D.FLOW_V_MS;
  if(fr>.02)for(let i=0;i<NS;i++){const y0=G.yS+i*seg;if(y0>=G.yS+fr)break;const y1=Math.min(G.yS+fr,y0+seg),ym=(y0+y1)*.5,a=T.age(ym-G.yS),z0=zr(y0)+.02,z1=zr(y1)+.02,ww=w*(.55+.45*lv)*.5,wc=ww*(.25+.35*lv);
   K.quad(c,C[T.col(T.temp(a,1))],fx-ww,y0,z0,fx+ww,y0,z0,fx+ww,y1,z1,fx-ww,y1,z1);K.quad(c,C[T.col(T.temp(a,.25))],fx-wc,y0,z0+.005,fx+wc,y0,z0+.005,fx+wc,y1,z1+.005,fx-wc,y1,z1+.005);
   const cr=T.crust(a)*(T.p<2?.7:1),ck=C[T.col(T.crack(a))];for(let j=0;j<3;j++){if(hs(i*3+j)>=cr)continue;const u=(hs(i*5+j+1)+tt*v*fl/Math.max(seg,1e-6)*.25)%1,py=y0+(y1-y0)*u,px0=fx-ww*.8+hs(i*7+j)*ww*1.1,pw=.1+hs(i+j*9)*.22,pz=zr(py)+.012;
    K.quad(c,D.CRUST[j&1],px0,py-.09,pz,px0+pw,py-.12,pz,px0+pw*1.1,py+.1,pz,px0-.03,py+.12,pz);c.strokeStyle=ck;c.lineWidth=1;c.beginPath();K.mv(c,px0+.02,py-.05,pz+.002);K.ln(c,px0+pw*.6,py+.02,pz+.002);K.ln(c,px0+pw,py+.08,pz+.002);c.stroke()}
   if(ym<G.yD&&fl>.05){c.fillStyle=D.SLAG[i&1];for(let j=0;j<3;j++){const u=(hs(i*11+j)+tt*v/Math.max(seg,1e-6)*.4)%1,py=y0+(y1-y0)*u;J.p(fx-ww*.7+hs(i*13+j)*ww*1.4,py,zr(py)+.02);c.fillRect(J.X,J.Y,Math.max(1,s*.14),Math.max(1,s*.08))}}
   if(fl>.05){const u=(tt*v/Math.max(seg,1e-6)+i*.37)%1,py=y0+(y1-y0)*u;c.strokeStyle=C[0];c.globalAlpha=.5*fl;c.lineWidth=1;c.beginPath();K.mv(c,fx-wc*.8,py,zr(py)+.02);K.ln(c,fx+wc*.8,py+.06,zr(py)+.02);c.stroke();c.globalAlpha=1}}
  // salak a gátnál: összegyűlik és a salakcsatornán a teknőbe folyik
  if(fr>G.yD-G.yS){const SP=D.SLAG_POT,sy=G.yD-.45,sa=Math.min(1,.4+fl);K.quad(c,D.SLAG[0],fx-w*.45,G.yD-.35,zr(G.yD)+.03,fx+w*.45,G.yD-.35,zr(G.yD)+.03,fx+w*.45,G.yD-.1,zr(G.yD)+.03,fx-w*.45,G.yD-.1,zr(G.yD)+.03);
   if(fl>.05){c.fillStyle=D.SLAG[1];for(let j=0;j<6;j++){const u=(tt*.5+j/6)%1;J.p(fx-w*.5-u*(fx-w*.5-SP[0]),sy+(hs(j)-.5)*.2,.5-u*.05);c.globalAlpha=sa;c.fillRect(J.X,J.Y,Math.max(1,s*.12),Math.max(1,s*.08))}c.globalAlpha=1}
   J.p(SP[0],sy,SP[2]);c.fillStyle=D.SLAG[T.p<3?1:2];c.beginPath();c.ellipse(J.X,J.Y,SP[1]*s*1.1,SP[1]*s*.55,0,0,6.2832);c.fill()}
  // elágazás az éppen telő üstbe, és az üstök tartalma
  // az üstök a csatorna előtt állnak (nagyobb x): a testük a fém fölé kerül, a tartalmuk rá
  const ai=T.active(G.n);for(let k=0;k<G.n;k++){const y=ly(k),f=T.fill(k,G.n);K.cylV(c,D.LADLE_X,y,.25,D.LADLE_R,D.LADLE_H,IRN);K.cylV(c,D.LADLE_X,y,.25+D.LADLE_H-.12,D.LADLE_R+.05,.12,BAND);
   J.p(D.LADLE_X,y,.25+D.LADLE_H);c.fillStyle='#141210';c.beginPath();c.ellipse(J.X,J.Y,D.LADLE_R*s*1.2,D.LADLE_R*s*.6,0,0,6.2832);c.fill();if(k===ai&&fl>.05&&fr>=y-G.yS){const x0=fx+w/2,x1=D.LADLE_X-D.LADLE_R*.5,a=T.age(y-G.yS);
    K.quad(c,C[T.col(T.temp(a,1))],x0,y-.1,.52,x1,y-.1,.52,x1,y+.1,.52,x0,y+.1,.52);K.quad(c,C[T.col(T.temp(a,0))],x0,y-.04,.53,x1,y-.04,.53,x1,y+.04,.53,x0,y+.04,.53);
    c.strokeStyle=C[1];c.lineWidth=Math.max(1,s*.12);c.beginPath();K.mv(c,x1,y,.52);K.ln(c,x1+.15,y,.25+D.LADLE_H*(.2+.75*f));c.stroke()}
   if(f>.01){const a=T.p<2?1+(1-f)*3:T.since+3,zz=.25+D.LADLE_H*(.2+.75*f);J.p(D.LADLE_X,y,zz);c.fillStyle=C[T.col(T.temp(a,.15))];c.beginPath();c.ellipse(J.X,J.Y,D.LADLE_R*s*1.05,D.LADLE_R*s*.52,0,0,6.2832);c.fill();
    if(T.p===3){c.fillStyle=D.CRUST[0];c.globalAlpha=Math.min(.85,T.crust(T.since));c.beginPath();c.ellipse(J.X,J.Y,D.LADLE_R*s*.95,D.LADLE_R*s*.46,0,0,6.2832);c.fill();c.globalAlpha=1}}}
  // hőremegés a csatorna és a nyílás fölött (a „kevesebb mozgás” beállításnál nincs)
  if(!rm&&fl>.05){c.strokeStyle='#ffd8a8';c.lineWidth=1;for(let k=0;k<D.SHIMMER;k++){const z=.9+k*.45;c.globalAlpha=.08*fl*(1-k/D.SHIMMER);c.beginPath();for(let q=0;q<=6;q++){const y=G.yS+fr*q/6;K[q?'ln':'mv'](c,fx+Math.sin(tt*7+q*1.3+k*2.1)*.09,y,z+Math.sin(tt*5+q+k)*.05)}c.stroke()}c.globalAlpha=1}
  if(px)return;// Pixi-módban a szikrák, a füst és a fények a js/gfxtap.js készletéből
  HT.c2dFx(c,K,tt,dk)},
 // C2D: fények (egyszer elkészült fényfolt-kép, 'lighter'), szikrák és füst – ugyanaz a számítás, mint a Pixi-készletben
 c2dFx(c,K,tt,dk){const D=W.TAPDATA,T=W.TAP,J=K.PJ,s=J.s,fl=T.flow,q=W.Gov&&Gov.q===0?D.LOW_Q_K:1,lc=lightCanvas(),la=D.LIGHT_A[0]*(1-Math.max(0,Math.min(1,+dk||0)));
  const glow=T.p<2?Math.max(fl,.25*T.open):T.p===2?Math.max(fl,.3):.3*(1-T.k);
  if(lc&&glow>.01){c.globalCompositeOperation='lighter';for(let i=0;i<D.LIGHTS;i++){const r=D.LIGHT_R[i],ai=T.active(G.n),y=i===0?G.hy:i===1?G.yS+front()*.5:ai>=0?ly(ai):ly(0),x=i===2?D.LADLE_X:G.fx,a=la*(i===1?glow:i===0?Math.max(fl,T.open*.5):glow*(ai>=0?1:.5));
    if(a<=.01)continue;J.p(x,y,.3);c.globalAlpha=Math.min(1,a);c.drawImage(lc,J.X-r*s,J.Y-r*s*.6,r*s*2,r*s*1.2)}c.globalAlpha=1;c.globalCompositeOperation='source-over'}
  const ns=(D.SPARKS*q)|0,ai=T.active(G.n);for(let i=0;i<ns;i++){const lad=i%3===2&&ai>=0,x0=lad?D.LADLE_X:G.fx,y0=lad?ly(ai):G.hy,z0=lad?.25+D.LADLE_H:G.hz;T.spark(i,tt,x0,y0,z0,PT);if(PT[3]<=0)continue;
   J.p(PT[0],PT[1],PT[2]);c.fillStyle=D.SPARK_C[i%3];c.globalAlpha=PT[3];const r=Math.max(1,s*.09);c.fillRect(J.X-r/2,J.Y-r/2,r,r)}
  const str=Math.max(fl,T.p===2?.6:T.p===3?.35*(1-T.k):0);if(str>.02){c.fillStyle=D.SMOKE_C;const nm=(D.SMOKE*q)|0;for(let i=0;i<nm;i++){const k=i%2,x0=k?D.LADLE_X:G.fx,y0=k?ly(Math.max(0,ai)):G.hy;T.smoke(i,tt,x0,y0,k?1.5:G.hz+.5,PT);
    J.p(PT[0],PT[1],PT[2]);c.globalAlpha=.22*PT[3]*str;c.beginPath();c.arc(J.X,J.Y,PT[4]*s,0,6.2832);c.fill()}}c.globalAlpha=1},
 // éjjel, a sötétítés után ('lighter'): az izzó fém a saját színével világít – a sugár, a csatorna magja, a telő üstök, és a fényfoltok
 lit(c,K,gl,a){const D=W.TAPDATA,T=W.TAP;if(!K||!D||!T||!(a>0)||!(G.len>0))return;const J=K.PJ,C=D.COL,s=J.s,fl=T.flow,fr=front(),w=D.RUN_W,ai=T.active(G.n),A=a*D.LIGHT_A[1];
  const glow=T.p<2?Math.max(fl,.25*T.open):T.p===2?Math.max(fl,.3):.3*(1-T.k);if(glow>.01){gl(c,G.fx,G.hy,G.hz,D.LIGHT_R[0],A*Math.max(fl,T.open*.5));gl(c,G.fx,G.yS+fr*.5,.3,D.LIGHT_R[1],A*glow);if(ai>=0)gl(c,D.LADLE_X,ly(ai),1.4,D.LIGHT_R[2],A*glow)}
  c.globalAlpha=Math.min(1,a);if(fl>.01){c.strokeStyle=C[1];c.lineWidth=Math.max(1,s*.3*(.4+.6*fl));c.beginPath();K.mv(c,G.fx,G.hy,G.hz);K.ln(c,G.fx,G.yS+.35,zr(G.yS+.45)+.1);c.stroke()}
  if(fr>.02){const NS=7,seg=fr/NS;for(let i=0;i<NS;i++){const y0=G.yS+i*seg,y1=y0+seg,age=T.age((y0+y1)*.5-G.yS),cr=T.crust(age)*(T.p<2?.5:.85),ww=w*.3*(1-cr*.6);
   K.quad(c,C[Math.min(C.length-1,T.col(T.temp(age,.3))+1)],G.fx-ww,y0,zr(y0)+.03,G.fx+ww,y0,zr(y0)+.03,G.fx+ww,y1,zr(y1)+.03,G.fx-ww,y1,zr(y1)+.03)}}
  for(let k=0;k<G.n;k++){const f=T.fill(k,G.n);if(f<=.01)continue;const age=T.p<2?1+(1-f)*3:T.since+3,y=ly(k);J.p(D.LADLE_X,y,.25+D.LADLE_H*(.2+.75*f));c.fillStyle=C[Math.min(C.length-1,T.col(T.temp(age,.15))+1)];c.globalAlpha=Math.min(1,a)*(T.p===3?1-.7*T.crust(T.since):1);
   c.beginPath();c.ellipse(J.X,J.Y,D.LADLE_R*s*.9,D.LADLE_R*s*.45,0,0,6.2832);c.fill()}c.globalAlpha=1},
 // a tábla felirata: csapolás közben „Öntöde · csapolás”
 tapping(){const T=W.TAP;return!!(T&&T.p<3&&(T.flow>.02||T.open>.3))}
};
W.HTAP=HT;
})(typeof window!=='undefined'?window:globalThis);
