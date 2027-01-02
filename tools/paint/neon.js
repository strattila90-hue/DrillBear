// A Műhely neonkijelöléséhez a futómű képe a játék saját rajzából (a közelebbi lánctalppár és az oszlopai), a gép rendszerében, 96 képpont/m.
// Futtatás: közben fut a helyi kiszolgáló (python3 -m http.server 8000);  OUT=/tmp/p [URL=http://localhost:8000] node tools/paint/neon.js  -> track.png; utána tools/paint/neon.py
const {chromium}=require('playwright'),fs=require('fs'),OUT=process.env.OUT||'/tmp/p',URL=process.env.URL||'http://localhost:8000';
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']}),c=await b.newContext({viewport:{width:412,height:892},serviceWorkers:'block'});
 await c.addInitScript(()=>{for(const[k,v]of[['du_ep','0'],['du_intro','1'],['du_lang','hu'],['du_tut','1']])localStorage.setItem(k,v)});const p=await c.newPage();await p.goto(URL+'/index.html');await p.waitForTimeout(3000);
 await p.evaluate(`REL.find=()=>false;hideMM();go('idle');S.depth=0;S.x=-28;tab=0;view();HYD.reset()`);await p.waitForFunction(()=>window.GMACH&&GMACH.uc&&window.UCR&&UCR.ok()&&TBM.L>1.5,null,{timeout:30000});await p.waitForTimeout(1500);
 const u=await p.evaluate(()=>{const P=96,X0=-14.6,Y0=-4.8,L=TBM.L,D=UCDATA,Z=UCD.on()&&UCD.prep()?D.D3:null,c=document.createElement('canvas');c.width=Math.round(18.25*P);c.height=Math.round(10.2*P);const x=c.getContext('2d'),m={a:P,b:0,c:0,d:P,e:-X0*P,f:(L-Y0)*P},O=new Float64Array(8);
  MBK.um=m;x.setTransform(P,0,0,P,m.e,m.f);x.translate(0,-L);UCG.leg(O,UCG.L(L),0);const a=O[0],b=O[1],d=O[2];let nx=0,ny=0;if(Z){UCG.off(O,Z.LEG[0]);nx=O[0];ny=O[1]}x.save();x.beginPath();x.rect(-16,D.BAY_Y,20,12);x.clip();
  for(const q of D.U){UCR.legs(x,q.leg,nx,a+ny,b+ny,d+ny,1,true)}x.restore();x.translate(0,L);UCR.track(x,D.CY,0,MBK.belt,Z,-1,null);return c.toDataURL()});
 fs.writeFileSync(OUT+'/track.png',Buffer.from(u.split(',')[1],'base64'));await b.close()})();
