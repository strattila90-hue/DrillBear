/* A DensityCore-logó PNG-képei a docs/densitycore/*.svg fájlokból (tools/engine_logo.py után). Használat: node tools/engine_logo_png.js */
'use strict';
const {chromium}=require('playwright'),fs=require('fs'),D=require('path').join(__dirname,'../docs/densitycore')+'/',r=f=>fs.readFileSync(D+f,'utf8'),u=f=>'data:image/svg+xml;base64,'+Buffer.from(r(f)).toString('base64');
(async()=>{const b=await chromium.launch(),p=await b.newPage(),one=async(f,o,w,h)=>{await p.setViewportSize({width:w,height:h});await p.setContent(`<body style="margin:0"><img src="${u(f)}" style="display:block;width:${w}px;height:${h}px">`);await p.screenshot({path:D+o,omitBackground:true})};
 for(const k of['logo-on-dark','logo-on-light'])await one(k+'.svg',k+'.png',+/viewBox="0 0 (\d+)/.exec(r(k+'.svg'))[1],512);
 await one('mark.svg','mark-white-1024.png',1024,1024);await one('mark-black.svg','mark-black-1024.png',1024,1024);await one('icon.svg','icon-512.png',512,512);
 const c=(f,w,bg)=>`<div style="background:${bg};display:flex;align-items:center;justify-content:center;gap:60px">${[].concat(w).map(x=>`<img src="${u(f)}" width=${x}>`).join('')}</div>`;
 await p.setViewportSize({width:1800,height:1300});await p.setContent(`<body style="margin:0;height:1300px;display:grid;grid-template:1.3fr 1fr/1fr 1fr"><div style="grid-column:1/3;display:grid">${c('logo-on-dark.svg',1240,'#0D0D0F')}</div>${c('logo-on-light.svg',700,'#fff')}${c('icon.svg',[240,96,48,24],'#2a2c31')}`);await p.screenshot({path:D+'preview.png'});await b.close()})();
