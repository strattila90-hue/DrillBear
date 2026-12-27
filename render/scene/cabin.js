/* DrillBear™ – átvezetők: a vezetőfülke Maxszal és Linával (v7.85). A fülke, a pult és a két alak közös minden jelenetben; az ablakon át látszó képet a jelenet adja. */
(function(W){
'use strict';
const G=W.FSTG,F=W.FTL,D=W.SCENES,B=D.CAB,PI2=Math.PI*2,h=F.h;
const E=W.EPS={A:{},say:0,/* ki beszél most: 0 senki, 1 Max, 2 Lina */
 // pislogás (2–5 mp-enként) és beszélő száj a fejre; n: b/s végű foltok neve, a fej képe x,y sarokkal, nagyítás, tükrözés
 face(n,base,x,y,z,fl,t,sd,who){const q=(t+sd*1.37)/3.3,k=Math.floor(q),f=(q-k)*3.3-1.9*h(k+sd*13);if(f>0&&f<.13)E.pt(n+'b',base,x,y,z,fl);if(E.say===who&&h(Math.floor(t*8.5)+sd)>.42)E.pt(n+'s',base,x,y,z,fl)},
 pt(n,base,x,y,z,fl){const a=D.AT[n],b=D.AT[base];if(a)E.sp(n,x+(fl?b[3]-a[5]-a[3]:a[5])*z,y+a[6]*z,z,fl)},
 // rajzkészlet egy eleme: bal felső sarok, nagyítás, tükrözés, dőlés a közepe körül
 sp(n,x,y,z,fl,ro){const a=D.AT[n],i=G.I[a[0]],q=G.x;if(!i)return;z=z||1;const o=q.imageSmoothingEnabled;q.save();q.translate(x+a[3]*z/2,y+a[4]*z/2);if(ro)q.rotate(ro);q.scale(fl?-z:z,z);q.imageSmoothingEnabled=true;q.drawImage(i,a[1],a[2],a[3],a[4],-a[3]/2,-a[4]/2,a[3],a[4]);q.imageSmoothingEnabled=o;q.restore()},
 // színes félhomály a jelenet egészén (szorzó mód)
 tint(c,a){const x=G.x;x.save();G.scr();x.globalCompositeOperation='multiply';G.al(a);x.fillStyle=c;x.fillRect(0,0,G.w,G.h);x.restore();x.globalAlpha=1;x.globalCompositeOperation='source-over'},
 wide(){return F.ss(G.w/G.h,.72,1.45)},
 cam(id,t,sh){G.view(D.CAM[id],t,sh||0,0)},
 /* o: win(t) az ablak képe, tone/ta félhomály, key [fényfajta, erő] az ablak fénye, red vészfény 0–1, m/l kép neve, scr(x,y,w,h,t) a képernyő, g műszerállás 0–1, sh rázás, fl súlytalanság */
 cabin(t,o){const x=G.x,wd=E.wide(),sp=F.lerp(B.SEP[0],B.SEP[1],wd),w=B.WIN,sh=o.sh||0,fl=o.fl||0;E.cam('cab',t,sh);
  x.fillStyle='#0b0a0b';x.fillRect(-1500,-900,4000,3000);x.save();x.beginPath();x.arc(w[0],w[1],w[2],0,PI2);x.clip();o.win(t);x.restore();
  x.save();x.translate(-1000,0);E.sp('cab',0,0);x.restore();x.save();x.translate(1000,0);E.sp('cab',0,0);x.restore();E.sp('cab',0,0);
  G.glow(o.key[0],w[0],w[1],330,330,o.key[1]*.5);
  for(let k=0;k<2;k++){const X=500+(k?sp:-sp),br=Math.sin(t*1.7+k*1.9)*1.2,up=fl*(13+5*Math.sin(t*1.1+k*2)),nod=E.say===k+1?1.2*Math.sin(t*6.5):0;E.sp('seat',X-95,B.Y-44);x.fillStyle='rgba(0,0,0,.28)';x.beginPath();x.ellipse(X+(k?-6:6),B.Y+140,84,120,0,0,PI2);x.fill();
   E.sp(k?o.l:o.m,X-113+(k?-6:6),B.Y+br-up+nod,1,k);E.face(k?'l':'max',k?o.l:o.m,X-113+(k?-6:6),B.Y+br-up+nod,1,k,t,k+1,k+1)
   // az ablak fénye a fejek belső oldalán
   ;G.glow(o.key[0],X+(k?-34:34),B.Y+48-up,70,90,o.key[1]*.42)}
  for(let k=-1;k<2;k++)E.sp('con',k*1000,B.CON);
  const s=B.SCR;x.save();x.beginPath();x.rect(s[0],s[1],s[2],s[3]);x.clip();o.scr(s[0],s[1],s[2],s[3],t);x.restore();
  for(let i=0;i<B.GA.length;i++){const g=B.GA[i],a=2.62+4.19*F.cl(o.g*(.75+.4*F.h(i+3))+.025*F.n1(t*9+i*7),0,1);x.strokeStyle='#8a1f14';x.lineWidth=3;x.beginPath();x.moveTo(g[0]-Math.cos(a)*6,g[1]-Math.sin(a)*6);x.lineTo(g[0]+Math.cos(a)*g[2]*.78,g[1]+Math.sin(a)*g[2]*.78);x.stroke();x.fillStyle='#1c1512';x.beginPath();x.arc(g[0],g[1],4,0,PI2);x.fill()}
  E.tint(o.tone,o.ta);E.cam('cab',t,sh);G.glow(o.key[0],w[0],w[1],210,210,o.key[1]*.55);G.glow(1,500,s[1]+60,210,110,.22);
  if(o.red>0){G.fill('#ff1c0c',.17*o.red);E.cam('cab',t,sh);G.glow(2,500,120,240,200,.5*o.red)}
  for(let i=0;i<B.GA.length;i++)G.glow(1,B.GA[i][0],B.GA[i][1],58,58,.16)},
 // mélység a képernyőn: csak szám és mértékegység, minden nyelven ugyanaz
 depth(x0,y0,w,h,t,txt,c){const x=G.x;x.fillStyle='#07100d';x.fillRect(x0,y0,w,h);x.strokeStyle=c;G.al(.2);x.lineWidth=1.5;x.beginPath();for(let i=1;i<6;i++){x.moveTo(x0,y0+h*i/6);x.lineTo(x0+w,y0+h*i/6)}x.stroke();x.globalAlpha=1;
  x.beginPath();for(let i=0;i<=40;i++){const u=i/40;x.lineTo(x0+w*u,y0+h*.76+Math.sin(u*19-t*4)*7*Math.sin(u*9+t))}x.stroke();x.fillStyle=c;x.font='700 38px "JetBrains Mono",ui-monospace,monospace';x.textAlign='center';x.textBaseline='middle';x.direction='ltr';x.fillText(txt,x0+w/2,y0+h*.36,w-14)}
};
})(window);
