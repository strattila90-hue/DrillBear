// Google Play-változat előkészítése a "cap sync" előtt: saját azonosító, a frissítő bővítmény (capgo) nélkül.
// A munkapéldány fájljait írja át, ezért csak PLAY_BUILD=1 mellett fut (a GitHub Actions "play" feladatában, eldobható másolaton).
const fs=require('fs'),path=require('path');
const OLD='hu.strattila90.corequest',ID='hu.medveapp.drillbear',DROP='@capgo/capacitor-updater';
// tiszta átalakítás (tests/play.js is ezt vizsgálja)
function config(c,deps){const o=JSON.parse(JSON.stringify(c));o.appId=ID;delete o.plugins.CapacitorUpdater;
 o.android.includePlugins=Object.keys(deps).filter(n=>n!==DROP&&!/^@capacitor\/(android|core|ios)$/.test(n));return o}
module.exports={config,ID};
if(require.main===module){
 if(process.env.PLAY_BUILD!=='1')throw new Error('play-prep.js: csak PLAY_BUILD=1 mellett futtatható');
 const f=n=>path.join(__dirname,n),J=n=>JSON.parse(fs.readFileSync(f(n),'utf8'));
 fs.writeFileSync(f('capacitor.config.json'),JSON.stringify(config(J('capacitor.config.json'),J('package.json').dependencies),null,2)+'\n');
 const s=f('android/app/src/main/res/values/strings.xml');fs.writeFileSync(s,fs.readFileSync(s,'utf8').split(OLD).join(ID));
 console.log('Play-változat: '+ID)}
