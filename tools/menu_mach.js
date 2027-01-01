/* DrillBear – a főmenü gépe felülnézetben, a térbeli modellből (medve/). v8.46. Sorrend:
     python3 -m http.server 8000 &                     (a tároló gyökeréből)
     node tools/menu_mach.js <mappa>                   a gép és a fej forgásának kockái fekete és fehér háttér előtt
     python3 tools/menu_key.py <mappa>                 (Blender) a gomb kerete és nyomólapja
     python3 tools/menu_mach.py <mappa>                összerakás: assets/menu/mach.webp, bit.webp, key.webp
   A futómű behúzva, a kamera merőlegesen lefelé néz; méret: 1 m = 195 képpont. A kockaszám: data/mmdrill.js MACH. */
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),OUT=process.argv[2];if(!OUT){console.error('node tools/menu_mach.js <mappa>');process.exit(1)}
require(path.join(__dirname,'..','data','mmdrill.js'));const A=globalThis.MMDDATA.MACH;
(async()=>{fs.mkdirSync(OUT,{recursive:true});const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await(await b.newContext({viewport:{width:300,height:300},reducedMotion:'reduce',serviceWorkers:'block'})).newPage();p.on('pageerror',e=>console.log(e.message));
await p.goto('http://127.0.0.1:'+(process.env.PORT||8000)+'/medve/index.html#hu');await p.waitForFunction(()=>self.MEDVE,null,{timeout:60000});
await p.evaluate(()=>{const S=MEDVE;S.auto=false;S.want.rpm=0;S.now.rpm=0;S.want.s=1;S.want.yaw=0;for(let i=0;i<260;i++)S.step(.05);
 const r=S.renderer,sc=S.scene;S.hall.group.visible=false;S.cast.visible=false;sc.traverse(o=>{if(o.isSprite)o.visible=false});sc.background=null;
 const O=S.sun.shadow.camera.constructor,c=self.CAM=new O(-3.3,3.3,8.6,-8.6,1,60);c.position.set(-1.65,30,0);c.up.set(-1,0,0);c.lookAt(-1.65,0,0);c.updateProjectionMatrix();c.updateMatrixWorld();
 r.toneMappingExposure=.62;sc.environmentIntensity=.8;r.setPixelRatio(1);r.setSize(1170,3048,false)});
// egy fordulatra FLUTES egyforma horony jut: elég egy horonynyi forgás
for(let i=0;i<A.N;i++){const o=await p.evaluate(a=>{const S=MEDVE,r=S.renderer;S.moves.spin(a,0,0);S.scene.updateMatrixWorld(true);return[0,0xffffff].map(c=>{r.setClearColor(c,1);r.render(S.scene,CAM);return r.domElement.toDataURL()})},i/A.N*Math.PI*2/A.FLUTES);
 o.forEach((u,j)=>fs.writeFileSync(path.join(OUT,`m${i}${'kw'[j]}.png`),Buffer.from(u.split(',')[1],'base64')));console.log('kocka',i)}
await b.close()})().catch(e=>{console.error(e);process.exit(1)});
