/* DrillUp – v6.13 főmenü: HD-2D / taktilis steampunk réteg a js/mm2.js fölött.
   • Kinézet (ui/screens/mainmenu.css): szálcsiszolt sárgaréz (#D4A359) keretek és szegecsek sötét bronz/acél lemezeken, rézcső-keretes logó,
     CORE QUEST tábla, oldalsó záróelemes FOLYTATÁS gomb, izzó magma-haladáscsík fúrógép-ikonnal, profil-jelvény,
     tiszta lábléc ([refresh] FRISSÍTÉS · VERZIÓ · MEGOSZTÁS; elérhető frissítésnél pulzáló keret és jelzőpötty).
   • Háttér-részecskék előre lefoglalt Float32Array-ben (por, parázs, gőz, szikra) – a rajzban nincs foglalás:
     a színek előre elkészült szövegek, az átlátszóság globalAlpha. Függő bányalámpák meleg fénye a háttér egyszeri rétegében.
   Adatok: THEMEDATA.HMM. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('mmhd');
const T=()=>W.THEMEDATA&&W.THEMEDATA.HMM;
const cl=(v,a,b)=>v<a?a:v>b?b:v;
const F=10;// mezők: fajta (-1 = üres), x, y, vx, vy, r, a, eltelt, élettartam, fázis
const K_DUST=0,K_EMB=1,K_SPK=2,K_STM=3;
const P={buf:null,n:0,nd:0,ne:0,ns:0,s0:0,si:0,emb:null,spk:null,stm:null,dust:'rgb(210,190,165)'};

const MMHD={
 /* a haladási csík fúrógép-ikonjának helye (%) – a sáv két végén sem lóg ki */
 pos(core){const v=+core;return cl(Number.isFinite(v)?v:0,0,100)},
 /* előre lefoglalt részecske-tár (méretváltáskor egyszer) */
 seed(cw,ch,dp,hi){const t=T();if(!t)return;const nd=hi?t.DUST:t.DUST_LOW,ne=hi?t.EMBER:t.EMBER_LOW,ns=hi?t.STEAM:t.STEAM_LOW,n=nd+ne+ns+t.SPARK;
  if(!P.buf||P.buf.length<n*F)P.buf=new Float32Array(n*F);P.n=n;P.nd=nd;P.ne=ne;P.ns=ns;P.s0=nd+ne+ns;P.si=0;const b=P.buf;
  for(let i=0;i<n;i++)b[i*F]=-1;
  for(let i=0;i<nd;i++){const o=i*F;b[o]=K_DUST;b[o+1]=Math.random()*cw;b[o+2]=Math.random()*ch;b[o+3]=(Math.random()-.5)*6*dp;b[o+4]=-(2+Math.random()*6)*dp;b[o+5]=(.6+Math.random()*1.6)*dp;b[o+6]=.15+Math.random()*.35;b[o+9]=Math.random()*6.28}
  for(let i=nd;i<nd+ne;i++)MMHD.ember(i,cw,ch,dp,true);
  for(let i=nd+ne;i<P.s0;i++)MMHD.steam(i,cw,ch,dp,true);
  if(!P.emb){const q=t.EMB_TONES;P.emb=[];P.spk=[];for(let j=0;j<q;j++){const k=j/(q-1);P.emb.push('rgb(255,'+(150+80*k|0)+',60)');P.spk.push('rgb(255,'+(190+60*k|0)+',90)')}}},
 ember(i,cw,ch,dp,init){const b=P.buf,o=i*F;b[o]=K_EMB;b[o+1]=(Math.random()<.5?Math.random()*.3:.7+Math.random()*.3)*cw;b[o+2]=init?ch*(.4+Math.random()*.6):ch*(.8+Math.random()*.25);
  b[o+3]=(Math.random()-.5)*14*dp;b[o+4]=-(14+Math.random()*30)*dp;b[o+5]=(.8+Math.random()*1.6)*dp;b[o+7]=0;b[o+8]=2.5+Math.random()*4;b[o+9]=Math.random()*6.28},
 // lassan felszálló gőzfoszlány a kép alsó harmadából
 steam(i,cw,ch,dp,init){const t=T(),b=P.buf,o=i*F;b[o]=K_STM;b[o+1]=Math.random()*cw;b[o+2]=init?ch*(.3+Math.random()*.7):ch*(.85+Math.random()*.2);
  b[o+3]=(Math.random()-.5)*6*dp;b[o+4]=-(t.STEAM_V[0]+Math.random()*(t.STEAM_V[1]-t.STEAM_V[0]))*dp;b[o+5]=(t.STEAM_R[0]+Math.random()*(t.STEAM_R[1]-t.STEAM_R[0]))*dp;
  b[o+7]=init?Math.random()*t.STEAM_LIFE[0]:0;b[o+8]=t.STEAM_LIFE[0]+Math.random()*(t.STEAM_LIFE[1]-t.STEAM_LIFE[0]);b[o+9]=Math.random()*6.28},
 // szikra a fúrófejnél: körkörösen újrahasznosított helyek
 spark(x0,y0,dp){if(!P.buf)return;const b=P.buf,i=P.s0+P.si,o=i*F;P.si=(P.si+1)%(P.n-P.s0);const a=-Math.PI*(.15+Math.random()*.75),s=(60+Math.random()*160)*dp;
  b[o]=K_SPK;b[o+1]=x0;b[o+2]=y0;b[o+3]=Math.cos(a)*s*(Math.random()<.3?-.4:1);b[o+4]=Math.sin(a)*(60+Math.random()*150)*dp;b[o+5]=(.7+Math.random()*1.1)*dp;b[o+7]=0;b[o+8]=.35+Math.random()*.5},
 // gőz-folt (egyszer készül)
 spr:null,
 sprite(){if(MMHD.spr)return MMHD.spr;if(typeof document==='undefined'||!document.createElement)return null;const s=document.createElement('canvas');s.width=s.height=64;const c=s.getContext('2d');if(!c)return null;
  const g=c.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(236,226,210,1)');g.addColorStop(.5,'rgba(220,206,186,.45)');g.addColorStop(1,'rgba(200,186,166,0)');c.fillStyle=g;c.fillRect(0,0,64,64);MMHD.spr=s;return s},
 /* képkockánként (a menü háttere, 'lighter' keverésben): mozgatás és rajz, foglalás nélkül */
 draw(x,cw,ch,dp,t,dt,tip,hi){const b=P.buf,tt=T();if(!b||!tt||!(dt>=0))return;const ga=x.globalAlpha,sp=MMHD.sprite();
  if(tip&&Math.random()<(hi?.9:.35)){MMHD.spark(tip[0]*dp,tip[1]*dp,dp);MMHD.spark(tip[0]*dp,tip[1]*dp,dp)}
  const q=tt.EMB_TONES-1;
  for(let i=0;i<P.n;i++){const o=i*F,k0=b[o];if(k0<0)continue;
   if(k0===K_DUST){b[o+1]+=(b[o+3]+Math.sin(t*.7+b[o+9])*4*dp)*dt;b[o+2]+=b[o+4]*dt;if(b[o+2]<-10){b[o+2]=ch+10;b[o+1]=Math.random()*cw}
    x.globalAlpha=b[o+6]*(.6+.4*Math.sin(t*2+b[o+9]));x.fillStyle=P.dust;const r=b[o+5];x.fillRect(b[o+1]-r,b[o+2]-r,r*2,r*2)}
   else if(k0===K_EMB){b[o+7]+=dt;b[o+1]+=(b[o+3]+Math.sin(t*2.2+b[o+9])*10*dp)*dt;b[o+2]+=b[o+4]*dt;const k=1-b[o+7]/b[o+8];if(k<=0||b[o+2]<-10){MMHD.ember(i,cw,ch,dp,false);continue}
    x.globalAlpha=cl(k*(.6+.4*Math.sin(t*13+b[o+9])),0,1);x.fillStyle=P.emb[Math.round(k*q)];x.beginPath();x.arc(b[o+1],b[o+2],b[o+5],0,6.283);x.fill()}
   else if(k0===K_STM){b[o+7]+=dt;b[o+1]+=(b[o+3]+Math.sin(t*.5+b[o+9])*5*dp)*dt;b[o+2]+=b[o+4]*dt;const u=b[o+7]/b[o+8];if(u>=1){MMHD.steam(i,cw,ch,dp,false);continue}
    if(sp){const r=b[o+5]*(.7+u*.8);x.globalAlpha=tt.STEAM_A*Math.sin(u*Math.PI);x.drawImage(sp,b[o+1]-r,b[o+2]-r,r*2,r*2)}}
   else{b[o+7]+=dt;b[o+4]+=260*dp*dt;b[o+1]+=b[o+3]*dt;b[o+2]+=b[o+4]*dt;const k=1-b[o+7]/b[o+8];if(k<=0){b[o]=-1;continue}
    x.globalAlpha=k;x.strokeStyle=P.spk[Math.round(k*q)];x.lineWidth=b[o+5];x.beginPath();x.moveTo(b[o+1],b[o+2]);x.lineTo(b[o+1]-b[o+3]*.025,b[o+2]-b[o+4]*.025);x.stroke()}}
  x.globalAlpha=ga},
 /* függő bányalámpák meleg fénye – a háttér egyszer rajzolt izzás-rétegébe (js/mm2.js build) */
 lamps(gx,W2,H2,side){const t=T();if(!t||!gx)return;for(let i=0;i<t.LAMP.length;i++){const l=t.LAMP[i],cx=W2*l[0],cy=H2*l[1],r=side*l[2]*1.6,g=gx.createRadialGradient(cx,cy,0,cx,cy,r);
   g.addColorStop(0,'rgba('+t.LAMP_RGB+','+t.LAMP_A+')');g.addColorStop(.35,'rgba('+t.LAMP_RGB+','+(t.LAMP_A*.35)+')');g.addColorStop(1,'rgba('+t.LAMP_RGB+',0)');gx.fillStyle=g;gx.fillRect(cx-r,cy-r,r*2,r*2);
   gx.fillStyle='rgba(255,236,190,.9)';gx.beginPath();gx.arc(cx,cy,side*.012,0,6.283);gx.fill()}},
 count(){return P.n},
 alive(){let n=0;if(P.buf)for(let i=0;i<P.n;i++)if(P.buf[i*F]>=0)n++;return n}
};

W.MMHD=MMHD;
})(typeof window!=='undefined'?window:globalThis);
