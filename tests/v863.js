'use strict';
/* v8.63: a bázis épületei képkockánként egyesével sülnek; a csempés út a zónán kívül is megy a homokos udvarral (render/surfbake.js) */
const fs=require('fs'),path=require('path'),rd=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
module.exports=({group,t,eq,ok,boot})=>{
group('v8.63: a bázis sütése elosztva');
const rig=()=>{const sb=boot().sb,B=sb.GBASE,K=sb.SBK,C=sb.GSDATA.SBAKE,G=sb.GSURF;const names=['ws','tank','trafo','shed','lab'],done={};let bakes=0,renders=0;
 const spr=()=>({visible:false,x:0,y:0,width:10,height:10,rotation:0,tint:0});
 B.r={scale:{set(){}},position:{set(){}},children:[]};B.stock=spr();B.car=[spr(),spr()];B.load=[spr(),spr()];B.loco=spr();B.pine=[];
 // az elrendezés helyett: öt épület, a GBASE.bake korlátja szerint
 B.lay=()=>{for(const n of names)if(!done[n]){if(B.lim>=0&&--B.lim<0){B.lim=0;B.mis++;continue}done[n]=1;B.nb++;bakes++}B.yb=0;return K.Vb.Ys};
 B.train=()=>1e9;K.grab=(r,o)=>{renders++;o.c.width=o.c.height=8;return true};G.prep=()=>{G.k=1;return true};G.want=()=>true;sb.HILL.e0=0;
 const d=[],x={drawImage(...a){d.push(a)},fillRect(){},save(){d.push('save')},restore(){},translate(){},rotate(a){d.push(a)},set fillStyle(v){}};
 const V=rx=>({x,w:412,h:800,cx:206,cy:400,Ys:400,rx,ry:0,K:C.K_REF,day:1,zo:1});
 return{sb,B,K,C,x,d,V,n:()=>bakes,r:()=>renders,reset(){for(const k in done)delete done[k]}}};
t('képkockánként egy épület, utána a csempék; közben a régi út sem indul (fb), a korlát mindig visszaáll',()=>{const q=rig(),V=q.V(100);let last=0;
 for(let f=0;f<5;f++){ok(q.K.ground(q.x,V,false),'f'+f);ok(q.n()-last<=1);last=q.n();eq(q.B.lim,-1)}eq(q.n(),5);eq(q.K.st.fb,0);ok(q.K.wm||q.r()>=1);
 for(let f=0;f<12;f++)q.K.ground(q.x,V,false);eq(q.K.wm,false);q.d.length=0;ok(q.K.ground(q.x,V,false));ok(q.d.length>=2);eq(q.n(),5)});
t('épület újrasütésekor a meglévő csempék végig látszanak',()=>{const q=rig(),V=q.V(100);for(let f=0;f<20;f++)q.K.ground(q.x,V,false);q.d.length=0;q.K.ground(q.x,V,false);const n=q.d.length;q.reset();const k=q.K.key;q.K.key=()=>k.call(q.K)+1;
 for(let f=0;f<4;f++){q.d.length=0;ok(q.K.ground(q.x,V,false));eq(q.d.length,n)}});
t('a zónán kívül: homokos udvarral a gyors út megy, nélküle a régi; messze a bázistól nincs mit rajzolni',()=>{const q=rig(),Y=q.sb.SYARD,Z=q.C.ZONE;for(let f=0;f<20;f++)q.K.ground(q.x,q.V(100),false);
 Y.A=0;ok(!q.K.ground(q.x,q.V(Z[0]),false));ok(!q.K.ground(q.x,q.V(Z[1]),false));Y.A=1;for(const m of[Z[0],Z[1],Z[0]-300,Z[1]+400]){for(let f=0;f<12;f++)q.K.ground(q.x,q.V(m),false);ok(q.K.ground(q.x,q.V(m),false),String(m))}
 q.d.length=0;ok(q.K.ground(q.x,q.V(Z[1]+400),false));eq(q.d.length,0)});
t('a vonat a lejtőn a kocsival együtt dől, síkon egyetlen másolás',()=>{const q=rig(),s={x:5,y:9,width:4,height:2,rotation:0};q.d.length=0;q.K.put(q.x,1,s,1);eq(q.d.length,1);eq(JSON.stringify(q.d[0].slice(1)),'[3,6,4,3]');s.rotation=-.4;q.d.length=0;q.K.put(q.x,1,s,1);eq(q.d[0],'save');eq(q.d[1],-.4);eq(JSON.stringify(q.d[2].slice(1)),'[-2,-3,4,3]')});
t('előmelegítés: a menü mögött addig fut, amíg épület készül, de legfeljebb 16 képkocka',()=>{const sb=boot().sb,P=sb.PREW,w=sb.SBK.wm;const go=f=>{P.done=false;P.n=0;P.t0=0;let n=0;for(let i=1;i<40;i++)P.tick(i*8000,()=>{n++;sb.SBK.wm=f(n)});return n};eq(go(()=>false),2);eq(go(n=>n<9),9);eq(go(()=>true),16);sb.SBK.wm=w});
t('bekötés: fölfelé úton a mélyben készülnek',()=>{ok(/if\(W\.SBK\)SBK\.pre\(V\)/.test(rd('render/yard.js')));const q=rig();q.sb.GSURF.k=1;q.K.pre({day:1});eq(q.n(),1);q.K.pre({day:NaN});eq(q.n(),2);eq(q.B.lim,-1)});
};
