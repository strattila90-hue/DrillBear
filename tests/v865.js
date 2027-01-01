'use strict';
/* v8.65: a csőműszerek a lapváltást túlélik (render/tubes.js); a Depó hátsó rétege részletekben készül, amíg a képei nincsenek a videokártyán (render/depot2) */
const fs=require('fs'),path=require('path'),rd=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
module.exports=({group,t,eq,ok,boot})=>{
group('v8.65: lapváltás akadás nélkül');
const K2=sb=>{const K=sb.D2K,out=[];K.im=(k,...a)=>out.push(['im',k,...a].join());K.shade=(...a)=>out.push(['sh',...a].join());K.lap=(k,n,...a)=>out.push(['lap',k,n,...a].join());
 K.x={createLinearGradient:()=>({addColorStop(...a){out.push('g'+a.join())}}),fillRect(...a){out.push('r'+a.join())}};return out};
t('a részletek együtt ugyanazt rajzolják, ugyanabban a sorrendben, mint az egész réteg',()=>{const sb=boot({dp2:1}).sb,Y=sb.D2Y;for(const n of[0,.5,1,1.25,2]){const a=K2(sb);Y.back(n);const b=K2(sb);let m=0;for(let i=0;i<Y.BACK_N;i++){const q=b.length;Y.back(n,i);ok(b.length>q,'részlet '+i);m++}eq(m,Y.BACK_N);eq(a.length,b.length);eq(a.join('|'),b.join('|'))}});
t('a részletek száma egyezik a listával, egyik nagy kép sem kerül egy részletbe egy másikkal',()=>{const sb=boot({dp2:1}).sb,Y=sb.D2Y,big=['ground','town','wall','apron','lap'];let th=0;try{K2(sb);Y.back(0,Y.BACK_N)}catch(e){th=1}eq(th,1);
 for(let i=0;i<Y.BACK_N;i++){const o=K2(sb);Y.back(0,i);const s=new Set(o.map(v=>v.split(',')).map(v=>v[0]==='lap'?'lap':v[1]).filter(v=>big.includes(v)));ok(s.size<=1,i+': '+[...s])}});
t('a jelenet: első nyitáskor képkockánként egy részlet, utána egyben; méretváltáskor elölről',()=>{const sb=boot({dp2:1}).sb,D=sb.D2S,Y=sb.D2Y,K=sb.D2K,cv=(w,h)=>({clientWidth:w,clientHeight:h,width:1,height:1,getBoundingClientRect:()=>({top:0,bottom:h,height:h})});const log=[],ob=Y.back,of=Y.front,on=Y.night,fa=D.faces;
 Y.back=(n,i)=>log.push(i===undefined?'egész':i);Y.front=()=>log.push('elöl');Y.night=()=>{};D.faces=c=>c||{};const run=c=>{log.length=0;let f=0;while(!D.size(c)&&f<40)f++;return f};
 try{const seq='0,1,2,3,4,5,elöl';K.ln=7;let c=cv(390,500);eq(run(c),Y.BACK_N+1);eq(log.join(),seq);eq(run(c),0);c=cv(390,520);eq(run(c),2);eq(log.join(),'egész,elöl');
  K.ln=8;c=cv(390,540);log.length=0;D.size(c);D.size(c);eq(log.join(),'0,1');c=cv(390,560);run(c);eq(log.join(),seq)}finally{Y.back=ob;Y.front=of;Y.night=on;D.faces=fa}});
t('a csőműszerek doboza lapváltáskor ugyanaz marad, a nyomás felirata sosem üres',()=>{const s=rd('render/tubes.js');ok(/box\._l===lg&&T\[0\]\.cv&&T\[1\]\.cv\)\{st\.appendChild\(box\);TUB\.close\(\);return true\}/.test(s));ok(s.includes('id="tbGV"><b>–</b>'))});
};
