'use strict';
/* v8.45: térhatású Depó – közös ferde nézet, képlapok, betonfal és tető, a gép két rétege */
const fs=require('fs'),path=require('path'),R=path.join(__dirname,'..'),rd=f=>fs.readFileSync(path.join(R,f),'utf8');
// webp mérete (VP8X, VP8L, VP8)
const dim=f=>{const b=fs.readFileSync(path.join(R,f)),k=b.toString('latin1',12,16);if(k==='VP8X')return[1+b.readUIntLE(24,3),1+b.readUIntLE(27,3)];if(k==='VP8L'){const v=b.readUInt32LE(21);return[1+(v&0x3fff),1+(v>>>14&0x3fff)]}return[b.readUInt16LE(26)&0x3fff,b.readUInt16LE(28)&0x3fff]};
module.exports=({group,t,eq,near,ok,boot})=>{
group('v8.45: térhatású Depó');
t('egy nézet van: a gép, az eszközök és a képkészítő ugyanazt a mélységirányt használja',()=>{const W=boot({dp2:1}).sb,O=W.DEPOT3.OB,C=W.DEPOT2.RIG.OB.C,p=rd('tools/depot2/oblique.py');near(O.D[0],C[0],1e-9);near(-O.D[1],C[1],1e-9);const g=k=>{const m=new RegExp('\\b'+k+'\\s*=\\s*([\\d.]+)').exec(p)||[];return+m[1]};
 const kx=g('KX'),kd=g('KD');if(Number.isFinite(kx))near(kx,O.D[0],1e-9);else{const m=/KX\s*,\s*KD\s*=\s*([\d.]+)\s*,\s*([\d.]+)/.exec(p);ok(m,'KX, KD');near(+m[1],O.D[0],1e-9);near(+m[2],-O.D[1],1e-9)}});
t('képlapok: minden darab a lapon belül van, és nem lóg a másikba',()=>{const S=boot({dp2:1}).sb.DEPOT3.SHEET,A=['silo','siloR','belt','ring','ringB','bar','stand','standB'],B=['mast','mastB','deck','deckB','crush','contS','contT'];eq(Object.keys(S).sort(),[...A,...B].sort());
 const chk=(N,f)=>{const[w,h]=dim('assets/depot2/'+f+'.webp');for(const k of N){const q=S[k];ok(q[0]>=0&&q[1]>=0&&q[2]>0&&q[3]>0&&q[0]+q[2]<=w&&q[1]+q[3]<=h,f+' '+k);for(const j of N)if(j>k){const r=S[j];ok(q[0]+q[2]<=r[0]||r[0]+r[2]<=q[0]||q[1]+q[3]<=r[1]||r[1]+r[3]<=q[1],f+': '+k+' × '+j)}}};for(let i=0;i<5;i++)chk(A,'t'+i);chk(B,'swap')});
t('az új képek a betöltési és a gyorsítótár-listában vannak, együtt kicsik',()=>{const W=boot({dp2:1}).sb,sw=rd('sw.js');let n=0;for(const k of['apron','side','roof','mback','mud']){const f='assets/depot2/'+k+'.webp';ok(W.DEPOT2.IMG.N.includes(k),k);ok(sw.includes("'"+f+"'"),f);n+=fs.statSync(path.join(R,f)).size}ok(n<260e3,'méret '+n);ok(sw.includes("'render/depot2/rigob.js'"));ok(rd('index.html').includes('render/depot2/rigob.js'))});
t('gép: üres részek nélkül tárolva; üres képnél az egész marad; ha a modell nem rajzolható, a tartalék kép él',()=>{const W=boot({dp2:1}).sb,G=W.D2G,w=20,h=10,d=new Uint8ClampedArray(w*h*4);d[(3*w+5)*4+3]=255;d[(7*w+14)*4+3]=255;d[4*w*0+3]=3;const x={canvas:{},getImageData:()=>({data:d})},q=G.trim(x,w,h);eq(q.b.map(v=>+v.toFixed(3)),[.25,.3,.5,.5]);d.fill(0);eq(G.trim(x,w,h).b,[0,0,1,1]);
 eq(W.D2O3.shot({iso:()=>false},10,20,20,[0,0],()=>{},()=>{}),null);eq(W.D2O3.pass({T:{caps:2},n:1,lo:{getContext:()=>null},up:{getContext:()=>null}},0),false)});
t('a tartály, az emelő és a buktató rajza képkockánként nem foglal tömböt, függvényt, színátmenetet',()=>{const s=rd('render/depot2/lift.js');for(const k of['bin','mast']){const m=new RegExp('(?:function '+k+'\\b|\\b'+k+'=\\()').exec(s);ok(m,k);const c=s.slice(m.index,s.indexOf('\n',m.index));ok(!/createLinear|createRadial|new [A-Z]|=\[|\.map\(|\.\.\./.test(c),k+': '+c.slice(0,200))}});
};
