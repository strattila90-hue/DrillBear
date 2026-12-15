'use strict';
/* v6.10: Dioráma kőtömbös rétegek (js/hd2drock.js, Z56). */
module.exports=({group,t,eq,near,ok,boot})=>{
const fs=require('fs'),rd=f=>fs.readFileSync(__dirname+'/../'+f,'utf8');
group('Z56) v6.10: kőtömbös rétegek');
const cvs=()=>{const n={c:0};const c=new Proxy({},{get:(o,k)=>k in o?o[k]:(...a)=>{n.c++;for(const v of a)if(typeof v==='number'&&!Number.isFinite(v))n.bad=(n.bad||0)+1},set:(o,k,v)=>{if(typeof v==='number'&&!Number.isFinite(v))n.bad=(n.bad||0)+1;o[k]=v;return true}});return{c,n}};
t('regisztrálva; csak Dioráma módban, turbó és domb nélkül, a rétegzettség után',()=>{const h=rd('index.html'),sw=rd('sw.js');
 ok(h.indexOf('js/hd2drock.js')>0&&sw.includes("'js/hd2drock.js'"));ok(/if\(wbx&&!turbo&&!hl&&window\.HROCK\)try\{HROCK\.draw\(x,li,a,b,w,cx,rx,ry,K,cy\)\}/.test(h));ok(h.indexOf('STRA.draw(x,li')<h.indexOf('HROCK.draw('))});
t('adatok: a talajban nincs tömb; a padok nem keresztezik egymást (szórás < 1), a tömbök szélesebbek a lépésnél',()=>{const g=boot(),D=g.sb.THEMEDATA.HROCK;ok(Object.isFrozen(D));eq(D.L[0],null);
 for(let i=1;i<D.L.length;i++){const [P,w0,w1,ct,sl,am,js]=D.L[i];ok(P>0&&w0>0&&w1>w0&&ct>0&&ct<=1&&sl>=0&&am>=0&&js>=0&&js<1,'réteg '+i);ok(3*am<P*(1-js),'a perem-hullám nem éri el a szomszéd padot: '+i)}
 ok(D.MERGE>=0&&D.MERGE<1&&D.MAXR>0&&D.MAXB>0&&D.TINT>0&&D.SH>0)});
t('rajz: normál, minden réteg, rossz bemenet (NaN, 0, végtelen, üres sáv) – nem dob, nem ad ki nem véges számot, korlátos munka; az alfa visszaáll',()=>{const g=boot(),H=g.sb.HROCK;
 for(let li=-1;li<9;li++)for(const a of[[0,900,412,206,0,0,10,450],[100,600,412,206,1e5,3e4,10,450],[0,900,412,206,-77.7,123.4,10,450]]){const {c,n}=cvs();c.globalAlpha=1;c.lineWidth=1;H.draw(c,li,...a);ok(!n.bad,li+' '+a);ok(n.c<4e4,'hívások '+n.c);eq(c.globalAlpha,1)}
 for(const a of[[NaN,900,412,206,0,0,10,450],[0,900,412,206,NaN,0,10,450],[0,900,412,206,0,0,0,450],[0,900,412,206,0,0,Infinity,450],[0,900,412,206,0,0,.001,450],[0,900,412,206,0,0,10,NaN],[500,500,412,206,0,0,10,450]]){const {c,n}=cvs();H.draw(c,2,...a);ok(!n.bad,String(a));ok(n.c<4e4)}});
t('zero-GC: a rajzban és a segédfüggvényekben nincs closure, tömb vagy összefűzött szöveg',()=>{const s=rd('js/hd2drock.js'),i=s.indexOf('function bnd'),j=s.indexOf('W.HROCK=H',i);ok(i>0&&j>i);ok(!/=>|\bnew\b|`|\[\s*\]|=\[|,\[|\+'|'\+/.test(s.slice(i,j)))});
t('jármű: Dioráma módban élesebb világpuffer (2× sűrűség) és 30%-kal nagyobb gép, a lánctalp alja a helyén',()=>{const g=boot(),D=g.sb.THEMEDATA,h=rd('index.html');eq(D.PIX_CSS,.5);eq(D.PIX_MAX_DP,2);near(D.VEH_SC,1.3,1e-9);ok(D.VEH_AY>0);
 ok(/x\.rotate\(ang\);if\(wbx\)\{[^}]*const vs=THEMEDATA\.VEH_SC,ay=THEMEDATA\.VEH_AY\*K\*Math\.abs\(Math\.cos\(ang\)\);x\.translate\(0,ay\);x\.scale\(vs,vs\);x\.translate\(0,-ay\)\}BMX=bodyM/.test(h))});
t('joystick: a puszta érintés nem indít; a kitérés a leérkezési ponttól számít',()=>{const g=boot(),S=g.T.S,J=g.sb.JOY;g.engineOn();S.fuel=900;S.depth=0;S.x=0;
 J.drag={cx:0,cy:0,R:40,id:1,t:0,moved:false,was:false,sx:30,sy:-30,ox:30,oy:-30,ua:0};const mv=(x,y)=>J.move({pointerId:1,clientX:x,clientY:y});
 mv(31,-31);eq(J.dir,null,'apró remegés');mv(34,-33);eq(J.dir,null,'holtjátékon belül');mv(62,-30);eq(J.dir,'R','a leérkezéstől jobbra');J.drag=null;J.center();g.sb.stp&&g.sb.stp()});
t('joystick: felfelé csak nagy kitéréssel és tartás után indul (biztonsági retesz); lefelé és oldalra azonnal',()=>{const g=boot(),S=g.T.S,J=g.sb.JOY;g.engineOn();S.fuel=900;S.depth=0;S.x=0;ok(J.UP_F>J.DZ&&J.UP_MS>=200);ok(/class="jLk"/.test(J.ui()));
 const gl=[],og=g.sb.go;g.sb.go=d=>{gl.push(d)};const dr=()=>{J.drag={cx:0,cy:0,R:40,id:1,t:0,moved:true,was:false,sx:0,sy:0,ox:0,oy:0,ua:0};J.dir=null};const mv=(x,y)=>J.move({pointerId:1,clientX:x,clientY:y});
 dr();mv(0,-16);eq(J.dir,null,'kis kitérés felfelé: nem indul');eq(J.drag.ua,0);
 mv(0,-32);eq(J.dir,null,'nagy kitérés, de még nincs tartás');ok(J.drag.ua>0);ok(J.ap>=0&&J.ap<1);
 J.drag.ua=-1e12;mv(0,-32);eq(J.dir,'U','tartás után indul');eq(gl.indexOf('U'),gl.length-1);
 dr();mv(0,-32);mv(0,-10);eq(J.drag.ua,0,'visszaengedve a retesz nullázódik');mv(0,-32);eq(J.dir,null);
 dr();mv(0,30);eq(J.dir,'D','lefelé azonnal');dr();mv(-30,0);eq(J.dir,'L','oldalra azonnal');
 const s=rd('js/joy.js');ok(/if\(g&&g\.ua&&JOY\.dir!=='U'\)/.test(s),'a képkocka-horog befejezi a tartást mozdulatlan ujjnál is');J.drag=null;g.sb.go=og;J.center()});
t('sár: a föld alatt koszolódik (fúrva gyorsabban), a felszínen tisztul, esőben gyorsabban; 0..1 között marad; rossz bemenet nem rontja el',()=>{const g=boot(),M=g.sb.HMUD,T=g.sb.THEMEDATA.HMUD;ok(Object.isFrozen(T));
 const h=rd('index.html');ok(h.indexOf('js/hd2dmud.js')>0&&rd('sw.js').includes("'js/hd2dmud.js'"));ok(/if\(HM\)HM\.grade\(c,bw,bh,m\);if\(HM&&window\.HMUD\)HMUD\.paint\(c\);/.test(h));ok(/if\(wbx&&window\.HMUD\)\{HMUD\.tint\(layer\(Math\.max\(ry,0\)\)\[4\]\);HMUD\.step\(dt,ry,act,dr,window\.HWX\?HWX\.wet\(\):0\)\}/.test(h));
 M.v=0;for(let i=0;i<60;i++)M.step(.1,50,true,true,0);const a=M.v;M.v=0;for(let i=0;i<60;i++)M.step(.1,50,true,false,0);ok(a>M.v&&M.v>0,'fúrva gyorsabban');
 M.v=0;for(let i=0;i<20000;i++)M.step(.25,50,true,true,0);eq(M.v,1);M.step(1e9,50,true,true,0);eq(M.v,1);
 M.v=.5;M.step(1,0,false,false,0);const dry=.5-M.v;M.v=.5;M.step(1,0,false,false,1);ok(.5-M.v>dry*3,'eső lemossa');M.v=0;M.step(5,0,false,false,1);eq(M.v,0);
 M.v=.5;for(const a of[[NaN,50,true,true,0],[-1,50,true,true,0],[Infinity,50,true,true,0],[.1,NaN,true,true,NaN]])M.step(...a);ok(M.v>=0&&M.v<=1&&Number.isFinite(M.v));
 M.tint('#7f4e1f');ok(/^#[0-9a-f]{6}$/.test(M.col)&&/^#[0-9a-f]{6}$/.test(M.dry));const c0=M.col;M.tint('nem szín');M.tint(null);eq(M.col,c0);
 for(const v of[0,.3,1]){M.v=v;const {c,n}=cvs();c.globalAlpha=1;c.globalCompositeOperation='source-over';M.paint(c);ok(!n.bad);eq(c.globalAlpha,1);eq(c.globalCompositeOperation,'source-over');if(v===0)eq(n.c,0)}});
t('időjárás: váltakozik (nap, eső, vihar, hó), átúszik, a hó gyűlik és olvad, a villám elhalványul; minden 0..1 között',()=>{const g=boot(),H=g.sb.HWX,T=g.sb.THEMEDATA.HWX;ok(Object.isFrozen(T));eq(T.W.length,4);ok(T.DUR[0]>0&&T.DUR[1]>=T.DUR[0]&&T.TR>0);
 ok(rd('index.html').indexOf('js/hd2dweather.js')>0&&rd('sw.js').includes("'js/hd2dweather.js'"));
 const seen={};let x=1;H.rnd=()=>{x=(x*16807)%2147483647;return x/2147483647};H.set(0);for(let i=0;i<30000;i++){H.upd(.25);seen[H.kind()]=1;for(let k=0;k<4;k++)ok(H.k(k)>=0&&H.k(k)<=1+1e-9);ok(H.wet()>=0&&H.wet()<=1)}
 ok(seen.sun&&seen.rain&&seen.storm&&seen.snow,'mind előfordul: '+Object.keys(seen));
 H.set(3);H.t=1e9;H.snow=0;for(let i=0;i<400;i++)H.upd(.25);ok(H.snow>.5);H.set(0);H.t=1e9;for(let i=0;i<2000;i++)H.upd(.25);eq(H.snow,0);
 H.set(2);H.t=1e9;H.rnd=()=>.001;H.upd(.1);ok(H.fl>.9);H.rnd=()=>.99;for(let i=0;i<20;i++)H.upd(.1);ok(H.fl<.05);eq(H.wet(),1);
 for(const a of[NaN,-1,Infinity])H.upd(a);ok(Number.isFinite(H.f)&&Number.isFinite(H.t))});
t('időjárás rajz: minden fajtánál, nappal és éjjel, rossz bemenetre sem ad ki nem véges számot; a föld alatt (felszín a kép fölött) nem rajzol',()=>{const g=boot(),H=g.sb.HWX;
 for(let k=0;k<4;k++)for(const day of[0,1,NaN]){H.set(k);H.snow=.8;H.fl=k===2?1:0;const {c,n}=cvs();c.globalAlpha=1;c.globalCompositeOperation='source-over';H.draw({x:c,w:412,h:915,Ys:400,day,ts:12345,rx:3});ok(!n.bad,k+' '+day);eq(c.globalAlpha,1);eq(c.globalCompositeOperation,'source-over')}
 for(const V of[{w:412,h:915,Ys:-300,day:1,ts:0},{w:412,h:915,Ys:NaN,day:1,ts:0},{w:0,h:915,Ys:300,day:1,ts:0},{w:412,h:915,Ys:300,day:1,ts:NaN}]){const {c,n}=cvs();V.x=c;H.draw(V);ok(!n.bad);if(!(V.Ys>4)||!(V.w>0))eq(n.c,0)}
 H.draw(null);H.draw({});H.set(0);H.fl=0});
t('zero-GC: a sár és az időjárás rajza nem foglal (a csapadék Float32Array-ben)',()=>{for(const [f,a,b] of[['js/hd2dmud.js',' step(dt,ry','W.HMUD=M'],['js/hd2dweather.js',' draw(V){','W.HWX=H']]){const s=rd(f),i=s.indexOf(a),j=s.indexOf(b,i);ok(i>0&&j>i,f);const body=s.slice(i,j).replace(/kind\(\)\{[^\n]*\n/,'');ok(!/=>|\bnew\b|`|\[\s*\]|=\[|,\[|\+'|'\+/.test(body),f)}});
t('verzió: VER 6.10, sw gyorsítótár v208',()=>{ok(/VER='6\.10'/.test(rd('index.html')));ok(/V='drillup-v208'/.test(rd('sw.js')))});
};
