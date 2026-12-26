// Racikan mesin: kompresi, tekanan turbo, noken as, campuran bensin, dan waktu api.
// Tiap mesin punya titik pasnya sendiri, dan lima angka itu saling mempengaruhi: turbo dinaikkan, kompresi harus turun,
// bensin harus lebih kaya, dan api harus lebih mundur. Racikan pabrik selalu bernilai nol, jadi mobil yang tidak diracik tetap sama persis.
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),ko=(v,n=1)=>v.toFixed(n).replace('.',',');
// [kunci, nama, nilai pertama, langkah, langkah terakhir, cara menulis, nama untuk mesin listrik, cara menulisnya, ujung kiri, ujung kanan]
export const PUTAR=[
 ['b','Tekanan turbo',0,.1,20,v=>ko(v)+' bar','Arus baterai',v=>Math.round(200+v*300)+' A','Pelan','Kencang'],
 ['k','Kompresi',8,.5,12,v=>ko(v)+' : 1','Tegangan',v=>Math.round(320+(v-8)*40)+' V','Rendah','Tinggi'],
 ['a','Campuran bensin',11,.2,20,v=>ko(v)+' : 1','Suhu baterai',v=>Math.round(20+(v-11)*10)+'°','Kaya','Irit'],
 ['t','Waktu api',10,1,30,v=>v+'°','Sudut fasa',v=>v+'°','Mundur','Maju'],
 ['d','Noken as',220,5,16,v=>v+'°','Medan motor',v=>Math.round((v-220)*1.25)+'%','Tarikan','Napas atas']];
const nil=(j,i)=>PUTAR[j][2]+PUTAR[j][3]*i,ix=(j,v)=>clamp(Math.round((v-PUTAR[j][2])/PUTAR[j][3]),0,PUTAR[j][4]);
// angka tetap untuk tiap tipe, dari namanya, supaya tiap mesin sedikit beda
const cacah=s=>{let h=2166136261;for(const c of s)h=Math.imul(h^c.charCodeAt(0),16777619);return n=>{h=Math.imul(h^(h>>>13),1540483477+n);return((h>>>8)%2001)/1000-1}};
const TB={0:1.1,1:.9,2:.9,3:1.5,4:1.5,5:1.4,6:1.3,8:1.1,10:.6,12:.5,16:1.6},SP=new Map;
// titik pas satu mesin
export function spek(tipe,D){let q=SP.get(tipe);if(q)return q;const h=cacah(tipe),na=/tanpa turbo|putaran tinggi|boxer di belakang/.test(D.mesin||'');q={bs:clamp(Math.round(((na?.35:TB[D.sil]??1.1)+.15*h(1))*10)/10,.2,1.8),k0:13.2+.7*h(2),ds:clamp(Math.round((252+46*(D.nada-1)+7*h(3))/5)*5,230,290),a0:13.3+.15*h(4),t0:33+1.5*h(5)};
 q.pabrik=(()=>{const b=ix(0,q.bs*.4),bv=nil(0,b),k=ix(1,ki(q,bv)-1),kv=nil(1,k);return[b,k,ix(2,ai(q,bv)+.9),ix(3,ti(q,bv,kv)-6),ix(4,q.ds-20)]})();q.p0=daya(q,q.pabrik).p;const b=q.bs,k=ki(q,b);q.p1=(1+.36*b);q.pas=[ix(0,b),ix(1,k),ix(2,ai(q,b)),0,ix(4,q.ds)];q.pas[3]=ix(3,ti(q,b,nil(1,q.pas[1])));SP.set(tipe,q);return q}
const ki=(q,b)=>q.k0-2.3*b,ai=(q,b)=>q.a0-.85*b,ti=(q,b,k)=>q.t0-7*b-1.4*(k-ki(q,b));
// tenaga dari lima angka itu, dan bagian mana yang paling banyak membuang tenaga
function daya(q,r){const[b,k,a,t,d]=r.map((i,j)=>nil(j,i)),x=k-ki(q,b),z=a-ai(q,b),w=t-ti(q,b,k),y=(d-q.ds)/25,lb=b-q.bs,B=1+.36*(lb>0?q.bs-1.5*lb:b),K=Math.max(.45,1-(x>0?.050:.016)*x*x),A=Math.max(.45,1-(z>0?.085:.040)*z*z),W=Math.max(.45,1-(w>0?.0032:.0016)*w*w),N=Math.max(.6,1-.045*y*y);
 return{p:Math.max(.3,B)*K*A*W*N,x,z,w,y,lb,b,rugi:[['b',lb>0?1:-1,1-Math.max(.3,B)/(1+.36*q.bs)],['k',Math.sign(x),1-K],['a',Math.sign(z),1-A],['t',Math.sign(w),1-W],['d',Math.sign(y),1-N]]}}
// paling besar tambahannya: [top speed, tarikan] menurut kelas Common, Rare, Epic, Legend. Common yang pas setara Epic pabrik, Rare yang pas setara Legend pabrik
const UNTUNG=[[.17,.26],[.18,.22],[.10,.14],[.10,.12]],MONTIR=[0,.4,.72,1];
const sah=r=>Array.isArray(r)&&r.length==5&&r.every((v,j)=>Number.isInteger(v)&&v>=0&&v<=PUTAR[j][4]);
// membersihkan racikan yang datang dari kode pindahan progres
export const rapi=L=>{if(!Array.isArray(L))return;const o=[0,1,2].map(i=>sah(L[i])?L[i].slice():null);return o.some(Boolean)?o:undefined};
// racikan yang sedang dipakai: tiga tempat simpan (A, B, C)
export const slot=md=>clamp(md.ri|0,0,2),aktif=(tipe,D,md)=>{const r=Array.isArray(md.rc)?md.rc[slot(md)]:null;return sah(r)?r:null};
export const isi=(tipe,D,md)=>(aktif(tipe,D,md)||spek(tipe,D).pabrik).slice();
export function ubah(tipe,D,md,j,n){const r=isi(tipe,D,md);r[j]=clamp(r[j]+n,0,PUTAR[j][4]);md.rc=Array.isArray(md.rc)?md.rc.slice(0,3):[];while(md.rc.length<3)md.rc.push(null);const p=spek(tipe,D).pabrik;md.rc[slot(md)]=r.every((v,i)=>v==p[i])?null:r;return r}
export const NOL={v:1,a:1,S:0,g:0,panas:1,boros:1};const ING=new Map;
// hasil racikan: v = pengali top speed, a = pengali tarikan, S = -1..1 (0 = pabrik, 1 = pas), g = geseran napas
export function hasil(tipe,D,kelas,md={}){const r=aktif(tipe,D,md);if(!r){const m=MONTIR[clamp(md.mt|0,0,3)];return m?{...NOL,S:m,v:1+UNTUNG[kelas][0]*m,a:1+UNTUNG[kelas][1]*m}:NOL}
 const kn=tipe+r.join();let o=ING.get(kn);if(!o){const q=spek(tipe,D),e=daya(q,r),S=clamp((e.p-q.p0)/(q.p1-q.p0),-1,1),g=clamp(e.y,-1.6,1.6),U=UNTUNG[kelas];o={S,g,v:(S>0?1+U[0]*S:1+.20*S)*(1+.012*g),a:(S>0?1+U[1]*S:1+.26*S)*(1-.04*g),panas:1+Math.max(0,e.x)*.35+Math.max(0,e.z)*.3+Math.max(0,e.w)*.05+Math.max(0,e.lb)*1.3-(S>.9?.1:0),boros:clamp(1-.10*e.z+.10*(e.b-q.bs*.4),.75,1.6),e};if(ING.size>400)ING.clear();ING.set(kn,o)}return o}
// warna suara menurut racikan, semuanya 0 = bunyi pabrik. b = turbo lebih kencang, k = kompresi, a = + irit / - kaya, t = + api maju, d = noken as,
// e = ECU, ket = seberapa parah mesinnya ngelitik (0..1)
export function warnaSuara(tipe,D,md={}){const st=x=>Number.isFinite(x)?clamp(x,-2,2):0,r=aktif(tipe,D,md),w={b:0,k:0,a:0,t:0,d:0,e:st(md.sE)/2,ket:0,ls:D.listrik||!D.sil?1:0};if(r){const p=spek(tipe,D).pabrik,s=(j,n)=>clamp((nil(j,r[j])-nil(j,p[j]))/n,-1.5,1.5),e=daya(spek(tipe,D),r);w.b=s(0,.5);w.k=s(1,2);w.a=s(2,1.2);w.t=s(3,8);w.d=s(4,30);w.ket=w.ls?0:clamp(Math.max(0,e.x-.4)*.4+Math.max(0,e.w-2)*.08+Math.max(0,e.z-.6)*.35+Math.max(0,e.lb-.1)*.8,0,1)}else if(md.mt>0)w.b=.2*clamp(md.mt|0,0,3);return w}
export const nilai=S=>Math.round(S>=0?50+50*S:50+50*S);
// kata montir: bagian yang paling merugikan, tanpa menyebut angkanya
const KATA={b:['Mesinnya masih kuat dikasih tekanan turbo lebih.','Turbonya kegedean buat mesin ini. Turunin tekanannya.'],k:['Ledakannya lemah. Kompresinya masih bisa naik.','Mesinnya ngelitik. Kompresinya ketinggian buat turbo segini.'],a:['Bensinnya kebanyakan, asapnya hitam. Iritin sedikit.','Campurannya kekurangan bensin, mesin jadi panas. Bikin lebih kaya.'],t:['Apinya telat, tenaganya kebuang ke knalpot. Majuin.','Apinya kepagian, mesin ngelitik. Mundurin.'],d:['Napas atasnya pendek. Naikin noken asnya.','Tarikan bawahnya kosong. Turunin noken asnya.']},
 KATAL={b:['Baterainya masih kuat ngasih arus lebih.','Arusnya kegedean buat motor ini. Turunin.'],k:['Motornya masih lemas. Naikin tegangannya.','Tegangannya ketinggian, motornya bergetar.'],a:['Baterainya kedinginan. Hangatin sedikit.','Baterainya kepanasan. Dinginin.'],t:['Fasanya telat, tenaganya kebuang. Majuin.','Fasanya kepagian, motornya bergetar. Mundurin.'],d:['Napas atasnya pendek. Naikin medan motornya.','Tarikan bawahnya kosong. Turunin medan motornya.']};
export function saran(tipe,D,kelas,md){const o=hasil(tipe,D,kelas,md),r=aktif(tipe,D,md),q=spek(tipe,D),e=daya(q,r||q.pabrik);if(o.S>.965)return'Pas banget! Ini racikan rahasia mesin ini.';const L=e.rugi.sort((a,b)=>b[2]-a[2])[0];return(D.listrik?KATAL:KATA)[L[0]][L[1]>0?1:0]+(o.S>.8?' Tinggal dikit lagi.':'')}
export const tulis=(D,j,i)=>PUTAR[j][D.listrik?7:5](nil(j,i)),nama=(D,j)=>PUTAR[j][D.listrik?6:1];
export const uji={daya,nil,ix,UNTUNG,MONTIR};
