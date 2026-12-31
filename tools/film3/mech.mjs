// A gépindítás mozgása a játék saját mozgástanából (medve/js/pose.js): képkockánként minden alkatrész helyi mátrixa → out/mech.json
import fs from 'fs';import * as T from '../../medve/vendor/three.medve.js';import {rig} from '../../medve/js/pose.js';
const b=fs.readFileSync(new URL('../../medve/model/medve.web.glb',import.meta.url)),j=JSON.parse(b.subarray(20,20+b.readUInt32LE(12)));
const ex=j.asset.extras||j.scenes[0].extras||(j.nodes.find(n=>n.extras&&n.extras.kin)||{}).extras||j.extras;if(!ex||!ex.kin)throw Error('nincs kin');
const N={};for(const n of j.nodes){if(!n.name)continue;const o=new T.Object3D();if(n.matrix)o.matrix.fromArray(n.matrix);else o.matrix.compose(new T.Vector3(...(n.translation||[0,0,0])),new T.Quaternion(...(n.rotation||[0,0,0,1])),new T.Vector3(...(n.scale||[1,1,1])));N[n.name]=o}
const R=rig({nodes:N,extras:ex}),FPS=24,ss=t=>(t=t<0?0:t>1?1:t,t*t*(3-2*t)),lerp=(a,b,t)=>a+(b-a)*ss(t);
// jelenetek: hossz (mp), futómű s(t), csukló yaw(t), a fej szöge ph(t)
const SH={
 joint:[2.5,t=>0,t=>t<1.25?lerp(0,.2,(t-.25)/.8):lerp(.2,-.12,(t-1.35)/.95),t=>0],
 gear:[2.4,t=>0,t=>0,t=>{const u=Math.max(0,t-.35);return u<1.2?.55*u*u:.55*1.44+1.32*(u-1.2)}],
 legs:[3.6,t=>lerp(.06,1,(t-.2)/3.2),t=>0,t=>0],
 roof:[2.4,t=>lerp(0,.46,(t-.15)/2.0),t=>0,t=>0],
 fut:[2,t=>0,t=>.018*Math.sin(t*5.1),t=>9*t],
 all:[9,t=>0,t=>0,t=>0],
 kar:[7,t=>lerp(0,1,(t-.6)/5.4),t=>0,t=>0],
 furo:[8,t=>1,t=>0,t=>{const T=3;return t<T?1.35*t*t*t/T:1.35*T*T+4.05*T*(t-T)/1}],
 head:[4.2,t=>1,t=>0,t=>{const a=Math.max(0,t-.5);return a<2.6?.62*a*a*a/2.6:.62*6.76+4.836*(a-2.6)}]};
const out={};for(const k in SH){const[D,s,y,p]=SH[k],F=[];for(let i=0;i<Math.round(D*FPS);i++){const t=i/FPS;R.pose(s(t),y(t));R.spin(p(t),t*2);const f={};for(const n in N)if(n!=='root')f[n]=N[n].matrix.elements.map(v=>+v.toFixed(5));F.push(f)}
 const mv=Object.keys(F[0]).filter(n=>n==='hull'||F.some(f=>f[n].some((v,q)=>Math.abs(v-F[0][n][q])>1e-5))),r={d:D,first:F[0],mv:{}};for(const n of mv)r.mv[n]=F.map(f=>f[n]);out[k]=r;console.log(k,F.length,mv.length)}
fs.writeFileSync(new URL('out/mech.json',import.meta.url),JSON.stringify(out));
