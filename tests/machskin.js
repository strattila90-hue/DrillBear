/* DrillUp – v8.03: a gép szintenkénti anyagképei: képek, listák, szintfény, udvar, betöltés és visszaesés */
'use strict';
const fs=require('fs'),path=require('path'),ROOT=path.join(__dirname,'..');
const rd=f=>fs.readFileSync(path.join(ROOT,f),'utf8');
module.exports=({group,t,eq,ok,boot})=>{
group('v8.03) a gép szintenkénti anyaga');
t('mind a tíz szinthez megvan az öt kép, együtt 4 MB alatt, és az előtöltésben, a csomagokban is benne vannak',()=>{const D=boot().sb.MSKDATA,m=rd('sw.js').match(/SKIN_PRE=\[([^\]]*)\]/)[1];let n=0,sum=0;
 for(let l=0;l<10;l++)if(D.HAS[l])for(const k of[...D.HULL,...D.HEAD]){const f=D.DIR+k+(l+1)+'.webp';ok(fs.existsSync(path.join(ROOT,f)),f);ok(m.includes("'"+f+"'"),'sw: '+f);sum+=fs.statSync(path.join(ROOT,f)).size;n++}
 eq(n,50);eq((m.match(/'/g)||[]).length,104);/* + a festett gép mozgó alkatrészei: parts.webp, a Műhely kijelölése: neon.webp */for(const f of['parts','neon'])ok(m.includes("'assets/skin/"+f+".webp'"),f);ok(sum<4e6,'méret '+sum);ok(/SKIN_PRE/.test(rd('tools/webfiles.js')));ok(/OPT=\[[^\]]*SKIN_PRE/.test(rd('sw.js')))});
t('szintfény és udvar: véges, 0 és 1 közötti; hibás és szélső bemenetnél is',()=>{const{MSKC:C,MSKDATA:D}=boot().sb;
 for(const l of[-3,0,4,9,99,NaN,undefined])for(const s of[0,1.1,1e9,NaN,Infinity])for(const d of[0,6.371e6,NaN,-5]){const g=C.glow(D,l,s,false),a=C.aura(D,l,d,s,false);ok(g>=0&&g<=1&&a>=0&&a<=1,[l,s,d,g,a].join())}
 eq(C.glow(D,0,1,false),0);eq(C.aura(D,0,0,0,false),0);ok(C.aura(D,9,0,0,true)>C.aura(D,9,5e6,0,true),'a forró rétegben halványabb');ok(C.aura(D,9,5e6,0,true)>0)});
t('„kevesebb mozgás” mellett nincs lüktetés; egyébként lassú, nem villog',()=>{const{MSKC:C,MSKDATA:D}=boot().sb;eq(C.glow(D,9,0,true),C.glow(D,9,1.3,true));ok(C.glow(D,9,1.1,false)!==C.glow(D,9,0,false));ok(D.PULSE_HZ<1)});
t('a kép csak a betöltés után kerül a gépre; hibánál a régi kinézet marad; a tár nem nő',()=>{const{sb}=boot(),M=sb.MSK,D=sb.MSKDATA,made=[],I0=sb.Image;sb.Image=function(){made.push(this);this.width=8;this.height=8};
 try{M.off=false;eq(M.img('b',9),null);eq(made.length,2);eq(M.img('z',9),null);eq(made.length,2,'nem tölti le kétszer');const n=M.n;made.forEach(i=>i.onload());ok(M.img('b',9)&&M.img('z',9));eq(M.n,n+1);
  const k=made.length;eq(M.img('h',2),null);eq(made.length,k+3);made[k].onerror();made[k+1].onload();made[k+2].onload();eq(M.img('h',2),null);eq(M.n,n+1);
  for(let l=0;l<9;l++)M.ready(0,l);const q=made.length;M.ready(0,9);eq(made.length,q+2,'a legrégebbi szint felszabadult');M.off=true;eq(M.ready(0,8),false)}finally{sb.Image=I0;M.off=false}});
t('minden képkockában a gép körvonala azonos méretű képből jön (fej 5×4 kocka, test a festett testtel azonos)',()=>{const w=(f)=>{const b=fs.readFileSync(path.join(ROOT,f));const c=b.toString('latin1',12,16);if(c==='VP8X')return[1+b.readUIntLE(24,3),1+b.readUIntLE(27,3)];if(c==='VP8 ')return[b.readUInt16LE(26)&16383,b.readUInt16LE(28)&16383];const v=b.readUInt32LE(21);return[1+(v&16383),1+(v>>14&16383)]};
 for(let l=1;l<=10;l++){eq(w('assets/skin/h'+l+'.webp').join(),'1250,1720');eq(w('assets/skin/b'+l+'.webp').join(),'1258,499');eq(w('assets/skin/c'+l+'.webp').join(),'250,430');eq(w('assets/skin/f'+l+'.webp').join(),'256,256')}});
t('weboldal: a Vercel csak az éles (elo) ágat építi, a munkaágak nem viszik el a napi keretet',()=>{const g=JSON.parse(rd('vercel.json')).git.deploymentEnabled;eq(JSON.stringify(g),JSON.stringify({'**':false,elo:true}));ok(/refs\/heads\/elo/.test(rd('.github/workflows/web.yml')))});
};
