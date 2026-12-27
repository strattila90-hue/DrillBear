/* DrillBear™ – a rét földjének feltörése a zárófilmben (v7.83): elágazó repedések, felpúposodó és kirepülő talajlapok, gödör, hulló kövek.
   A lapok a rét saját képével vannak kitöltve, ezért zárt állapotban nem látszanak. A talaj síkja (X, Z) a gödör közepétől, a képen Z·SQ-ra lapul.
   Az alakzat egyszer készül el; rajzoláskor minden a film idejéből számolódik. Számok: data/filmfin.js GR. */
(function(W){
'use strict';
const F=W.FTL,G=W.FSTG,D=W.FILM,N=D.FIN,g=N.GR,h=F.h,Y=W.FPH,PI2=Math.PI*2,SQ=g.SQ;
let P=null,C=null,S=null,PT=null,PI=null;
// ---- lapok: Voronoi-cellák egy szabálytalan folton; az éleket helyfüggő zaj töri meg, így a szomszédok pontosan illeszkednek ----
const wob=(p,k)=>[p[0]+13*F.n1(p[0]*.045+p[1]*.031+k)+5*F.n1(p[0]*.19-p[1]*.13+k),p[1]+13*F.n1(p[1]*.045-p[0]*.031+k+40)+5*F.n1(p[1]*.19+p[0]*.13+k+9)];
const cut=(q,a,b,c)=>{const o=[];for(let i=0;i<q.length;i++){const p=q[i],r=q[(i+1)%q.length],u=a*p[0]+b*p[1]-c,v=a*r[0]+b*r[1]-c;if(u<=0)o.push(p);if((u<0&&v>0)||(u>0&&v<0)){const t=u/(u-v);o.push([p[0]+(r[0]-p[0])*t,p[1]+(r[1]-p[1])*t])}}return o};
const build=()=>{P=[];const s=[[4,-6]];g.RING.forEach((r,j)=>{for(let i=0;i<r[1];i++){const a=(i+.5*(j&1)+.55*(h(j*31+i)-.5))/r[1]*PI2,R=r[0]*(.88+.24*h(j*17+i+5));s.push([Math.cos(a)*R,Math.sin(a)*R])}});
 const out=[];for(let i=0;i<26;i++){const a=i/26*PI2,R=g.OUT*(.86+.26*h(i+200));out.push([Math.cos(a)*R,Math.sin(a)*R])}
 s.forEach((c,i)=>{let q=out;s.forEach((d,j)=>{if(j!==i&&q.length)q=cut(q,d[0]-c[0],d[1]-c[1],(d[0]*d[0]+d[1]*d[1]-c[0]*c[0]-c[1]*c[1])/2)});if(q.length<3)return;const v=[];for(let k=0;k<q.length;k++){const a=q[k],b=q[(k+1)%q.length],L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.round(L/16));for(let m=0;m<n;m++)v.push(wob([a[0]+(b[0]-a[0])*m/n,a[1]+(b[1]-a[1])*m/n],3))}
  let X=0,Z=0;for(const p of v){X+=p[0];Z+=p[1]}X/=v.length;Z/=v.length;const r=Math.hypot(X,Z),a=Math.atan2(Z,X),fl=r<g.HOLE*.93,R=g.LANDR[0]+(g.LANDR[1]-g.LANDR[0])*h(i+60),b=a+.7*(h(i+61)-.5);
  P.push({v:Float32Array.from(v.flat()),n:v.length,x:X,z:Z,r,fl,tx:Math.cos(b)*R*(Math.cos(b)>.3&&Math.sin(b)>0?.8:1.25),tz:Math.sin(b)*R,T:.75+.75*h(i+62),d:.12*r/g.HOLE,w:(h(i+63)-.5)*3,e:Math.round(1+2*h(i+64)),s:.42+.34*h(i+65),j:h(i+66)})});P.sort((a,b)=>a.z-b.z);
 // ---- repedések: bolyongó, elvékonyodó hasadékok oldalágakkal ----
 C=[];const walk=(x,z,a,L,w,s0,lv,sd)=>{const p=[x,z];let s=0,k=0;while(s<L){a+=(h(sd+k*3)-.5)*1.15-(k%3===1?(h(sd+k*3-3)-.5)*.6:0);const d=9+9*h(sd+k*3+1);x+=Math.cos(a)*d;z+=Math.sin(a)*d;s+=d;p.push(x,z);if(lv<2&&s>L*.12&&s<L*.8&&h(sd+k*3+2)>.6)walk(x,z,a+(h(sd+k*5)>.5?1:-1)*(.55+.5*h(sd+k)),L*(.18+.24*h(sd+k+7)),w*.55*(1-s/L)+1,s0+s,lv+1,sd*1.7+k*13+3);k++}C.push({p:Float32Array.from(p),n:p.length/2,L:s,w,s0})};
 for(let i=0;i<g.MAIN;i++){const a=(i+.6*(h(i+300)-.5))/g.MAIN*PI2;walk(Math.cos(a)*g.OUT*.62,Math.sin(a)*g.OUT*.62,a,g.CR[0]+(g.CR[1]-g.CR[0])*h(i+320),g.CW*(.7+.6*h(i+340)),g.OUT*.62,0,400+i*41)}
 // ---- kövek: honnan, hová, mennyi idő alatt (a pálya magassága a repülési időből adódik) ----
 S=[];for(let i=0;i<g.STONES;i++){const a=h(i+500)*PI2,f=i<g.STONES*.55,b=f?.15+2.84*h(i+501):a,R=(f?g.HOLE*(1.02+.36*h(i+502)):g.HOLE*(1.3+1.1*h(i+502)));let qx=Math.cos(b)*R;const qz=Math.sin(b)*R;if(qz>0&&Math.abs(N.PIT[0]+qx-N.MX.LAD)<60)qx-=130;S.push({n:'ms'+(i%5),x:qx,z:qz,T:.7+1.2*h(i+503),d:.3*h(i+504),s:(f?.55:.3)+.5*h(i+505),w:(h(i+506)-.5)*14,o:(h(i+507)-.5)*60})}S.sort((a,b)=>a.z-b.z)};
const pat=()=>{const i=G.I.fm;if(PI!==i){PT=G.x.createPattern(i,'no-repeat');PI=i}return PT};
const path=(q,k,X,V)=>{const x=G.x,v=q.v;x.beginPath();for(let i=0;i<q.n;i++){const a=X+q.x+(v[i*2]-q.x)*k,b=V+(q.z+(v[i*2+1]-q.z)*k)*SQ;i?x.lineTo(a,b):x.moveTo(a,b)}x.closePath()};
// egy lap: oldala (csak a néző felé eső élek), teteje a rét képével, megvilágítás a dőlés szerint
const slab=(q,k,th,sh)=>{const x=G.x,X=N.PIT[0],V=N.PIT[1],v=q.v;x.fillStyle='#24140b';x.beginPath();for(let i=0;i<q.n;i++){const j=(i+1)%q.n,a=X+q.x+(v[i*2]-q.x)*k,b=V+(q.z+(v[i*2+1]-q.z)*k)*SQ,c=X+q.x+(v[j*2]-q.x)*k,d=V+(q.z+(v[j*2+1]-q.z)*k)*SQ;if(c>=a)continue;x.moveTo(a,b);x.lineTo(c,d);x.lineTo(c+2,d+th*(.8+.4*h(i+q.j*9)));x.lineTo(a+2,b+th*(.8+.4*h(i+q.j*9+1)));x.closePath()}x.fill();
 path(q,k,X,V);x.fillStyle=pat();x.fill();x.fillStyle=sh>0?'#ffb066':'#0a0503';G.al(Math.abs(sh));x.fill();x.globalAlpha=1;x.strokeStyle=sh>-.5?'#c98a50':'#3a2416';x.lineWidth=1;G.al(Math.min(.3,th*.03));x.stroke();x.globalAlpha=1};
const R={
 // f: meddig ért a repedés a közepétől; gl: a mélyből feljövő fény
 cracks(f,gl){if(!P)build();const x=G.x,X=N.PIT[0],V=N.PIT[1];if(f<=0)return;for(const c of C){const m=f-c.s0;if(m<=0)continue;const p=c.p;let s=0,n=1,px=0,pz=0;while(n<c.n){s+=Math.hypot(p[n*2]-p[n*2-2],p[n*2+1]-p[n*2-1]);if(s>m)break;n++}if(n<2)continue;
   const wd=i=>c.w*(1-i/(c.n-1)*.92)*F.cl((n-i)/4,0,1)*(.65+.7*h(i*3+c.L));
   for(let z=0;z<3;z++){const o=z===0?2.6:0,k=z===2?.34:1;x.beginPath();for(let i=0;i<n;i++){const a=X+p[i*2],b=V+p[i*2+1]*SQ+o-wd(i)*.5*k;i?x.lineTo(a,b):x.moveTo(a,b)}for(let i=n-1;i>=0;i--)x.lineTo(X+p[i*2]+wd(i)*.35*k,V+p[i*2+1]*SQ+o+wd(i)*.5*k);x.closePath();
    if(z===2){if(gl<=0)continue;x.fillStyle='#ff8a34';G.al(gl*.9)}else{x.fillStyle=z?'#080403':'#b87a42';G.al(z?1:.5)}x.fill()}}x.globalAlpha=1},
 // felpúposodás a feltörés előtt; b: magasság, f: repedés, gl: fény
 heave(t,f,b,gl){if(!P)build();const x=G.x,X=N.PIT[0],V=N.PIT[1];if(f<=0)return;x.fillStyle='#080403';for(const q of P){if(q.r>f)continue;path(q,1.03,X,V);x.fill()}
  if(gl>0){const e=Math.min(1,f/g.OUT);x.save();x.beginPath();x.ellipse(X,V,g.OUT*.95*e,g.OUT*.95*SQ*e,0,0,7);x.clip();x.globalCompositeOperation='lighter';G.al(gl);x.drawImage(G.gl[1],X-g.OUT*e,V-g.OUT*SQ*1.3*e,g.OUT*2*e,g.OUT*SQ*2.6*e);x.restore();x.globalAlpha=1}
  for(const q of P){if(q.r>f)continue;const e=F.ss(f-q.r,0,50),H=b*Math.exp(-q.r*q.r/(2*g.OUT*g.OUT*.2))*(.7+.6*q.j)+e*(1+2*q.j)*Math.min(1,b/9)+(G.calm?0:b*.05*F.n1(t*24+q.j*50));x.save();x.translate(X+q.x*(1+b*.0011),V+q.z*SQ*(1+b*.0011)-H);x.rotate((q.j-.5)*b*.0042+q.x*b*.00003);x.translate(-X-q.x,-V-q.z*SQ);slab(q,1-e*(.02+.0016*b),5+b*.16,F.cl((q.z*.0012-q.x*.0008)*b*.045+(q.j-.5)*.012*b,-.42,.26));x.restore()}
  if(gl>0)G.glow(1,X,V-b,g.OUT*.9,g.OUT*.5,.35*gl)},
 // a gödör: perem, a hátsó fal rétegei, sötét mélység; gl: az izzás belül
 pit(gl){if(!P)build();const x=G.x,X=N.PIT[0],V=N.PIT[1],ed=(d,k)=>{x.beginPath();for(let i=0;i<40;i++){const a=i/40*PI2,r=g.HOLE*k*(1+.09*F.n1(i*1.9)+.05*F.n1(i*5.3+7));const A=X+Math.cos(a)*r,B=V+Math.sin(a)*r*SQ+d;i?x.lineTo(A,B):x.moveTo(A,B)}x.closePath()};
  x.save();ed(-3,1.04);x.fillStyle='#a76c3a';x.fill();ed(0,1);x.fillStyle='#51301a';x.fill();x.clip();for(let k=0;k<4;k++){ed(9+k*10,.99-.02*k);x.fillStyle=['#3c2212','#2a170c','#170c07','#060303'][k];x.fill()}x.restore();G.glow(2,X,V+14,g.HOLE*.9,g.HOLE*.36,.6*gl)},
 // kirepült és a peremen felállt lapok; u: a feltörés óta eltelt idő; fr: 0 a gép mögött, 1 előtte
 slabs(u,fr){const x=G.x,X=N.PIT[0],V=N.PIT[1],m=N.PPM;for(const q of P){if(!q.fl){if((q.z>0?1:0)!==fr)continue;const e=F.out3(F.seg(u,0,.35)),k=q.x/q.r,s=Math.sin(e*g.TILT*(.6+.7*q.j));x.save();x.translate(X+q.x,V+q.z*SQ);x.translate(k*16*e,-(9+12*q.j)*e);x.rotate(k*s*.75);x.scale(1,1+(q.z>0?-.25:.35)*s);x.translate(-X-q.x,-V-q.z*SQ);slab(q,.96,15,q.z>0?-.34:.1);x.restore();continue}
   if((q.tz>0?1:0)!==fr)continue;const v=F.cl(u-q.d,0,q.T);if(u<q.d)continue;const p=v/q.T,A=F.lerp(q.x,q.tx,p),B=F.lerp(q.z,q.tz,p)*SQ-(.5*Y.G*m*q.T*q.T*p*(1-p))-30*(1-p)*p,c=Math.cos(p*q.e*PI2),r=q.w*p*(1-.7*p);x.save();x.translate(X+A,V+B);x.rotate(r);x.scale(q.s+(1-q.s)*(1-p),(q.s+(1-q.s)*(1-p))*(Math.abs(c)<.12?.12:c));x.translate(-X-q.x,-V-q.z*SQ);slab(q,.94,c>0?16:-16,c>0?-.12:-.72);x.restore()}},
 stones(u,fr){const x=G.x,X=N.PIT[0],V=N.PIT[1],m=N.PPM;for(const q of S){if((q.z>0?1:0)!==fr||u<q.d)continue;const p=F.cl((u-q.d)/q.T,0,1),a=N.AT[q.n],i=G.I.fg;if(!i)return;const A=X+F.lerp(q.o,q.x,p),B=V+F.lerp(0,q.z,p)*SQ-.5*Y.G*m*q.T*q.T*p*(1-p),w=a[3]*q.s,H=a[4]*q.s;if(p>=1){x.fillStyle='#050302';G.al(.5);x.beginPath();x.ellipse(A,B+H*.42,w*.55,H*.22,0,0,7);x.fill();x.globalAlpha=1}x.save();x.translate(A,B);x.rotate(q.w*(1-p)*(1-p)+q.o*.004);x.drawImage(i,a[1],a[2],a[3],a[4],-w/2,-H/2,w,H);x.restore()}}
};
G.gnd=R;G.fr.push(()=>{P=C=S=PT=PI=null});
})(window);
