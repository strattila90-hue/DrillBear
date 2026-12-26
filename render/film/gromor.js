/* DrillBear™ – Gro'Mor nagy rajza a kisfilmben (v7.81): nyak, fej, mozgó állkapocs, szemhéj, torokfény. Minden jelenet ezt az egy fejet rajzolja. */
(function(W){
'use strict';
const G=W.FSTG,D=W.GROMOR,F=W.FTL,PI2=Math.PI*2;
// csukott szemek: az izzó képpontok helyére a szemöldök fölötti pikkelyes bőr kerül, közepén a szemhéjak sötét vonala; egyszer készül
const LW=92,LH=72;let LC=null;G.fr.push(()=>{LC=null});
const lids=()=>{if(LC||typeof document==='undefined')return LC;const im=G.I.gm;if(!im)return null;const c=document.createElement('canvas');c.width=LW*2;c.height=LH;const q=c.getContext('2d',{willReadFrequently:true});if(!q)return null;
 for(let e=0;e<2;e++){const X=D.EYES[e*2],Y=D.EYES[e*2+1],m=e?-1:1;q.clearRect(e*LW,0,LW,LH);q.drawImage(im,X-LW/2,Y-LH/2,LW,LH,e*LW,0,LW,LH);const I=q.getImageData(e*LW,0,LW,LH),d=I.data,S=new Uint8ClampedArray(d);
  for(let y=0,i=0;y<LH;y++)for(let x=0;x<LW;x++,i+=4){const u=(x-LW/2)*m,v=y-LH/2,r=Math.hypot(u/44,v/34);if(r>=1||!S[i+3])continue;const f=Math.min(1,(1-r)*4),l=u*.34+3-6*(1-u*u/900),z=v-l;// l: a szemrés íve
    const hot=S[i]>96&&S[i]-S[i+2]>54,n=.8+.4*F.h((x>>1)*3.1+(y>>1)*7.7),b=(z<0?46+z*.5:36-z*.4)*n,k=Math.abs(u)<31&&Math.abs(z)<1.8?.2:(z<-5&&z>-7.5)||(z>6&&z<8)?.62:1;
    if(hot||Math.hypot(u/31,z/15)<1){d[i]=S[i]*(1-f)+b*1.12*k*f;d[i+1]=S[i+1]*(1-f)+b*.94*k*f;d[i+2]=S[i+2]*(1-f)+b*.86*k*f}}
  q.putImageData(I,e*LW,0)}return LC=c};
// a fej: x0, y0 az állkapocs csuklójának helye, k: lépték; ro: billentés; jaw 0–1: nyitott száj; eye 0–1: nyitott szem; gl: torokfény; al: a fej áttetszősége (a szemek fénye marad)
G.gromorHead=(x0,y0,k,ro,jaw,eye,gl,t,al)=>{const x=G.x,A=al===undefined?1:al,hx=D.HINGE[0],hy=D.HINGE[1],j=D.JAW0+(1-D.JAW0)*F.cl(jaw,0,1.08),e=F.cl(eye,0,1);
 x.save();x.translate(x0,y0);if(ro)x.rotate(ro);x.scale(k,k);x.translate(-hx,-hy);
 x.save();x.translate(0,hy);x.scale(1,j);x.translate(0,-hy);G.al(A);G.sp('gj',0,0);x.restore();
 if(gl>0)G.glow(1,D.THROAT[0],hy+(D.THROAT[1]-hy)*j,170,190*j,gl*(.9+.1*Math.sin(t*23)));
 // a felső állkapocs kissé megemelkedik
 x.translate(0,-10*j);G.al(A);G.sp('gu',0,0);x.globalAlpha=1;
 for(let i=0;i<4;i+=2){const X=D.EYES[i],Y=D.EYES[i+1];if(e<1&&A===1){const c=lids();if(c){G.al(1-e);x.drawImage(c,i?LW:0,0,LW,LH,X-LW/2,Y-LH/2,LW,LH);x.globalAlpha=1}}
  if(e>.05){G.glow(1,X,Y,62,46,.55*e);G.glow(0,X,Y,20,17,.5*e)}}
 x.restore()};
// a nyak és a fej a barlang képén; dx, dy: eltolás, sw: a fej oldalra lengése
G.gromor=(dx,dy,sw,ro,jaw,eye,gl,t)=>{const x=G.x,k=D.K;x.save();x.translate(D.NX+dx+sw*.35,D.NY+dy);x.scale(D.NK,D.NK);G.sp('gn',0,0);x.restore();G.gromorHead(D.HX+dx+sw+D.HINGE[0]*k,D.HY+dy+D.HINGE[1]*k,k,ro,jaw,eye,gl,t)};
// a nyak és a fej sötét sziluettje (egyszer készül): a ködben csak a körvonala látszik
let SL=null;G.fr.push(()=>{if(SL)SL.width=SL.height=0;SL=null});
G.gromorDark=()=>{if(SL||typeof document==='undefined')return SL;const c=document.createElement('canvas');c.width=782;c.height=900;const q=c.getContext('2d');if(!q||!G.I.gm)return null;const o=G.x;G.x=q;try{G.gromor(0,0,0,0,0,0,0,0)}finally{G.x=o}q.setTransform(1,0,0,1,0,0);q.globalAlpha=1;q.globalCompositeOperation='source-atop';q.fillStyle='rgba(6,4,5,.93)';q.fillRect(0,0,782,900);q.globalCompositeOperation='source-over';return SL=c};
})(window);
