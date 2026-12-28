// Lina új feje és karjai: vektoros rajz, utána a filmhez illő képpontosítás
const {chromium}=require('playwright'),fs=require('fs');const S=process.argv[2].replace(/\/?$/,'/'),b64=f=>'data:image/png;base64,'+fs.readFileSync(S+f,'base64');
const K='#25100a',HAIR='#8a4320',HD='#5e2a13',HL='#b9652f',HH='#de9350',SK='#f0b58c',SD='#d58f66',SL='#fbd2ad';
const head=`<defs>
<linearGradient id="fg" x1="0" y1="0" x2="1" y2=".6"><stop offset="0" stop-color="${SD}"/><stop offset=".32" stop-color="${SK}"/><stop offset=".8" stop-color="${SL}"/><stop offset="1" stop-color="${SK}"/></linearGradient>
<linearGradient id="hg" x1="0" y1="0" x2=".25" y2="1"><stop offset="0" stop-color="#a65429"/><stop offset=".45" stop-color="${HAIR}"/><stop offset="1" stop-color="${HD}"/></linearGradient>
<radialGradient id="ir" cx=".5" cy=".72" r=".62"><stop offset="0" stop-color="#7fd6a4"/><stop offset=".55" stop-color="#2f8f6b"/><stop offset="1" stop-color="#0f4a3c"/></radialGradient>
<radialGradient id="bl"><stop offset="0" stop-color="#ee7a5e" stop-opacity=".5"/><stop offset="1" stop-color="#ee7a5e" stop-opacity="0"/></radialGradient>
<clipPath id="fc"><path d="M101 14C100 44 101 66 107 75C112 83 119 89.5 126.500 91C132 91 138 85 142.500 77C146.500 70 148 60 147 48L147 14Z"/></clipPath></defs>
<g stroke-linecap="round" stroke-linejoin="round">
<!-- lófarok: magasan fogva, hullámosan a vállra omlik -->
<path d="M80 36C66 24 50 30 46 48C42 65 50 78 48 92C47 103 52 112 62 117C60 110 62 106 66 101C74 91 73 78 75 66C76 56 80 50 86 46Z" fill="url(#hg)" stroke="${K}" stroke-width="2.6"/>
<path d="M76 36C63 32 54 40 53 54C52 68 58 78 55 95" fill="none" stroke="${HL}" stroke-width="3.4"/><path d="M78 41C68 40 62 48 62 60C62 72 65 80 60 98" fill="none" stroke="${HH}" stroke-width="1.5" opacity=".85"/><path d="M70 60C69 74 71 82 64 96" fill="none" stroke="${HD}" stroke-width="2"/>
<!-- nyak -->
<path d="M106 72L104 104C112 112 124 112 131 104L129 84Z" fill="#cf8a62" stroke="${K}" stroke-width="2.4"/><path d="M108 82C114 92 122 95 129 93L129 98C120 100 111 95 107 88Z" fill="#a9623f" opacity=".75"/>
<!-- tarkó -->
<path d="M84 60C76 34 88 6 118 4C142 3 154 20 150 44L146 60L104 78C94 78 87 72 84 60Z" fill="url(#hg)" stroke="${K}" stroke-width="2.6"/>
<!-- arc -->
<path d="M101 14C100 44 101 66 107 75C112 83 119 89.500 126.500 91C132 91 138 85 142.500 77C146.500 70 148 60 147 48L147 14Z" fill="url(#fg)" stroke="${K}" stroke-width="2.3"/>
<g clip-path="url(#fc)"><path d="M98 10L150 10L150 40C144 28 138 24 133 20C128 36 116 46 107 52L99 62Z" fill="#b96f49" opacity=".5"/><ellipse cx="111" cy="68" rx="9" ry="6" fill="url(#bl)"/><ellipse cx="141.500" cy="67" rx="7" ry="6" fill="url(#bl)"/><path d="M107 76C113 84 120 88 128 88.500L126 93L104 84Z" fill="${SD}" opacity=".55"/></g>
<!-- szemek -->
<path d="M109.500 56C111 49.500 120 47.500 125.500 54.500C124.500 61 119 63 114.500 61.800C111.500 61 110 59 109.500 56Z" fill="#fff8ee"/><path d="M133 54.500C135.500 48.500 142.500 48.500 145 54C145 59.500 141.500 62.300 138 61.800C135 61.300 133.300 58.500 133 54.500Z" fill="#fff8ee"/>
<ellipse cx="118.600" cy="55.800" rx="4.700" ry="5.700" fill="url(#ir)"/><ellipse cx="139.600" cy="55.400" rx="4" ry="5.500" fill="url(#ir)"/><ellipse cx="118.900" cy="55.800" rx="2.200" ry="2.900" fill="#071713"/><ellipse cx="139.900" cy="55.400" rx="1.900" ry="2.800" fill="#071713"/><circle cx="117" cy="53" r="1.700" fill="#fff"/><circle cx="138.200" cy="52.700" r="1.500" fill="#fff"/><circle cx="120.600" cy="58.500" r=".8" fill="#dffbea"/><circle cx="141.200" cy="58" r=".7" fill="#dffbea"/>
<path d="M107.300 54.800C110.500 48.600 119.500 46.600 126 54.200" fill="none" stroke="${K}" stroke-width="2.500"/><path d="M109 53L105.700 50.600M111.600 50.600L109.200 47.600" stroke="${K}" stroke-width="1.500"/><path d="M132.600 54C135.200 47.800 142.800 47.600 146 53.400" fill="none" stroke="${K}" stroke-width="2.300"/><path d="M144.400 51L146.800 48.600" stroke="${K}" stroke-width="1.300"/>
<path d="M113 62.200C116 63.300 120 63 122.500 61.300M136 62.200C138.500 62.900 141 62.300 142.500 60.800" fill="none" stroke="#9a5636" stroke-width="1"/>
<path d="M107.500 45.200C111.500 41.200 118.500 40.600 123.600 43.300M133.400 42.800C137.200 40.300 142 40.600 145.400 43.400" fill="none" stroke="#6b3218" stroke-width="2.100"/>
<!-- orr, száj: csukott, meleg mosoly -->
<path d="M131.300 62.500C133.200 66 134.200 68 132.600 69.300C131.400 70.100 129.900 69.800 128.900 69.200" fill="none" stroke="#a85e3c" stroke-width="1.500"/>
<path d="M119.800 76.400C123.500 75.500 126 76 128.400 76.700C130.700 75.900 133.500 75.500 137 75.800C134.500 80.700 124.500 82.200 119.800 76.400Z" fill="#c9544c"/><path d="M118.400 75.600C123 79.300 133.400 79.500 138.300 75" fill="none" stroke="#6d1f1c" stroke-width="1.500"/><path d="M125 80.300C127.600 81 130.300 80.800 132.400 79.900" stroke="#f0938a" stroke-width="1" fill="none"/>
<!-- fül, fülbevaló -->
<path d="M99 58C93 53 87.500 58 90 66C91.500 72 97 75 101 71.500Z" fill="${SK}" stroke="${K}" stroke-width="2.100"/><path d="M97 62C93.500 60.500 92.600 65 95 68" fill="none" stroke="${SD}" stroke-width="1.500"/>
<!-- frufru: oldalra fésült, fényes tincsek -->
<path d="M133 11C116 14 104 26 101 42C99.500 52 100 62 97.500 74C93 70 88 62 87 52C83 28 98 7 121 5C141 4 153 17 151 37C150.500 43 149.500 47 148 51C147 39 143 26 133 17Z" fill="url(#hg)" stroke="${K}" stroke-width="2.300"/>
<path d="M133 12C128 28 118 38 102 45C102 30 112 15 130 9Z" fill="#9a4c24" stroke="${K}" stroke-width="1.500"/>
<path d="M126 14C118 24 111 32 104 39" fill="none" stroke="${HH}" stroke-width="2.400"/><path d="M118 12C106 19 97 31 94 47" fill="none" stroke="${HL}" stroke-width="3.400"/><path d="M110 12C99 20 92 32 90.500 45" fill="none" stroke="${HH}" stroke-width="1.500" opacity=".8"/><path d="M138 13C145 20 148 29 148.300 38" fill="none" stroke="${HL}" stroke-width="2.600"/>
<path d="M99 60C100.500 72 97.500 82 101.500 92C95.500 89 92.500 81 95 71" fill="${HAIR}" stroke="${K}" stroke-width="1.600"/>
<path d="M84 33C79 36 77.500 44 80.500 50L87.500 47C85 42 86 37 90 34Z" fill="#2fa59a" stroke="${K}" stroke-width="1.900"/><path d="M83.500 37C82 40 82 43 83 46" stroke="#8ff0e2" stroke-width="1.400" fill="none"/>
</g>`;
// karok, kezek: a színpad rendszerében (300×330); a pikkely két oldalán; a kéz kicsi, halk árnyalatokkal, belső fekete vonal nélkül
const arm=(m)=>`<g ${m?'transform="translate(332 0) scale(-1 1)"':''} stroke-linecap="round" stroke-linejoin="round">
<path d="M146 116C134 117 127 127 122 146C117 164 112 178 111 190C114 199 124 202 131 198C135 184 142 168 148 152Z" fill="#a98a66" stroke="${K}" stroke-width="2.600"/>
<path d="M143 120C134 124 129 137 125 151C121 166 118 178 117 189" fill="none" stroke="#cdb28a" stroke-width="4.600" opacity=".85"/><path d="M140 140C135 151 131 165 129 180M124 166C128 168 131 168 134 166M120 181C124 185 129 185 132 183" fill="none" stroke="#7d6245" stroke-width="1.700"/>
<path d="M109 187C114 193 126 196 133 192L132 203C125 207 113 205 107.500 199Z" fill="#bfa27b" stroke="${K}" stroke-width="2.300"/>
<path d="M111 203C112 209 114 214 116 219L128 218C128 213 128 209 128 204Z" fill="#c98a63" stroke="${K}" stroke-width="2.100"/></g>`;
const hand=(m)=>`<g ${m?'transform="translate(332 0) scale(-1 1)"':''} stroke-linecap="round" stroke-linejoin="round">
<path d="M115.500 215C113.500 221 114.500 230 118.500 234C122 236.500 126 235 128.500 233.500C131.500 233.600 132.300 230.600 130.600 229.300C133.400 228.700 133.600 225.400 131.300 224.600C133.700 223.500 133.200 220.400 130.700 220C131.800 217.800 130 216 127.700 216.300C124 213.700 118.500 212.500 115.500 215Z" fill="#c88a63" stroke="#3a1c10" stroke-width="1.700"/>
<path d="M118 216.500C121 215.600 125 216.500 128 218.200" stroke="#e3ab82" stroke-width="2" fill="none"/><path d="M124.500 220.600L130 221M124 225.200L130.600 225.600M124 229.800L130 230" stroke="#9c5f3f" stroke-width="1" fill="none"/></g>`;
// ing, gallér, kantár
const top=`<g stroke-linecap="round" stroke-linejoin="round"><path d="M134 118C142 112 152 109 158 106L176 106C184 109 192 112 198 118L196 150L136 150Z" fill="#a98a66" stroke="${K}" stroke-width="2.400"/><path d="M140 121C147 116 153 114 158 112" stroke="#cdb28a" stroke-width="3" fill="none"/><path d="M147 113L151 150L159 150L154 110ZM185 113L181 150L173 150L178 110Z" fill="#56687a" stroke="${K}" stroke-width="1.700"/><path d="M156 103L151 111L161 122L167 114L173 122L182 111L177 103Z" fill="#c9ad84" stroke="${K}" stroke-width="2"/></g>`;
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1200,height:1320}});
 const shot=async(w,h,k,vb,body,out,o=true)=>{await p.setViewportSize({width:Math.round(w*k),height:Math.round(h*k)});await p.setContent(`<style>*{margin:0}body{background:${o?'transparent':'#465a6e'}}img,image{image-rendering:auto}</style><svg xmlns="http://www.w3.org/2000/svg" width="${w*k}" height="${h*k}" viewBox="${vb}">${body}</svg>`);await p.waitForTimeout(80);await p.screenshot({path:S+out,omitBackground:o})};
 // egész alak: törzs (régi fej nélkül), kar, pikkely, fej, kéz
 const sw=98,sh=sw*435/232,cx=166,ty=117,hk=.80;// a fej léptéke a törzshöz
 const body=`<image href="${b64('body.png')}" width="300" height="330"/>${arm(0)}${arm(1)}${top}
 <g transform="translate(${cx-118*hk} ${20+13}) scale(${hk})">${head}</g>
 <image href="${b64('scale_hi.png')}" x="${cx-sw/2}" y="${ty}" width="${sw}" height="${sh}"/>${hand(0)}${hand(1)}`;
 await shot(300,330,4,'0 0 300 330',body,'lina4.png');await b.close()})();
