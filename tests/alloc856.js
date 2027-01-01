'use strict';
/* v8.56 (DensityCore 3/c): kevesebb foglalás fúrás közben – törmelékrajz (js/grind.js, render/crush.js), részecskeszínek (js/gfxfx.js), barlangmag (js/caves.js).
   A kép nem változhat: a gyorsított számítás a régivel egyezik. */
const fs=require('fs'),R=require('path').join(__dirname,'..')+'/',rd=f=>fs.readFileSync(R+f,'utf8');
module.exports=({group,t,eq,near,ok,boot})=>{
group('A856) v8.56: kevesebb foglalás fúrás közben');
// a Pixi 7.4.3 Color osztályának számítása, ahogy a vendor/pixi.min.js-ben áll (normalize, refreshInt, toLittleEndianNumber, toPremultiplied)
const norm=v=>{const c=new Float32Array([(v>>16&255)/255,(v>>8&255)/255,(v&255)/255]);return(c[0]*255<<16)+(c[1]*255<<8)+(c[2]*255|0)},
 le=i=>(i>>16)+(i&65280)+((i&255)<<16),
 pre=(i,a,e)=>{if(a===1)return(255<<24)+i;if(a===0)return e?0:i;let s=i>>16&255,r=i>>8&255,n=i&255;if(e){s=s*a+.5|0;r=r*a+.5|0;n=n*a+.5|0}return(a*255<<24)+(s<<16)+(r<<8)+n};
t('részecskeszín: bitre azonos a Pixi számításával (minden csatornaérték, minden átlátszóság)',()=>{const F=boot().sb.GFXP,A=new Uint32Array(1),B=new Uint32Array(8);let bad=0;
 for(let v=0;v<256;v++)for(const c of[v<<16,v<<8,v,v*0x010101,(v*7919)&0xffffff])for(const a of[0,1,.5,v/255,.013])for(const pm of[0,1]){const s={_tintRGB:0,alpha:a,texture:{baseTexture:{alphaMode:pm}}};F.tintTo(s,c);if(s._tintRGB!==le(norm(c)))bad++;A[0]=pre(norm(s._tintRGB),a,pm>0);F.upTint([null,s],1,1,B,2,1);for(const k of[1,3,5,7])if(B[k]!==A[0])bad++}eq(bad,0)});
t('a rejtett szikra és szemcse színe 0, mert a Pixi azt is kirajzolja (különben a képernyőn ragad); a látszó változatlan',()=>{const F=boot().sb.GFXP,B=new Uint32Array(8),s={visible:false,_tintRGB:0xffffff,alpha:1,texture:{baseTexture:{alphaMode:1}}};B.fill(7);F.upTint([s,s],0,2,B,1,0);for(let i=0;i<8;i++)eq(B[i],0);s.visible=true;F.upTint([s],0,1,B,1,0);eq(B[0],0xffffffff);eq(B[3],0xffffffff)});
t('a Pixi színfeltöltője a listájában cserélődik; a kiadás ugyanaz, amelyhez a számítás készült',()=>{const p=rd('vendor/pixi.min.js');ok(/pixi\.js - v7\.4\.3/.test(p),'más Pixi-kiadásnál a js/gfxfx.js prem() újra ellenőrzendő');ok(/attributeName:"aColor",size:1,type:k\.UNSIGNED_BYTE,uploadFunction:this\.uploadTint/.test(p));ok(/attributeName==='aColor'\)q\.uploadFunction=upTint/.test(rd('js/gfxfx.js')))});
t('törmelékrajz: a helyek a gép V.lw átalakítását követik (forgatva, tükrözve, kitolt fejjel); véges; pontonként nem hívja',()=>{const W=boot().sb,G=W.GRD;let n=0,bad=0,far=0,draws=0;const K=20;
 for(const so of[0,.7])for(const an of[0,.9,-2.3])for(const f of[1,-1]){const lw=(a,b)=>{n++;return[400+(f*a*Math.cos(an)-b*Math.sin(an))*K,300+(f*a*Math.sin(an)+b*Math.cos(an))*K]},o=lw(so,0),chk=(x,y)=>{draws++;if(!Number.isFinite(x)||!Number.isFinite(y))bad++;if(Math.hypot(x-o[0],y-o[1])>K*25/* a leghosszabb szikra útja ~19 m */)far++};
  const x=new Proxy({},{get:(q,k)=>k in q?q[k]:k==='moveTo'||k==='lineTo'?chk:k==='drawImage'?(...a)=>{const i=a.length===9?5:1;chk(a[i]+a[i+2]/2,a[i+1]+a[i+3]/2)}:k==='createRadialGradient'?()=>({addColorStop(){}}):()=>{},set:(q,k,v)=>{q[k]=v;return true}});n=0;
  G.world({x,K,dr:true,ts:5000,lw,grd:{hard:.8,heat:.9,rt:1,col:'#8a7558',so}});eq(n,3,'V.lw hívások')}ok(draws>1000,'rajzol '+draws);eq(bad,0);eq(far,0,'a fejtől távol')});
t('a fej környéke a csukló előtt van, ezért az átalakítás elsőfokú',()=>{const W=boot().sb;let m=9;for(let s=0;s<=2.2;s+=.05)m=Math.min(m,W.GRD.cont(s)[0]);ok(m-1.2>-(W.ARTDATA?W.ARTDATA.LF_M:7),'leghátsó pont '+m)});
t('barlangmag: érvényes magnál nem építi újra az S.geo-t; hiányzónál az ens() adja',()=>{const g=boot(),W=g.sb,C=W.CAV,e=W.GEO.ens;let n=0;W.GEO.ens=()=>{n++;return e.call(W.GEO)};try{g.T.S.geo={seed:77};eq(C.seed(),77);eq(n,0);g.T.S.geo=null;ok(Number.isInteger(C.seed()));eq(n,1);eq(C.seed(),g.T.S.geo.seed)}finally{W.GEO.ens=e}})};
