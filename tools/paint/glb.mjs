// A tömörített térbeli modell (medve/model/medve.web.glb) kibontása sima glb-vé, hogy a Blender be tudja olvasni. Használat: node tools/paint/glb.mjs ki.glb
import fs from 'fs';import {fileURLToPath} from 'url';import path from 'path';
const R=path.join(path.dirname(fileURLToPath(import.meta.url)),'../..');// a .js kiterjesztésű modult a Node csak így tölti be modulként
const {MeshoptDecoder:M}=await import('data:text/javascript;base64,'+fs.readFileSync(path.join(R,'medve/vendor/meshopt_decoder.js')).toString('base64'));
await M.ready;const b=fs.readFileSync(path.join(R,'medve/model/medve.web.glb')),n=b.readUInt32LE(12),j=JSON.parse(b.slice(20,20+n)),bin=b.slice(20+n+8),X=['KHR_meshopt_compression','EXT_meshopt_compression'],out=[];let off=0;
for(const v of j.bufferViews){const e=v.extensions&&(v.extensions[X[0]]||v.extensions[X[1]]);let d;
 if(e){d=new Uint8Array(e.count*e.byteStride);const o=e.byteOffset||0;M.decodeGltfBuffer(d,e.count,e.byteStride,bin.slice(o,o+e.byteLength),e.mode,e.filter);delete v.extensions}else{const o=v.byteOffset||0;d=bin.slice(o,o+v.byteLength)}
 v.buffer=0;v.byteOffset=off;v.byteLength=d.length;out.push(Buffer.from(d));off+=d.length;const p=(4-off%4)%4;if(p){out.push(Buffer.alloc(p));off+=p}}
j.buffers=[{byteLength:off}];for(const k of['extensionsUsed','extensionsRequired'])if(j[k])j[k]=j[k].filter(x=>!X.includes(x));
let J=Buffer.from(JSON.stringify(j));J=Buffer.concat([J,Buffer.alloc((4-J.length%4)%4,32)]);const B=Buffer.concat(out),h=Buffer.alloc(20),q=Buffer.alloc(8);
h.writeUInt32LE(0x46546C67,0);h.writeUInt32LE(2,4);h.writeUInt32LE(28+J.length+B.length,8);h.writeUInt32LE(J.length,12);h.writeUInt32LE(0x4E4F534A,16);q.writeUInt32LE(B.length,0);q.writeUInt32LE(0x004E4942,4);
fs.writeFileSync(process.argv[2],Buffer.concat([h,J,q,B]));
