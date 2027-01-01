'use strict';
/* v8.59: az üzenetszalag nem méretezi át a játékképet (js/feel.js, ui/screens/compact.css); a szándékosan ritkított kép nem akadás (js/dlog.js). */
const fs=require('fs'),R=require('path').join(__dirname,'..')+'/',rd=f=>fs.readFileSync(R+f,'utf8');
module.exports=({group,t,eq,ok,boot})=>{
group('Z859) v8.59: állandó méretű játékkép, pontos akadásnapló');
t('akadásküszöb: korlát nélkül 50 ms, ritkított képnél a képkockaidő másfélszerese fölött; hibás értéknél is véges',()=>{const L=boot().sb.DLOG.hitchLim;eq(L(0),50);eq(L(1000/60),50);ok(L(50)>60&&L(50)<100);ok(L(1000/6)>175&&L(1000/6)<334,'egy kimaradt képkocka még látszik');for(const v of[NaN,undefined,-5])eq(L(v),50)});
t('a napló a 6 kép/mp-es takarékos módot nem írja akadásnak, a valódi késést igen; visszaváltáskor sincs hamis sor',()=>{const W=boot().sb,D=W.DLOG,M=W.MOB;let n=0;const o=D.hitch;D.hitch=()=>{n++};const sv=M.sv,rs=M.rs,pe=M.period;let p=0;M.period=()=>p;
 try{let q=1e6;const go=d=>{q+=d;D.poll(q)};M.rs=false;M.sv=0;go(16);go(16);n=0;M.sv=6;p=1000/6;go(167);go(167);go(175);eq(n,0,'ritkított');go(400);eq(n,1,'valódi késés');M.sv=0;p=0;go(167);eq(n,1,'visszaváltás');go(16);go(80);eq(n,2,'teljes ütemnél 80 ms akadás')}finally{D.hitch=o;M.sv=sv;M.rs=rs;M.period=pe}});
t('üzenet: a sáv magassága a megjelenéskor azonnal (a 60 ms-os várakozás előtt) mérődik; a rejtett sáv fix magasságú',()=>{const s=rd('js/feel.js');ok(s.includes('if(!FEEL.mm()){FEEL.wrap(e);Promise.resolve().then(()=>{if(FEEL.cur===t)FEEL.wrap(e)})}'));const c=rd('ui/screens/compact.css');ok(/#toast#toast\{margin:0 0 -20px!important\}/.test(c));ok(/#toast#toast\.tshow\{margin:0 0 calc\(-1\*var\(--th,26px\)\)!important\}/.test(c))});
t('lapváltáskor a pult osztálya a váltással együtt cserélődik',()=>ok(rd('index.html').includes('CDK.vis!==CDK.shown())try{CDK.tick()}')));
t('a Pixi-világ rajzának részei külön nevet kapnak a naplóban, és a metódusok léteznek',()=>{const W=boot().sb,L=W.HJOB.LIST;for(const[o,k]of[['GFX','size'],['WGL','up'],['GFXP','mergeW']]){ok(L.some(q=>q[0]===o&&q[1]===k),o+'.'+k);if(W[o])eq(typeof W[o][k],'function',o+'.'+k);ok(!W[o]||!Object.isFrozen(W[o]),o+' nem lezárt')}});
};
