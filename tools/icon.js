/* DrillUp – a DrillBear alkalmazásikonja (web, Android, iOS, indítókép) és az MS-vízjel (assets/logo/mark.svg).
   Futtatás: node tools/icon.js [próbamappa]. Próbamappával csak a mintaképek készülnek el.
   A gép szemből, a fúrópajzsával látszik (fémtextúra: tools/logo.js); a felirat szándékosan hiányzik, mert ikonméretben nem olvasható. */
'use strict';
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),{defs}=require('./logo.js');
const R=path.join(__dirname,'..'),AND='mobile/android/app/src/main/res/',IOS='mobile/ios/App/App/Assets.xcassets/',BG='#14100c';
const rnd=(q=>()=>(q=q*16807%2147483647)/2147483647)(11);
// ---- háttér: sötét kőzet, a fúrópajzs mögül sugárzó magma és repedések
const X=512,Y=500,P=(r,a)=>[(X+r*Math.cos(a)).toFixed(1),(Y+r*Math.sin(a)).toFixed(1)].join(' ');
const crack=a=>{let d='M'+P(330,a);for(let r=390;r<1100;r+=70)d+='L'+P(r,a+(rnd()-.5)*.2);return d};
const cr=[-2.75,-2.1,-1.05,-.35,.12,3.05].map(crack),line=(w,c)=>cr.map(d=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="round"/>`).join('');
const back=`<defs><radialGradient id="ibg" gradientUnits="userSpaceOnUse" cx="${X}" cy="${Y}" r="900"><stop offset="0" stop-color="#ffb040"/><stop offset=".42" stop-color="#e2500f"/><stop offset=".56" stop-color="#6e200a"/><stop offset=".8" stop-color="#24110b"/><stop offset="1" stop-color="#16100c"/></radialGradient>
<filter id="rk" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".011" numOctaves="5" seed="5" result="n"/><feColorMatrix in="n" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 0 0 0 0" result="a"/><feDiffuseLighting in="a" surfaceScale="26" diffuseConstant="1.25" lighting-color="#fff"><feDistantLight azimuth="225" elevation="52"/></feDiffuseLighting></filter></defs>
<rect x="-520" y="-520" width="2064" height="2064" fill="url(#ibg)"/><g style="mix-blend-mode:multiply"><rect x="-520" y="-520" width="2064" height="2064" filter="url(#rk)"/></g><g filter="url(#b8)">${line(30,'#e2400a')}</g>${line(9,'#ff7a1a')}${line(3,'#ffd27a')}`;
// ---- a gép szemből: fúrópajzs csavart lapátokkal és izzó fogakkal, körülötte figyelmeztető gyűrű, lámpák, lánctalpak
const RO=404,RH=356,RI=304,ARMS=5,TW=2.1,seg=(r0,r1,a,b,k=0)=>`M${P(r0,a)}A${r0} ${r0} 0 0 1 ${P(r0,b)}L${P(r1,b+k)}A${r1} ${r1} 0 0 0 ${P(r1,a+k)}Z`;
// egy lapát: a szélétől a közepéig csavarodó, befelé keskenyedő sáv
const ang=(i,r)=>i/ARMS*2*Math.PI-TW*Math.pow(1-r/RI,.9),arm=i=>{const o=[],n=[];for(let k=0;k<=30;k++){const r=RI-(RI-34)*k/30,w=.36+.1*(k/30);o.push(P(r,ang(i,r)-w));n.unshift(P(r,ang(i,r)+w*.55))}return'M'+o.concat(n).join('L')+'Z'};
const edge=i=>{let d='';for(let k=0;k<=30;k++){const r=RI-(RI-34)*k/30;d+=(k?'L':'M')+P(r,ang(i,r)-.36-.1*k/30)}return d};
const tooth=(i,k)=>{const r=RI-20-k*49,a=ang(i,r)-.36-.1*(RI-r)/(RI-34),z=1-.13*k,c=['#ff3c10','#ff5a18','#ff8024','#ffa83c','#ffd27a'][k];return`<g transform="translate(${P(r,a)}) rotate(${(a*180/Math.PI-90-26).toFixed(1)}) scale(${z.toFixed(2)})"><path d="M-14 -24L-54 -9L-54 9L-14 24L12 20V-20Z" fill="${c}" stroke="#160b06" stroke-width="7" stroke-linejoin="round"/><path d="M-46 -6L-14 -16" stroke="#ffe0a0" stroke-width="5" stroke-linecap="round" opacity=".8"/></g>`};
const A5=[0,1,2,3,4],HZ=24;
const trk=x=>`<g transform="translate(${x} 0)"><rect x="-92" y="690" width="184" height="270" rx="30" fill="#1b1714" stroke="#0c0806" stroke-width="10"/>${[0,1,2,3].map(i=>`<rect x="-100" y="${716+i*60}" width="200" height="36" rx="8" fill="url(#cu)" stroke="#0c0806" stroke-width="7"/>`).join('')}</g>`;
const lamp=x=>`<g transform="translate(${x} 176)"><circle r="62" fill="url(#cu)" stroke="#0c0806" stroke-width="10"/><circle r="42" fill="#fff3c0" stroke="#6b4312" stroke-width="7"/><circle cx="-10" cy="-10" r="17" fill="#fff"/></g>`;
const machine=()=>`<defs><radialGradient id="dsk" gradientUnits="userSpaceOnUse" cx="${X}" cy="${Y}" r="${RI}"><stop offset="0" stop-color="#ffdf8a"/><stop offset=".2" stop-color="#e2500f"/><stop offset=".5" stop-color="#4a1608"/><stop offset="1" stop-color="#120c09"/></radialGradient><linearGradient id="arm" gradientUnits="userSpaceOnUse" x1="250" y1="220" x2="780" y2="790"><stop offset="0" stop-color="#eef1f3"/><stop offset=".5" stop-color="#a2aab0"/><stop offset="1" stop-color="#5d656b"/></linearGradient><radialGradient id="tip"><stop offset="0" stop-color="#fffbe0"/><stop offset=".5" stop-color="#ffc24a"/><stop offset="1" stop-color="#d2400c"/></radialGradient></defs>
<g style="filter:drop-shadow(0 12px 16px #000b)"><g filter="url(#metal)">${trk(232)}${trk(792)}${lamp(222)}${lamp(802)}<circle cx="${X}" cy="${Y}" r="${RO}" fill="url(#cu)" stroke="#0c0806" stroke-width="12"/></g></g>
<circle cx="${X}" cy="${Y}" r="${(RO+RH)/2-4}" fill="none" stroke="#15120f" stroke-width="${RO-RH-6}"/>${Array.from({length:HZ},(_,i)=>`<path d="${seg(RH+3,RO-9,i/HZ*2*Math.PI,(i+.5)/HZ*2*Math.PI,.09)}" fill="#f2c230"/>`).join('')}
<g filter="url(#metal)"><circle cx="${X}" cy="${Y}" r="${(RH+RI)/2}" fill="none" stroke="#0c0806" stroke-width="${RH-RI+10}"/><circle cx="${X}" cy="${Y}" r="${(RH+RI)/2}" fill="none" stroke="#7d858b" stroke-width="${RH-RI-8}"/>${Array.from({length:16},(_,i)=>`<circle cx="${P((RH+RI)/2,i/16*2*Math.PI).split(' ')[0]}" cy="${P((RH+RI)/2,i/16*2*Math.PI).split(' ')[1]}" r="11" fill="#dfe4e7" stroke="#0c0806" stroke-width="5"/>`).join('')}</g>
<circle cx="${X}" cy="${Y}" r="${RI}" fill="url(#dsk)" stroke="#0c0806" stroke-width="8"/>
<g filter="url(#metal)">${A5.map(i=>`<path d="${arm(i)}" fill="url(#arm)" stroke="#0c0806" stroke-width="9" stroke-linejoin="round"/>`).join('')}</g>${A5.map(i=>`<path d="${edge(i)}" fill="none" stroke="#ffb347" stroke-width="6" opacity=".9"/>`).join('')}
${A5.map(i=>[0,1,2,3].map(k=>tooth(i,k)).join('')).join('')}
<g filter="url(#b30)"><circle cx="${X}" cy="${Y}" r="86" fill="#ff9a24"/></g><circle cx="${X}" cy="${Y}" r="52" fill="url(#tip)" stroke="#160b06" stroke-width="8"/>`;
// ---- vízjel: fogaskerék, benne MS (MedveApp Studio) és lefelé mutató fúró; egyszínű, hogy bármilyen háttérre tehető legyen
const MS='M869 -536H789V-114H859V0H598V-114H655V-362H651L480 -53H424L240 -374H236V-114H298V0H41V-114H111V-536H31V-650H223L454 -247H458L675 -650H869ZM1426 -197Q1426 -96 1358 -43Q1290 10 1171 10Q1105 10 1040 -7Q974 -24 936 -58L956 -219L1063 -209L1062 -130Q1096 -112 1120 -108Q1144 -105 1161 -105Q1214 -105 1248 -118Q1282 -132 1282 -181Q1282 -235 1242 -254Q1202 -272 1148 -282Q1101 -290 1054 -306Q1006 -321 974 -356Q942 -392 942 -462Q942 -571 1016 -616Q1090 -660 1178 -660Q1242 -660 1300 -640Q1358 -621 1389 -588L1395 -447L1288 -437L1279 -513Q1254 -530 1228 -536Q1203 -542 1179 -542Q1139 -542 1112 -528Q1086 -514 1086 -479Q1086 -438 1120 -422Q1154 -406 1198 -396Q1238 -388 1292 -374Q1345 -359 1386 -320Q1426 -280 1426 -197Z';
const mark=c=>{let d='';for(let i=0;i<56;i++){const a=(i-.5)/56*2*Math.PI,r=i%4<2?98:84;d+=(i?'L':'M')+(100+r*Math.cos(a)).toFixed(1)+' '+(100+r*Math.sin(a)).toFixed(1)}
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="${c}"><path fill-rule="evenodd" d="${d}ZM100 28a72 72 0 1 0 0 144a72 72 0 0 0 0-144Z"/><path transform="translate(48.8 104) scale(0.0703)" d="${MS}"/><path d="M66 114H134V123H66ZM71 127H129L122 139L76 134ZM79 138.500L119 143L110 154L88 149ZM91 153.500L107 158L100 168Z"/></svg>`};
const svg=(g,px,m)=>`<svg xmlns="http://www.w3.org/2000/svg" width="${px}" height="${px}" viewBox="${-m} ${-m} ${1024+2*m} ${1024+2*m}" style="display:block">${defs}${g}</svg>`;
module.exports={mark};if(require.main!==module)return;
(async()=>{const b=await chromium.launch(),p=await b.newPage(),TRY=process.argv[2],OUT=[];
 const shot=async(html,w,h,bg)=>{await p.setViewportSize({width:w,height:h});await p.setContent(`<body style="margin:0;background:${bg||'transparent'}">${html}`);await p.waitForTimeout(200);return p.screenshot({omitBackground:!bg})};
 const uri=b=>'data:image/png;base64,'+b.toString('base64');
 // egyszer rajzoljuk meg nagyban, onnan kicsinyítünk (a szűrők minden méretben ugyanazt adják)
 const M=170,FULL=uri(await shot(svg(back+machine(),2048,0),2048,2048)),MASK=uri(await shot(svg(back+machine(),2048,40),2048,2048)),LB=uri(await shot(svg(back,2048,256),2048,2048)),LF=uri(await shot(svg(machine(),2048,256),2048,2048));
 const img=(u,s,st='')=>`<img src="${u}" style="display:block;width:${s}px;height:${s}px;${st}">`;
 const put=async(f,html,w,h,bg)=>{const q=path.join(TRY||R,TRY?path.basename(f):f);if(!TRY&&!/ios|mobile.assets.icon/.test(f))OUT.push(q);else if(/plash/.test(f))OUT.push(q);fs.writeFileSync(q,await shot(html,w,h||w,bg))};
 if(TRY){await put('icon-512.png',img(FULL,512),512);await put('mask.png',img(MASK,512,'border-radius:50%'),512);
  await put('small.png',[192,96,72,48,32].map(s=>img(FULL,s,`display:inline-block;margin:8px;border-radius:${s*.22}px`)).join('')+[192,96,72,48].map(s=>img(MASK,s,'display:inline-block;margin:8px;border-radius:50%')).join(''),1080,220,'#3a4048');
  await put('mark.png',`<div style="display:flex;gap:30px;padding:20px;align-items:center">${[300,120,48,24].map(s=>`<img style="width:${s}px" src="data:image/svg+xml,${encodeURIComponent(mark('#D4A359'))}">`).join('')}</div>`,700,340,'#1a130d');await b.close();return}
 fs.writeFileSync(path.join(R,'assets/logo/mark.svg'),mark('#D4A359')+'\n');
 for(const s of[180,192,512])await put(`icon-${s}.png`,img(FULL,s),s,s,BG);
 for(const s of[192,512])await put(`icon-maskable-${s}.png`,img(MASK,s),s,s,BG);
 // a böngészőlap ikonja: SVG keret, benne a kész kép
 fs.writeFileSync(path.join(R,'icon.svg'),`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256"><clipPath id="r"><rect width="256" height="256" rx="52"/></clipPath><image width="256" height="256" clip-path="url(#r)" href="${await p.evaluate(async u=>{const i=new Image();i.src=u;await i.decode();const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(i,0,0,256,256);return c.toDataURL('image/jpeg',.88)},FULL)}"/></svg>\n`);
 await put('mobile/assets/icon-only.png',img(FULL,1024),1024,1024,BG);await put('mobile/assets/icon-background.png',img(LB,1024),1024,1024,BG);await put('mobile/assets/icon-foreground.png',img(LF,1024),1024);
 await put(IOS+'AppIcon.appiconset/AppIcon-512@2x.png',img(FULL,1024),1024,1024,BG);
 // Android: hagyományos ikon 48 dp, alkalmazkodó ikon rétegei 108 dp
 for(const [d,k] of[['ldpi',.75],['mdpi',1],['hdpi',1.5],['xhdpi',2],['xxhdpi',3],['xxxhdpi',4]]){const a=48*k,q=108*k,D=AND+'mipmap-'+d+'/';
  await put(D+'ic_launcher.png',img(FULL,a,`border-radius:${a*.2}px`),a);await put(D+'ic_launcher_round.png',img(MASK,a,'border-radius:50%'),a);
  await put(D+'ic_launcher_background.png',img(LB,q),q,q,BG);await put(D+'ic_launcher_foreground.png',img(LF,q),q)}
 // indítóképek: középen az ikon, a rövidebb oldal 30%-án
 const sp=(w,h)=>{const s=Math.round(Math.min(w,h)*.3);return`<div style="width:${w}px;height:${h}px;display:grid;place-items:center">${img(FULL,s,`border-radius:${s*.22}px`)}</div>`};
 for(const f of fs.readdirSync(path.join(R,AND)).filter(f=>/^drawable/.test(f)).map(f=>AND+f+'/splash.png').concat(['splash','splash-dark'].map(f=>`mobile/assets/${f}.png`),fs.readdirSync(path.join(R,IOS+'Splash.imageset')).filter(f=>/png$/.test(f)).map(f=>IOS+'Splash.imageset/'+f))){const q=path.join(R,f);if(!fs.existsSync(q))continue;const h=fs.readFileSync(q);const w=h.readUInt32BE(16),H=h.readUInt32BE(20);await put(f,sp(w,H),w,H,BG)}
 await b.close();
 // 256 színű tömörítés (Pillow): az app és a letöltés mérete miatt; Pillow nélkül a teljes színű képek maradnak
 try{require('child_process').execFileSync('python3',['-c',`import sys
from PIL import Image
for f in sys.argv[1:]:
    i=Image.open(f);i=i.convert('RGBA') if i.mode=='RGBA' and i.getextrema()[3][0]<255 else i.convert('RGB')
    i.quantize(256,method=Image.Quantize.FASTOCTREE if i.mode=='RGBA' else Image.Quantize.MEDIANCUT,dither=Image.Dither.FLOYDSTEINBERG).save(f,optimize=True)`,...OUT],{stdio:'inherit'})}catch(e){console.log('Tömörítés kimaradt: '+e.message)}
})();
