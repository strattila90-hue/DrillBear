/* DrillBear™ – átvezetők: a vezetőfülke Maxszal és Linával (v7.85). A fülke, a pult és a két alak közös minden jelenetben; az ablakon át látszó képet a jelenet adja. */
(function(W){
'use strict';
const G=W.FSTG,F=W.FTL,D=W.SCENES,B=D.CAB,PI2=Math.PI*2,h=F.h;
const XF=[[1,0,1,0],[-1,0,1,0],[-1,1,1,0],[1,0,-1,0],[1,0,-1,1],[-1,0,-1,0],[-1,1,-1,0],[-1,0,-1,1],[-1,1,-1,1]];// a kép és tükörképei körben: [x irány, eltolás, y irány, eltolás]
const BK={};// kész arcok
const E=W.EPS={A:{},say:0,/* ki beszél most: 0 senki, 1 Max, 2 Lina */
 // szemhéj és száj állása: 0, ½ vagy 1. Pislogás 2–5 mp-enként; beszédkor szótagonként (~4/mp) nyílik és csukódik, átmenettel.
 lid(t,sd){const q=(t+sd*1.37)/3.3,k=Math.floor(q),f=(q-k)*3.3-1.9*h(k+sd*13);return f<=0||f>=.17?0:f<.035||f>.135?.5:1},
 lip(t,sd,who){if(E.say!==who)return 0;const q=t*4.1,k=Math.floor(q),v=h(k*1.7+sd)>.26?Math.sin((q-k)*Math.PI)*(.62+.38*h(k+sd*5)):0;return v>.72?1:v>.34?.5:0},
 // az alak kész képe: a szem és a száj foltja előre rá van illesztve, így az arc nem remeg és nincs látható szél. p: a foltok neve, l, m: 0, ½, 1
 bake(n,p,l,m){const b=D.AT[n]?'':'_',key=n+b+l+m;let c=BK[key];if(c)return c;const a=E.at(n),i=G.I[a[0]];if(!i)return null;c=BK[key]=document.createElement('canvas');c.width=a[3];c.height=a[4];const x=c.getContext('2d');x.imageSmoothingEnabled=false;x.drawImage(i,a[1],a[2],a[3],a[4],0,0,a[3],a[4]);for(let k=0;k<2;k++){const q=E.at(p+(k?'s':'b')),v=k?m:l;if(q&&v){x.globalAlpha=v;x.drawImage(i,q[1],q[2],q[3],q[4],q[5],q[6],q[3],q[4])}}return c},
 // alak rajza: n kép, p foltok, bal felső sarok, nagyítás, tükrözés, dőlés a talpa körül; op: a képen nyitva van a száj (az s folt a csukott)
 man(n,p,X,Y,z,fl,t,sd,who,ro,op){const a=E.at(n),m=E.lip(t,sd,who),c=E.bake(n,p,E.lid(t,sd),op?1-m:m),x=G.x;if(!c)return;const o=x.imageSmoothingEnabled;x.save();x.translate(X+a[3]*z/2,Y+a[4]*z);if(ro)x.rotate(ro);x.scale(fl?-z:z,z);x.imageSmoothingEnabled=true;x.drawImage(c,-a[3]/2,-a[4]);x.imageSmoothingEnabled=o;x.restore()},
 at:n=>D.AT[n]||D.PT[n],
 // rajzkészlet egy eleme: bal felső sarok, nagyítás, tükrözés, dőlés a közepe körül
 sp(n,x,y,z,fl,ro){const a=E.at(n),i=G.I[a[0]],q=G.x;if(!i)return;z=z||1;const o=q.imageSmoothingEnabled;q.save();q.translate(x+a[3]*z/2,y+a[4]*z/2);if(ro)q.rotate(ro);q.scale(fl?-z:z,z);q.imageSmoothingEnabled=true;q.drawImage(i,a[1],a[2],a[3],a[4],-a[3]/2,-a[4]/2,a[3],a[4]);q.imageSmoothingEnabled=o;q.restore()},
 // színes félhomály a jelenet egészén (szorzó mód)
 tint(c,a){const x=G.x;x.save();G.scr();x.globalCompositeOperation='multiply';G.al(a);x.fillStyle=c;x.fillRect(0,0,G.w,G.h);x.restore();x.globalAlpha=1;x.globalCompositeOperation='source-over'},
 // festett háttér; széles vagy magas kijelzőn a szélén túl a tükörképe folytatódik
 bg(n){const i=G.I[n],x=G.x,w=i?i.width:0,H=i?i.height:0;x.fillStyle='#070506';x.fillRect(-1500,-1500,4200,4400);if(!i)return;const o=x.imageSmoothingEnabled;x.imageSmoothingEnabled=true;for(const k of XF){x.save();x.translate(k[0]<0?k[1]*2*w:0,k[2]<0?k[3]*2*H:0);x.scale(k[0],k[2]);x.drawImage(i,0,0);x.restore()}x.imageSmoothingEnabled=o},
 // hullámzó felület: a festmény y0–y1 sávja soronként tolódik el
 wave(n,y0,y1,st,am,t){const i=G.I[n],x=G.x;if(!i)return;for(let y=y0;y<y1;y+=st){const k=am*Math.min(1,(y-y0)/60);x.drawImage(i,0,y,i.width,st,(Math.sin(y*.11+t*2.6)+Math.sin(y*.047-t*1.6))*k,y,i.width,st)}},
 // lágy árnyék a talajon
 sh(X,Y,r,a){const x=G.x;x.fillStyle='#1a0c06';for(let k=0;k<4;k++){G.al(a*.4);x.beginPath();x.ellipse(X,Y,r*(1-k*.17),r*.2*(1-k*.17),0,0,PI2);x.fill()}x.globalAlpha=1},
 wide(){return F.ss(G.w/G.h,.72,1.45)},
 cam(id,t,sh){G.view(D.CAM[id],t,sh||0,0)},
 /* o: win(t) az ablak képe, tone/ta félhomály, key [fényfajta, erő] az ablak fénye, red vészfény 0–1, m/l kép neve, scr(x,y,w,h,t) a képernyő, sh rázás, fl súlytalanság */
 cabin(t,o){const x=G.x,w=B.WIN,s=B.SCR,z=B.Z,fl=o.fl||0;E.cam('cab',t,o.sh||0);E.bg('cb');
  x.save();x.beginPath();x.arc(w[0],w[1],w[2],0,PI2);x.clip();o.win(t);x.restore();const c=G.I.cb;if(c)x.drawImage(c,200,40,430,430,200,40,430,430);
  G.glow(o.key[0],w[0],w[1],400,400,o.key[1]*.42);
  x.save();x.beginPath();x.rect(-900,-900,2700,900+B.Y);x.clip();
  for(let k=0;k<2;k++){const n=k?o.l:o.m,br=Math.sin(t*1.7+k*1.9)*1.4,up=fl*(13+5*Math.sin(t*1.1+k*2)),X=B.SEAT[k]-113*z+(k?-6:6),Y=B.Y-246*z+br-up;
   for(let q=0;q<4;q++){x.fillStyle='rgba(6,3,2,.16)';x.beginPath();x.ellipse(B.SEAT[k],B.Y-120,150-q*13,196-q*15,0,0,PI2);x.fill()}
   E.man(n,k?'l':'max',X,Y,z,k,t,k+1,k+1);G.glow(o.key[0],B.SEAT[k]+(k?-44:44),B.Y-250-up,90,120,o.key[1]*.4)}
  x.restore();
  x.save();x.beginPath();x.rect(s[0],s[1],s[2],s[3]);x.clip();o.scr(s[0],s[1],s[2],s[3],t);x.restore();
  E.tint(o.tone,o.ta);E.cam('cab',t,o.sh||0);G.glow(o.key[0],w[0],w[1],250,250,o.key[1]*.4);G.glow(1,416,s[1]+80,220,130,.24);
  for(let i=0;i<B.LAMP.length;i++)G.glow(1,B.LAMP[i][0],B.LAMP[i][1],i>3?120:46,i>3?120:46,.34+.12*F.n1(t*(i>3?11:3)+i*7));
  if(o.red>0){G.fill('#ff1c0c',.17*o.red);E.cam('cab',t,o.sh||0);G.glow(2,415,90,300,240,.5*o.red)}},
 // mélység a képernyőn: csak szám és mértékegység, minden nyelven ugyanaz
 depth(x0,y0,w,h,t,txt,c){const x=G.x;x.fillStyle='#07100d';x.fillRect(x0,y0,w,h);x.strokeStyle=c;G.al(.2);x.lineWidth=1.5;x.beginPath();for(let i=1;i<6;i++){x.moveTo(x0,y0+h*i/6);x.lineTo(x0+w,y0+h*i/6)}x.stroke();x.globalAlpha=1;
  x.beginPath();for(let i=0;i<=40;i++){const u=i/40;x.lineTo(x0+w*u,y0+h*.76+Math.sin(u*19-t*4)*7*Math.sin(u*9+t))}x.stroke();x.fillStyle=c;x.font='700 38px "JetBrains Mono",ui-monospace,monospace';x.textAlign='center';x.textBaseline='middle';x.direction='ltr';x.fillText(txt,x0+w/2,y0+h*.36,w-14)}
};
})(window);
