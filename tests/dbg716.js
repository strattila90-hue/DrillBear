'use strict';
/* v7.16 debug kör: sérült mentés és ismeretlen irány nem dob kivételt; régi útvonal egyszer tömörül */
const vm=require('vm');
module.exports=({group,t,eq,near,ok,boot})=>{
group('Z107) v7.16 debug: sérült mentés, ismeretlen irány, régi út tömörítése');
t('sérült mentés (u szöveg, set null, cg tömb, NaN mélység, ismeretlen irány) betölt; a játék fut és fúr',()=>{
 const g=boot({store:{drillup1:JSON.stringify({v:8,cash:'sok',depth:null,x:'a',fuel:-5,hp:1e9,st:'X',tr:'szemét',set:null,cg:[],u:'nincs',tn:{}})}}),S=g.T.S;
 ok(S.u&&typeof S.u==='object'&&Number.isInteger(S.u.g),'u alapértékre');eq(S.st,'idle');ok([S.cash,S.depth,S.fuel,S.hp].every(Number.isFinite));eq(S.hp,100);
 eq(g.frames(120),[]);try{g.engineOn()}catch(e){}S.fuel=500;vm.runInContext("go('D')",g.sb);eq(g.frames(400),[]);ok(S.depth>0)});
t('ismeretlen irány a futó játékban (hibás hívás): a lépés megáll, nem dob kivételt minden képkockában',()=>{
 const g=boot(),S=g.T.S;try{g.engineOn()}catch(e){}S.st='S';eq(g.frames(60),[]);eq(S.st,'idle')});
t('v7-es mentés tömörítetlen visszaút-verme betöltéskor egyszer tömörül, a végpont azonos',()=>{
 const g=boot({store:{drillup1:JSON.stringify({v:7,cash:1e5,depth:30,x:0,tr:Array.from({length:30},()=>['D',1]),st:'idle',fuel:300})}}),S=g.T.S;
 eq(S.tr.length,1);near(S.tr[0][1],30,1e-9);eq(S.v,8)});
t('felület: a Műhely Gépészet füle angolul rövid, a depó szalagcsempe magyarul elválasztható, a logó keskeny kijelzőn rövidül',()=>{
 const fs=require('fs'),R=__dirname+'/../';
 ok(/\['g','gear','Gépészet','Engine'\]/.test(fs.readFileSync(R+'js/blueprint.js','utf8')),'Engine');
 const d=fs.readFileSync(R+'js/depotscene.js','utf8');ok(/ó\\u00ADszalag/.test(d),'lágy kötőjel a szalagnál');
 const h=fs.readFileSync(R+'index.html','utf8');ok(/DrillUp<span class="brQ"> Core Quest<\/span><\/b>/.test(h),'logó szakasz');
 ok(/@media \(max-width:419\.98px\)\{#top \.brand \.brQ\{display:none\}\}/.test(fs.readFileSync(R+'ui/screens.css','utf8')),'keskeny: rövid logó');
 ok(/#upS \.upT b\{white-space:normal;overflow-wrap:normal;hyphens:manual/.test(fs.readFileSync(R+'ui/screens.css','utf8')),'keskeny: depó csempefelirat törhet');
 const k=fs.readFileSync(R+'ui/screens/knowledge.css','utf8');ok(/\.knR span\{[^}]*overflow-wrap:normal/.test(k)&&!/\.knR span\{[^}]*anywhere/.test(k),'gyűrűfelirat nem törik szó közben')});
t('depó csempe: magyarul lágy kötőjellel, angolul változatlan forrásszöveg (a DOM-fordítás egyezik)',()=>{
 const g=boot(),sb=g.sb;const h=vm.runInContext("DX.strip()",sb);ok(h.includes('Szállító\u00ADszalag'),'HU');
 vm.runInContext("I18N.lang='en'",sb);const e=vm.runInContext("DX.strip()",sb);vm.runInContext("I18N.lang='hu'",sb);ok(e.includes('<b>Szállítószalag</b>'),'EN forrás')});
};
