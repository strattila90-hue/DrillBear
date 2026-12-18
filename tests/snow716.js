'use strict';
/* v7.16: a hósáv a nyitott aknák fölött kimarad, a felszínen dolgozó gép körül letaposott (js/hd2dweather.js). */
module.exports=({group,t,eq,near,ok,boot})=>{
group('Z105) v7.16: a hósáv a nyitott aknák fölött kimarad, a felszínen fúró gép körül letaposott');
const snow=(tn,ry)=>{const g=boot(),sb=g.sb,H=sb.HWX,S=g.T.S;S.tn=tn;H.set(3);H.snow=1;const pts=[];
 const x={globalAlpha:1,globalCompositeOperation:'source-over',lineWidth:1,fillStyle:'',strokeStyle:'',beginPath(){},moveTo(){},lineTo(a,b){pts.push([a,b])},closePath(){},fill(){},fillRect(){},stroke(){}};
 H.draw({x,w:400,h:800,Ys:300,day:1,ts:0,cx:200,rx:50,ry,K:10});const y=X=>{let b=null;for(const p of pts)if(p[1]<=301&&(b===null||Math.abs(p[0]-X)<Math.abs(b[0]-X)))b=p;return 300-b[1]};return{y,H}};
t('egy felszínről induló akna (x = 30 m) fölött nincs hó, tőle távol teljes; a fúró gép aknája (x = 50 m, 4,7 m) fölött sincs',()=>{
 const {y}=snow([[30,0,30,40,0],[50,0,50,4.7,0]],4.7);/* fúráskor a gép saját aknája az S.tn utolsó, helyben hosszabbodó szakasza */const ax=30*10+200-500;ok(y(ax)<.01,'akna fölött: '+y(ax));ok(y(200)<.01,'a gép fölött: '+y(200));ok(y(395)>2,'távol: '+y(395))});
t('mélyről induló vagy vízszintes járat nem lyukasztja a hósávot; a gép a felszínen (0 m) letaposja, de nem lyukasztja',()=>{
 const {y}=snow([[30,20,30,60,0],[0,40,60,40,0]],0);ok(y(-100+400)>2);const m=y(200);ok(m>0.5&&m<2.5,'letaposott: '+m)});
t('szélsőérték: üres S.tn, sok akna (a korlát felett), hiányzó kamera-adat – nincs kivétel, nincs NaN',()=>{
 const many=[];for(let i=0;i<50;i++)many.push([i,0,i,10,0]);for(const tn of[[],many]){const {y}=snow(tn,0);ok(isFinite(y(100)))}
 const g=boot(),H=g.sb.HWX;H.set(3);H.snow=1;const x={beginPath(){},moveTo(){},lineTo(a,b){ok(isFinite(b))},closePath(){},fill(){},fillRect(){},stroke(){}};H.draw({x,w:300,h:600,Ys:200,ts:0})});
};
