'use strict';
/* v7.17: a festett jelenetképek (data/scene.js, render/scene.js): fájlok offline, a bekötés tartalékkal, foglalás nélküli képkocka-utak. */
const fs=require('fs'),path=require('path');
module.exports=({group,t,eq,near,ok,boot})=>{
group('Z111) v7.17 festett jelenetképek: műhely, égbolt, csillagok, járatfal, út, panelkeret');
const root=path.join(__dirname,'..'),rd=f=>fs.readFileSync(path.join(root,f),'utf8');
// WebP-fejléc: VP8X (kiterjesztett) vagy VP8 / VP8L -> szélesség, magasság
const wp=f=>{const b=fs.readFileSync(path.join(root,f));if(b.toString('latin1',0,4)!=='RIFF'||b.toString('latin1',8,12)!=='WEBP')return null;const c=b.toString('latin1',12,16);
 if(c==='VP8X')return[1+b.readUIntLE(24,3),1+b.readUIntLE(27,3)];if(c==='VP8L'){const v=b.readUInt32LE(21);return[(v&16383)+1,((v>>14)&16383)+1]}if(c==='VP8 ')return[b.readUInt16LE(26)&16383,b.readUInt16LE(28)&16383];return null};
t('adatok és fájlok: fagyasztott SCNDATA; mind a 14 kép WebP a megadott méretben; az sw.js alap-listáján (offline) a két modullal; a betöltési sorrend',()=>{
 const g=boot(),D=g.sb.SCNDATA,sw=rd('sw.js'),ix=rd('index.html');ok(Object.isFrozen(D)&&Object.isFrozen(D.WS)&&Object.isFrozen(D.FILES));
 const all=Object.entries(D.FILES).concat([['panel',D.PANEL]]);eq(all.length,16);
 for(const [k,f] of all){const p=D.DIR+f,s=wp(p);ok(s,'WebP: '+f);eq(s.join(),D.SIZE[k].join(),f);ok(sw.includes("'"+p+"'"),'sw: '+f)}
 eq(D.SIZE.panel.join(),'2046,1246','a panelkeret körbevágva, nem nyújtva');ok(sw.includes("'data/scene.js'")&&sw.includes("'render/scene.js'"));
 const i=s=>ix.indexOf('<script src="'+s+'"></script>');ok(i('js/gfxbase.js')>0&&i('js/gfxbase.js')<i('data/scene.js')&&i('data/scene.js')<i('render/scene.js'))});
t('műhely: a kép a sütési sávban, a tábla, az ablakok és a lámpa a képen belül; a lámpafény-helyek méterben a műhely fölött',()=>{
 const g=boot(),D=g.sb.SCNDATA,G=g.sb.GSDATA,S=g.sb.SCN,w=D.WS;near(w.X0,G.WS.X0-1,1e-9);near(w.W,G.WS.W+2,1e-9);ok(w.H>0&&w.H<G.WS.H+6.6,'a sütött magasságon belül');
 near(w.H/w.W,D.SIZE.ws[1]/D.SIZE.ws[0],1e-9,'arányhű');const g4=w.SIGN;ok(g4[0]<g4[2]&&g4[1]<g4[3]&&g4[0]>=0&&g4[3]<=1);
 for(let i=0;i<5;i++){const x=S.wsX(i),z=S.wsZ(i);ok(x>w.X0&&x<w.X0+w.W&&z>0&&z<w.H,'hely '+i)}for(let i=1;i<4;i++)ok(S.wsX(i)>S.wsX(i-1),'ablaksor')});
t('tartalék: kép nélkül minden ág a régi rajzot hagyja (false), nem dob; a hibás kép nem töltődik újra',()=>{
 const g=boot(),S=g.sb.SCN,x={drawImage(){throw new Error('nem rajzolhat')},fill(){throw new Error('nem')}};
 eq(S.stars(x,800,300,.2),false);eq(S.tun(x),false);eq(S.ws({addChild(){throw 0}},{},m=>m,z=>z,true,null),false);eq(S.sky(),false);
 const imgs=[];g.sb.Image=class{constructor(){imgs.push(this)}};S.I={};S.n=0;S.loading=0;eq(S.load(),15);eq(S.load(),0,'betöltés közben nem indul újra');
 for(const im of imgs)im.onerror();eq(S.loading,0);eq(S.load(),0,'hiba után nincs ismételt kérés');ok(!S.ok('ws'))});
t('csillagok és járatfal: a kész képpel a rajz foglalás nélküli; a csillagok áttetszősége a napszakkal, a minta a világhoz rögzítve',()=>{
 const g=boot(),S=g.sb.SCN,D=g.sb.SCNDATA;const im={ok:true,width:2048,height:512};S.I.stars=im;S.I.tun={ok:true,width:512,height:512};S.on=true;
 let n=0,ga=[];const x={globalAlpha:1,drawImage(i,sx,sy,sw,sh,a,b,c,d){eq([sx,sy,sw,sh].join(),"0,0,2048,512");n++;ga.push(this.globalAlpha);eq(i,im);near(d,D.STARS.H,1e-9);near(b,300-D.STARS.TOP,1e-9)}};
 eq(S.stars(x,2000,300,0),true);eq(n,Math.ceil(2000/(D.STARS.H*4)));near(ga[0],D.STARS.A,1e-9);eq(x.globalAlpha,1,'visszaállítva');
 n=0;ga.length=0;S.stars(x,100,300,1);near(ga[0],0,1e-9,'nappal láthatatlan');
 const ops=[];const pat={};S.pat=pat;S.cl={width:512};const y={save(){ops.push('s')},restore(){ops.push('r')},translate(a,b){ops.push(['t',a,b])},scale(a){ops.push(['k',a])},fill(){ops.push(['f',this.fillStyle])},fillStyle:null};
 S.o(-1000.5,-45);eq(S.tun(y),true);eq(ops[0],'s');eq(ops[ops.length-1],'r');const tr=ops[1];near(tr[1],((-1000.5%D.TUN.PX)+D.TUN.PX)%D.TUN.PX,1e-9);near(tr[2],D.TUN.PX-45,1e-9);near(ops[2][1],D.TUN.PX/512,1e-9);eq(ops[3][1],pat);
 const src=rd('render/scene.js'),body=f=>{const i=src.indexOf(' '+f+'(');return src.slice(i,src.indexOf('\n',i))};
 for(const f of['stars','tun','o'])ok(!/\bnew\b|\[\]|=>|`/.test(body(f).replace(/^[^{]*\{/,'')),'zero-GC: '+f)});
t('bekötés: égbolt, műhely, út, járat és panel a meglévő utakon; a relikviák (relc_06 is) érintetlenek',()=>{
 const ix=rd('index.html'),gb=rd('js/gfxbase.js'),css=rd('ui/components.css');
 ok(ix.includes('SCN.stars(x,w,Ys,day)'));ok(ix.includes('if(window.SCN)SCN.o(ox,oy)'));eq((ix.match(/if\(!\(window\.SCN&&SCN\.tun\(x\)\)\)x\.fill\(\)/g)||[]).length,4,'tunH, tunV, capD, TNJ');
 ok(ix.includes("SCN.ok('ws')")&&ix.includes('SCN.wsX(i)'));ok(gb.includes('SCN.ws(c,P,X,Y,lit')&&gb.includes('GBASE.crest(c,P,tx,ty,hm)')&&!gb.includes('DRILLBEAR™ MŰHELY'));ok(gb.includes('GBASE.roadBand(V,hill,mL,mR,day)'));
 ok(/border-image:url\('\.\.\/assets\/scene\/panel_frame\.webp'\) 320 fill/.test(css),'9-szeletes keret');
 const R=rd('js/relics.js');ok(R.includes("id:'kupe'")&&fs.existsSync(path.join(root,'assets/relics/kupe.webp')))});
};
