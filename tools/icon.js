/* DrillUp – a DrillBear alkalmazásikonja (web, Android, iOS, indítókép) és az MS-vízjel (assets/logo/mark.svg).
   Futtatás: node tools/icon.js [próbamappa]. Próbamappával csak a mintaképek készülnek el.
   A képet (szem, a pupillájában a merülő gép) a tools/icon_eye.py rajzolja (Python, numpy, Pillow); itt a méretek készülnek belőle.
   A felirat szándékosan hiányzik, mert ikonméretben nem olvasható. */
'use strict';
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');
const R=path.join(__dirname,'..'),AND='mobile/android/app/src/main/res/',IOS='mobile/ios/App/App/Assets.xcassets/',BG='#14100c';
// ---- vízjel: fogaskerék, benne MS (MedveApp Studio) és lefelé mutató fúró; egyszínű, hogy bármilyen háttérre tehető legyen
const MS='M869 -536H789V-114H859V0H598V-114H655V-362H651L480 -53H424L240 -374H236V-114H298V0H41V-114H111V-536H31V-650H223L454 -247H458L675 -650H869ZM1426 -197Q1426 -96 1358 -43Q1290 10 1171 10Q1105 10 1040 -7Q974 -24 936 -58L956 -219L1063 -209L1062 -130Q1096 -112 1120 -108Q1144 -105 1161 -105Q1214 -105 1248 -118Q1282 -132 1282 -181Q1282 -235 1242 -254Q1202 -272 1148 -282Q1101 -290 1054 -306Q1006 -321 974 -356Q942 -392 942 -462Q942 -571 1016 -616Q1090 -660 1178 -660Q1242 -660 1300 -640Q1358 -621 1389 -588L1395 -447L1288 -437L1279 -513Q1254 -530 1228 -536Q1203 -542 1179 -542Q1139 -542 1112 -528Q1086 -514 1086 -479Q1086 -438 1120 -422Q1154 -406 1198 -396Q1238 -388 1292 -374Q1345 -359 1386 -320Q1426 -280 1426 -197Z';
const mark=c=>{let d='';for(let i=0;i<56;i++){const a=(i-.5)/56*2*Math.PI,r=i%4<2?98:84;d+=(i?'L':'M')+(100+r*Math.cos(a)).toFixed(1)+' '+(100+r*Math.sin(a)).toFixed(1)}
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="${c}"><path fill-rule="evenodd" d="${d}ZM100 28a72 72 0 1 0 0 144a72 72 0 0 0 0-144Z"/><path transform="translate(48.8 104) scale(0.0703)" d="${MS}"/><path d="M66 114H134V123H66ZM71 127H129L122 139L76 134ZM79 138.500L119 143L110 154L88 149ZM91 153.500L107 158L100 168Z"/></svg>`};
module.exports={mark};if(require.main!==module)return;
(async()=>{const b=await chromium.launch(),p=await b.newPage(),TRY=process.argv[2],OUT=[];
 const shot=async(html,w,h,bg)=>{await p.setViewportSize({width:w,height:h});await p.setContent(`<body style="margin:0;background:${bg||'transparent'}">${html}`);await p.waitForTimeout(200);return p.screenshot({omitBackground:!bg})};
 const uri=b=>'data:image/png;base64,'+b.toString('base64');
 // egyszer rajzoljuk meg nagyban, onnan kicsinyítünk
 const tmp=fs.mkdtempSync(path.join(require('os').tmpdir(),'dbicon-'));require('child_process').execFileSync('python3',[path.join(__dirname,'icon_eye.py'),tmp],{stdio:'inherit'});
 const [FULL,MASK,WIDE]=['full','mask','wide'].map(n=>uri(fs.readFileSync(path.join(tmp,n+'.png'))));fs.rmSync(tmp,{recursive:true});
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
 await put('mobile/assets/icon-only.png',img(FULL,1024),1024,1024,BG);await put('mobile/assets/icon-background.png',img(WIDE,1024),1024,1024,BG);await put('mobile/assets/icon-foreground.png','',1024);
 await put(IOS+'AppIcon.appiconset/AppIcon-512@2x.png',img(FULL,1024),1024,1024,BG);
 // Android: hagyományos ikon 48 dp, alkalmazkodó ikon rétegei 108 dp; a szem egyetlen kép, ezért az egész a háttérrétegen van, az előtér átlátszó
 for(const [d,k] of[['ldpi',.75],['mdpi',1],['hdpi',1.5],['xhdpi',2],['xxhdpi',3],['xxxhdpi',4]]){const a=48*k,q=108*k,D=AND+'mipmap-'+d+'/';
  await put(D+'ic_launcher.png',img(FULL,a,`border-radius:${a*.2}px`),a);await put(D+'ic_launcher_round.png',img(MASK,a,'border-radius:50%'),a);
  await put(D+'ic_launcher_background.png',img(WIDE,q),q,q,BG);await put(D+'ic_launcher_foreground.png','',q)}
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
