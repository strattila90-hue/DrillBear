/* DrillBear™ – vége főcím (v8.00): az elsötétült kép után felfelé gördülő felirat a játék logójával; a végén a „Vége” középen megáll.
   Tartalom és méretek: data/credits.js. A szöveget a vászon-fordító (js/i18n.js) írja a választott nyelven. */
(function(W){
'use strict';
const F=W.FTL,G=W.FSTG,A=W.FSC,C=W.CREDD,LD=W.LOGODATA,R=C.LIST,n=R.length;
// elrendezés: soronként hely és betűméret; csak a képernyő méretének változásakor számol újra
let kw=0,kh=0,z=1,all=0,g=null,m0=null,m1=null;const Y=new Float32Array(n),FO=new Array(n);
const wide=(x,s)=>{const w=+x.measureText(s).width;return w>0&&isFinite(w)?w:0};
// a „measureText” is fordított szöveget mér (js/i18n.js); ha egy sor nem fér ki, a betűje kisebb
const layout=()=>{const x=G.x,w=G.w,v=G.h;kw=w;kh=v;z=Math.min(w*1.15,v)/C.BASE;let y=0;const half=w/2-(C.COL+C.PAD)*z;
 for(let i=0;i<n;i++){const r=R[i],k=r[0];Y[i]=y;FO[i]='';if(k==='logo'){y+=Math.min(C.LOGO*z,w*.86)*LD.VIEW[3]/LD.VIEW[2]+48*z;continue}if(k==='gap'){y+=r[1]*z;continue}if(k==='line'){y+=40*z;continue}
  const s=C.ST[k];let p=s[1]*z,o=1;x.font=s[0]+' '+p+'px '+C.FONT[s[3]];if(r.length>2)o=Math.min(1,half/Math.max(1,wide(x,r[1]),wide(x,r[2])));else o=Math.min(1,(w-2*C.PAD*z)/Math.max(1,wide(x,r[1])));FO[i]=s[0]+' '+(p*o).toFixed(2)+'px '+C.FONT[s[3]];y+=s[4]*z}
 all=y;const L=C.LINE/2*z;g=x.createLinearGradient(w/2-L,0,w/2+L,0);g.addColorStop(0,'rgba('+C.GOLD+',0)');g.addColorStop(.5,'rgb('+C.GOLD+')');g.addColorStop(1,'rgba('+C.GOLD+',0)');
 m0=x.createLinearGradient(0,0,0,v*C.TOP);m0.addColorStop(0,C.BG);m0.addColorStop(1,'rgba(5,3,3,0)');m1=x.createLinearGradient(0,v,0,v*(1-C.TOP));m1.addColorStop(0,C.BG);m1.addColorStop(1,'rgba(5,3,3,0)')};
const logo=(y)=>{const x=G.x,v=LD.VIEW,c=LD.CONE,w=Math.min(C.LOGO*z,G.w*.86),k=w/v[2],X=(G.w-w)/2,H=w*v[3]/v[2],I=G.I;for(let i=0;i<4;i++){const q=I[i===0?'lj':i===1?'lr':i===2?'lf':'lp'];if(q)x.drawImage(q,X,y,w,H)}if(I.lc){const q=I.lc,f=q.width/LD.FRAMES,j=Math.floor(G.t*9)%LD.FRAMES;x.drawImage(q,(G.calm?0:j)*f,0,f,q.height,X+(c[0]-v[0])*k,y+(c[1]-v[1])*k,c[2]*k,c[3]*k)}};
A.credits=(t,d)=>{const x=G.x,w=G.w,v=G.h;G.scr();x.fillStyle=C.BG;x.fillRect(0,0,w,v);if(kw!==w||kh!==v||!g)layout();
 G.glow(3,w/2,v*1.08,w*.5,v*.42,.22+.03*Math.sin(t*1.4));G.glow(1,w/2,-v*.1,w*.5,v*.4,.1);G.dust(40,0,0,w,v,t,1.6,.35,9);
 // egyenletes gördülés: az utolsó sor (Vége) a kép közepén áll meg
 const run=Math.max(1,(d||35)-C.HOLD),u=Math.min(1,t/run),e=u<.94?u/.97:1-Math.pow(1-u,2)/(.06*2*.97),y0=v+(v*.5-Y[n-1]-v)*Math.min(1,e);
 x.textBaseline='alphabetic';x.direction='ltr';for(let i=0;i<n;i++){const r=R[i],k=r[0],y=y0+Y[i];if(k==='gap'||y<-240*z||y>v+60*z)continue;if(k==='logo'){logo(y);continue}if(k==='line'){x.fillStyle=g;x.fillRect(w/2-C.LINE/2*z,y,C.LINE*z,1.6*z);continue}
  const s=C.ST[k];x.font=FO[i];x.fillStyle=s[2];if(r.length>2){const q=W.I18N&&I18N.rtl?-1:1;x.textAlign=q>0?'right':'left';x.fillText(r[1],w/2-q*C.COL*z,y);x.textAlign=q>0?'left':'right';x.fillStyle=C.SUB;x.fillText(r[2],w/2+q*C.COL*z,y)}else{x.textAlign='center';x.fillText(r[1],w/2,y)}}
 x.textAlign='start';x.fillStyle=m0;x.fillRect(0,0,w,v*C.TOP);x.fillStyle=m1;x.fillRect(0,v*(1-C.TOP),w,v*C.TOP);G.fill('#000',F.ss(t,(d||35)-C.FADE,(d||35)-.1))};
G.fr.push(()=>{kw=kh=0;g=m0=m1=null});
})(window);
