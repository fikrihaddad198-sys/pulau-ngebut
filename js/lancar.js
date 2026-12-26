// Menjaga permainan tetap lancar. Kecepatan gambar diukur langsung di HP ini, lalu mutu gambar turun atau naik sendiri.
// Anak tangga dari paling bagus ke paling ringan. g = mutu gambar, s = ketajaman, k = tepi layar kabur waktu ngebut
export const TANGGA=[{g:2,s:1,k:1},{g:1,s:1,k:1},{g:1,s:1,k:0},{g:1,s:.86,k:0},{g:1,s:.72,k:0},{g:0,s:1.1,k:0},{g:0,s:.86,k:0},{g:-1,s:1.1,k:0}];
export const NAMA={'-1':'Paling ringan',0:'Ringan',1:'Sedang',2:'Bagus',3:'Paling bagus',4:'Ultra'};
// Bagus dan Paling bagus yang dipilih sendiri: semua efeknya tetap nyala. Kalau HP tidak kuat, dunianya digambar sedikit lebih kecil lalu dibesarkan dan ditajamkan
export const SKALA=[1,.88,.78,.7,.62,.55];
let H=null,n=0,jm=0,js=0,telat=0,jelek=0,t0=0,jeda=2,berat=0,mulus=0,naikT=-1e9,dulu=null,jam=0,hz=60,hzL=[],hzN=0;
export const info={fps:0,jelek:0,js:0,hz:60};
const set=()=>H.set(),anak=()=>{const Z=set();return TANGGA[Z.tg]?Z.tg:2};
export function siap(h){H=h}
// mutu yang berlaku sekarang. Kalau orang tua memilih sendiri, tangga tidak dipakai
export const atur=()=>{const Z=set();if(!Z.oto)return{s:1,k:Z.gambar>0?1:0,sk:Z.gambar>1?SKALA[Z.sk|0]||1:1};const q=TANGGA[anak()];Z.gambar=q.g;return q};
export const otomatis=b=>{const Z=set();Z.oto=b?1:0;if(b){Z.tb=0;if(!TANGGA[Z.tg])Z.tg=2;const i=TANGGA.findIndex(q=>q.g==Z.gambar);if(TANGGA[Z.tg].g!=Z.gambar&&i>=0)Z.tg=Math.max(2,i)}ulang()};
// dipanggil waktu ganti layar, balik dari aplikasi lain, atau mutu baru saja diganti: angka lama dibuang
export const ulang=(j=2)=>{n=jm=js=telat=jelek=0;jeda=j;berat=0};
// layar 60, 90, 120 kali sedetik? Diambil dari jarak bingkai yang paling rapat
export function layar(ms){if(ms>3&&ms<60)hzL[hzN++%180]=ms;if(hzN%60==0&&hzL.length>=60){const a=hzL.slice().sort((x,y)=>x-y),q=1e3/a[a.length*.2|0];hz=info.hz=[60,72,90,120,144,165].reduce((b,v)=>Math.abs(v-q)<Math.abs(b-q)?v:b,60)}}
// layar cepat (120 ke atas) cukup digambar 60 kali sedetik: HP tidak cepat panas, jadi tidak melambat di tengah main
export const lewati=ms=>hz>=110&&ms<1e3/hz*(Math.round(hz/60)-.4);
const target=()=>hz>=110?1e3/hz*Math.round(hz/60):1e3/hz;
export function catat(ms,kerja){jam+=ms;if(ms>400){ulang(1);return}n++;jm+=ms;js+=kerja;if(ms>target()*1.6)telat++;if(ms>jelek)jelek=ms;if(jm<1500)return;
 const T=Math.max(target(),11),m=jm/n,r=telat/n;info.fps=Math.round(1e3/m);info.jelek=Math.round(1e3/jelek);info.js=+(js/n).toFixed(1);H.lapor?.();n=jm=js=telat=jelek=0;if(jeda>0){jeda--;return}const Z=set();if(!Z.oto){if(Z.gambar>1)tajam(Z,m);return}
 const lambat=m>Math.max(T*1.14,16.7*1.14)||r>.16,parah=m>28;
 if(lambat){mulus=0;berat+=parah?2:1;if(berat>=2)turun(m,parah)}else{berat=Math.max(0,berat-1);if(r<.04&&m<Math.max(T*1.06,17.6))mulus+=1.5;else mulus=Math.max(0,mulus-3);if(mulus>20&&anak()>(Z.tb||0)&&H.tenang()){mulus=0;naikT=jam;dulu=null;Z.tg=anak()-1;H.ganti();ulang(1)}}}
// sasarannya 40 gambar sedetik. Turunnya cepat, naiknya pelan, dan tidak naik di tengah balapan
let sB=0,sN=-1e9,sM=0,sD=null;export const lupa=()=>{sB=0;sM=0;sD=null;sN=-1e9};
function tajam(Z,m){const i=Math.min(SKALA.length-1,Z.sk|0),T=25,ganti=j=>{sD={i,m};Z.sk=j;sM=0;H.skala();ulang(1)};
 if(m>T*1.08){sM=0;if(jam-sN<12e3)sB=i+1;/* sudah dikecilkan tapi tidak menolong, dan prosesornya memang sibuk: ketajamannya dikembalikan. Kalau prosesornya santai, berarti GPU-nya yang berat atau baru masuk tempat yang lebih ramai (kota), jadi tetap dikecilkan */if(sD&&sD.i<i&&m>sD.m*.95&&info.js>m*.6){const j=sD.i;sB=99;ganti(j);sD=null;return}if(sB>90||i>=SKALA.length-1)return;let j=i+1;while(j<Math.min(SKALA.length-1,i+3)&&m*(.3+.7*(SKALA[j]/SKALA[i])**2)>T)j++;ganti(j)}
 else if(m<T*.74&&i>0&&i>sB){sM+=1.5;if(sM>9&&H.tenang()){sN=jam;ganti(i-1);sD=null}}else sM=0}
function turun(m,parah){const Z=set(),i=anak();if(i>=TANGGA.length-1){berat=0;return}
 // baru saja naik lalu jadi berat: tangga itu terlalu tinggi buat HP ini, jangan dicoba lagi
 if(jam-naikT<12e3)Z.tb=i+1;let j=i+(parah?2:1);
 // ketajaman sudah diturunkan tapi tidak menolong: yang berat prosesornya, langsung kurangi isinya
 if(dulu&&dulu.g==TANGGA[i].g&&m>dulu.m*.93)while(j<TANGGA.length-1&&TANGGA[j].g==TANGGA[i].g)j++;
 Z.tg=Math.min(TANGGA.length-1,j);dulu={g:TANGGA[Z.tg].g,m};H.ganti();ulang(2)}
