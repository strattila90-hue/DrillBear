/* DrillBear – a főmenü gépe a szem előtt: a térbeli modell felülnézete (assets/menu/mach.webp), forgó fejjel (bit.webp) és világító lámpákkal (v8.46).
   Csak rajzol. A képek: tools/menu_mach.js, menu_key.py, menu_mach.py; helyek, lámpák: data/mmdrill.js (MACH, JOINT, LAMPS). Képkockánként nincs foglalás: a fények előre készült foltok. */
(function(W){'use strict';
const D=W.MMDDATA;if(!D||!D.MACH)return;
const A=D.MACH,J=D.JOINT,T2=Math.PI*2,IM={},GL=new Map(),cl=(v,a,b)=>v<a?a:v>b?b:v,fin=v=>Number.isFinite(v)?v:0;
const img=k=>{let i=IM[k];if(!i&&typeof Image!=='undefined'){i=IM[k]=new Image();i.src='assets/menu/'+k+'.webp'}return i&&i.complete&&i.naturalWidth?i:null};
// fényfolt: fehér mag, színes udvar; a mag a folt sugarának 1/5-e
const glow=c=>{let s=GL.get(c);if(s)return s;s=document.createElement('canvas');s.width=s.height=96;const x=s.getContext('2d');if(!x)return null;const g=x.createRadialGradient(48,48,0,48,48,48);g.addColorStop(0,'rgba(255,250,235,1)');g.addColorStop(.13,'rgba('+c+',1)');g.addColorStop(.22,'rgba('+c+',.55)');g.addColorStop(.5,'rgba('+c+',.16)');g.addColorStop(1,'rgba('+c+',0)');x.fillStyle=g;x.fillRect(0,0,96,96);GL.set(c,s);return s};
const MM={H:A.IL/A.PPD+J.S,W:A.IW/A.PPD,
 warm(){img('mach');img('bit')},
 // a lámpa fényereje (0…1) a t időpontban
 lum(L,t,calm){return calm||!L[4]?1:1-L[5]*(.5-.5*Math.cos(fin(t)*T2/L[4]))},
 // a fej kockája és az átmenet a következőbe a forgás szögéből: o = [kocka, arány]
 bit(ph,o){const q=T2/A.FLUTES,u=(((fin(ph)%q)+q)%q)/q*A.N;o[0]=Math.min(A.N-1,u|0);o[1]=u-(u|0);return o},o:[0,0],
 // s: képpont/d; az origó a kép bal felső sarka; ex: ennyivel tolták előre a hengerek az elülső törzset (d)
 draw(x,w,h,s,ph,heat,t,calm,ex){x.setTransform(1,0,0,1,0,0);x.globalAlpha=1;x.globalCompositeOperation='source-over';x.clearRect(0,0,w,h);const b=img('mach'),f=img('bit');if(!b)return;const k=s/A.PPD,W1=A.IW*k,e=cl(fin(ex),0,J.S)*s,jy=J.CUT*k;
  if(e>.5){x.drawImage(b,0,0,A.IW,J.CUT,0,0,W1,jy);/* a kinyúló rudak: a csukló egyetlen képsora megnyújtva */x.drawImage(b,0,J.CUT-1,A.IW,1,0,jy-1,W1,e+2);x.drawImage(b,0,J.CUT,A.IW,A.IL-J.CUT,0,jy+e,W1,(A.IL-J.CUT)*k)}else x.drawImage(b,0,0,A.IW,A.IL,0,0,W1,A.IL*k);
  if(f){const o=MM.bit(ph,MM.o),j=(o[0]+1)%A.N,y=A.CUT*k+e,bh=(A.IL-A.CUT)*k;x.drawImage(f,o[0]*A.BW,0,A.BW,A.BH,0,y,W1,bh);if(o[1]>.02){x.globalAlpha=o[1];x.drawImage(f,j*A.BW,0,A.BW,A.BH,0,y,W1,bh);x.globalAlpha=1}}
  // a hegy izzása: csak a gép képpontjain
  const tip=(D.CONE.Y+D.CONE.H-A.Y)*s+e,g=glow('255,110,24'),r=(8+32*cl(fin(heat),0,1))*s;if(g){x.globalCompositeOperation='source-atop';x.globalAlpha=.25+.75*cl(fin(heat),0,1);x.drawImage(g,W1/2-r,tip-r,r*2,r*2)}
  x.globalCompositeOperation='lighter';const X=W1/2,Y=-A.Y*s;
  for(let i=0;i<D.LAMPS.length;i++){const L=D.LAMPS[i],q=glow(L[3]),R=L[2]*5*s;if(!q)continue;x.globalAlpha=MM.lum(L,t,calm);x.drawImage(q,X+L[0]*s-R,Y+L[1]*s+(L[1]>D.KEY.HIT[0]?e:0)-R,R*2,R*2)}
  x.globalAlpha=1;x.globalCompositeOperation='source-over'}
};
W.MMMACH=MM;
})(typeof window!=='undefined'?window:globalThis);
