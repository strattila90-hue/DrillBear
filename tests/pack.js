'use strict';
/* Az itch.io csomagjai: webes próba, Windows-app, Android – jelzők, célmappa-védelem, építő folyamat */
module.exports=({group,t,eq,ok,boot})=>{
const fs=require('fs'),path=require('path'),os=require('os'),R=path.join(__dirname,'..'),rd=f=>fs.readFileSync(path.join(R,f),'utf8'),K=require('../tools/pack.js');
group('Z193) itch.io-csomagok');
t('jelzők: a próba csak próba, a Windows-app teljes; egyikben sincs frissítő; ismeretlen csomag vagy <head> nélküli lap hiba',()=>{const h='<html><head></head></html>',d=K.mark(h,'demo'),w=K.mark(h,'desktop');
 ok(/DEMOBUILD=1/.test(d)&&!/FULLBUILD/.test(d));ok(/FULLBUILD=1/.test(w)&&/DESKTOP=1/.test(w)&&!/DEMOBUILD/.test(w));for(const x of[d,w])ok(/<head><script>.*PLAYBUILD=1/.test(x));
 for(const a of[[h,'x'],['<html>','demo']]){let e=0;try{K.mark(...a)}catch(q){e=1}eq(e,1)}
 const i=rd('index.html');ok(/!window\.Capacitor&&!window\.PLAYBUILD\)navigator\.serviceWorker\.register/.test(i));ok(/if\(window\.DESKTOP\)return navigator\.clipboard\.readText\(\)/.test(i))});
t('a célmappa kiürül, ezért a játék mappája és annak szülői nem adhatók meg',()=>{for(const p of[K.ROOT,path.dirname(K.ROOT),path.parse(K.ROOT).root])eq(K.safe(p),false,p);eq(K.safe(K.ROOT+'-masik'),true);eq(K.safe(path.join(K.ROOT,'desktop/www')),true)});
t('másolás: minden listázott fájl átkerül, az itch.io 1000 fájlos korlátja alatt',()=>{const D=fs.mkdtempSync(path.join(os.tmpdir(),'dbpack-'));try{const n=require('../tools/webfiles').copy(D);ok(n>300&&n<1000,'n='+n);for(const f of['index.html','js/demo.js','lang/hi.js','data/demo.js'])ok(fs.existsSync(path.join(D,f)),f);ok(!fs.existsSync(path.join(D,'tests')))}finally{fs.rmSync(D,{recursive:true})}});
t('Windows-héj: elszigetelt lap, állandó eredet, egy példány, hálózat csak külső böngészőben',()=>{const m=rd('desktop/main.js');for(const x of['contextIsolation:true','nodeIntegration:false','sandbox:true','spellcheck:false','requestSingleInstanceLock','app://drillbear/index.html','flushStorageData'])ok(m.includes(x),x);ok(!/https?:\/\/[a-z]/.test(m))});
t('GitHub Actions: nem készít nyilvános kiadást; az APK és a Windows-app ellenőrzés után töltődik fel',()=>{const y=rd('.github/workflows/itch.yml');ok(!/gh-release|contents: write/.test(y));const w=y.slice(y.indexOf('\n  windows:'),y.indexOf('\n  android:')),a=y.slice(y.indexOf('\n  android:'));ok(w.indexOf('--smoke')>0&&w.indexOf('--smoke')<w.indexOf('upload-artifact'));ok(a.indexOf('itch-check.sh')>0&&a.indexOf('itch-check.sh')<a.indexOf('upload-artifact'));ok(/PLAY_BUILD: '1'/.test(a))});
};
