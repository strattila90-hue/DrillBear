'use strict';
/* v8.35: a főmenüben a lefelé induló gép mögött beomlik a járat, nem marad üres hasadék (js/mmdrill.js fill, assets/menu/fill.webp). */
module.exports=({group,t,eq,ok,boot})=>{
const fs=require('fs'),R=__dirname+'/../',rd=f=>fs.readFileSync(R+f,'utf8');
group('Z835) v8.35: főmenü – a gép mögött beomló járat');
t('nyugalomban semmi nem látszik belőle; süllyedés közben a kezelő feje fölött ér véget, a végén a teljes hasadékot kitölti',()=>{const X=boot().sb,M=X.MMD,D=X.MMDDATA,F=D.FILL;
 ok(/inset\(0 0 100% 0\)/.test(M.fill(0)));let p=-1;for(let f=0;f<=1;f+=.02){const y=M.fillY(f);ok(y>=p);p=y;if(y>0&&y<F.H)ok(F.Y+y+Math.max(...F.EDGE)<=D.MACH.Y+f*D.DROP-(D.RIDER.UP-6)+1e-9,'nem takarja a kezelőt '+f)}
 ok(F.Y+M.fillY(1)>=D.CONE.Y+D.CONE.H,'a fej hegyéig ér');for(const f of[NaN,-1,9,Infinity])ok(!/NaN|Infinity/.test(M.fill(f)));eq(M.fill(-1),M.fill(0))});
t('a kép megvan, kicsi, az előtöltésben is benne van; mérete egyezik az előállító programéval; a menü kiírja',()=>{const X=boot().sb,F=X.MMDDATA.FILL,f='assets/menu/fill.webp';ok(fs.statSync(R+f).size<120e3);ok(rd('sw.js').includes("'"+f+"'"));eq(rd('tools/menu_fill.py').match(/FX, FY, FW, FH = \d+, (\d+), (\d+), (\d+)/).slice(1).map(Number),[F.Y,F.W,F.H]);ok(/id="m3bf"/.test(X.MMD.html('X','')));ok(/\.m3bf\{[^}]*fill\.webp/.test(rd('ui/screens/mainmenu.css')))});
};
