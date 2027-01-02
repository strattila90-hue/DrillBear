'use strict';
/* v8.11: Műhely – alapból a teljes gép, a játék mostani modelljéből (BPM), élő tervrajzhatással; az alkatrészek közös szintsora (tests/v810.js) */
module.exports=({group,t,eq,near,ok,boot})=>{
const fs=require('fs'),rd=f=>fs.readFileSync(__dirname+'/../'+f,'utf8');
group('v8.11) Műhely: teljes gép, élő tervrajz');
t('alapból a teljes gép látszik; alkatrészre koppintva is a gép marad, rajta a kijelölés (v8.73); a Műhelybe visszatérve újra a teljes gép',()=>{const g=boot(),X=g.sb,BP=X.BP,run=s=>require('vm').runInContext(s,X);BP.sub='g';ok(BP.all);ok(/id="bpdC"/.test(BP.html())&&/id="bpdX"/.test(BP.html())&&/id="bpdL"/.test(BP.html()));
 run('tab=1');X.BPM.tick();BP.pick('t');ok(!BP.all&&/id="bpdC"/.test(BP.html()));X.BPM.tick();ok(!BP.all,'a Műhelyben maradva nem ugrik vissza');run('tab=0');X.BPM.tick();ok(BP.all);eq(BP.dx,false)});
t('videokártya nélkül a sík rajz marad, és egyetlen szinten sem olvad a háttérbe',()=>{const X=boot().sb,B=X.BPD;eq(X.BPM.paint('d'),false);for(let l=0;l<10;l++)for(const k of['h','f','l']){const c=B.lift(B.col(k,Object.assign(B.st('d'),{lh:l,lf:l,ll:Math.min(l,4),hw:100,tk:100})));ok(Math.max(...c)>=149.9&&Math.max(...c)<=255,k+l+' '+c)}
 eq(B.lift([200,10,10]),[200,10,10]);ok(B.lift([0,0,0]).every(Number.isFinite))});
t('a mozgás csak CSS; „kevesebb mozgás” mellett áll, és a röntgensáv nem látszik; a sáv és a benne lévő rajz fedésben marad',()=>{const X=boot().sb,c=rd('ui/screens/blueprint.css'),K=[...c.matchAll(/@keyframes (\w+)/g)].map(m=>m[1]);ok(K.length>=6);for(const k of K)ok(X.NAT.PULSE.includes(k),k);
 ok(/\.bpsw\{[^}]*width:20%[^}]*opacity:0/.test(c)&&/width:500%/.test(c));const m=(n,p)=>+c.match(new RegExp('@keyframes '+n+'.*?'+p+'\\{transform:translateX\\((-?\\d+)%'))[1];for(const p of['30%','100%'])eq(m('bpsw',p)*.2+m('bpsx',p),0,p)});
t('a géptől különálló foltok (füstmaradék) eltűnnek, a gép marad; üres kiindulópontnál semmi nem változik',()=>{const M=boot().sb.BPM,p=new Uint8ClampedArray(6*4*4),A=(x,y)=>p[(y*6+x)*4+3];for(const[x,y]of[[1,2],[2,2],[2,3],[5,0],[0,0]])p[(y*6+x)*4+3]=200;eq(M.alone(p,6,4,4,1),false);eq(A(5,0),200);eq(M.alone(p,6,4,-1,9),false);eq(M.alone(p,6,4,1,2),true);eq([A(1,2),A(2,2),A(2,3),A(5,0),A(0,0)],[200,200,200,0,0])});
t('sötétítő bővítmény (Dark Reader) nem színezi át a játékot és a 3D-oldalt; a rajz fölötti sarokjelek színe nem változóból jön',()=>{const fs=require('fs'),p=require('path'),r=f=>fs.readFileSync(p.join(__dirname,'..',f),'utf8');for(const f of['index.html','medve/index.html','medve/en.html'])ok(/<meta name="darkreader-lock">/.test(r(f)),f);const c=r('ui/screens/workshop.css'),i=c.indexOf('#v.wsv .bpbox::after{');ok(i>0&&!c.slice(i,c.indexOf('}',i)).includes('var('))});
t('bekötés: szkript, stílus, gyorsítótár',()=>{const h=rd('index.html'),s=rd('sw.js');for(const f of['data/bpmach.js','render/bpmach.js','ui/screens/blueprint.css'])ok(h.includes(f)&&s.includes("'"+f+"'"),f)});
};
