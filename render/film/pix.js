/* DrillBear™ – képpont-rajzoló a kisfilm és a könyv metszeteihez (v7.42).
   Kis felbontású tónuskép (0–255) négy színsorral; a kirajzolás a szomszédos színek közt sűrűségrajzzal (dither) vált, mint egy régi nyomat.
   Minden puffer egyszer foglalódik; rajzolás közben nem jön létre objektum. DOM nélkül is működik (tesztelhető). */
(function(W){
'use strict';
const MAXP=1024,BAY=[0,128,32,160,192,64,224,96,48,176,16,144,240,112,208,80],LIN=[0,24,12,36,150,176,162,188,72,96,84,108,214,238,226,250];
const px=new Float32Array(MAXP),py=new Float32Array(MAXP),xs=new Float32Array(96),PL=new Uint32Array(32),TH=new Uint8Array(64),SL=new Uint32Array(1024);let np=0;
const abgr=c=>(255<<24|(c&255)<<16|(c&0xff00)|(c>>16&255))>>>0;
const HH=new Float32Array(1024);for(let i=0;i<1024;i++){const q=Math.sin(i*12.9898+78.233)*43758.5453;HH[i]=q-Math.floor(q)}
const P={HH,fine:0/* 1: a következő kép sűrűségrajz helyett sima átmenettel */,w:0,h:0,u:1,cx:0,cy:0,T:null,M:null,G:null,o:null,cv:null,g:null,id:null,PL,
 // a: a kisebb oldal képpontszáma
 size(w,h,a){const s=a/Math.max(1,Math.min(w,h)),nw=Math.max(8,Math.round(w*s)),nh=Math.max(8,Math.round(h*s));P.u=a/180;if(nw===P.w&&nh===P.h)return;
  P.w=nw;P.h=nh;P.cx=nw/2;P.cy=nh/2;const n=nw*nh;P.T=new Uint8ClampedArray(n);P.M=new Uint8Array(n);P.G=new Int16Array(n);let q=7;for(let i=0;i<n;i++){q=(q*16807)%2147483647;P.G[i]=(q%121)-60}
  if(typeof document!=='undefined'){P.cv=P.cv||document.createElement('canvas');P.cv.width=nw;P.cv.height=nh;P.g=P.cv.getContext('2d');P.id=P.g.createImageData(nw,nh);P.o=new Uint32Array(P.id.data.buffer)}else P.o=new Uint32Array(n)},
 free(){P.w=P.h=0;P.T=P.M=P.G=P.o=P.id=null;if(P.cv){P.cv.width=P.cv.height=1}},
 // színsor (8 szín sötéttől világosig); line: vonalas (metszet) vagy pontos sűrűségrajz
 pal(b,A,line,B,k){for(let i=0;i<8;i++){let c=A[i];if(B&&k>0){const d=B[i],m=(s)=>{const u=c>>s&255,v=d>>s&255;return Math.round(u+(v-u)*k)<<s};c=m(16)|m(8)|m(0)}PL[b*8+i]=abgr(c)}for(let i=0;i<16;i++)TH[b*16+i]=(line?LIN:BAY)[i];
  // sima mód (P.fine): a szomszédos színek közti folyamatos átmenet
  if(P.fine)for(let v=0;v<256;v++){const q=v*7/255,j=Math.min(6,q|0),f=q-j,p0=PL[b*8+j],p1=PL[b*8+j+1],r=(p0&255)+((p1&255)-(p0&255))*f,g=(p0>>8&255)+((p1>>8&255)-(p0>>8&255))*f,l=(p0>>16&255)+((p1>>16&255)-(p0>>16&255))*f;SL[b*256+v]=(255<<24|l<<16|g<<8|r)>>>0}},
 show(){const T=P.T,M=P.M,G=P.G,o=P.o,w=P.w,h=P.h;let i=0;if(P.fine){for(const n=w*h;i<n;i++){let v=T[i]+(G[i]>>4);v=v<0?0:v>255?255:v;o[i]=SL[(M[i]<<8)+v]}P.fine=0;if(P.g)P.g.putImageData(P.id,0,0);return}for(let y=0;y<h;y++){const ty=(y&3)<<2;for(let x=0;x<w;x++,i++){const m=M[i];let v=T[i]*7+G[i]+TH[m<<4|ty|x&3];v=v<0?0:v>2047?2047:v;o[i]=PL[(m<<3)+(v>>8)]}}if(P.g)P.g.putImageData(P.id,0,0)},
 all(v,m){P.T.fill(v);P.M.fill(m|0)},
 // függőleges átmenet
 gr(y0,y1,a,b,m){const w=P.w,A=Math.max(0,Math.round(y0)),B=Math.min(P.h,Math.round(y1)),d=Math.max(1,y1-y0);for(let y=A;y<B;y++){const v=a+(b-a)*(y-y0)/d,i=y*w;P.T.fill(v,i,i+w);P.M.fill(m|0,i,i+w)}},
 row(y,x0,x1,v,m){y|=0;if(y<0||y>=P.h)return;const a=Math.max(0,Math.round(x0)),b=Math.min(P.w,Math.round(x1));if(b<=a)return;const i=y*P.w;P.T.fill(v,i+a,i+b);P.M.fill(m|0,i+a,i+b)},
 bx(x0,y0,x1,y1,v,m){const a=Math.max(0,Math.round(y0)),b=Math.min(P.h,Math.round(y1));for(let y=a;y<b;y++)P.row(y,x0,x1,v,m)},
 pt(x,y,v,m){x=Math.round(x);y=Math.round(y);if(x<0||y<0||x>=P.w||y>=P.h)return;const i=y*P.w+x;P.T[i]=v;P.M[i]=m|0},
 // fény hozzáadása (a<0: sötétítés) lágy lecsengéssel
 rad(cx,cy,rx,ry,a){if(!(rx>0&&ry>0))return;const w=P.w,T=P.T,x0=Math.max(0,Math.floor(cx-rx)),x1=Math.min(w-1,Math.ceil(cx+rx)),y0=Math.max(0,Math.floor(cy-ry)),y1=Math.min(P.h-1,Math.ceil(cy+ry));
  for(let y=y0;y<=y1;y++){const dy=(y-cy)/ry,q=1-dy*dy;let i=y*w+x0;for(let x=x0;x<=x1;x++,i++){const dx=(x-cx)/rx,f=q-dx*dx;if(f>0)T[i]+=a*f*f}}},
 dsc(cx,cy,rx,ry,v,m){if(!(rx>0&&ry>0))return;const y0=Math.max(0,Math.ceil(cy-ry)),y1=Math.min(P.h-1,Math.floor(cy+ry));for(let y=y0;y<=y1;y++){const d=(y-cy)/ry,q=Math.sqrt(Math.max(0,1-d*d))*rx;P.row(y,cx-q,cx+q+.5,v,m)}},
 // sokszög: B() kezdés, L(x,y) pontok, F() kitöltés; a tónus fentről lefelé v0→v1, hx: rovátkolás erőssége
 B(){np=0},L(x,y){if(np<MAXP){px[np]=x;py[np]=y;np++}},
 F(v0,m,v1,hx){if(np<3)return;let a=1e9,b=-1e9;for(let i=0;i<np;i++){if(py[i]<a)a=py[i];if(py[i]>b)b=py[i]}const y0=Math.max(0,Math.floor(a)),y1=Math.min(P.h-1,Math.ceil(b)),d=Math.max(1,b-a),w=P.w,T=P.T,M=P.M;if(v1===undefined)v1=v0;
  for(let y=y0;y<=y1;y++){const Y=y+.5;let k=0;for(let i=0,j=np-1;i<np;j=i++){if((py[i]>Y)!==(py[j]>Y)&&k<96){const q=px[i]+(Y-py[i])*(px[j]-px[i])/(py[j]-py[i]);let z=k++;while(z>0&&xs[z-1]>q){xs[z]=xs[z-1];z--}xs[z]=q}}
   const v=v0+(v1-v0)*(y-a)/d;for(let z=0;z+1<k;z+=2){const x0=Math.max(0,Math.round(xs[z])),x1=Math.min(w,Math.round(xs[z+1]));for(let x=x0,i=y*w+x0;x<x1;x++,i++){T[i]=hx&&((x+y*2)&3)===0?v+hx:v;M[i]=m|0}}}},
 // vastagodó henger két pont közt; v a közepe, sh: az egyik oldala világosabb, a másik sötétebb
 limb(x0,y0,r0,x1,y1,r1,v,m,sh){const dx=x1-x0,dy=y1-y0,q=Math.max(dx*dx+dy*dy,1e-6),R=Math.max(r0,r1),w=P.w,T=P.T,M=P.M,il=1/Math.sqrt(q),a=Math.max(0,Math.floor(Math.min(x0,x1)-R)),b=Math.min(w-1,Math.ceil(Math.max(x0,x1)+R)),c=Math.max(0,Math.floor(Math.min(y0,y1)-R)),d=Math.min(P.h-1,Math.ceil(Math.max(y0,y1)+R));sh=sh||0;
  for(let y=c;y<=d;y++){let i=y*w+a;for(let x=a;x<=b;x++,i++){const ex=x-x0,ey=y-y0;let u=(ex*dx+ey*dy)/q;u=u<0?0:u>1?1:u;const fx=ex-dx*u,fy=ey-dy*u,r=r0+(r1-r0)*u;if(fx*fx+fy*fy<=r*r+.2){T[i]=sh?v+sh*(fx*dy-fy*dx)*il/Math.max(r,.5):v;M[i]=m|0}}}},
 ln(x0,y0,x1,y1,r,v,m){P.limb(x0,y0,r,x1,y1,r,v,m,0)}
};
W.PIX=P;if(typeof module!=='undefined')module.exports=P;
})(typeof window!=='undefined'?window:globalThis);
