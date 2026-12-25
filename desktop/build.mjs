// Windows-csomag: a teljes játék Electron-héjban, dist/DrillBear-win32-x64/. Használat: cd desktop && npm ci && node build.mjs [platform]
import{packager}from'@electron/packager';import{execFileSync}from'node:child_process';import{readFileSync}from'node:fs';import path from'node:path';
const D=import.meta.dirname,V=/VER='([^']+)'/.exec(readFileSync(path.join(D,'../index.html'),'utf8'))[1];
const KEEP=/^\/(main\.js|smoke\.js|icon\.ico|package\.json|www(\/.*)?)$/;
execFileSync(process.execPath,[path.join(D,'../tools/pack.js'),'desktop',path.join(D,'www')],{stdio:'inherit'});
const out=await packager({dir:D,out:path.join(D,'dist'),overwrite:true,platform:process.argv[2]||'win32',arch:'x64',name:'DrillBear',executableName:'DrillBear',asar:true,prune:false,
 appVersion:V+'.0',icon:path.join(D,'icon.ico'),ignore:f=>f!==''&&!KEEP.test(f),appCopyright:'© 2026 MedveApp Studio™',win32metadata:{CompanyName:'MedveApp Studio',ProductName:'DrillBear',FileDescription:'DrillBear'}});
console.log(out.join('\n'));
