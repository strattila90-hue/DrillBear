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
t('verzió: VER 6.10, sw gyorsítótár v208',()=>{ok(/VER='6\.10'/.test(rd('index.html')));ok(/V='drillup-v208'/.test(rd('sw.js')))});
};
