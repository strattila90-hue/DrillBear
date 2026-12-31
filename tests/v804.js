/* v8.04: a Föld közepi átfordulásban és a roncson is a mai gép áll (render/shieldfx.js SHFX.side, domború fej). */
'use strict';
const fs=require('fs'),path=require('path'),rd=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
module.exports=({group,t,eq,near,ok,boot})=>{
group('v8.04) A mai gép a Föld közepén és a roncson');
t('v8.04 géptest alakja: a domború fej a térbeli gép profilját követi, a képkereten belül; hibás bemenetre véges',()=>{const g=boot().sb,R=g.SHFX.rad,C=g.JTDATA.CONE;
 near(R(-8),1.9,1e-9);eq(R(-20),0);eq(R(5),0);for(const q of C)if(q[0]<.7)near(R(q[0]),Math.min(1.98,q[1]),1e-6);
 ok(R(0)>1.2,'domború: a hegy mögött is vastag');for(let x=-15;x<2;x+=.05){const r=R(x);ok(Number.isFinite(r)&&r>=0&&r<=2,x)}ok(!(R(NaN)>2))});
t('v8.04 átfordulás: a gép képe a térbeli modellből készül; modell nélkül a régi rajz marad, kivétel nélkül',()=>{const g=boot().sb;eq(g.SHFX.side(50),null);eq(g.SHFX.side(NaN),null);
 const s=rd('render/coreflip.js');ok(s.indexOf('SHFX.side(K)')>0&&/if\(!FLIP\.sd&&t<D\.RETRY_S/.test(s)&&s.indexOf('CUT.fx.mach')>s.indexOf('SHFX.side(K)'));const f=rd('render/shieldfx.js');ok(/dep:1/.test(f)&&/finally\{if\(T\)T\.LIFT=L;if\(Q\)Q\.fx=qf\}/.test(f),'a felvétel visszaállítja az emelést és a páncél állását')});
};
