'use strict';
/* Gro'Mor kristályos alakja: a szkenner pontfelhője, a könyvborító kis feje, az átvezetők képei, a kristálylap neve */
const fs=require('fs'),path=require('path'),ROOT=path.join(__dirname,'..'),rd=f=>fs.readFileSync(path.join(ROOT,f),'utf8');
module.exports=({group,t,eq,near,ok,boot})=>{
group("Gro'Mor kristályos alakja");
const W=boot().sb;
t('a szkenner pontfelhője: öt jelenként érvényes pont a rácson belül, mindkét oldalon egyformán, a nyak csatlakozása a közepén',()=>{const H=W.GMHEAD,P=H.P,n=P.length/5,c=i=>P.charCodeAt(i)-48;eq(n,Math.floor(n));ok(n>1500&&n<5000,n);const S=new Set();for(let i=0;i<P.length;i+=5){const x=c(i)*10+c(i+1),y=c(i+2)*10+c(i+3),b=c(i+4);ok(x>=0&&x<=H.W&&y>=0&&y<=H.H&&b>=1&&b<=9,i/5+': '+x+','+y+','+b);S.add(x+','+y)}
 let m=0;for(const k of S){const[x,y]=k.split(',').map(Number);if(S.has(2*H.CX-x+','+y)||S.has(2*H.CX-1-x+','+y)||S.has(2*H.CX+1-x+','+y))m++}ok(m>S.size*.8,m+'/'+S.size);ok(H.CX>0&&H.CX<H.W&&H.CY>0&&H.CY<H.H)});
t('a kis fej tónusrajza ép; szeme sehol nincs',()=>{const A=W.GROMOR.HEAD;ok(A.length>10);for(const r of A){eq(r.length,A[0].length);ok(/^[0-9 .]+$/.test(r),r)}ok(!('HEYE' in W.GROMOR));ok(!/HEYE|\bEX2\b/.test(rd('render/film/wyrm.js')+rd('render/scanner.js')+rd('render/bookpage.js')))});
t('az átvezetők képei megvannak, kicsik, a gyorsítótár listáján és a jelenetek előtöltésében is szerepelnek',()=>{const sw=rd('sw.js'),d=rd('data/scenes.js');let z=0;for(const k of['gv','gk']){const f='assets/story/ep/'+k+'.webp',b=fs.readFileSync(path.join(ROOT,f));eq(b.toString('latin1',8,12),'WEBP');z+=b.length;ok(sw.includes(f),f);ok(d.includes("'"+k+"'"),k)}ok(z<400e3,z);ok(!/'gm'/.test(rd('render/scene/act_deep.js')))});
t('a neve kristálylap: a látható szövegekben nem maradt pikkely',()=>{for(const f of['ui/screens/scanner.js','ui/screens/gromor.js','ui/screens/desc.js','data/desc.js','data/scenes.js'])for(const m of rd(f).replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm,'').match(/pikkely\S*/gi)||[])ok(/^pikkely\.webp/.test(m),f+': '+m);ok(!/"(?!A sárkány szíve)[^"]*pikkely[^"]*":/i.test(rd('lang/en.js')))});
};
