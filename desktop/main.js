// DrillBear – Windows-héj (Electron): a csomagolt játék (www/) saját ablakban, hálózat nélkül. Építés: desktop/build.mjs.
'use strict';
const{app,BrowserWindow,Menu,protocol,net,shell,session}=require('electron'),path=require('path'),{pathToFileURL}=require('url');
const WWW=path.join(__dirname,'www'),HOME='app://drillbear/index.html',SMOKE=process.argv.includes('--smoke');
const SIZE={width:1280,height:800,minWidth:360,minHeight:560};
if(SMOKE)app.setPath('userData',path.join(app.getPath('temp'),'drillbear-smoke-'+process.pid));/* a próba nem nyúl a játékos mentéséhez */
// állandó eredet: a mentés (localStorage) ehhez kötődik, ezért ez a név nem változhat
protocol.registerSchemesAsPrivileged([{scheme:'app',privileges:{standard:true,secure:true,supportFetchAPI:true,stream:true}}]);
let win=null;
const serve=q=>{const f=path.normalize(path.join(WWW,decodeURIComponent(new URL(q.url).pathname)));
 return f.startsWith(WWW+path.sep)?net.fetch(pathToFileURL(f).toString()):new Response('',{status:404})};
const outside=u=>{if(/^(https:\/\/|mailto:)/.test(u))shell.openExternal(u)};
function open(){
 win=new BrowserWindow({...SIZE,show:!SMOKE,backgroundColor:'#14100c',title:'DrillBear™',icon:path.join(__dirname,'icon.ico'),webPreferences:{contextIsolation:true,nodeIntegration:false,sandbox:true,spellcheck:false/* különben szótárt töltene le */}});
 const w=win.webContents;
 // a játék saját lapjai (adatvédelem, licencek) új ablakban, minden más a böngészőben nyílik
 w.setWindowOpenHandler(({url})=>{if(url.startsWith('app://drillbear/'))return{action:'allow',overrideBrowserWindowOptions:{width:900,height:800,autoHideMenuBar:true}};outside(url);return{action:'deny'}});
 w.on('will-navigate',(e,u)=>{if(!u.startsWith('app://drillbear/')){e.preventDefault();outside(u)}});
 w.on('before-input-event',(e,i)=>{if(i.type==='keyDown'&&(i.key==='F11'||i.key==='Enter'&&i.alt)){win.setFullScreen(!win.isFullScreen());e.preventDefault()}});
 win.on('page-title-updated',e=>e.preventDefault());
 win.on('closed',()=>{win=null});
 if(SMOKE)require('./smoke')(win,app);
 win.loadURL(HOME)}
// egyszerre egy példány: két ablak felülírná egymás mentését
if(!app.requestSingleInstanceLock())app.quit();
else{
 app.on('second-instance',()=>{if(win){if(win.isMinimized())win.restore();win.focus()}});
 app.whenReady().then(()=>{Menu.setApplicationMenu(null);protocol.handle('app',serve);open()});
 app.on('before-quit',()=>session.defaultSession.flushStorageData());
 app.on('window-all-closed',()=>app.quit())}
