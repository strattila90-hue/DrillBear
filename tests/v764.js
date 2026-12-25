'use strict';
/* v7.64: füst a járaton belül, Vissza gomb szintjei, áttűnés a menü és a játék között */
module.exports=({group,t,eq,ok,boot})=>{
const fs=require('fs'),rd=f=>fs.readFileSync(__dirname+'/../'+f,'utf8');
group('Z190) v7.64: füst, Vissza gomb');
t('füst: mélyben a vágóút a járat szakaszait fedi, a felszín közelében és NaN bemenetnél nincs vágás',()=>{const s=boot().sb,M=s.SMK,R=[],c={beginPath(){},rect(...a){R.push(a)}};
 ok(!M.deep(0,5));ok(!M.deep(0,NaN));ok(M.deep(0,900));
 eq(M.path(c,[[0,0,0,900]],0,900,0,-9000,10),1);const[x,y,w,h]=R[0];eq(Math.round(x*10)/10,-23);eq(Math.round(w*10)/10,46);ok(y<=-590&&Math.abs(y+h-23)<.01,'alja '+(y+h));
 eq(M.path(c,[[500,0,500,20]],0,900,0,0,10),0,'távoli járat');eq(M.path(c,[],0,900,0,0,10),0)});
t('füst: ha nincs mire vágni, mélyben nem rajzol; a szikra és a kődarab nem ide tartozik',()=>{const s=boot().sb;let n=0,cl=0;const c={save(){},restore(){},beginPath(){},rect(){},clip(){cl++},arc(){n++},fill(){},drawImage(){n++}};
 const pr=[{t:'k',x:0,y:900,l:1},{t:'sp',x:0,y:900,l:1},{t:'ch',x:0,y:900,l:1}];
 s.SMK.draw(c,pr,{x:0,depth:900,tn:[]},0,0,10);eq(n,0);s.SMK.draw(c,pr,{x:0,depth:900,tn:[[0,0,0,900]]},0,0,10);eq(n,1);eq(cl,1);s.SMK.draw(c,pr,{x:0,depth:0,tn:[]},0,0,10);eq(n,2);eq(cl,1)});
t('Vissza: lapról Fúrásra, onnan a főmenübe; a főmenüben az első nyomás figyelmeztet, a második kilép, késve újra figyelmeztet',()=>{const g=boot(),s=g.sb,vm=require('vm'),ev=c=>vm.runInContext(c,s);let mm=null;
 s.document.getElementById=k=>k==='mm'?mm:null;ev('showMM=()=>{__sh=(globalThis.__sh||0)+1}');
 ev('tab=3');eq(s.NAT.sysBack(),'stay');eq(ev('tab'),0);eq(ev('globalThis.__sh||0'),0);
 eq(s.NAT.sysBack(),'stay');eq(ev('__sh'),1);
 mm={style:{},remove(){}};s.MM2.on=()=>true;s.MM2.cur=null;eq(s.NAT.back(),false);
 eq(s.NAT.sysBack(),'stay');g.advance(1000);eq(s.NAT.sysBack(),'exit');
 eq(s.NAT.sysBack(),'stay');g.advance(9000);eq(s.NAT.sysBack(),'stay')});
t('Vissza: a főmenü ablaka és a beállítások is egy szintet lépnek',()=>{const s=boot().sb,vm=require('vm');s.document.getElementById=k=>k==='mm'?{style:{}}:null;vm.runInContext('__m=0;showMM=()=>{__m++}',s);
 s.MM2.on=()=>true;s.MM2.cur='sav';ok(s.NAT.back());eq(s.MM2.cur,null);s.MM2.on=()=>false;ok(s.NAT.back());eq(vm.runInContext('__m',s),1)});
t('bekötés: Androidon a MainActivity hívja; szkriptsor és sw-lista; a szöveg minden nyelven',()=>{ok(/NAT\.sysBack\(\)/.test(rd('mobile/android/app/src/main/java/hu/strattila90/corequest/MainActivity.java')));
 for(const f of['js/backnav.js','render/smoke.js'])ok(rd('index.html').includes('"'+f+'"')&&rd('sw.js').includes("'"+f+"'"),f);ok(!/popstate/.test(rd('js/native.js')))});
};
