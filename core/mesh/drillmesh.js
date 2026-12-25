/* DrillBear – a főmenü 3D-s fúrófejének hálója (tiszta számítás, DOM nélkül). Hossz: a menü d egysége (data/mmdrill.js); y lefelé nő, a forgástengely az y tengely.
   Csúcsonként 9 szám: hely (3), normál (3), anyag, forog-e (0/1), árnyék (0…1). Anyag: 0 acél, 1 fényes acél, 2 keményfém, 3 vágóél, 4 bronz, 5 sötét rés. */
(function(W){'use strict';
const PI=Math.PI,T2=PI*2,STR=9;
const MESH={STR,
 // a kúp sugara y magasságban
 rad(D,y){return Math.max(.25,D.CONE.W*(1-(y-D.CONE.Y)/D.CONE.H))},
 // a csigamenet keresztmetszete: f 0…1 egy menetemelkedésen belül -> a külső sugár hányada (él, letörés, homorú horony)
 prof(f){return f<.12?1:f<.24?1-.3*Math.sin(PI/2*(f-.12)/.12):f<.8?.7-.12*Math.pow(Math.max(0,Math.sin(PI*(f-.24)/.56)),.8):.7+.3*(1-Math.cos(PI/2*(f-.8)/.2))},
 // a menet magassága a fordulat szögéből: lefelé egyre sűrűbb
 lead(D,p){const M=D.GL,t=p/(M.TURNS*T2);return M.Y0+(M.Y1-M.Y0)*(1.32*t-.32*t*t)},
 build(D){const M=D.GL,F=M.FLIGHTS,PH=M.TURNS*T2,V=[],I=[];let n=0;
  const vert=(p,q,m,r,ao)=>{V.push(p[0],p[1],p[2],q[0],q[1],q[2],m,r,ao);return n++};
  // felület az (u,v) négyzet fölött, normál a szomszédos pontokból
  const grid=(nu,nv,fn,m,rot,ao)=>{const b=n,e=1e-3;for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++){const u=i/nu,v=j/nv,p=fn(u,v),a=fn(Math.min(1,u+e),v),a0=fn(Math.max(0,u-e),v),c=fn(u,Math.min(1,v+e)),c0=fn(u,Math.max(0,v-e));
    const ax=a[0]-a0[0],ay=a[1]-a0[1],az=a[2]-a0[2],bx=c[0]-c0[0],by=c[1]-c0[1],bz=c[2]-c0[2],N=[ay*bz-az*by,az*bx-ax*bz,ax*by-ay*bx],l=Math.hypot(N[0],N[1],N[2]);
    vert(p,l>1e-12?[N[0]/l,N[1]/l,N[2]/l]:[0,1,0],m,rot,typeof ao==='function'?ao(u,v):ao)}
   for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const a=b+i*(nv+1)+j;I.push(a,a+1,a+nv+1,a+1,a+nv+2,a+nv+1)}};
  // forgástest [sugár, y] pontokból, éles élekkel
  const lathe=(P,m,rot,seg)=>{for(let k=0;k<P.length-1;k++){const a=P[k],b=P[k+1];grid(seg,1,(u,v)=>{const t=-u*T2,r=a[0]+(b[0]-a[0])*v;return[Math.cos(t)*r,a[1]+(b[1]-a[1])*v,Math.sin(t)*r]},m,rot,1)}};
  const disc=(r,y,h,b)=>[[0,y],[r-b,y],[r,y+b],[r,y+h-b],[r-b,y+h],[0,y+h]];
  // --- csigamenet: [f0, f1, anyag, osztás] ---
  for(let k=0;k<F;k++)for(const s of[[0,.02,1,1],[.02,.1,3,1],[.1,.12,1,1],[.12,.24,0,3],[.24,.8,0,8],[.8,1,0,4]])grid(M.SEG,s[3],(u,v)=>{const p=-T2/F+u*(PH+T2/F),f=s[0]+(s[1]-s[0])*v,y=Math.min(M.Y1,Math.max(M.Y0-1,MESH.lead(D,p+T2/F*f))),a=-p+k*T2/F,r=MESH.rad(D,y)*MESH.prof(f)*(s[2]===1?.985:1);return[Math.cos(a)*r,y,Math.sin(a)*r]},s[2],1,
   s[2]===0?(u,v)=>.28+.72*Math.pow(Math.max(0,(MESH.prof(s[0]+(s[1]-s[0])*v)-.55)/.45),.8):1);
  // --- keményfém lapkák a vágóélben ---
  for(let k=0;k<F;k++)for(let i=0;i<M.TEETH;i++){const p=.35+i*(PH-3.2)/(M.TEETH-.7),y=MESH.lead(D,p+T2/F*.06),r=MESH.rad(D,y),z=Math.max(.8,2.5*Math.pow(r/D.CONE.W,.45)),a=-p+k*T2/F,c=[Math.cos(a),0,Math.sin(a)],t=[c[2],0,-c[0]];
   const P=(o,h,w)=>[c[0]*(r+o)+t[0]*w,y+h,c[2]*(r+o)+t[2]*w],A=[P(-.6,-z*.62,-z*.75),P(-.6,-z*.62,z*.75),P(-.6,z*.62,z*.75),P(-.6,z*.62,-z*.75)],B=[P(z*.22,-z*.5,-z*.6),P(z*.22,-z*.5,z*.6),P(z*.34,z*.5,z*.6),P(z*.34,z*.5,-z*.6)];
   const quad=(a1,b1,c1,d1)=>{const e=[b1[0]-a1[0],b1[1]-a1[1],b1[2]-a1[2]],g=[d1[0]-a1[0],d1[1]-a1[1],d1[2]-a1[2]],N=[e[1]*g[2]-e[2]*g[1],e[2]*g[0]-e[0]*g[2],e[0]*g[1]-e[1]*g[0]],q=[(a1[0]+c1[0])/2-c[0]*(r-.6),(a1[1]+c1[1])/2-y,(a1[2]+c1[2])/2-c[2]*(r-.6)],l=(Math.hypot(N[0],N[1],N[2])||1)*(N[0]*q[0]+N[1]*q[1]+N[2]*q[2]<0?-1:1),m=[N[0]/l,N[1]/l,N[2]/l],o=vert(a1,m,2,1,1);vert(b1,m,2,1,1);vert(c1,m,2,1,1);vert(d1,m,2,1,1);I.push(o,o+1,o+2,o,o+2,o+3)};
   quad(B[0],B[1],B[2],B[3]);for(let i2=0;i2<4;i2++){const j=(i2+1)%4;quad(A[i2],A[j],B[j],B[i2])}}
  lathe([[3.1,M.Y1-6.4],[2.9,M.Y1-5],[.35,M.Y1+2.4],[0,M.Y1+2.8]],2,1,24);// hegy
  // --- menetes rúd (ezen ül a bányász), tárcsák, bronz fej ---
  const U=M.UP,TP=-D.SHAFT+U-1.2;for(let y=TP+2;y<-2;y+=2.1)lathe([[8.1,y],[9,y+.7],[9,y+1.4],[8.1,y+2.1]],0,0,40);
  lathe(disc(9.9,TP,2.2,.5),4,0,48);lathe(disc(14.5,-7+U,2.6,.5),0,0,64);lathe(disc(21,-4.6+U,2.8,.6),4,0,72);
  const cw=D.COL.W;lathe([[21,-1.8+U],[cw-3.8,-1.8+U],[cw-.8,U-.5],[cw,U+.5],[cw,15.2],[cw-.8,16.1],[cw-2.6,16.1]],4,0,96);lathe([[cw-2.6,16.1],[cw-2.6,17.2]],5,0,72);
  // --- a fejjel együtt forgó fogaskoszorú ---
  const G=M.GEAR,w=T2/G,a=17.2,b=21.6,ro=cw-1.6,ri=cw-3.8;for(let i=0;i<G;i++)for(const s of[[0,.12,ri,ri],[.12,.24,ri,ro],[.24,.62,ro,ro],[.62,.74,ro,ri],[.74,1,ri,ri]])grid(1,1,(u,v)=>{const q=-(i+s[0]+(s[1]-s[0])*u)*w,r=s[2]+(s[3]-s[2])*u;return[Math.cos(q)*r,a+(b-a)*v,Math.sin(q)*r]},0,1,s[2]===ri&&s[3]===ri?.35:1);
  lathe([[ri-3,a],[ro,a]],5,1,72);lathe([[ro,b],[ri+.7,b+.9],[ri-.6,b+1.6],[20,b+1.6]],1,1,72);
  return{v:new Float32Array(V),i:new Uint16Array(I),n}}
};
W.DMESH=MESH;
})(typeof window!=='undefined'?window:globalThis);
