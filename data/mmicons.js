/* DrillBear – a főmenü gombjainak saját rajzolású, színes ikonjai (v7.39). 64×64-es rács, sötét kontúr, a fény balról fentről.
   Csak rajzadat; használja: js/mm2.js (gombok és az ablakok fejléce), méret: ui/screens/mainmenu.css (.m3b svg). A színátmenetek azonosítói „mi…” előtagúak. */
(function(W){'use strict';
// színátmenet: azonosító, világos, közép, sötét
const G=(id,a,b,c)=>'<linearGradient id="'+id+'" x1="0" y1="0" x2=".6" y2="1"><stop offset="0" stop-color="'+a+'"/><stop offset=".5" stop-color="'+b+'"/><stop offset="1" stop-color="'+c+'"/></linearGradient>';
const O='stroke="#160d06" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"';
const brass=id=>G(id,'#ffe9a8','#e2a03a','#8a4f12'),steel=id=>G(id,'#eef3f6','#98a4ad','#48525b'),orange=id=>G(id,'#ffc27a','#ee7420','#a63a08');
const S=(defs,b)=>'<svg viewBox="0 0 64 64" aria-hidden="true"><defs>'+defs+'</defs>'+b+'</svg>';
W.MMICONS=Object.freeze({
 // talajba hatoló fúrófej
 newg:S(brass('minew-b')+steel('minew-s')+orange('minew-o'),
  '<path d="M3 49l9-6 8 3 7-4 6 4 8-4 8 4 12-3v14q0 4-4 4H7q-4 0-4-4z" fill="#6b4526" '+O+'/><path d="M8 54h7M22 57h6M44 55h8" stroke="#a8764a" stroke-width="2.4" stroke-linecap="round"/><path d="M18 21h28L32 53z" fill="url(#minew-s)" '+O+'/><path d="M20.5 27l21-4M24 34.5l15-3.5M27.5 42l8.5-2" stroke="url(#minew-o)" stroke-width="4" stroke-linecap="round"/><rect x="14" y="12" width="36" height="10" rx="2.5" fill="url(#minew-b)" '+O+'/><rect x="25" y="3" width="14" height="9" rx="2" fill="url(#minew-s)" '+O+'/><circle cx="19" cy="17" r="1.5" fill="#4a2a08"/><circle cx="45" cy="17" r="1.5" fill="#4a2a08"/><path d="M13 41l-6-5M10 33l-4-1M51 41l6-5M54 33l4-1" stroke="#ffd45a" stroke-width="3" stroke-linecap="round"/>'),
 // szegecselt acél floppy
 sav:S(brass('misav-b')+steel('misav-s')+G('misav-c','#7fb0c8','#33647e','#173547'),
  '<path d="M6 10q0-4 4-4h38l10 10v38q0 4-4 4H10q-4 0-4-4z" fill="url(#misav-c)" '+O+'/><path d="M9.5 52V11q0-1.5 1.5-1.5h34" stroke="#b9dceb" stroke-width="1.8" fill="none" opacity=".8"/><path d="M18 6h25v17H18z" fill="url(#misav-s)" '+O+'/><rect x="33" y="9" width="6" height="11" rx="1" fill="#20303a"/><rect x="13" y="31" width="38" height="27" rx="2" fill="url(#misav-b)" '+O+'/><path d="M23 37h18l-9 17z" fill="#4a2a08"/><path d="M26 41l11-1.5M28.5 46l6-1" stroke="#ffd98a" stroke-width="2" stroke-linecap="round"/><g fill="#160d06"><circle cx="17" cy="35" r="1.3"/><circle cx="47" cy="35" r="1.3"/><circle cx="17" cy="54" r="1.3"/><circle cx="47" cy="54" r="1.3"/></g>'),
 // feladatlap és csákány
 miss:S(brass('mimis-b')+steel('mimis-s')+G('mimis-p','#fff6dc','#efd9a6','#c79c58'),
  '<rect x="7" y="8" width="42" height="52" rx="4" fill="#7a4a22" '+O+'/><path d="M12 14h32v41H12z" fill="url(#mimis-p)"/><rect x="18" y="3" width="20" height="11" rx="3" fill="url(#mimis-b)" '+O+'/><circle cx="28" cy="7.5" r="1.8" fill="#4a2a08"/><path d="M16 24l3.5 3.5 6-7M16 36l3.5 3.5 6-7" stroke="#2f8f3e" stroke-width="3.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M30 25h10M30 37h6M17 48h9" stroke="#8a5e2c" stroke-width="3" stroke-linecap="round"/><path d="M33 57L52 33" stroke="#160d06" stroke-width="8.5" stroke-linecap="round"/><path d="M33 57L52 33" stroke="#b06a2c" stroke-width="4.5" stroke-linecap="round"/><path d="M36 26q13-3 21 8 5 7 4 16-5-10-12-15.5T36 26z" fill="url(#mimis-s)" '+O+'/>'),
 // réz fogaskerék csavarkulccsal
 set:S(brass('miset-b')+steel('miset-s'),
  '<g '+O+' fill="url(#miset-b)"><path d="M26.4 11.8L26.5 3.5L37.5 3.5L37.6 11.8L42.4 13.7L48.3 8.0L56.0 15.7L50.3 21.6L52.2 26.4L60.5 26.5L60.5 37.5L52.2 37.6L50.3 42.4L56.0 48.3L48.3 56.0L42.4 50.3L37.6 52.2L37.5 60.5L26.5 60.5L26.4 52.2L21.6 50.3L15.7 56.0L8.0 48.3L13.7 42.4L11.8 37.6L3.5 37.5L3.5 26.5L11.8 26.4L13.7 21.6L8.0 15.7L15.7 8.0L21.6 13.7z"/></g><circle cx="32" cy="32" r="14.5" fill="#2a1a0c" '+O+'/><circle cx="32" cy="32" r="17.5" fill="none" stroke="#fff0bd" stroke-width="1.5" opacity=".6"/><path d="M16 55.5L38 33.5a10 10 0 0 1 12.5-13l-6 6 1.2 6 6 1.2 6-6a10 10 0 0 1-13 12.5l-22 22a5 5 0 0 1-6.7-6.7z" fill="url(#miset-s)" '+O+'/><circle cx="19.7" cy="58.3" r="1.6" fill="#160d06"/>'),
 // két nyíl, köztük fúróhegy
 ref:S(brass('miref-b')+orange('miref-o')+steel('miref-s'),
  '<g fill="url(#miref-b)" '+O+'><path id="miref-a" d="M8 33A24 24 0 0 1 46 13l4-6 6 19-20-1 4.5-5.5A15.5 15.5 0 0 0 17 33z"/><path d="M8 33A24 24 0 0 1 46 13l4-6 6 19-20-1 4.5-5.5A15.5 15.5 0 0 0 17 33z" transform="rotate(180 32 32)" fill="url(#miref-o)"/></g><path d="M24.5 26h15L32 43z" fill="url(#miref-s)" '+O+'/><path d="M27 31l8.5-1.5" stroke="#ee7420" stroke-width="2.4" stroke-linecap="round"/>'),
 // a sisakos bányász
 abo:S(brass('miabo-b')+orange('miabo-o')+G('miabo-f','#ffd9b0','#eba970','#b9713c'),
  '<path d="M6 61q1-14 15-15h22q14 1 15 15z" fill="url(#miabo-o)" '+O+'/><path d="M19 47l4 14M45 47l-4 14" stroke="#ffe9a8" stroke-width="4"/><path d="M15 26h34v9q0 17-17 18-17-1-17-18z" fill="url(#miabo-f)" '+O+'/><path d="M15 32q3 4 8 4h18q5 0 8-4v5q-1 17-17 18-16-1-17-18z" fill="#7a3a16" '+O+'/><path d="M26 42q6 4 12 0" stroke="#ffe3c4" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="25" cy="31" r="2.3" fill="#160d06"/><circle cx="39" cy="31" r="2.3" fill="#160d06"/><path d="M12 23Q13 5 32 4q19 1 20 19z" fill="url(#miabo-b)" '+O+'/><rect x="8" y="21" width="48" height="6.5" rx="3.2" fill="url(#miabo-b)" '+O+'/><circle cx="32" cy="14" r="6.5" fill="#fffbe0" '+O+'/><circle cx="32" cy="14" r="3" fill="#ffe27a"/>'),
 // vissza a rendes játékba (Sandboxból)
 back:S(brass('miback-b'),
  '<path d="M25 7L5 25l20 18V32h13q9 0 9 8t-9 8H22v11h17q20 0 20-19T39 18H25z" fill="url(#miback-b)" '+O+'/><path d="M10.5 25L23 13.5V21h16q15 0 17 14" stroke="#fff0bd" stroke-width="1.8" fill="none" opacity=".7"/>')
});
})(typeof window!=='undefined'?window:globalThis);
