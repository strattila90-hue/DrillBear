/* DrillBear™ – Gro'Mor nagy rajza a kisfilmben (v7.81): nyak, fej, mozgó állkapocs, szemhéj, torokfény. Minden jelenet ezt az egy fejet rajzolja. */
(function(W){
'use strict';
const G=W.FSTG,D=W.GROMOR,F=W.FTL,PI2=Math.PI*2;
// dx, dy: eltolás a barlang képén; ro: a fej billentése; jaw 0–1: nyitott száj; eye 0–1: nyitott szem; gl: torokfény
G.gromor=(dx,dy,sw,ro,jaw,eye,gl,t)=>{const x=G.x,k=D.K,hx=D.HINGE[0],hy=D.HINGE[1],j=D.JAW0+(1-D.JAW0)*F.cl(jaw,0,1.08),e=F.cl(eye,0,1);
 x.save();x.translate(D.NX+dx+sw*.35,D.NY+dy);x.scale(D.NK,D.NK);G.sp('gn',0,0);x.restore();
 x.save();x.translate(D.HX+dx+sw+hx*k,D.HY+dy+hy*k);if(ro)x.rotate(ro);x.scale(k,k);x.translate(-hx,-hy);
 x.save();x.translate(0,hy);x.scale(1,j);x.translate(0,-hy);G.sp('gj',0,0);x.restore();
 if(gl>0)G.glow(1,D.THROAT[0],hy+(D.THROAT[1]-hy)*j,170,190*j,gl*(.9+.1*Math.sin(t*23)));
 // a felső állkapocs kissé megemelkedik
 x.translate(0,-10*j);G.sp('gu',0,0);
 for(let i=0;i<4;i+=2){const X=D.EYES[i],Y=D.EYES[i+1];if(e<1){x.fillStyle='#2b2421';G.al(1);x.beginPath();x.ellipse(X,Y-20*e,20,18*(1-e)+1,i?-.35:.35,0,PI2);x.fill();x.strokeStyle='#120d0c';x.lineWidth=4;x.beginPath();x.moveTo(X-18,Y+(i?6:-6)+10*(1-e));x.lineTo(X+18,Y-(i?6:-6)+10*(1-e));G.al(1-e);x.stroke();G.al(1)}if(e>.05){G.glow(1,X,Y,62,46,.55*e);G.glow(0,X,Y,20,17,.5*e)}}
 x.restore()};
})(window);
