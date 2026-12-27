'use strict';
/* Átvezetők rajzai (tools/ep_crew.py) és mozgása: képlapok, pislogás, beszélő száj. Terv: docs/TERV_atvezetok.md. */
const fs=require('fs'),path=require('path'),ROOT=path.join(__dirname,'..');
module.exports=({group,t,eq,ok})=>{
const rd=f=>fs.readFileSync(path.join(ROOT,f),'utf8'),dim=f=>{const b=fs.readFileSync(path.join(ROOT,f));return[1+b.readUIntLE(24,3),1+b.readUIntLE(27,3)]};
const load=()=>{const w={};new Function('window',rd('data/scenes.js'))(w);return w.SCENES};
const G={I:{},x:{},w:390,h:844,calm:false},mk=()=>{const w={SCENES:load(),FSTG:G};const F=w.FTL={h:n=>{const s=Math.sin(n*127.1)*43758.5453;return s-Math.floor(s)}};new Function('window',rd('render/scene/cabin.js'))(w);return w};
group('átvezetők) rajzok és mozgás');
t('képlapok: minden kivágás a lapon belül van, nem fedik egymást; a mappában nincs felesleges fájl; együtt 200 KB alatt',()=>{const D=load(),by={};let n=0;for(const f of D.IMG)n+=fs.statSync(path.join(ROOT,D.DIR+f+D.EXT)).size;ok(n<204800,'n='+n);eq(fs.readdirSync(path.join(ROOT,D.DIR)).sort(),D.IMG.map(f=>f+D.EXT).sort());
 for(const k in D.AT){const a=D.AT[k],[w,h]=dim(D.DIR+a[0]+D.EXT);ok(a[1]>=0&&a[2]>=0&&a[1]+a[3]<=w&&a[2]+a[4]<=h,k);for(const q of by[a[0]]||[]){const b=D.AT[q];ok(a[1]+a[3]<=b[1]||b[1]+b[3]<=a[1]||a[2]+a[4]<=b[2]||b[2]+b[4]<=a[2],k+' / '+q)}(by[a[0]]=by[a[0]]||[]).push(k)}});
t('arcfoltok: a pislogás és a beszéd foltja a hozzá tartozó alak képén belül van',()=>{const A=load().AT;for(const[p,b]of[['maxb','max'],['maxs','max'],['lb','l0'],['ls','l0'],['kxb','kx0'],['kxs','kx0'],['klb','kl0'],['kls','kl0'],['lstb','lst']]){const a=A[p],q=A[b];eq(a.length,7,p);ok(a[5]>=0&&a[6]>=0&&a[5]+a[3]<=q[3]&&a[6]+a[4]<=q[4],p)}});
t('a jelenetekben használt minden kép létezik a táblában',()=>{const A=load().AT,s=['cabin','act_mem','act_deep'].map(f=>rd('render/scene/'+f+'.js')).join('\n');for(const m of s.matchAll(/E\.sp\('(\w+)'/g))ok(A[m[1]],m[1]);for(const m of s.matchAll(/'(k[xlp][0-9a])'/g))ok(A[m[1]],m[1])});
t('pislogás: 2–8 mp-enként egyszer, 0,1–0,2 mp-ig; a száj csak annál mozog, aki beszél; némán egyáltalán nem',()=>{const E=mk().EPS;let L=[];E.pt=n=>L.push(n);const run=(say,sd,who)=>{E.say=say;const r=[];for(let i=0;i<3600;i++){L=[];E.face('max','max',0,0,1,0,i/60,sd,who);r.push(L.join())}return r};
 for(const sd of[1,2,3,5]){const r=run(0,sd,1);ok(!r.some(q=>/s/.test(q)),'néma');let n=0,on=0,mx=0;for(let i=1;i<r.length;i++){if(r[i]&&!r[i-1])n++;on=r[i]?on+1:0;mx=Math.max(mx,on)}ok(n>=9&&n<=30,'n='+n);ok(mx>=6&&mx<=12,'mx='+mx)}ok(run(1,1,1).filter(q=>/s/.test(q)).length>900);ok(!run(2,1,1).some(q=>/s/.test(q)))});
t('arcfolt helye: tükrözve is a fej ugyanazon pontjára kerül',()=>{const w=mk(),E=w.EPS,A=w.SCENES.AT;let p;E.sp=(n,x,y)=>p=[x,y];E.pt('lb','l0',10,20,2,0);eq(p,[10+A.lb[5]*2,20+A.lb[6]*2]);E.pt('lb','l0',10,20,2,1);eq(p,[10+(A.l0[3]-A.lb[5]-A.lb[3])*2,20+A.lb[6]*2])});
};
