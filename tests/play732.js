'use strict';
/* v7.32: játékmenet-finomítások – helyben fordulás, behúzódó kémény, fék LE állásban, izzó féklap, letétel, felszíni lámpák, tudományos oldal (Z152). */
module.exports=({group,t,eq,near,ok,boot})=>{
const fs=require('fs'),vm=require('vm'),rd=f=>fs.readFileSync(__dirname+'/../'+f,'utf8'),fin=Number.isFinite,SEED=require('./harness').GAS_FREE_SEED;
const mk=(o={})=>{const g=boot(Object.assign({seed:SEED,erect:1},o));g.engineOn();g.T.S.set.sc=60;g.T.S.fuel=5e4;return g},R=(g,s)=>vm.runInContext(s,g.sb);
group('Z152) v7.32: játékmenet-finomítások');

t('helybenfordulás: a gép közepe a helyén marad (az orr lép át), hazaúton legfeljebb a hátralévő úttal; hibás bemenet: 0',()=>{const g=mk(),G=g.sb.GRN,S=g.T.S;S.x=200;S.depth=0;S.st='R';
 const a=G.lever(Math.PI,0);ok(a>0,'kar: '+a);let dx=0,y=Math.PI;for(let i=1;i<=50;i++){const y1=Math.PI*(1-i/50);dx+=a*(Math.cos(y1)-Math.cos(y));y=y1}near(dx,2*a,1e-9,'fél fordulat = 2 kar');near((200+dx)-a,200+a,1e-9,'közép');
 S.st='H';S.tr=[['R',1]];ok(2*G.lever(Math.PI,0)<=1+1e-9,'hazaúton nem lép túl');eq(G.lever(0,0),0);
 const V=g.sb.VOL,v=V.SITES[0].x;V.gearOk=()=>false;S.st='L';S.x=v+V.HOT+2;ok(2*G.lever(0,Math.PI)<=1.5+1e-9,'a vulkán forró zónájába nem lép be');V.gearOk=()=>true;ok(2*G.lever(0,Math.PI)>2);eq(V.room(NaN,1),Infinity)});
t('oldalváltás nélkül áll fel és dől le: jobbra néző gép +90°, balra néző −90°; felállás közben a szög nem vált előjelet',()=>{for(const [yw,sg]of[[0,1],[Math.PI,-1]]){const g=mk(),H=g.sb.HYD;R(g,'yaw='+yw+';yawT='+yw);eq(H.side(),sg);H.pose=0;H.start(1);let mx=0;for(const p of[0,.2,.4,.6,.8,1]){H.seq.p=p;const a=H.ang();ok(fin(a)&&a*sg>=-1e-9,'előjel '+a);mx=Math.max(mx,Math.abs(a))}near(mx,Math.PI/2,1e-6);H.finish();near(H.ang(),sg*Math.PI/2,1e-9)}});
t('álló gép képe nem remeg: a lengés a haladási sebességgel (pv) arányos',()=>{const ix=rd('index.html');ok(/\*pv/.test(ix));const g=mk();g.T.S.st='idle';g.frames(200,30);const a=R(g,'typeof pv==="number"?pv:0');near(a,0,.02)});

t('fék LE állásban: zuhanás közben behúzva megállít és rögzít; induláskor már behúzva lassított leereszkedés marad',()=>{const g=mk(),S=g.T.S,N=g.sb.NET;S.set.abk=0;S.tn=[[0,0,0,3000]];S.x=0;S.depth=20;S.tr=[['D',20]];g.sb.HYD.pose=1;S.st='D';N.bkIn=0;N.begin();eq(N.dn,false,'fék nélkül indult');
 N.falling=false;N.bkIn=1;S.st='D';S.bkh=0;N.begin();eq(N.dn,true,'behúzott fékkel indult');ok(/if\(NET\.bkIn<\.9\)NET\.dn=false/.test(rd('js/tunnels.js')),'útközben felengedve megszűnik')});
t('féklap: a látható izzás a hőt követi, felfűt és lehűl, 0…1 közt marad; hibás dt sem rontja el',()=>{const g=mk(),A=g.sb.ARM,N=g.sb.NET;A.hot=0;N.bkT=3;N.bk=1;for(let i=0;i<120;i++)A.heat(1/60);ok(A.hot>.5&&A.hot<=1,'felfűt: '+A.hot);N.bkT=0;N.bk=0;for(let i=0;i<1200;i++)A.heat(1/60);ok(A.hot<.05,'lehűl: '+A.hot);A.heat(0);A.heat(NaN);ok(fin(A.hot)&&A.hot>=0&&A.hot<=1)});

t('behúzódó dóm és kémény: kinyitva 1, behúzva 0, köztes értékek lépcsősek; behúzva nem rajzol dómot, a réteg-kulcs követi',()=>{const g=mk(),H=g.sb.HMACH,T=g.sb.TBM,D=g.sb.THEMEDATA.HMACH;T.cu=1;eq(H.tuck(),1);T.cu=0;eq(H.tuck(),0);T.cu=.5;const q=H.tuck()*D.TUCK_Q;near(q,Math.round(q),1e-9);T.cu=NaN;eq(H.tuck(),1);
 const dy=D.DOME[1];ok(D.TUCK_M>=Math.abs(D.STACKS[0][2]-dy)-1e-9,'a kémény teljes magassága a tető alá fér');
 const cnt=u=>{T.cu=u;T.on=()=>true;let n=0;const x=new Proxy({},{get:(o,k)=>k==='arc'?()=>{n++}:k==='canvas'?{}:()=>{},set:()=>true});H.props(x);return n};ok(cnt(1)>=3,'kinyitva dóm');eq(cnt(0),0,'behúzva nincs');ok(/HMACH\.tuck\(\)/.test(rd('js/mlayer.js')))});

t('letétel: erősség a tömeggel nő (véges, korlátos), a remegés lecseng, a por korlátos; „kevesebb mozgás” mellett nincs képrengés',()=>{const g=mk(),T=g.sb.TDN,D=g.sb.TDNDATA;ok(T.power(1e6)===1&&T.power(0)===D.K0&&T.power(NaN)===D.K0&&T.power(1e5)>T.power(4e4));g.sb.NAT.reduced=()=>false;
 T.hit(0,1,2e5);eq(g.T.DBG.err,'');ok(g.T.pr.length>0&&g.T.pr.length<=D.DUST+D.CHIP+60,'por: '+g.T.pr.length);let mx=0;for(let i=0;i<20;i++){T.frame(1/60);ok(fin(T.ox)&&fin(T.oy));mx=Math.max(mx,Math.abs(T.oy))}ok(mx>.5&&mx<=D.PX,'kitérés '+mx);for(let i=0;i<120;i++)T.frame(1/60);eq([T.ox,T.oy,T.t],[0,0,-1]);
 g.sb.NAT.reduced=()=>true;T.hit(0,1,2e5);T.frame(1/60);eq(Math.abs(T.oy)+Math.abs(T.ox),0)});
t('letétel bekötése: lefektetéskor egyszer szól, felállításkor nem; mentésbe nem kerül semmi',()=>{const g=mk(),H=g.sb.HYD,S=g.T.S;let n=0;g.sb.TDN.hit=()=>{n++};S.depth=0;H.pose=0;H.start(1);H.finish();eq(n,0,'felállítás');const k0=Object.keys(S).join();R(g,'ang=Math.PI/2');H.start(-1);H.down(H.seq);H.finish();eq(n,1,'lefektetés');eq(Object.keys(S).join(),k0);eq(g.sb.SFP.down(null),undefined)});

t('felszíni lámpák: sötétben a fény-ág fut, nappal és kikapcsolt generátornál nem; kúp alakja 0…1, a szélén és a végén 0, a tengelyen a legfényesebb',()=>{const g=mk(),F=g.sb.SFL,M=g.sb.LCONE;eq(F.frame(0,0,.1),false,'éjjel');eq(F.frame(0,0,1),true,'nappal');eq(F.frame(0,0),true);eq(F.frame(500,500,1),false);
 for(let u=0;u<=1;u+=.1)for(let v=-1;v<=1;v+=.1){const a=M.shape(u,v);ok(fin(a)&&a>=0&&a<=1,u+'/'+v+': '+a)}eq(M.shape(1,0),0);eq(M.shape(.5,1),0);eq(M.shape(0,0),0);eq(M.shape(NaN,0),0);ok(M.shape(.3,0)>M.shape(.3,.15)&&M.shape(.3,0)>M.shape(.7,0));
 const ix=rd('index.html');ok(/SFL\.frame\(S\.depth,ry,\(!window\.GEN\|\|GEN\.running\(\)\)\?day:1\)/.test(ix)&&/LCONE\.day\(/.test(ix));
 const s=rd('render/lampcone.js'),c=s.slice(s.indexOf(' cone(x'),s.indexOf('W.LCONE='));ok(!/`|=>|\bnew\b|\[\]/.test(c),'képkockánként nincs foglalás')});
t('nappali lámpafény: generátor nélkül (k=0) nem rajzol, a vászon állapota visszaáll',()=>{const g=mk(),M=g.sb.LCONE;let n=0;const x={globalAlpha:.7,globalCompositeOperation:'source-over',save(){},restore(){},transform(){},drawImage(){n++}},lw=(a,b)=>[a,b];eq(M.day(x,lw,10,0,1,0),false);eq(n,0);M.day(x,lw,10,1,1,0);eq(x.globalAlpha,.7);eq(x.globalCompositeOperation,'source-over')});

t('tudományos oldal: eszköz nélkül nincs fül és a szonda a vezérlésnél van; szeizmográffal vagy laborral megjelenik, a szonda egyszer szerepel',()=>{const g=mk(),C=g.sb.SCI,E=g.sb.GEO.ens(),dk=()=>g.sb.CDK.dock(),c=(h,r)=>(h.match(r)||[]).length;
 let h=dk();ok(!/sciP"/.test(h));eq(C.has(),false);eq(c(h,/id="bSP"/g),1);eq(c(h,/id="bBK"/g),1);C.go(1);eq(C.pg,0,'nincs mire lapozni');
 E.sz.lv=1;h=dk();eq(C.has(),true);ok(!/id="sciTb"/.test(h),'v7.38: a fül a játéktér szélén ül, nem a pultban');ok(/id="sciZc"/.test(h)&&!/id="sciLc"/.test(h));eq(c(h,/id="bSP"/g),1);eq(c(h,/id="bBK"/g),1,'a fék mindkét oldalon ott van');ok(/JOY\.stop\(\)/.test(h),'ÁLL (v8.69: a felszínen fékezve)');
 E.sz.lv=0;E.lab.lv=1;h=dk();ok(/id="sciLc"/.test(h)&&/LAB\.take\(\)/.test(h)&&!/id="sciZc"/.test(h));C.go();eq(C.pg,1);C.go();eq(C.pg,0);E.lab.lv=0;C.pg=1;dk();eq(C.pg,0,'eszköz nélkül visszaáll')});
t('a pult és a tudományos oldal feliratai minden nyelven a saját fordításukat adják (nincs ütközés, pl. német SONDE / PROBE)',()=>{for(const l of['de','sk','cs','uk','ar','zh','ja','hi','es','ru']){const g=boot({store:{du_lang:l}}),I=g.sb.I18N,o={};o.window=o;vm.createContext(o);vm.runInContext(rd('lang/'+l+'.js'),o);const w=o.I18N_PACK;
 for(const k of['SAMPLE','SCIENCE','CONTROLS','SEISMOGRAPH','no quake','Back to the controls','Take a sample here'])eq(I.tr(k),w[k],l+': '+k);eq(I.tr('PROBE').toLowerCase(),(w.PROBE||w.Probe).toLowerCase(),l+': PROBE')}});
t('lapozó húzás: csak elég hosszú, vízszintes mozdulat lapoz; hibás bemenet nem',()=>{const C=mk().sb.SCI;eq(C.swipe(-80,5),-1);eq(C.swipe(80,-5),1);eq(C.swipe(-20,0),0);eq(C.swipe(-80,70),0);eq(C.swipe(NaN,0),0)});
t('szeizmográf és mintamonitor adatai üres és teli állapotban hiba nélkül; az új fájlok a listákban',()=>{const g=mk(),E=g.sb.GEO.ens(),S=g.T.S;E.sz.lv=2;E.lab.lv=2;g.sb.SCI.pg=1;g.sb.SCI.text();g.sb.SCI.place();S.depth=300;S.cash=1e9;g.sb.LAB.take();g.sb.SZ.spawn(4,100,500);g.sb.SCI.text();eq(g.T.DBG.err,'');ok(g.sb.LAB.SAMPLE>0);
 const ix=rd('index.html'),sw=rd('sw.js');for(const f of['data/touchdown.js','js/touchdown.js','data/lamp.js','render/lampcone.js','data/scipage.js','js/scipage.js'])ok(ix.includes('<script src="'+f+'"></script>')&&sw.includes("'"+f+"'"),f);ok(ix.includes('href="ui/screens/science.css"')&&sw.includes("'ui/screens/science.css'"))});
};
