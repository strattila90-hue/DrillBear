// a játék 3D modelljének kibontása a Blendernek: out/m.glb
import fs from 'fs';import {MeshoptDecoder as M} from '../../medve/vendor/meshopt_decoder.js';
await M.ready;fs.mkdirSync(new URL('out/',import.meta.url),{recursive:true});const b=fs.readFileSync(new URL('../../medve/model/medve.web.glb',import.meta.url));const n=b.readUInt32LE(12),j=JSON.parse(b.subarray(20,20+n)),bin=b.subarray(28+n);
const out=[];let o=0;for(const v of j.bufferViews){const e=v.extensions&&(v.extensions.KHR_meshopt_compression||v.extensions.EXT_meshopt_compression);let d;
 if(e){d=new Uint8Array(e.count*e.byteStride);M.decodeGltfBuffer(d,e.count,e.byteStride,new Uint8Array(bin.subarray(e.byteOffset||0,(e.byteOffset||0)+e.byteLength)),e.mode,e.filter);delete v.extensions}
 else d=bin.subarray(v.byteOffset||0,(v.byteOffset||0)+v.byteLength);
 v.buffer=0;v.byteOffset=o;v.byteLength=d.length;out.push(d);o+=d.length;while(o%4){out.push(new Uint8Array(1));o++}}
j.buffers=[{byteLength:o}];for(const k of['extensionsUsed','extensionsRequired'])if(j[k])j[k]=j[k].filter(x=>!x.includes('meshopt'));
let s=Buffer.from(JSON.stringify(j));while(s.length%4)s=Buffer.concat([s,Buffer.from(' ')]);const B=Buffer.concat(out.map(x=>Buffer.from(x)));
const h=Buffer.alloc(20);h.write('glTF',0);h.writeUInt32LE(2,4);h.writeUInt32LE(28+s.length+B.length,8);h.writeUInt32LE(s.length,12);h.write('JSON',16);const g=Buffer.alloc(8);g.writeUInt32LE(B.length,0);g.write('BIN\0',4);fs.writeFileSync(new URL('out/m.glb',import.meta.url),Buffer.concat([h,s,g,B]));console.log(B.length);
