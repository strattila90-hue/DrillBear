/* DrillBear™ – a rajzoló kéz mozgása (v7.72). Tiszta számítás: nincs DOM, nincs vászon.
   A vonalak sorából a ceruzahegy pályáját adja meg egyenletes időközökkel: a húzás lassan indul és érkezik, két vonal közt a hegy felemelkedik.
   P.T: vonalanként a húzás kezdete és vége (mp).
   A kéz teste a pálya lágyan simított útját követi, a különbséget (legfeljebb mx) az ujjak rajzolják – mint a valódi kézírásnál. */
(function(W){
'use strict';
const HZ=120,EPS=1e-6,V_AIR=2600,V_INK=900,T_MIN=.05,SMOOTH=.25,FINGER_FADE=.25;
const cl=(v,a,b)=>v<a?a:v>b?b:v,sm=u=>{u=cl(u,0,1);return u*u*(3-2*u)};
const PENCIL={HZ,
 // S: húzások [x,y,x,y,…]; o: {a,b a rajz kezdete-vége, in, out a kéz megérkezése-távozása (mp), from, to [x,y], u a képernyő léptéke (1 = 720 képpont széles színpad), mx az ujjak kitérése}
 plan(S,o){const u=Math.max(o.u||1,EPS),Q=[];let cx=o.from[0],cy=o.from[1],tot=0;
  for(const s of S){if(!s||s.length<2)continue;const g=Math.hypot(s[0]-cx,s[1]-cy)/u;if(Q.length){const d=T_MIN+g/V_AIR;Q.push({p:[cx,cy,s[0],s[1]],d,up:Math.min(1,.25+g/300)});tot+=d}
   const L=[0];for(let i=2;i+1<s.length;i+=2)L.push(L[L.length-1]+Math.hypot(s[i]-s[i-2],s[i+1]-s[i-1]));const d=T_MIN+L[L.length-1]/u/V_INK;Q.push({p:s,L,d,up:0});tot+=d;cx=s[s.length-2];cy=s[s.length-1]}
  const t0=Math.min(o.in,o.a),t1=Math.max(o.out,o.b,t0+EPS),n=Math.max(2,Math.ceil((t1-t0)*HZ)+1),P={n,t0,X:new Float32Array(n),Y:new Float32Array(n),Z:new Float32Array(n),D:new Uint8Array(n),BX:new Float32Array(n),BY:new Float32Array(n),T:[]};
  const k=Math.max(o.b-o.a,EPS)/Math.max(tot,EPS),fx=Q.length?Q[0].p[0]:cx,fy=Q.length?Q[0].p[1]:cy;let q=0,qt=o.a;{let t=o.a;for(const s of Q){if(!s.up)P.T.push(t,t+s.d*k);t+=s.d*k}}
  for(let i=0;i<n;i++){const t=t0+i/HZ;let x,y,z=0,d=0;
   if(t<o.a){const v=sm((t-o.in)/Math.max(o.a-o.in,EPS));x=o.from[0]+(fx-o.from[0])*v;y=o.from[1]+(fy-o.from[1])*v;z=1-v*v}
   else if(t>=o.b||!Q.length){const v=sm((t-o.b)/Math.max(o.out-o.b,EPS));x=cx+(o.to[0]-cx)*v;y=cy+(o.to[1]-cy)*v;z=Math.min(1,v*3)}
   else{while(q<Q.length-1&&t>=qt+Q[q].d*k){qt+=Q[q].d*k;q++}const s=Q[q],v=cl((t-qt)/Math.max(s.d*k,EPS),0,1);
    if(s.up){const e=sm(v);x=s.p[0]+(s.p[2]-s.p[0])*e;y=s.p[1]+(s.p[3]-s.p[1])*e;z=Math.sin(Math.PI*v)*s.up}
    else{const L=s.L,l=(.35*v+.65*v*v*(3-2*v))*L[L.length-1];let j=1;while(j<L.length-1&&L[j]<l)j++;const f=L.length>1?cl((l-L[j-1])/Math.max(L[j]-L[j-1],EPS),0,1):0,a=(j-1)*2,b=L.length>1?j*2:0;x=s.p[a]+(s.p[b]-s.p[a])*f;y=s.p[a+1]+(s.p[b+1]-s.p[a+1])*f;d=1}}
   P.X[i]=x;P.Y[i]=y;P.Z[i]=z;P.D[i]=d}
  // a test útja: Gauss-simítás; az ujjak kitérése korlátos, megérkezéskor és távozáskor nulla
  const r=Math.round(SMOOTH*3*HZ),w=new Float32Array(2*r+1);let ws=0;for(let i=-r;i<=r;i++)ws+=w[i+r]=Math.exp(-.5*(i/(SMOOTH*HZ))**2);const mx=Math.max(o.mx||0,EPS);
  for(let i=0;i<n;i++){let x=0,y=0;for(let j=-r;j<=r;j++){const c=cl(i+j,0,n-1),v=w[j+r]/ws;x+=P.X[c]*v;y+=P.Y[c]*v}
   const t=t0+i/HZ,dx=P.X[i]-x,dy=P.Y[i]-y,l=Math.hypot(dx,dy),g=mx*Math.tanh(l/mx)/Math.max(l,EPS)*sm((t-o.a+FINGER_FADE)/FINGER_FADE)*(1-sm((t-o.b)/FINGER_FADE));P.BX[i]=P.X[i]-dx*g;P.BY[i]=P.Y[i]-dy*g}
  return P},
 // a kéz helye t időben: out = [hegy x, y, emelés, test x, y]
 at(P,t,out){const v=cl((t-P.t0)*HZ||0,0,P.n-1),i=Math.min(P.n-2,v|0),f=v-i,g=(A)=>A[i]+(A[i+1]-A[i])*f;out[0]=g(P.X);out[1]=g(P.Y);out[2]=g(P.Z);out[3]=g(P.BX);out[4]=g(P.BY);return out},
 // hányadik mintáig jutott a rajz
 idx(P,t){return cl(Math.floor((t-P.t0)*HZ)||0,0,P.n-1)}
};
W.PENCIL=PENCIL;if(typeof module!=='undefined')module.exports=PENCIL;
})(typeof window!=='undefined'?window:globalThis);
