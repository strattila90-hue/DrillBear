/* A videokártyás rajzút indítása videokártya nélküli gépen: ablakos Chromium egy Xvfb-kijelzőn, a Vulkant a SwiftShader adja. A többi mérőeszköz processzoros vásznat kap,
   ott a képek kibontása és feltöltése nem látszik. A kirajzolás ideje itt nem mérvadó (nagyon lassú), csak a fő szál processzorideje (tdur).
   Előtte: Xvfb :77 -screen 0 1000x1300x24 +extension GLX &  majd DISPLAY=:77 node tools/perf/veins.js … */
const path=require('path'),{chromium}=require('playwright'),I=path.join(path.dirname(chromium.executablePath()),'vk_swiftshader_icd.json');
exports.opt={channel:'chromium',headless:false,env:Object.assign({},process.env,{VK_ICD_FILENAMES:I,VK_DRIVER_FILES:I}),args:['--ozone-platform=x11','--ignore-gpu-blocklist','--enable-gpu-rasterization','--disable-software-rasterizer','--use-gl=angle','--use-angle=vulkan','--enable-features=Vulkan','--disable-background-networking','--disable-component-update']};
// a fő szálon kibontott képek egy nyomkövetésből: [{ts, ms}] (ms: processzoridő)
exports.decodes=E=>{const N={};for(const e of E)if(e.name==='thread_name')N[e.pid+':'+e.tid]=e.args.name;return E.filter(e=>e.name==='GpuImageDecodeCache::DecodeImage'&&N[e.pid+':'+e.tid]==='CrRendererMain').map(e=>({ts:e.ts,ms:(e.tdur||e.dur||0)/1e3}))};
