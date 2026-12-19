/* DrillUp – v6.13 főmenü: HD-2D / taktilis steampunk réteg a js/mm2.js fölött.
   • MMHD.CSS: szálcsiszolt sárgaréz (#D4A359) keretek és szegecsek sötét bronz/acél lemezeken, rézcső-keretes logó,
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

/* ---------- stílus (a #mm.v3 elemeire; a js/mm2.js alap-stílusa után töltődik) ---------- */
const RV='radial-gradient(circle at X Y,#fbe6ae 0 calc(var(--u)*.42),#6a4414 calc(var(--u)*.6),transparent calc(var(--u)*.8))';
const rivets=(d)=>[['calc(var(--u)*'+d+')','calc(var(--u)*'+d+')'],['calc(100% - var(--u)*'+d+')','calc(var(--u)*'+d+')'],['calc(var(--u)*'+d+')','calc(100% - var(--u)*'+d+')'],['calc(100% - var(--u)*'+d+')','calc(100% - var(--u)*'+d+')']].map(p=>RV.replace('X',p[0]).replace('Y',p[1])).join(',');
MMHD.CSS=`
/* v6.13 HD-2D főmenü: sötét bronz/acél lemezek, szálcsiszolt sárgaréz keret és szegecsek */
#mm.v3 .m3 .st,#mm.v3 button.st{background:${rivets(2.1)},
  repeating-linear-gradient(90deg,rgba(255,236,200,.03) 0 1px,transparent 1px 3px,rgba(0,0,0,.06) 3px 4px),
  linear-gradient(180deg,rgba(66,54,42,.95),rgba(38,31,25,.96) 48%,rgba(23,18,14,.97));
 border:1px solid #D4A359!important;box-shadow:inset 0 1px 0 rgba(255,228,170,.22),inset 0 -2px 0 rgba(0,0,0,.55),inset 0 0 0 calc(var(--u)*.45) rgba(20,14,8,.85),inset 0 0 0 calc(var(--u)*.6) rgba(212,163,89,.32),0 calc(var(--u)*1) calc(var(--u)*3) rgba(0,0,0,.7)}
#mm.v3 .m3b svg,#mm.v3 .m3e svg{filter:drop-shadow(0 0 calc(var(--u)*1.4) rgba(255,170,60,.55))}
#mm.v3 .m3b span{color:#f6ead2}
/* fejléc: sárgaréz gyűrűs radar, plakett, profil-jelvény (az egész bal blokk megérinthető {i:arr} profil) */
#mm.v3 .m3hl{cursor:pointer;-webkit-tap-highlight-color:transparent;border-radius:calc(var(--u)*7)}
#mm.v3 .m3hl:focus-visible{outline:2px solid #ffcf6a;outline-offset:3px}
#mm.v3 .m3hl:active{filter:brightness(1.12)}
#mm.v3 .m3rad{border-color:#8a6226;box-shadow:0 0 0 1px #1a1006,inset 0 0 calc(var(--u)*2) #000,0 0 0 calc(var(--u)*.7) #D4A359,0 0 0 calc(var(--u)*1) #3a260c,0 0 calc(var(--u)*3) rgba(255,170,60,.25),0 calc(var(--u)*.8) calc(var(--u)*2.4) rgba(0,0,0,.7)}
.m3rw{position:relative;flex:none;z-index:2}
.m3pb{position:absolute;right:calc(var(--u)*-.6);bottom:calc(var(--u)*-.4);z-index:3;width:calc(var(--u)*5.2);height:calc(var(--u)*5.2);border-radius:50%;display:grid;place-items:center;
 background:radial-gradient(circle at 35% 30%,#fff0c4,#D4A359 45%,#7a5420);box-shadow:0 0 0 1px #2a1a06,0 0 calc(var(--u)*1.6) rgba(255,180,70,.55),0 2px 4px rgba(0,0,0,.6)}
.m3pb svg{width:68%;height:68%}
/* logó: rézcső-keret nyomásmérővel; CORE QUEST sötét bronz táblán sárgaréz szegéllyel */
.m3lw{position:relative;display:inline-block;padding:calc(var(--u)*2.2) calc(var(--u)*3.4) calc(var(--u)*1.6)}
.m3pipe{position:absolute;inset:0;pointer-events:none;border-radius:calc(var(--u)*2.4);border:calc(var(--u)*.85) solid #b0672e;
 box-shadow:0 0 0 1px #2a1206,inset 0 0 0 1px #2a1206,inset 0 calc(var(--u)*.3) 0 rgba(255,200,150,.35),0 calc(var(--u)*.3) 0 rgba(255,190,140,.25),0 0 calc(var(--u)*3) rgba(255,140,40,.18)}
.m3pipe::before,.m3pipe::after{content:"";position:absolute;top:50%;width:calc(var(--u)*2.2);height:calc(var(--u)*4.4);margin-top:calc(var(--u)*-2.2);border-radius:calc(var(--u)*.5);
 background:linear-gradient(90deg,#5a2c10,#e3a070 45%,#7a3a16);box-shadow:0 0 0 1px #2a1206}
.m3pipe::before{left:calc(var(--u)*-1.5)}.m3pipe::after{right:calc(var(--u)*-1.5)}
.m3pipe i{position:absolute;left:50%;top:calc(var(--u)*-3);width:calc(var(--u)*5.4);height:calc(var(--u)*5.4);margin-left:calc(var(--u)*-2.7);border-radius:50%;
 background:radial-gradient(circle,#f4eee0 0 52%,#2a1a0a 54% 58%,#D4A359 60% 78%,#6a4414 80%);box-shadow:0 0 0 1px #2a1206,0 2px 4px rgba(0,0,0,.6)}
.m3pipe i::after{content:"";position:absolute;left:50%;top:22%;width:calc(var(--u)*.35);height:30%;margin-left:calc(var(--u)*-.17);background:#b01e10;transform-origin:50% 100%;transform:rotate(38deg)}
.m3plq{position:relative;display:inline-flex;flex-direction:column;align-items:center;margin-top:calc(var(--u)*2.4);padding:calc(var(--u)*1.6) calc(var(--u)*6) calc(var(--u)*1.7);border-radius:calc(var(--u)*1.4);
 background:${rivets(1.6)},linear-gradient(180deg,#4a3420,#2b1d11 55%,#1d130b);border:1px solid #D4A359;box-shadow:inset 0 1px 0 rgba(255,226,160,.3),inset 0 0 0 calc(var(--u)*.5) rgba(20,12,6,.8),0 calc(var(--u)*.8) calc(var(--u)*2.4) rgba(0,0,0,.65)}
.m3plq .m3sub{margin-top:0}.m3plq .m3sub::before,.m3plq .m3sub::after{flex-basis:calc(var(--u)*5)}
.m3plq .m3tag{margin-top:calc(var(--u)*1.6);font-size:calc(var(--u)*4.1)}
/* FOLYTATÁS: oldalsó mechanikus záróelemek */
#mm.v3 .m3go{overflow:visible}
.m3lk{position:absolute;top:50%;z-index:2;width:calc(var(--u)*2.8);height:calc(var(--u)*10);margin-top:calc(var(--u)*-5);border-radius:calc(var(--u)*.7);pointer-events:none;
 background:radial-gradient(circle at 50% 30%,#fff0c4 0 calc(var(--u)*.4),#4a2d06 calc(var(--u)*.6),transparent calc(var(--u)*.8)),radial-gradient(circle at 50% 70%,#fff0c4 0 calc(var(--u)*.4),#4a2d06 calc(var(--u)*.6),transparent calc(var(--u)*.8)),linear-gradient(90deg,#6a4414,#f2cf82 45%,#8a5a1c);
 box-shadow:0 0 0 1px #2a1a05,0 2px 4px rgba(0,0,0,.6)}
.m3lk.l{left:calc(var(--u)*-1.7)}.m3lk.r{right:calc(var(--u)*-1.7)}
/* ÚT A MAGIG: izzó magma-csík, a végén apró fúrógép */
.m3bw{position:relative;margin:calc(var(--u)*2.2) calc(var(--u)*1.4) calc(var(--u)*1.8)}
.m3bw .m3bar{margin:0;height:calc(var(--u)*3.4);border-color:#6a4a22}
.m3bw .m3bar i{background:radial-gradient(ellipse at 30% 50%,rgba(255,240,180,.55),transparent 60%),linear-gradient(90deg,#7a1a04,#d2400c 35%,#ff8a1c 75%,#ffd37a);background-size:100% 100%;box-shadow:0 0 12px rgba(255,110,20,.75),0 0 4px rgba(255,200,90,.8);animation:m3lava 2.6s ease-in-out infinite}
.m3drl{position:absolute;top:50%;z-index:2;width:calc(var(--u)*11);height:calc(var(--u)*5.4);transform:translate(-62%,-56%);pointer-events:none;filter:drop-shadow(0 0 calc(var(--u)*1) rgba(255,150,40,.7)) drop-shadow(0 1px 1px #000)}
.m3drl svg{width:100%;height:100%;display:block}
/* lábléc: {i:refresh} FRISSÍTÉS · VERZIÓ · MEGOSZTÁS – saját réteg, a navigációs sáv fölött */
#mm.v3 .m3s{padding-bottom:calc(var(--u)*1.6)}
#mm.v3 .m3f{position:relative;z-index:4;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);align-items:center;gap:calc(var(--u)*1.6) calc(var(--u)*2.4);/* v7.16: két teljes fél szélességű gomb, alattuk a verzió (360 px-en a feliratok nem vágódnak le) */margin-top:calc(var(--u)*.6);padding-bottom:env(safe-area-inset-bottom,0px)}
#mm.v3 .m3fb{display:flex!important;align-items:center;justify-content:center;gap:calc(var(--u)*1.2);height:calc(var(--u)*11);padding:0 calc(var(--u)*1.8)!important;overflow:visible;border-radius:calc(var(--u)*1.8);
 font:700 calc(var(--u)*3.5)/1 var(--font-display)!important;letter-spacing:.02em;text-transform:uppercase;white-space:nowrap;min-width:0}
#mm.v3 .m3fb svg{flex:none;width:calc(var(--u)*4.4);height:calc(var(--u)*4.4)}#mm.v3 .m3fb>span{min-width:0;overflow:visible}#mm.v3 .m3fu{grid-column:1;grid-row:1}#mm.v3 .m3fs{grid-column:2;grid-row:1}#mm.v3 .m3fv{grid-column:1/-1;grid-row:2;text-align:center}
/* v7.16: az arany Frissítés gomb csak akkor, ha új verzió érhető el – különben a Folytatás/Indulás marad a legerősebb elem */#mm.v3 .m3fu.up{position:relative;color:#3a2203!important;text-shadow:0 1px 0 rgba(255,240,200,.5);border:1px solid #2a1a05!important;
 background:radial-gradient(circle at calc(var(--u)*1.6) 50%,#fff0c4 0 calc(var(--u)*.38),#5a3a0c calc(var(--u)*.55),transparent calc(var(--u)*.75)),radial-gradient(circle at calc(100% - var(--u)*1.6) 50%,#fff0c4 0 calc(var(--u)*.38),#5a3a0c calc(var(--u)*.55),transparent calc(var(--u)*.75)),
  repeating-linear-gradient(90deg,rgba(255,255,255,.08) 0 1px,transparent 1px 3px),linear-gradient(180deg,#fbe3a4,#D4A359 45%,#8a5a1c)!important;
 box-shadow:inset 0 1px 0 #fff3c8,inset 0 -2px 0 rgba(60,30,0,.45),0 0 calc(var(--u)*2.4) rgba(255,170,40,.3),0 3px 8px rgba(0,0,0,.55)}
#mm.v3 .m3fu.up{animation:m3upd 1.6s ease-in-out infinite}
@keyframes m3upd{50%{box-shadow:inset 0 1px 0 #fff3c8,inset 0 -2px 0 rgba(60,30,0,.45),0 0 0 calc(var(--u)*.8) rgba(126,224,138,.75),0 0 calc(var(--u)*5) rgba(255,190,60,.85),0 3px 8px rgba(0,0,0,.55)}}
.m3fu .m3dot{position:absolute;right:calc(var(--u)*-1);top:calc(var(--u)*-1);width:calc(var(--u)*3.4);height:calc(var(--u)*3.4);border-radius:50%;background:#7ee08a;border:1px solid #0e2a12;box-shadow:0 0 calc(var(--u)*1.8) #7ee08a;animation:m3dot 1.6s ease-in-out infinite}
@keyframes m3dot{50%{transform:scale(1.25);box-shadow:0 0 calc(var(--u)*3) #b4ffbe}}
#mm.v3 .m3fs,#mm.v3 .m3fu{color:#f3e2c0!important}/* v7.16: a Frissítés ikonja a szöveg színét követi (a sötét, fix színű ikon a sötét gombon eltűnt) */
#mm.v3 .m3fs svg{filter:drop-shadow(0 0 calc(var(--u)*1) rgba(255,170,60,.5))}
.m3fv{display:flex;flex-direction:column;align-items:center;gap:calc(var(--u)*.7);text-align:center;font:700 max(var(--text-xs),calc(var(--u)*3.3))/1 var(--font-display);letter-spacing:.06em;color:#D4A359;text-shadow:0 1px 0 #000;white-space:nowrap}
.m3fv b{font:600 max(var(--text-xs),calc(var(--u)*3.6))/1 var(--font-body);letter-spacing:.02em;color:#e6dccb}
`;
W.MMHD=MMHD;
})(typeof window!=='undefined'?window:globalThis);
