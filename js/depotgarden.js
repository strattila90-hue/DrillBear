/* DrillUp – a depó környezete: fák, bokrok és autóparkoló a telek körüli füvön. Adat: GARDENDATA (data/depotgarden.js).
   Az ültetés egyszer, betöltéskor készül (determinisztikus), hátulról előre rendezve; semmi nem mozog.
   Két réteg: 0 = a telek mögött (az épületek elé nem kerülhet), 1 = a telek előtt és a vágányok túloldalán.
   Canvas2D: GARDEN.draw() a mozdulatlan rétegben; Pixi: GARDEN.pixi() két konténer, amelyet képkockánként csak eltolni és méretezni kell (GARDEN.place). */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('depotgarden');
const D=W.GARDENDATA;if(!D)return;
const hs=i=>{const v=Math.sin(i*127.1+311.7)*43758.5453;return v-Math.floor(v)};
// szabad-e ide növényt tenni (tree: fa, különben bokor)
function free(x,y,tree){const p=tree?D.PAD_T:D.PAD_B,f=p+(tree?D.FRONT_T:D.FRONT_B);
 for(const k of D.KEEP)if(x>k[0]-p&&y>k[1]-p&&x<k[2]+f&&y<k[3]+f)return false;return true}
// egy növény: x, y, magasság, fajta (0 fenyő, 1 lombos fa, 2 bokor), réteg, árnyalat
function plant(){const o=[],A=D.AREA,C=D.CELL;let n=0;
 for(let y=A[1];y<A[3];y+=C)for(let x=A[0];x<A[2];x+=C){n+=7;const g=.5+.5*Math.sin(x*D.GROVE[0]+Math.sin(y*D.GROVE[1])*2)*Math.cos(y*D.GROVE[1]*.8),r=hs(n);
  const px=x+(.1+hs(n+1)*.8)*C,py=y+(.1+hs(n+2)*.8)*C,pt=D.TREE_P*(.35+1.1*g);let k=r<pt?(hs(n+3)<.45+.3*Math.sin(x*.07)?0:1):r<pt+D.BUSH_P?2:-1;
  if(k>=0&&k<2&&!free(px,py,true))k=2;if(k<0||(k===2&&!free(px,py,false)))continue;
  const H=k===2?D.BUSH_H:D.TREE_H;o.push([px,py,H[0]+hs(n+4)*(H[1]-H[0]),k,px>50||py>46?1:0,(hs(n+5)*D.TINT.length)|0])}
 for(const q of D.HAND)o.push([q[0],q[1],q[2],2,1,(hs(q[0]*9)*D.TINT.length)|0]);
 return o.sort((a,b)=>a[0]+a[1]-b[0]-b[1])}
// egy álló autó: orra a parkoló sávja (−y) felé; K = a dioráma rajzkészlete
function car(c,K,x,y,C){const L=D.CAR_L,w=D.CAR_W,q=K.quad;
 q(c,'rgba(0,0,0,.28)',x-.1,y-.1,0,x+w+.5,y-.1,0,x+w+.5,y+L+.3,0,x-.1,y+L+.3,0);
 K.box(c,x+.08,y+.1,.12,w-.16,L-.2,.3,[D.TYRE,D.TYRE,D.TYRE]);K.box(c,x,y,.38,w,L,.52,C);
 K.box(c,x+.14,y+1.15,.9,w-.28,1.95,.56,[D.GLASS[0],D.GLASS[1],C[2]]);
 for(let i=0;i<2;i++)K.discX(c,x+w+.02,y+.8+i*(L-1.6),.38,.38,12,0,0,D.TYRE);
 q(c,'#ffb0a0',x+.1,y+L+.01,.6,x+.4,y+L+.01,.6,x+.4,y+L+.01,.78,x+.1,y+L+.01,.78);q(c,'#ffb0a0',x+w-.4,y+L+.01,.6,x+w-.1,y+L+.01,.6,x+w-.1,y+L+.01,.78,x+w-.4,y+L+.01,.78)}
const G={P:plant(),free,car,sprites:0,
 stallX(i){return D.LOT[0]+.5+i*D.STALL[0]},
 // a parkoló (aszfalt, szegély, felfestés, autók)
 lot(c,K){const q=K.quad,l=D.LOT,e=D.EDGE_W,d=D.DRIVE,X=l[0]+l[2],Y=l[1]+l[3],s=D.STALL,R=(f,x0,y0,x1,y1)=>q(c,f,x0,y0,0,x1,y0,0,x1,y1,0,x0,y1,0);
  R(D.CURB,l[0]-e,l[1]-e,X+e,Y+e);R(D.LOT_C[0],l[0],l[1],X,Y);R(D.LOT_C[0],d[0],d[1],d[0]+d[2],l[1]);
  for(let i=0;i<90;i++){const x=l[0]+hs(i+40)*(l[2]-1.2),y=l[1]+hs(i+140)*(l[3]-.6);R(D.LOT_C[1+i%2],x,y,x+.3+hs(i+7)*.8,y+.2+hs(i+9)*.3)}
  const n=Math.floor((l[2]-1)/s[0]+1e-6);for(let i=0;i<=n;i++){const x=G.stallX(i);R(D.LINE,x-D.LANE_W/2,s[1],x+D.LANE_W/2,s[1]+s[2])}
  for(const a of D.CARS)car(c,K,G.stallX(a[0])+(s[0]-D.CAR_W)/2,s[1]+.5,D.CAR_C[a[1]])},
 bush(c,K,t,x,y,h){K.PJ.p(x,y,0);const X=K.PJ.X,Y=K.PJ.Y,r=h*K.PJ.s*.55,B=t.GRASS;c.fillStyle='rgba(0,0,0,.25)';c.beginPath();c.ellipse(X+r*.4,Y,r*1.5,r*.5,0,0,7);c.fill();
  c.fillStyle=B[2];c.beginPath();c.arc(X,Y-r*.7,r,0,7);c.arc(X+r*.9,Y-r*.5,r*.7,0,7);c.fill();c.fillStyle=B[1];c.beginPath();c.arc(X-r*.3,Y-r*1.1,r*.55,0,7);c.fill()},
 // Canvas2D: egy réteg; tree(c,x,y,i) a dioráma fája (i páros: fenyő)
 draw(c,t,K,tree,lay){if(lay)G.lot(c,K);for(const p of G.P){if(p[4]!==lay)continue;if(p[3]===2)G.bush(c,K,t,p[0],p[1],p[2]);else tree(c,p[0],p[1],p[3])}},
 // Pixi: két konténer (vissza: [hátsó, elülső]); tx: [fenyő, lombos fa, bokor] textúrák; mérték: 1 egység = 1 m a vetítésben
 pixi(P,tx){const o=[new P.Container(),new P.Container()];G.sprites=0;
  const cv=G.lotCanvas();if(cv){const m=D.LOT,b=new P.Sprite(P.Texture.from(cv));b.position.set(m[0]-1-(m[1]+m[3]+1),(m[0]-1+D.DRIVE[1]-1)*.5-2);b.scale.set(1/D.PPM,1/D.PPM);o[1].addChild(b)}
  for(const p of G.P){const q=tx[p[3]];if(!q)continue;const s=new P.Sprite(q),k=p[2]/Math.max(1,q.height);s.anchor.set(.5,p[3]===2?.92:.97);s.position.set(p[0]-p[1],(p[0]+p[1])*.5);s.scale.set(p[5]&1?-k:k,k);s.tint=D.TINT[p[5]];o[p[4]].addChild(s);G.sprites++}
  return o},
 lotCanvas(){if(!W.HDEP||!HDEP.bakeWith||typeof document==='undefined')return null;const m=D.LOT,S=D.PPM,x0=m[0]-1,y0=D.DRIVE[1]-1,x1=m[0]+m[2]+1,y1=m[1]+m[3]+1,c=document.createElement('canvas');
  c.width=Math.ceil((x1-x0+y1-y0)*S);c.height=Math.ceil(((x1-x0+y1-y0)*.5+2)*S);const g=c.getContext('2d');return g&&HDEP.bakeWith(g,S,(y1-x0)*S,(2-(x0+y0)*.5)*S,G.lot)?c:null},
 // képkockánként: a konténer a nézethez igazítva (nem foglal)
 place(k,s,ox,oy){k.position.set(ox,oy);k.scale.set(s,s)}
};
W.GARDEN=G;
})(typeof window!=='undefined'?window:globalThis);
