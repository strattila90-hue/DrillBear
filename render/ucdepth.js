/* render/ucdepth.js – v8.41: a futómű térbeli része (UCD): a láncszemek futófelülete, a lánctalp belső váza, a kereszttartók és a belső (túlsó) lánctalppár.
   Számok: data/undercarriage.js D3, képletek: core/physics/undercarriage.js (UCG.off, face, step). Minden rész egyszer sül ki; a lánc N állásából képkockánként
   legfeljebb egy új készül, a többi csak képmásolás, foglalás nélkül. Hívja: render/undercarriage.js (UCR.draw). */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('ucdepth');
const D=W.UCDATA,C=W.UCG;if(!D||!C||!D.D3)return;
const Q3=D.D3,TAU=Math.PI*2,O=new Float64Array(2),Q=new Float64Array(3),M={a:0,b:0,c:0,d:0,e:0,f:0},E0={trk:0};
const X0=-.85,Y0=-1.05,HH=1.85;// egy lánctalp képe: a hajtókerék tengelyétől balra, a tengelytől fölfelé; a kép magassága (m)
const TR=[[],[]],FR=[],GU=[],S={key:'',built:0,br:null,leg:null};
const cv=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(2,Math.ceil(w));c.height=Math.max(2,Math.ceil(h));return c};
const wid=u=>D.U[u].xf-D.U[u].xr+2*-X0+Q3.KX*Q3.W;
const P4=(x,ax,ay,bx,by,dx,dy)=>{x.beginPath();x.moveTo(ax,ay);x.lineTo(bx,by);x.lineTo(bx+dx,by+dy);x.lineTo(ax+dx,ay+dy);x.closePath()};
const rgb=(c,k)=>'rgb('+Math.min(255,c[0]*k|0)+','+Math.min(255,c[1]*k|0)+','+Math.min(255,c[2]*k|0)+')';
// a lánc színe a színezett láncképből (egyszer, sütéskor), hogy az oldala és a futófelülete egy anyag legyen
function tone(){const G=W.GMACH,B=W.MBK;try{const U=G.U[0],i=B.tsm('link',U.me.tint);if(i<0)return Q3.PAD;const e=B.entry(i),c=cv(8,8),g=c.getContext('2d',{willReadFrequently:true});g.drawImage(e.cv,0,e.h*.25,e.w,e.h*.5,0,0,8,8);
  const d=g.getImageData(0,0,8,8).data;let r=0,q=0,b=0,n=0;for(let k=0;k<d.length;k+=4)if(d[k+3]>200){r+=d[k];q+=d[k+1];b+=d[k+2];n++}return n>4?[r/n,q/n,b/n]:Q3.PAD}catch(e){return Q3.PAD}}
/* a futófelület egy állása: a láthatóan felfelé vagy előre néző láncszemek ferde lapjai, kapaszkodó bordával */
function tread(u,k,dim){const G=W.GMDATA,B=W.MBKC,U=D.U[u],r=G.TRK_R,Pm=B.per(U.xr,U.xf,r),p=B.lm(Pm,G.LINK_M)/2,n=Math.round(Pm/p),L2=U.xf-U.xr,c=cv(wid(u)*Q3.PP,HH*Q3.PP),x=c.getContext('2d');if(!x||!x.setTransform)return null;
 const base=S.tone,dx=Q3.KX*Q3.W,dy=-Q3.KY*Q3.W,s0=k/Q3.N*p,T=Q3.TOP;x.setTransform(Q3.PP,0,0,Q3.PP,(-U.xr-X0)*Q3.PP,-Y0*Q3.PP);x.lineJoin='round';
 const at=(s,h)=>{B.loop(Q,s,U.xr,U.xf,L2,Pm,r,0,G.TRK_SAG,null,null,0);return[Q[0]+Math.sin(Q[2])*h,Q[1]-Math.cos(Q[2])*h,Q[2]]};
 for(let i=0;i<n;i++){const s=s0+i*p,m=at(s+p/2,T),f=C.face(m[2]);if(f<=.01)continue;const a=at(s+p*.05,T),b=at(s+p*.95,T),l=dim*(.62+.75*Math.max(0,Math.cos(m[2]))),j=((i*7+u*3)%5-2)*.025;
  P4(x,a[0],a[1],b[0],b[1],dx,dy);const g=x.createLinearGradient(a[0],a[1],a[0]+dx,a[1]+dy);g.addColorStop(0,rgb(base,(1.25+j)*l));g.addColorStop(.75,rgb(base,(.95+j)*l));g.addColorStop(1,rgb(base,.6*l));x.fillStyle=g;x.fill();x.strokeStyle='#07080a';x.lineWidth=.035;x.stroke();
  // a vezetőfog két oldalán hosszanti bemélyedés
  for(const q of[.36,.6]){x.beginPath();x.moveTo(a[0]+dx*q,a[1]+dy*q);x.lineTo(b[0]+dx*q,b[1]+dy*q);x.strokeStyle='rgba(0,0,0,.5)';x.lineWidth=.022;x.stroke()}
  // kapaszkodó borda: világos él, mögötte árnyék
  const e=at(s+p*.38,T+.02),h=at(s+p*.6,T+.02);P4(x,e[0],e[1],h[0],h[1],dx,dy);x.fillStyle=rgb(base,(1.7+j)*l);x.fill();const v=at(s+p*.7,T);P4(x,h[0],h[1],v[0],v[1],dx,dy);x.fillStyle='rgba(0,0,0,.42)';x.fill()}
 // sár és kopás: apró, halvány foltok csak a fémen
 x.globalCompositeOperation='source-atop';for(let i=0;i<90;i++){const a=(i*.6180339)%1,b=(i*.7548777)%1;x.fillStyle=i%3?'rgba(122,96,62,.16)':'rgba(0,0,0,.2)';x.beginPath();x.arc(U.xr+X0+a*wid(u),Y0+b*HH,.02+.035*((i*.31)%1),0,TAU);x.fill()}
 x.globalCompositeOperation='source-over';S.built++;return c}
/* a lánctalp belseje a kerekek mögött: a belső oldallemez, az alsó szakasz belső fele, a végáttétel háza és a görgők átmenő tengelyei */
function guts(u){const U=D.U[u],c=cv(wid(u)*Q3.PP,HH*Q3.PP),x=c.getContext('2d');if(!x||!x.setTransform)return null;const dx=Q3.KX*Q3.W,dy=-Q3.KY*Q3.W,L=U.xf-U.xr;
 x.setTransform(Q3.PP,0,0,Q3.PP,(-U.xr-X0)*Q3.PP,-Y0*Q3.PP);x.beginPath();x.moveTo(U.xr,-.4);x.lineTo(U.xf,-.4);x.arc(U.xf,0,.4,-Math.PI/2,Math.PI/2);x.lineTo(U.xr,.4);x.arc(U.xr,0,.4,Math.PI/2,Math.PI*1.5);x.closePath();x.fillStyle='#090a0c';x.fill();x.save();x.clip();
 // az alsó szakasz belső fele, ferdén hátrafelé
 for(let a=U.xr-.3;a<U.xf+.4;a+=.217){P4(x,a,.42,a+.19,.42,dx,dy);x.fillStyle='#262a31';x.fill();P4(x,a+.02,.42,a+.05,.42,dx,dy);x.fillStyle='#3a4049';x.fill()}
 // belső oldallemez könnyítő nyílásokkal
 const g=x.createLinearGradient(0,-.3,0,.12);g.addColorStop(0,'#3b4048');g.addColorStop(1,'#1c1f24');x.fillStyle=g;x.fillRect(U.xr+.2,-.33,L-.3,.42);x.fillStyle='#575e68';x.fillRect(U.xr+.2,-.33,L-.3,.025);
 for(let a=U.xr+.75;a<U.xf-.55;a+=.5){x.fillStyle='#0b0c0e';x.beginPath();x.ellipse(a,-.12,.15,.1,0,0,TAU);x.fill()}
 // átmenő tengelyek a túlsó görgőkhöz
 for(const a of U.w){x.strokeStyle='#0a0b0d';x.lineWidth=.15;x.beginPath();x.moveTo(a,U.wy);x.lineTo(a+dx,U.wy+dy);x.stroke();x.strokeStyle='#5f6670';x.lineWidth=.09;x.stroke()}
 x.restore();
 // végáttétel (réz fedelű ház) a hajtókerék mögött
 x.fillStyle='#0a0b0d';x.beginPath();x.arc(U.xr+dx*.6,dy*.6,.33,0,TAU);x.fill();x.fillStyle='#7a4a2e';x.beginPath();x.arc(U.xr+dx*.6,dy*.6,.29,0,TAU);x.fill();return c}
// a belső pár láncának egy állása: ugyanaz a lánckép, tompább fényben, a futófelülettel (kerekek nélkül, azok forognak)
function far(k){const G=W.GMACH,B=W.MBK,GD=W.GMDATA,MC=W.MBKC;if(!G||!B||!G.U||!G.U.length)return null;const x0=D.U[0].xr+X0,w=D.U[1].xf-x0-X0+Q3.KX*Q3.W,c=cv(w*Q3.PP,HH*Q3.PP),x=c.getContext('2d');if(!x||!x.setTransform)return null;
 const s=Q3.PP,q=((Q3.DIM>>8)&255)/255;for(let u=0;u<D.U.length;u++){const t=TR[u][k]||(TR[u][k]=tread(u,k,1));if(!t)return null;const g=GU[u]||(GU[u]=guts(u));x.setTransform(1,0,0,1,0,0);const a=(D.U[u].xr+X0-x0)*s;x.drawImage(g,a,0);x.drawImage(t,a,0)}
 M.a=M.d=s;M.b=M.c=0;M.e=-x0*s;M.f=(-Y0-GD.TRK_CY)*s;for(let u=0;u<D.U.length;u++){const U=G.U[u],v=[U.sk.visible,U.id.visible],r=U.w.map(e=>e.visible),ma=U.ma&&U.ma.visible;U.sk.visible=U.id.visible=false;for(const e of U.w)e.visible=false;if(U.ma)U.ma.visible=false;U._v=[v,r,ma]}
 const P0=MC.lm(MC.per(D.U[0].xr,D.U[0].xf,GD.TRK_R),GD.LINK_M)/2;try{E0.trk=k/Q3.N*P0;B.trk(x,M,E0,0)}finally{for(const U of G.U){if(!U||!U._v)continue;const[v,r,ma]=U._v;U.sk.visible=v[0];U.id.visible=v[1];for(let i=0;i<U.w.length;i++)U.w[i].visible=r[i];if(U.ma)U.ma.visible=ma;U._v=null}}
 x.setTransform(1,0,0,1,0,0);x.globalCompositeOperation='source-atop';x.fillStyle='#0b0e14';x.globalAlpha=1-q;x.fillRect(0,0,c.width,c.height);x.globalAlpha=1;x.globalCompositeOperation='source-over';S.built++;return c}
/* kereszttartó: ferdén hátrafutó, szegecselt szekrénytartó a két oszlopsor között, a két végén talplemezzel */
function bridge(){const W1=Q3.LEG[1]-Q3.LEG[0]+.3,dx=Q3.KX*W1,dy=-Q3.KY*W1,h=Q3.BR[1],w=Q3.BRW,c=cv((w+dx+.1)*Q3.PP*1.4,(h-dy+.1)*Q3.PP*1.4),x=c.getContext('2d');if(!x||!x.setTransform)return null;x.setTransform(Q3.PP*1.4,0,0,Q3.PP*1.4,.05*Q3.PP*1.4,(.05-dy)*Q3.PP*1.4);x.lineJoin='round';
 x.strokeStyle='#0a0b0d';x.lineWidth=.03;P4(x,0,0,w,0,dx,dy);let g=x.createLinearGradient(0,0,dx,dy);g.addColorStop(0,'#99a2ad');g.addColorStop(1,'#59616c');x.fillStyle=g;x.fill();x.stroke();P4(x,w,h,w,0,dx,dy);x.fillStyle='#24282e';x.fill();x.stroke();
 x.fillStyle='#646c77';x.fillRect(0,0,w,h);x.strokeRect(0,0,w,h);x.fillStyle='#8d949d';x.fillRect(.01,.01,w-.02,.02);x.fillStyle='#d8b060';for(const a of[.06,w-.06])for(const b of[.06,h-.05]){x.beginPath();x.arc(a,b,.018,0,TAU);x.fill()}
 c.mx=.05;c.my=.05-dy;c.mw=c.width/Q3.PP/1.4;c.mh=c.height/Q3.PP/1.4;return c}
/* hossztartó az oszlopok között: a két oszlop és a kereszttartók ezen egy merev keretet alkotnak */
function girder(u){const g=D.U[u].leg,L=g[g.length-1]-g[0]+.5,h=Q3.GIR[1],z=Q3.PP*1.4,c=cv(L*z,(h+.06)*z),x=c.getContext('2d');if(!x||!x.setTransform)return null;x.setTransform(z,0,0,z,0,.03*z);const f=x.createLinearGradient(0,0,0,h);f.addColorStop(0,'#8a929d');f.addColorStop(.35,'#565d67');f.addColorStop(1,'#25292f');
 x.fillStyle=f;x.fillRect(.02,0,L-.04,h);x.strokeStyle='#0a0b0d';x.lineWidth=.03;x.strokeRect(.02,0,L-.04,h);x.fillStyle='#d8b060';for(let a=.1;a<L-.05;a+=.2){x.beginPath();x.arc(a,h*.5,.016,0,TAU);x.fill()}c.mw=L;c.mh=c.height/z;return c}
const GR=[];
const UCD={S,TR,FR,GU,
 // a térbeli rész csak a mozgó, oldalnézeti gépen él: a térbeli forduláshoz készülő oldalkép (JTN.baking) sík marad
 on(){return !(W.JTN&&JTN.baking)&&!!(W.GMACH&&W.MBKC&&W.GMDATA&&W.MBK&&W.GMACH.U&&W.GMACH.U.length>1&&W.GMACH.T&&W.GMACH.T.link)&&typeof document!=='undefined'},
 // a szín változásakor (anyag, festés, képcsere) újrasül
 prep(){const G=W.GMACH,k=G.U[0].me.tint;if(S.tint!==k||S.ver!==G.ver){S.tint=k;S.ver=G.ver;TR[0].length=TR[1].length=0;FR.length=0;GU.length=0;S.tone=tone()}if(!S.br)S.br=bridge();return!!S.br},
 trk(){const o=W.GMACH.mo;return o&&Number.isFinite(o.trk)?o.trk:0},
 k(u){const B=W.MBKC,G=W.GMDATA,U=D.U[u];return C.step(UCD.trk(),B.lm(B.per(U.xr,U.xf,G.TRK_R),G.LINK_M)/2,Q3.N)},
 /* a belső pár a talajon álló rendszerben; cy a tengely magassága */
 far(x,m,cy,only){/* only: csak ez a lánctalp (v8.67), különben mindkettő */const k=UCD.k(0),c=FR[k]||(FR[k]=far(k));if(!c)return;C.off(O,Q3.FAR);const G=W.GMACH,x0=D.U[0].xr+X0;
  // árnyék a két lánctalp között a talajon
  for(let u=0;u<D.U.length;u++){if(only>=0&&only!==u)continue;const U=D.U[u];x.globalAlpha=.34;x.fillStyle='#000';x.beginPath();x.moveTo(U.xr-.3,cy+.6);x.lineTo(U.xf+.4,cy+.6);x.lineTo(U.xf+.4+O[0],cy+.62+O[1]);x.lineTo(U.xr-.3+O[0],cy+.62+O[1]);x.closePath();x.fill();x.globalAlpha=1}
  if(only>=0){const c0=only?D.U[1].xr+X0-x0:0,c1=only?c.width/Q3.PP:D.U[1].xr+X0-x0;x.drawImage(c,c0*Q3.PP,0,(c1-c0)*Q3.PP,c.height,x0+O[0]+c0,cy+Y0+O[1],c1-c0,HH)}else x.drawImage(c,x0+O[0],cy+Y0+O[1],c.width/Q3.PP,HH);
  const dy=cy-W.GMDATA.TRK_CY+O[1];for(let u=0;u<D.U.length;u++){if(only>=0&&only!==u)continue;const U=G.U[u];UCD.wheel(x,m,U.sk,'sprk',O[0],dy);UCD.wheel(x,m,U.id,'road',O[0],dy)}},
 wheel(x,m,s,k,dx,dy){const t=s.tint,p=s.position,a=p.x;s.tint=Q3.DIM;p.x=a+dx;x.save();W.MBK.spr(x,m,s,k,dy);x.restore();p.x=a;s.tint=t},
 /* kereszttartó az a helyen álló oszloppár talpánál */
 bridge(x,a,cy){const c=S.br;C.off(O,Q3.LEG[0]-.15);x.drawImage(c,a-Q3.BRW/2+O[0]-c.mx,cy+Q3.BR[0]-Q3.BR[1]/2+O[1]-c.my,c.mw,c.mh)},
 girder(x,u,cy,w){const c=GR[u]||(GR[u]=girder(u));if(!c)return;C.off(O,w);x.drawImage(c,D.U[u].leg[0]-.25+O[0],cy+Q3.GIR[0]-Q3.GIR[1]/2-.03+O[1],c.mw,c.mh)},
 /* a közelebbi lánctalp belseje és futófelülete (a lánc oldala és a kerekek elé kerülnek rá) */
 near(x,u,cy){const g=GU[u]||(GU[u]=guts(u)),k=UCD.k(u),t=TR[u][k]||(TR[u][k]=tread(u,k,1)),a=D.U[u].xr+X0;if(g)x.drawImage(g,a,cy+Y0,g.width/Q3.PP,HH);if(t)x.drawImage(t,a,cy+Y0,t.width/Q3.PP,HH)}
};
W.UCD=UCD;
})(typeof window!=='undefined'?window:globalThis);
