/* DrillBear™ – Gro'Mor nagy rajza a kisfilmben (v7.81): nyak, fej, mozgó állkapocs, szemhéj, torokfény. Minden jelenet ezt az egy fejet rajzolja. */
(function(W){
'use strict';
const G=W.FSTG,D=W.GROMOR,F=W.FTL,PI2=Math.PI*2;
// a fej: x0, y0 az állkapocs csuklójának helye, k: lépték; ro: billentés; jaw 0–1: nyitott száj; eye 0–1: nyitott szem; gl: torokfény; al: a fej áttetszősége (a szemek fénye marad)
G.gromorHead=(x0,y0,k,ro,jaw,eye,gl,t,al)=>{const x=G.x,A=al===undefined?1:al,hx=D.HINGE[0],hy=D.HINGE[1],j=D.JAW0+(1-D.JAW0)*F.cl(jaw,0,1.08),e=F.cl(eye,0,1);
 x.save();x.translate(x0,y0);if(ro)x.rotate(ro);x.scale(k,k);x.translate(-hx,-hy);
 x.save();x.translate(0,hy);x.scale(1,j);x.translate(0,-hy);G.al(A);G.sp('gj',0,0);x.restore();
 if(gl>0)G.glow(1,D.THROAT[0],hy+(D.THROAT[1]-hy)*j,170,190*j,gl*(.9+.1*Math.sin(t*23)));
 // a felső állkapocs kissé megemelkedik
 x.translate(0,-10*j);G.al(A);G.sp('gu',0,0);x.globalAlpha=1;
 for(let i=0;i<4;i+=2){const X=D.EYES[i],Y=D.EYES[i+1];if(e<1&&A===1){// szemhéj: bőrszínű, ráncos, a záródás vonalánál izzó rés
   const q=1-e,m=i?-1:1;x.save();x.translate(X,Y-3);x.rotate(m*.35);x.beginPath();x.ellipse(0,0,23,15,0,0,PI2);x.clip();x.fillStyle='#3a2a22';x.fillRect(-24,-16,48,32*q);x.fillStyle='#54402f';x.fillRect(-24,-13,48,4*q);x.fillStyle='#231812';x.fillRect(-24,-6,48,3*q);x.fillStyle='#4a3729';x.fillRect(-24,-2,48,5*q);x.fillStyle='#120b08';x.fillRect(-24,32*q-24,48,5);x.fillStyle='#b4481a';x.fillRect(-24,32*q-19,48,2);x.restore()}
  if(e>.05){G.glow(1,X,Y,62,46,.55*e);G.glow(0,X,Y,20,17,.5*e)}}
 x.restore()};
// a nyak és a fej a barlang képén; dx, dy: eltolás, sw: a fej oldalra lengése
G.gromor=(dx,dy,sw,ro,jaw,eye,gl,t)=>{const x=G.x,k=D.K;x.save();x.translate(D.NX+dx+sw*.35,D.NY+dy);x.scale(D.NK,D.NK);G.sp('gn',0,0);x.restore();G.gromorHead(D.HX+dx+sw+D.HINGE[0]*k,D.HY+dy+D.HINGE[1]*k,k,ro,jaw,eye,gl,t)};
})(window);
