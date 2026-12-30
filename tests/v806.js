'use strict';
/* v8.06: a logó és a poszterkép a mai géppel (tools/logo.js, tools/hero_head.py, data/mmlogo.js) */
module.exports=({group,t,eq,ok,boot})=>{
const fs=require('fs'),R=__dirname+'/../',rd=f=>fs.readFileSync(R+f,'utf8');
group('v8.06) A logó és a poszterkép a mai géppel');
// a webp méretei (VP8X és VP8L fejléc)
const wh=f=>{const b=fs.readFileSync(R+f),k=b.toString('latin1',12,16);if(k==='VP8X')return[1+b.readUIntLE(24,3),1+b.readUIntLE(27,3)];if(k==='VP8L'){const v=b.readUInt32LE(21);return[1+(v&16383),1+(v>>>14&16383)]}return[b.readUInt16LE(26)&16383,b.readUInt16LE(28)&16383]};
t('logó: a fej képkockái pontosan kitöltik a kijelölt helyet, és ez a hely a rajzon belül van',()=>{const D=boot().sb.LOGODATA,[x,y,w,h]=D.CONE,V=D.VIEW,[iw,ih]=wh('assets/logo/cone.webp');ok(x>=V[0]&&y>=V[1]&&x+w<=V[0]+V[2]&&y+h<=V[1]+V[3]);eq(iw,Math.round(w*D.PX/V[2])*D.FRAMES);eq(ih,Math.round(h*D.PX/V[2]));eq(wh('assets/logo/front.webp')[0],D.PX)});
t('logó: a poszterek ugyanazt a helyet használják, mint a játék; a fej a játék előre sütött képéből készül',()=>{const D=boot().sb.LOGODATA;ok(rd('tools/promo.js').includes('v='+JSON.stringify([...D.VIEW])+',c='+JSON.stringify([...D.CONE])));ok(/gfx\/head_spin\.webp/.test(rd('tools/logo.js')))});
t('poszterkép: a feliratos képek az új fejű festményből készülnek, az eredeti festmény megmarad',()=>{for(const f of['tools/medve_hero_paint.jpg','tools/medve_hero_src.jpg','assets/medve_hero.jpg','assets/medve_hero_en.jpg'])ok(fs.statSync(R+f).size>5e4,f);ok(!fs.readFileSync(R+'tools/medve_hero_paint.jpg').equals(fs.readFileSync(R+'tools/medve_hero_src.jpg')));ok(/medve_hero_src\.jpg/.test(rd('tools/logo.js')))});
t('kiadás: VER 8.37, drillup-v373',()=>{ok(/VER='8\.37'/.test(rd('index.html')));ok(rd('sw.js').includes("V='drillup-v373'"))});
};
