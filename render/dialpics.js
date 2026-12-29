/* render/dialpics.js – az órák negyedeiben látszó négy élő kép (DIALP, v8.13): pres, temp, cargo, bit. Mindegyik (x, q, v, o) alakú: egy q×q képpontos
   vászonra rajzol; v a mutató állása (0–1), o a műszer adatai (js/drillui.js CDK.insData). A render/dials.js csak érdemi változáskor hívja.
   Az atlaszokból csak a kellő kocka marad a memóriában (cell). Csak olvas. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('dialpics');
const D=W.DIALDATA,TAU=Math.PI*2,cl=(v,a,b)=>v<a?a:v>b?b:v;
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.round(w));c.height=Math.max(1,Math.round(h));return c};
function rng(a){return()=>{a=(a+0x6D2B79F5)|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function lin(x,a,b,c,d,s){const g=x.createLinearGradient(a,b,c,d);for(let i=0;i<s.length;i++)g.addColorStop(i/(s.length-1),s[i]);return g}
function ramp(R,t,o){t=cl(t,0,1);let i=1;while(i<R.length-1&&t>R[i][0])i++;const a=R[i-1],b=R[i],k=(t-a[0])/(b[0]-a[0]);for(let j=0;j<3;j++)o[j]=a[j+1]+(b[j+1]-a[j+1])*k}
// egy kocka a képfájlból saját, kis vászonra; a teljes kép nem marad a memóriában. Amíg tölt vagy hibás: null
const CELL={};
function cell(key,src,sx,sy,sw,sh,w,h){const q=CELL[key];if(q)return q.c;const e=CELL[key]={c:null};try{const i=new Image();i.onload=()=>{const c=mk(w,h),x=c.getContext('2d');if(x&&sw>0)x.drawImage(i,sx,sy,sw,sh,0,0,w,h);else if(x)x.drawImage(i,0,0,w,h);e.c=c;P.rev++};i.src=src}catch(_){}return null}
// kiszámolt színmező n×n képponton
// segédvászon, amely csak egy rajz idejéig kell: méretenként egy, újrahasznosítva (v8.23)
const TMP={};function tmp(k,w,h){w=Math.max(1,Math.round(w));h=Math.max(1,Math.round(h));let c=TMP[k];if(!c)c=TMP[k]=mk(w,h);if(c.width!==w||c.height!==h){c.width=w;c.height=h}const x=c.getContext('2d');if(x){x.setTransform(1,0,0,1,0,0);x.globalAlpha=1;x.globalCompositeOperation='source-over';x.clearRect(0,0,w,h)}return c}
const FO=[0,0,0];function field(n,fn,k){const c=tmp(k||'mező',n,n),x=c.getContext('2d');n=c.width;if(!x||!x.createImageData)return c;const I=x.createImageData(n,n),d=I.data;for(let j=0,k=0;j<n;j++)for(let i=0;i<n;i++,k+=4){fn((i+.5)/n,(j+.5)/n,FO);d[k]=FO[0];d[k+1]=FO[1];d[k+2]=FO[2];d[k+3]=255}x.putImageData(I,0,0);return c}
/* ---- a rakomány összetétele: a legnehezebb MIX_N anyag és arányuk ---- */
const MX={n:0,name:[],kg:[],sig:'',rev:0,t:0};
function mix(dt){MX.t-=dt||0;if(MX.t>0)return MX.rev;MX.t=D.MIX_S;const N=D.MIX_N,G=S.cg||{};let n=0;for(const k in G){const w=+G[k];if(!(w>0))continue;let i=Math.min(n,N);while(i>0&&MX.kg[i-1]<w){if(i<N){MX.kg[i]=MX.kg[i-1];MX.name[i]=MX.name[i-1]}i--}if(i<N){MX.kg[i]=w;MX.name[i]=k;if(n<N)n++}}
 MX.n=n;let a=0,s='';for(let i=0;i<n;i++)a+=MX.kg[i];for(let i=0;i<n;i++)s+=MX.name[i]+Math.round(MX.kg[i]/a*8)+';';if(s!==MX.sig){MX.sig=s;MX.rev++}return MX.rev}
// az anyag darabja sötét szegéllyel, hogy a halomban is külön látszódjon
function lump(name){const k='l'+name;if(CELL[k])return CELL[k].c;const b=stone(name);if(!b)return null;const p=D.LUMP.PX,c=mk(p,p),x=c.getContext('2d');if(x){x.shadowColor='rgba(12,7,3,.95)';x.shadowBlur=p*D.LUMP.EDGE;x.drawImage(b,0,0);x.drawImage(b,0,0)}CELL[k]={c};return c}
// saját ásványkép vagy a színére festett kő
function stone(name){const O=W.ORESDATA&&ORESDATA.ORES,L=D.LUMP,A=W.ORESDATA&&ORESDATA.ATLAS;if(!O||!A)return null;for(let i=0;i<O.length;i++){const r=O[i];if(r[1]===name)return cell('o'+r[0],A[r[4]],r[5]*256,r[6]*256,256,256,L.PX,L.PX)}
 const b=cell('lump',A[L.A],L.C*256,L.R*256,256,256,L.PX,L.PX);if(!b)return null;const k='t'+name;if(CELL[k])return CELL[k].c;const c=mk(L.PX,L.PX),x=c.getContext('2d');if(x){x.drawImage(b,0,0);x.globalCompositeOperation='source-atop';x.globalAlpha=L.TINT;x.fillStyle=matCol(name);x.fillRect(0,0,L.PX,L.PX)}CELL[k]={c};return c}
function matCol(name){const T=W.THEMEDATA&&THEMEDATA.HDEP;return T&&(T.MAT[name]||T.MAT_DEF)||'#8a7a66'}
const P={rev:0,mix,ramp,MX,
 // a kép újrasütését kérő második jel (az érték mellett): egész szám
 sig(k,o,dt){return k==='pres'?Math.round(cl(o.r||0,0,1.2)*20)*4+o.s:k==='cargo'?mix(dt):k==='bit'?(S.u&&S.u.f|0)+1:0},
 /* a gép keresztmetszete a kőzetben: a nyomásmező sávjai, izobárok, erőnyilak; o.r: a nyomás a páncél határához képest – ahogy közelít hozzá, a gyűrű ellapul */
 pres(x,q,v,o){const cx=.56,cy=.56,r0=.17,sq=.10*cl(((o.r||0)-.6)/.4,0,1),N=5+Math.round(v*7),B=D.BLUE,hot=o.s>=2;
  const c=field(Math.min(q,D.FIELD_MAX),(u,w,O)=>{const dx=(u-cx)/(1+sq),dy=(w-cy)/(1-sq),d=Math.sqrt(dx*dx+dy*dy),t=N*cl(.1+.62*v+(.28+.35*v)*Math.exp(-Math.max(0,d-r0)/.17)+.05*Math.sin(3*Math.atan2(dy,dx)+.6)*Math.exp(-Math.abs(d-.35)/.2),0,1),f=t-Math.floor(t);ramp(B,(Math.floor(t)+.5)/N,O);if(f<.10||f>.94){O[0]*=.62;O[1]*=.62;O[2]*=.62}});
  x.drawImage(c,0,0,q,q);const X=cx*q,Y=cy*q,R=r0*q;
  for(let i=0;i<8;i++){const a=i/8*TAU+TAU/16,L=q*(.07+.12*v),r1=R*1.22,w=q*(.012+.014*v),h=q*.05;x.save();x.translate(X+Math.cos(a)*r1,Y+Math.sin(a)*r1);x.rotate(a);
   x.beginPath();x.moveTo(0,0);x.lineTo(h,-h*.62);x.lineTo(h,-w);x.lineTo(h+L,-w);x.lineTo(h+L,w);x.lineTo(h,w);x.lineTo(h,h*.62);x.closePath();x.fillStyle=hot?'#ff6a48':'#ffe9b8';x.strokeStyle='#0b1622';x.lineWidth=Math.max(.8,q*.012);x.lineJoin='round';x.stroke();x.fill();x.restore()}
  x.save();x.translate(X,Y);x.scale(1+sq,1-sq);const disc=(r,f)=>{x.fillStyle=f;x.beginPath();x.arc(0,0,r,0,TAU);x.fill()};
  disc(R*1.06,'#0a0d11');disc(R,lin(x,-R,-R,R,R,hot?['#ffb49a','#c2432a','#4a140a']:['#f2ead6','#8d97a0','#30363d']));disc(R*.74,'#1a120a');disc(R*.68,lin(x,0,-R*.7,0,R*.7,['#5a3510','#f0a940']));
  // a kezelő alakja az ablakban
  x.fillStyle='#20140a';x.beginPath();x.arc(0,0,R*.68,.25,Math.PI-.25);x.closePath();x.fill();x.beginPath();x.arc(0,-R*.12,R*.17,0,TAU);x.fill();x.beginPath();x.ellipse(0,R*.26,R*.28,R*.26,0,Math.PI,TAU);x.fill();
  for(let i=0;i<10;i++){const a=i/10*TAU;x.fillStyle='#e8d6ac';x.beginPath();x.arc(Math.cos(a)*R*.87,Math.sin(a)*R*.87,Math.max(.5,R*.05),0,TAU);x.fill()}x.restore()},
 /* hőkamera: a kőzet színe a hőmérséklet, a fúrófej hegye a legforróbb */
 temp(x,q,v){const tx=.40,ty=.80,H=D.HEAT,n=Math.min(q,D.FIELD_MAX),fv=(u,w)=>{const a=u-tx,b=(w-ty)*1.1,d=a*a+b*b;return .04+.74*v+.10*(w-.5)+(.50-.22*v)*Math.exp(-d/.05)+.12*Math.exp(-d/.22)};
  x.drawImage(field(n/2,(u,w,O)=>{const t=cl(fv(u,w),0,1),f=t*11-Math.floor(t*11);ramp(H,t,O);if(f<.07&&t<.99){O[0]*=.8;O[1]*=.8;O[2]*=.8}}),0,0,q,q);
  const h=tmp('hő',q,q),y=h.getContext('2d'),E=D.HEAD,k=cell('head',E.SRC,0,0,E.W,E.H,E.W,E.H);if(!y)return;y.translate(q*tx,q*.47);y.rotate(Math.PI/2);if(k)y.drawImage(k,-q*.02,-q*.24,q*.28,q*.48);y.setTransform(1,0,0,1,0,0);
  y.fillStyle='#6d747c';y.fillRect(q*(tx-.19),0,q*.38,q*.47);y.fillStyle='#3c4248';for(let i=0;i<4;i++)y.fillRect(q*(tx-.19),q*(.07+i*.11),q*.38,q*.012);y.fillRect(q*(tx-.19),0,q*.03,q*.47);y.fillRect(q*(tx+.16),0,q*.03,q*.47);
  y.globalCompositeOperation='source-atop';y.globalAlpha=.62;y.drawImage(field(48,(u,w,O)=>ramp(H,cl(fv(u,w)+.10+.22*cl((w-.45)/.35,0,1),0,1),O),'fej'),0,0,q,q);
  x.save();x.shadowColor='rgba(5,8,30,.8)';x.shadowBlur=q*.05;x.drawImage(h,0,0);x.restore()},
 /* a raktér metszete: bordás acélfal, alulról megtelő valódi rakomány, szaggatott szintvonal */
 cargo(x,q,v){x.fillStyle=lin(x,0,0,0,q,['#4c5661','#2a3138','#171b20']);x.fillRect(0,0,q,q);
  for(let i=0;i<5;i++){const a=q*(.1+i*.22);x.fillStyle='rgba(8,10,12,.75)';x.fillRect(a,0,q*.05,q);x.fillStyle='rgba(220,230,240,.22)';x.fillRect(a,0,q*.012,q);x.fillStyle='#aab3bb';for(let j=0;j<8;j++){x.beginPath();x.arc(a+q*.026,q*(.06+j*.125),q*.009,0,TAU);x.fill()}}
  x.fillStyle='rgba(255,196,110,.16)';x.beginPath();x.moveTo(q*.8,0);x.lineTo(q*.2,q);x.lineTo(q,q);x.closePath();x.fill();if(!(v>.004)||!MX.n)return;
  const R=rng(11),s=q*.21,top=q-q*.94*Math.min(1,v),I=[];let a=0;for(let i=0;i<MX.n;i++){I[i]=lump(MX.name[i]);a+=MX.kg[i]}const min=.08*a;let W0=0;for(let i=0;i<MX.n;i++)W0+=Math.max(min,MX.kg[i]);
  x.fillStyle='#1c120a';x.fillRect(0,top+s*.5,q,q);
  for(let y=q-s*.3;y>top-s*.02;y-=s*.42)for(let b=-s*.2;b<q+s*.3;b+=s*.62){let u=R()*W0,k=0;while(k<MX.n-1&&(u-=Math.max(min,MX.kg[k]))>0)k++;const z=s*(.85+R()*.4),bump=y-s*.42<top?R()*s*.3:0,X=b+R()*s*.2,A=R()*TAU;if(!I[k])continue;x.save();x.translate(X,y+bump);x.rotate(A);x.drawImage(I[k],-z/2,-z/2,z,z);x.restore()}
  // lefelé sötétedik
  x.save();x.globalCompositeOperation='source-atop';const g=x.createLinearGradient(0,top,0,q);g.addColorStop(0,'rgba(10,6,2,0)');g.addColorStop(1,'rgba(10,6,2,.42)');x.fillStyle=g;x.fillRect(0,top,q,q-top);x.restore();
  x.setLineDash([q*.03,q*.025]);x.strokeStyle=v>.88?'#ff6a48':'#ffd98c';x.lineWidth=Math.max(1,q*.012);x.beginPath();x.moveTo(0,top-s*.15);x.lineTo(q,top-s*.15);x.stroke();x.setLineDash([])},
 /* az éppen felszerelt fej műhelyképe; a kopás sötétíti és összekarcolja */
 bit(x,q,v){const g=x.createRadialGradient(q*.42,q*.5,0,q*.42,q*.5,q*.8);g.addColorStop(0,'#6a5238');g.addColorStop(.6,'#33261a');g.addColorStop(1,'#140e09');x.fillStyle=g;x.fillRect(0,0,q,q);
  x.strokeStyle='rgba(255,220,150,.10)';x.lineWidth=.7;for(let i=1;i<9;i++){x.beginPath();x.moveTo(q*i/9,0);x.lineTo(q*i/9,q);x.moveTo(0,q*i/9);x.lineTo(q,q*i/9);x.stroke()}
  const lv=S.u&&S.u.f|0,src=W.WSP&&WSP.src?WSP.src('f',lv):'';if(!src)return;for(const k in CELL)if(k[0]==='F'&&k!=='F'+lv)delete CELL[k];const f=cell('F'+lv,src,0,0,0,0,460,450);if(!f)return;
  const Z=460,c=tmp('bit',Z,450),y=c.getContext('2d');if(!y)return;y.drawImage(f,0,0);if(v>.02){y.globalCompositeOperation='source-atop';y.globalAlpha=Math.min(1,v)*.42;y.fillStyle='#3a1c0c';y.fillRect(0,0,Z,Z);y.globalAlpha=Math.min(1,v)*.8;const R=rng(5);y.strokeStyle='#e0b48a';for(let i=0;i<60*v;i++){y.lineWidth=1+R()*3;const a=R()*Z,b=R()*Z;y.beginPath();y.moveTo(a,b);y.lineTo(a+R()*50-10,b+R()*30-15);y.stroke()}}
  x.save();x.shadowColor='rgba(0,0,0,.8)';x.shadowBlur=q*.06;x.shadowOffsetY=q*.03;x.drawImage(c,-q*.015,q*.145,q*.87,q*.85);x.restore()}
};
W.DIALP=P;
})(typeof window!=='undefined'?window:globalThis);
