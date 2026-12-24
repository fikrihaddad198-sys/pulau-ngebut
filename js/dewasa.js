// Mode Dewasa: balapan lap dengan lawan, garis balap, ban aus, kerusakan, kredit, XP, karier, kejuaraan, papan waktu, pencapaian.
// Mode Anak tidak memakai berkas ini sama sekali selama "on" masih false.
import * as T from 'three';
import * as W from './dunia.js';
import * as MB from './mobil.js';
import * as SK from './sirkuit.js';
import * as TD from './dewasa_layar.js';
const V=W.V,$=i=>document.getElementById(i),clamp=T.MathUtils.clamp,lerp=T.MathUtils.lerp,acak=(a,b)=>a+Math.random()*(b-a);
export let on=false,B=null,X;// B = balapan yang sedang jalan
export const KX=50;// satu bintang di mode anak = 50 kredit
export const kx=n=>on?n*KX:n,uang=n=>Math.round(n).toLocaleString('id-ID'),dw=()=>X.x().dw,md=()=>X.md();
export const waktu=s=>{if(s==null||!isFinite(s))return'-';const m=Math.floor(s/60),d=s-m*60;return m+':'+(d<10?'0':'')+d.toFixed(2).replace('.',',')};
const waktu1=s=>{const m=Math.floor(s/60),d=Math.floor((s-m*60)*10)/10;return m+':'+(d<10?'0':'')+d.toFixed(1).replace('.',',')};
// ---------- simpanan ----------
export const kunciS=(id,balik)=>id+(balik?'-b':'');
export const awalDw=()=>({xp:0,ev:{},kj:{},lb:{},ach:{},o:{garis:2,lawan:1,lap:2,jam:0},st:{balap:0,menang:0,podium:0,lapB:0,balapB:0,jago:0,malam:0,garis:0,nitro:0,motor:0,truk:0,beda:99,drT:0,drM:0,m:0,v:0,wkt:0}});
const nm=(v,a,b,d)=>typeof v=='number'&&v>=a&&v<=b?v:d,peta=(o,f)=>{const q={};if(o&&typeof o=='object')for(const k of Object.keys(o)){const v=f(o[k],k);if(v!=null)q[k]=v}return q};
export const lengkapi=o=>{const a=awalDw();o=o&&typeof o=='object'?o:{};const k=o.kini;return{xp:nm(o.xp,0,1e8,0),ev:peta(o.ev,v=>v&&nm(v.m,1,9)?{m:v.m,t:nm(v.t,1,9999)}:null),kj:peta(o.kj,v=>v&&nm(v.m,1,9)?{m:v.m}:null),lb:peta(o.lb,v=>v&&nm(v.t,5,3600)&&Object.hasOwn(MB.TIPE,v.m)?{t:v.t,m:v.m}:null),ach:peta(o.ach,v=>v?1:null),o:{garis:nm(o.o?.garis,0,2,a.o.garis),lawan:nm(o.o?.lawan,0,2,a.o.lawan),lap:nm(o.o?.lap,1,9,a.o.lap),jam:nm(o.o?.jam,0,2,a.o.jam)},st:{...a.st,...peta(o.st,(v,q)=>Object.hasOwn(a.st,q)?nm(v,0,1e9):null)},kini:k&&SERI[k.s]&&nm(k.ke,0,3)!=null&&k.poin?{s:k.s,ke:k.ke,poin:peta(k.poin,v=>nm(v,0,999))}:null,tanya:o.tanya?1:0}};
// ---------- harga, level, dan nilai mobil ----------
// urut dari yang paling pelan; level = level pemain yang dibutuhkan untuk membeli
export const TOKO={mini:[0,1],bebek:[1500,1],bus:[4000,2],eskrim:[4500,2],sampah:[4500,2],molen:[4500,2],truk:[4500,2],taksi:[6000,1],limo:[9000,4],damkar:[8000,3],matik:[3500,1],suv:[7000,2],monster:[12000,5],cabrio:[9500,3],ambulans:[8500,3],sport:[12000,3],laut:[14000,5],terbang:[26000,8],reli:[16000,5],dino:[18000,6],polisi:[20000,7],otot:[21000,7],hotrod:[24000,8],moge:[15000,5],hiu:[26000,9],mosport:[30000,9],roket:[45000,12],hyper:[60000,14]};
export const harga=t=>TOKO[t][0],levelMobil=t=>TOKO[t][1];
export const kemampuan=(t,m)=>{const k=MB.kemampuan(t,m);return{maks:k.maks,tenaga:k.tenaga*k.rapat,pt:1.7+.3*(m.turbo||0),cengkram:k.cengkram}};
export const nilaiMobil=(t,m)=>SK.ada()?SK.nilai(kemampuan(t,m)):0;
// ---------- level ----------
export const xpKe=n=>150*(n-1)+75*(n-1)*(n-2),level=(x=dw().xp)=>{let n=1;while(n<50&&x>=xpKe(n+1))n++;return n};
const GELAR=[[20,'Legenda Pulau'],[17,'Bos Aspal'],[14,'Pembalap Pro'],[11,'Raja Tikungan'],[8,'Tukang Gas'],[5,'Anak Jalanan'],[3,'Calon Pembalap'],[1,'Baru dapat SIM']];export const gelar=n=>GELAR.find(g=>n>=g[0])[1];
export function beri(cr,xp){const x=X.x(),a=level();x.bintang+=Math.round(cr);dw().xp+=Math.round(xp);const b=level();X.tampilB();if(b>a){const baru=Object.keys(TOKO).filter(t=>TOKO[t][1]>a&&TOKO[t][1]<=b&&!x.punya[t]).map(t=>MB.TIPE[t].nama);kabar('LEVEL '+b,baru.length?'Bisa dibeli: '+baru.slice(0,3).join(', ')+(baru.length>3?', dan '+(baru.length-3)+' lagi':''):gelar(b),'naik')}return b-a}
// ---------- seri karier ----------
const SIANG=.42,SORE=.822,MALAM=.95;export const JAM=[['Siang',SIANG],['Sore',SORE],['Malam',MALAM]];
// acara: [sirkuit, balik arah, jumlah lap, nilai lawan, jam]
export const SERI=[
 {n:'Pemula',w:'#35c46a',cr:2500,xp:180,ev:[['blok',0,3,190,SIANG],['kota',0,3,210,SIANG],['salju',0,2,225,SIANG],['pasar',0,3,240,SORE]],kj:['Piala Kota',[['blok',1,3],['kota',1,3],['pasar',1,2]],255]},
 {n:'Amatir',w:'#19a7ff',cr:4000,xp:240,ev:[['pohon',0,2,320,SIANG],['kota',1,4,340,MALAM],['kincir',0,2,360,SIANG],['hutan',0,2,380,SORE]],kj:['Piala Hutan',[['pohon',1,2],['hutan',1,2],['salju',1,2]],395]},
 {n:'Semi Pro',w:'#ffc21a',cr:6500,xp:310,ev:[['gurun',0,2,440,SIANG],['blok',0,5,465,MALAM],['gunung',0,1,485,SORE],['salju',1,3,505,SIANG]],kj:['Piala Gurun',[['gurun',1,1],['kincir',1,1],['gunung',1,1]],525]},
 {n:'Pro',w:'#ff5a1f',cr:10000,xp:400,ev:[['pantai',0,1,565,SIANG],['kincir',1,2,590,SORE],['pasar',1,4,620,MALAM],['tol',0,1,645,SIANG]],kj:['Piala Laut',[['pantai',1,1],['tol',1,1],['kota',0,4]],670]},
 {n:'Legenda',w:'#ff3bd0',cr:15000,xp:520,ev:[['gunung',1,1,715,SIANG],['gurun',1,2,745,MALAM],['hutan',1,3,775,SORE],['pulau',0,1,805,SIANG]],kj:['Juara Pulau',[['kota',1,3],['pohon',0,2],['pantai',0,1],['pulau',1,1]],840]}];
export const kunciEv=(s,e)=>s+'_'+e,medali=k=>{const m=dw().ev[k]?.m;return m&&m<4?4-m:0},poinSeri=s=>SERI[s].ev.reduce((a,_,e)=>a+medali(kunciEv(s,e)),0),seriBuka=s=>s==0||poinSeri(s-1)>=6&&seriBuka(s-1),pialaBuka=s=>seriBuka(s)&&poinSeri(s)>=4;
export const jmlEmas=()=>Object.values(dw().ev).filter(e=>e.m==1).length;
const HP=[1,.7,.5,.35,.25,.2],HX=[1,.8,.65,.5,.4,.35],POIN=[10,7,5,3,2,1];
// ---------- lawan ----------
export const RIVAL=[['Om Turbo',6],['Neng Drift',8],['Bang Gaspol',1],['Mbah Nitro',7],['Mas Kopling',4],['Pak RT',3],['Bu Klakson',2],['Kang Ngebut',9]];
const TIPE_LAWAN=[['mini','taksi','matik','cabrio','suv'],['sport','cabrio','reli','suv','taksi'],['otot','reli','sport','dino','polisi'],['hiu','polisi','hotrod','otot','reli'],['hyper','roket','hiu','hotrod','polisi']];
export const TINGKAT=['Santai','Sedang','Jago'],BONUS=[.7,1,1.3];
// seberapa jauh lawan terbaik dan terlemah di bawah waktu ideal mobilnya
const JARAK=[[.22,.36],[.13,.25],[.06,.155]];
export const tingkatNilai=n=>n<290?0:n<420?1:n<545?2:n<700?3:4;
const rng=s=>()=>{s=(s*16807)%2147483647;return s/2147483647};
function susunLawan(a){const r=rng(a.biji||7),n=a.lawan??5,ix=RIVAL.map((_,i)=>[i*.55+r()*2.2,i]).sort((p,q)=>p[0]-q[0]).map(p=>p[1]).slice(0,n),tp=TIPE_LAWAN[tingkatNilai(a.pi)];return ix.map((i,u)=>({i,nm:RIVAL[i][0],w:RIVAL[i][1],tipe:tp[(i+u)%tp.length],kuat:n<2?0:u/(n-1)}))}
const UKUR=t=>{const D=MB.TIPE[t];return D.motor?[1.05,.5]:D.kotak?[2.9,1.25]:t=='limo'?[3.1,1]:D.w>2?[2.2,1.45]:[2.2,1.02]};
// ---------- mulai balapan ----------
// a = {jenis:'karier'|'juara'|'bebas'|'waktu', id, balik, lap, pi, jam, lawan, judul, cr, xp, seri, ev, biji}
// a.anak = kail dari anak.js: balapan yang sama untuk mode Anak, dengan lawan santai dan tampilan bergambar
export function mulai(a){if(B)selesaiBeres();const J=SK.buka(a.id,!!a.balik),s=X.setir,an=a.anak||null,o=an?{garis:2,lawan:0}:dw().o,m=md(),wk=a.jenis=='waktu';X.bubar();X.mulaiMain();if(X.mode()!='hud')return;
 const kemP=kemampuan(X.x().mobil,m),L=wk?[]:an?a.L:susunLawan(a),kA=an?kemP:SK.kemampuanNilai(a.pi||400),vP=SK.profil(J,kemP,an?{rem:12,g:.74}:{rem:16,g:.98}),vA=an?vP:SK.profil(J,kA,{rem:21,g:1}),jr=JARAK[a.jenis=='karier'||a.jenis=='juara'||a.jenis=='bebas'?o.lawan:1];
 B={dw:1,a,J,t:wk?-1.9:-3.35,wk,lap:0,laps:wk?999:a.lap,k:0,s:0,m:0,of:0,v:0,vP,kA,vA,L:[],pos:L.length+1,lapT:[],lapN:0,nabrak:0,lapNabrak:0,luarT:0,balikT:0,jam0:W.kondisi.jam,jam:a.jam??SIANG,nitro:0,garis:o.garis,slip:0,rusak0:rusak(),vMax:0};
 [B.hl,B.hw]=UKUR(X.x().mobil);if(!an)m.bb=1;X.setBalap(B);W.setPolos(true);for(const l of X.lain())l.G.visible=false;W.kondisi.jam=B.jam;
 // susunan start: pemain paling belakang, dua baris
 L.forEach((q,i)=>{const G=X.bikinLain(q.tipe,q.w);X.S.add(G);const[hl,hw]=UKUR(q.tipe),l={...q,id:'dw'+i,G,hl,hw,m:-7-i*8,v:0,of:0,oT:0,bias:acak(-.5,.5),f:an?lerp(.95,.85,q.kuat):1/(1+lerp(jr[0],jr[1],q.kuat)),siap:acak(.08,.42),g:V(),p:V(),a:0,st:0,fin:null,q:{},kocok:0,kT:0,gR:0};l.lane=i%2?2.5:-2.5;SK.di(J,l.m,0,l.q);l.of=clamp(l.lane-(l.q.hi+l.q.lo)/2*0,l.q.lo,l.q.hi);B.L.push(l);taruh(l,0);X.A.mesinTeman(l.id,MB.TIPE[q.tipe],3)});
 const m0=wk?-70:-7-L.length*8,q=SK.di(J,m0,0),of=wk?0:clamp(L.length%2?2.5:-2.5,q.lo,q.hi),q2=SK.di(J,m0,of);s.taruh(q2.x,q2.y+.25,q2.z,Math.atan2(q.dx,q.dz));s.nitro=1;const c=SK.cari(J,q2.x,q2.z,q.i,8,8);B.k=c.k;B.s=c.s;B.m=m0;B.of=of;B.lapMulai=0;
 SK.pasangPita(X.S,J,B.vP);{/* gerbang kotak-kotak di garis start, di tengah jalannya */const g=X.gapura(),q=W.jalanDekat(J.x[0],J.z[0],{maks:20});if(q){g.position.set(q.x,q.y,q.z);g.rotation.y=Math.atan2(J.x[1]-J.x[J.n-1],J.z[1]-J.z[J.n-1]);g.visible=true}}X.lompatKam();X.hitungan('');if(an)an.mulai(B);else TD.mulaiHud();HT=0;tampil(1);X.A.S.klik();if(!an&&o.garis&&(dw().st.balap<2||wk&&!dw().st.wkt)){dw().st.wkt=1;TD.peringatan('Hijau gas, kuning pelan, merah rem',5200)}}
function selesaiBeres(){if(!B)return;const k0=B.a.anak;for(const l of B.L){l.G.removeFromParent();X.A.mesinTeman(l.id)}SK.lepasPita();X.gapura().visible=false;W.setPolos(false);W.kondisi.jam=B.jam0;X.setir.bantu=1;X.setir.batasV=999;B=null;const K=k0;X.setBalap(null);X.hitungan('');if(K)K.tutup();else TD.tutupHud()}
export const batal=()=>selesaiBeres();
export function kembali(){if(!B)return;const s=X.setir,q=SK.di(B.J,B.m,clamp(B.of,-2,2));s.taruh(q.x,q.y+.3,q.z,Math.atan2(q.dx,q.dz));if(B.t>0)s.v.set(q.dx*9,0,q.dz*9);B.k=q.i;B.s=SK.lipat(B.J,B.m);B.luarT=B.balikT=0;B.kb=0;X.lompatKam()}
// ---------- lawan: ikut garis balap, menyalip, dan jaga jarak ----------
function taruh(l,dt){const J=B.J,q=SK.di(J,l.m,l.of,l.q);l.p.set(q.x,q.y,q.z);const a=Math.atan2(q.dx,q.dz)+clamp(Math.atan2(l.dof||0,Math.max(6,l.v)),-.3,.3);let w=a-l.a;w=Math.atan2(Math.sin(w),Math.cos(w));l.a=dt?l.a+w*Math.min(1,dt*9):a;l.st=lerp(l.st,clamp(-w*3-J.kur[q.i]*9,-1,1),.2);const j=(q.i+1)%J.n,sl=(J.y[j]-J.y[q.i])/J.ds;l.G.position.copy(l.p);l.G.rotation.set(0,l.a,0);l.G.rotateX(-Math.atan(sl));l.G.rotateZ(clamp(-J.kur[q.i]*l.v*l.v*.0016,-.06,.06));if(dt)MB.gerakRoda(l.G,l.v,l.st,dt)}
const ruang=(J,m,q={})=>{let lo=-99,hi=99;for(const d of[0,12,26]){SK.di(J,m+d,0,q);lo=Math.max(lo,q.lo);hi=Math.min(hi,q.hi)}return[lo,hi]};
function langkahLawan(l,dt,semua){const J=B.J;if(l.fin!=null&&B.beres){l.v=lerp(l.v,14,dt*.6)}const q=l.q,kd=B.t<l.siap;let vt=kd?0:SK.laju(J,B.vA,q)*l.f;
 // jarak dengan pemain: yang di depan agak santai, yang ketinggalan sedikit dibantu
 const bd=l.m-B.m,an=B.a.anak,tk=an?0:dw().o.lawan;if(an&&!B.beres&&!kd){/* mode Anak: yang di depan melambat nungguin, yang di belakang nyusul pelan */vt*=bd<=8?1:bd<30?1-.32*(bd-8)/22:bd<70?.68-.4*(bd-30)/40:Math.max(.05,.28-.23*(bd-70)/60);/* mendekati finis, yang di depan makin santai: anak yang ketinggalan masih bisa naik podium */if(bd>-2&&B.m>B.laps*J.L*.72)vt*=.82-.46*l.kuat;if(bd<-9)vt=Math.min(vt*(1+Math.min(.22,(-bd-9)/130)*(1-.45*l.kuat)),B.kA.maks*.97)}else if(!B.beres&&!kd){if(bd>45)vt*=1-[.16,.075,.02][tk]*clamp((bd-45)/90,0,1);else if(bd<-55)vt*=1+[0,.045,.085][tk]*clamp((-bd-55)/90,0,1)}
 l.kT-=dt;if(l.kT<0){l.kT=acak(2,5);l.kocok=acak(-.022,.016)}vt*=1+l.kocok;vt*=1-.011*Math.abs(l.of)*Math.min(1,Math.abs(J.kur[q.i])*70);
 let oT=B.t<2.2&&l.m<60?l.lane:l.bias,muka=1e9;
 for(const o of semua){if(o===l)continue;const d=o.m-l.m,gp=Math.abs(d)-(o.hl+l.hl),lb=o.hw+l.hw+.45;
  if(d>0&&gp<7+Math.max(0,l.v-o.v)*1.5&&gp>-1){const rg=ruang(J,l.m),A=[o.of-lb-.35,o.of+lb+.35].filter(u=>u>=rg[0]&&u<=rg[1]&&!semua.some(e=>e!==l&&e!==o&&Math.abs(e.m-l.m)<e.hl+l.hl+4&&Math.abs(e.of-u)<e.hw+l.hw+.3));if(gp<muka){muka=gp;if(A.length)oT=A.length>1&&Math.abs(A[1]-l.of)<Math.abs(A[0]-l.of)?A[1]:A[0]}if(Math.abs(o.of-l.of)<lb&&gp<2+l.v*.28)vt=Math.min(vt,Math.max(0,o.v+(gp-1.6)*1.6))}
  else if(gp<=.4&&Math.abs(d)<=o.hl+l.hl+.4){const e=l.of-o.of;if(Math.abs(e)<lb+.1)oT=o.of+(e>=0?1:-1)*(lb+.25);else if((oT-o.of)*e<0)oT=o.of+Math.sign(e)*(lb+.2)}}
 oT=clamp(oT,q.lo,q.hi);const mx=B.kA.maks*(J.tol[q.i]?1.2:1),ac=B.kA.tenaga*1.08*Math.max(.1,1-Math.pow(Math.min(1,l.v/mx),B.kA.pt));l.v+=clamp(vt-l.v,-25*dt,ac*dt);if(kd)l.v=0;
 const r=Math.min(3.6,.25+l.v*.14),k=clamp((oT-l.of)*2.4,-r,r);l.dof=lerp(l.dof||0,k,1-Math.exp(-dt*6));l.of=clamp(l.of+(l.dof+l.gR)*dt,q.lo-1.2,q.hi+1.2);l.gR*=Math.exp(-dt*3.2);l.m+=l.v*dt;taruh(l,dt);
 if(l.fin==null&&l.m>=B.laps*J.L)l.fin=B.t-(l.m-B.laps*J.L)/Math.max(5,l.v)}
// tabrakan pemain dengan lawan: dua kotak searah
function tubruk(l){const s=X.setir;if(Math.abs(s.p.y-l.p.y)>2)return;const dx=s.p.x-l.p.x,dz=s.p.z-l.p.z,fx=Math.sin(l.a),fz=Math.cos(l.a),a=dx*fx+dz*fz,b=dx*fz-dz*fx,pa=l.hl+B.hl-Math.abs(a),pb=l.hw+B.hw-Math.abs(b);if(pa<=0||pb<=0)return;let nx,nz,o;const sp=pb<pa;if(sp){const g=Math.sign(b)||1;nx=fz*g;nz=-fx*g;o=pb}else{const g=Math.sign(a)||1;nx=fx*g;nz=fz*g;o=pa}
 s.p.x+=nx*o*.62;s.p.z+=nz*o*.62;const nl=nx*fz-nz*fx,na=nx*fx+nz*fz;l.of-=nl*o*.38;l.m-=na*o*.38;const vn=(s.v.x-fx*l.v)*nx+(s.v.z-fz*l.v)*nz;if(vn<0){s.v.x-=nx*vn*.62;s.v.z-=nz*vn*.62;l.v=Math.max(0,l.v+na*vn*.5);l.gR=clamp(l.gR+nl*vn*.55,-5,5);if(vn<-2.2)X.kejadian('tabrak',-vn*.8,{nx,nz,mb:1})}}
// ---------- satu langkah balapan ----------
export function langkah(dt){const b=B,s=X.setir,J=b.J,t0=b.t,an=b.a.anak;b.t+=dt;if(an)an.hitung(b,t0);W.kondisi.jam=b.jam;const h=b.beres?'FINIS':b.wk?(b.t<-1.2?'SIAP':b.t<0?'':b.t<.8?'GAS!':''):b.t<-2.55?'':b.t<-1.85?'3':b.t<-1.15?'2':b.t<-.45?'1':b.t<.7?'GAS!':'';if(b.h!==h){b.h=h;X.hitungan(h);if(h&&!b.beres&&h!='SIAP')X.A.S.hitung(h!='GAS!')}
 if(b.kb)kembali();const v=Math.hypot(s.v.x,s.v.z);b.v=v;b.vMax=Math.max(b.vMax,v);
 // letak pemain
 const q=SK.cari(J,s.p.x,s.p.z,b.k),btas=Math.max(q.hi+1.6-q.lat>0?0:q.lat-q.hi-1.6,q.lo-1.6-q.lat>0?q.lo-1.6-q.lat:0);b.q=q;if(btas<16){let ds=q.s-b.s;if(ds>J.L/2)ds-=J.L;if(ds<-J.L/2)ds+=J.L;b.m+=ds;b.s=q.s;b.k=q.k;b.of=q.lat}
 const go=b.wk||b.t>-.4;if(go){b.luarT=btas>7?b.luarT+dt:Math.max(0,b.luarT-dt*2);const f=s.maju(),h=s.v.x*q.dx+s.v.z*q.dz;b.balikT=h<-3&&f.x*q.dx+f.z*q.dz<-.2?b.balikT+dt:0;if(an){if((b.luarT>2||b.balikT>2.5)&&!b.beres)kembali()}else if(b.luarT>3.2&&!b.beres){TD.peringatan('Balik ke lintasan');kembali()}}
 b.awas=b.balikT>1?'PUTAR BALIK':b.luarT>.6?'KELUAR LINTASAN':'';
 // garis start dan finis
 if(!b.beres&&b.m>=(b.lapN+(b.wk&&!b.lapAda?0:1))*J.L){const lb=b.m-(b.lapN+(b.wk&&!b.lapAda?0:1))*J.L,tl=b.t-lb/Math.max(5,v);if(b.wk&&!b.lapAda){b.lapAda=1;b.lapMulai=tl;b.lapNabrak=0}else{const w=tl-b.lapMulai;b.lapMulai=tl;b.lapN++;if(an){b.lapT.push(w);an.lap(b)}else lapSelesai(w);if(b.lapN>=b.laps){b.fin=tl;b.beres=2.6;for(const l of b.L)if(l.fin==null)l.kira=tl+(b.laps*J.L-l.m)/Math.max(12,l.m/Math.max(8,tl));X.A.S.menang();if(an)an.finis(b);else if(b.pos==1)X.petasan(s.p,6)}}}
 // urutan
 let no=1;for(const l of b.L)if(b.beres?l.fin!=null&&l.fin<b.fin:l.m>b.m)no++;b.pos=no;
 // di belakang mobil lain anginnya lebih ringan
 let sl=0;for(const l of b.L){const d=l.m-b.m;if(d>5&&d<26&&Math.abs(l.of-b.of)<1.7&&v>22)sl=Math.max(sl,1-(d-5)/21)}b.slip=lerp(b.slip,sl,1-Math.exp(-dt*2));if(on)kondisi();
 const semua=[...b.L,b];if(b.t>-.4){for(const l of b.L)langkahLawan(l,dt,semua);if(!b.beres)for(const l of b.L)tubruk(l)}else for(const l of b.L){l.G.visible=true;taruh(l,0)}
 for(const l of b.L){const d=Math.hypot(l.p.x-s.p.x,l.p.z-s.p.z);l.G.visible=d<(X.x().set.gambar<0?190:X.x().set.gambar<1?330:520);X.A.mesinTeman(l.id,null,3,clamp(.15+.8*((l.v/11)%1)*.8+.1*(l.v>1),.1,.95),l.v>1,d)}
 if(b.beres){b.beres-=dt;if(b.beres<=0)hasil()}}
function lapSelesai(w){const b=B,d=dw(),id=kunciS(b.a.id,b.a.balik),l=d.lb[id],bt=!l||w<l.t;b.lapT.push(w);const lama=b.best;if(!b.best||w<b.best)b.best=w;if(!b.lapNabrak){d.st.lapB++;b.bersih=(b.bersih||0)+1}b.lapNabrak=0;if(bt){d.lb[id]={t:+w.toFixed(3),m:X.x().mobil};b.rekor=1;X.simpan()}const bd=l?w-l.t:null;TD.lapInfo(b.lapN,w,bt?(l?'Rekor baru! -'+(l.t-w).toFixed(2).replace('.',',')+' dtk':'Rekor pertama'):'+'+bd.toFixed(2).replace('.',',')+' dtk dari rekor',bt);if(b.wk&&(!lama||w<lama)&&w>8){const cr=bt?600:120;beri(cr,bt?40:10)}if(!b.wk&&b.lapN==b.laps-1&&b.laps>1){TD.peringatan('LAP TERAKHIR');X.A.S.hijau()}}
// ---------- hasil ----------
function hasil(){if(B.a.anak){const b=B,K=b.a.anak,P=[{aku:1,t:b.fin},...b.L.map(l=>({i:l.i,w:l.w,tipe:l.tipe,G:l.G,t:l.fin??l.kira}))].sort((p,q)=>p.t-q.t);selesaiBeres();K.hasil({P,pos:P.findIndex(p=>p.aku)+1});return}const b=B,a=b.a,d=dw(),st=d.st,x=X.x(),P=[{nm:'Kamu',aku:1,t:b.fin,w:-1,best:b.best},...b.L.map(l=>({nm:l.nm,i:l.i,w:l.w,t:l.fin??l.kira}))].sort((p,q)=>p.t-q.t),pos=P.findIndex(p=>p.aku)+1,R=[],ps=pos-1,ti=d.o.lawan;let cr=0,xp=0;
 const awal=a.jenis=='karier'?d.ev[kunciEv(a.seri,a.ev)]?.m:0,ul=awal==1?.5:1;cr+=a.cr*HP[ps]*BONUS[ti]*ul;xp+=a.xp*HX[ps]*(ul<1?.6:1);R.push(['Posisi '+pos,cr]);const bersih=b.nabrak==0;if(bersih){const k=a.cr*.12;cr+=k;xp+=15;R.push(['Tanpa nabrak',k])}if(b.garis==0){const k=a.cr*.1;cr+=k;R.push(['Tanpa garis balap',k])}if(b.rekor){const k=a.cr*.06;cr+=k;xp+=15;R.push(['Rekor lap',k])}
 st.balap++;if(pos==1){st.menang++;st.beda=Math.min(st.beda,P[1]?P[1].t-P[0].t:99);if(ti==2)st.jago++;if(b.jam>.885||b.jam<.115)st.malam++;if(!b.garis)st.garis++;if(!b.nitro)st.nitro++;const D=MB.TIPE[x.mobil];if(D.motor)st.motor++;if(D.kotak)st.truk++}if(pos<4)st.podium++;if(bersih)st.balapB++;st.v=Math.max(st.v,b.vMax*3.6);
 let info=null;if(a.jenis=='karier'){const k=kunciEv(a.seri,a.ev),bk=[seriBuka(a.seri+1<5?a.seri+1:a.seri),pialaBuka(a.seri)],e=d.ev[k]||={};if(!e.m||pos<e.m)e.m=pos;if(!e.t||b.fin<e.t)e.t=+b.fin.toFixed(2);if(a.seri<4&&!bk[0]&&seriBuka(a.seri+1))kabar('SERI '+SERI[a.seri+1].n.toUpperCase()+' TERBUKA','4 balapan baru, hadiah lebih gede','naik');if(!bk[1]&&pialaBuka(a.seri))kabar(SERI[a.seri].kj[0].toUpperCase()+' TERBUKA','Cek di tab Kejuaraan','naik')}
 if(a.jenis=='juara'){const k=d.kini;P.forEach((p,i)=>{const n=p.aku?'aku':p.i;k.poin[n]=(k.poin[n]||0)+(POIN[i]||0)});k.ke++;const tb=klasemen(k);info={k:{...k},tb};if(k.ke>=SERI[k.s].kj[1].length){const ak=tb.findIndex(r=>r.aku)+1,S=SERI[k.s],hd=[3,1.8,1.1,.5,.3,.2][ak-1]*S.cr,e=d.kj[k.s]||={};if(!e.m||ak<e.m)e.m=ak;info.akhir=ak;cr+=hd;xp+=S.xp*2*HX[ak-1];R.push([S.kj[0]+', juara '+ak,hd]);d.kini=null}}
 const o={a,P,pos,R,cr:Math.round(cr),xp:Math.round(xp),best:b.best,laps:b.lapT,info,xp0:d.xp,fin:b.fin};selesaiBeres();beri(cr,xp);X.simpan(true);cekCapai();TD.hasil(o)}
export const klasemen=k=>[{nm:'Kamu',aku:1,p:k.poin.aku||0},...RIVAL.map((r,i)=>({nm:r[0],w:r[1],i,p:k.poin[i]||0})).filter(r=>r.i in k.poin||k.ikut?.includes(r.i))].sort((a,b)=>b.p-a.p||(a.aku?-1:0));
// ---------- acara ----------
export function acaraKarier(s,e){const[id,bl,lap,pi,jam]=SERI[s].ev[e];return{jenis:'karier',seri:s,ev:e,id,balik:!!bl,lap,pi,jam,lawan:5,cr:SERI[s].cr,xp:SERI[s].xp,biji:s*31+e*7+3,judul:'Seri '+SERI[s].n}}
export function acaraJuara(){const k=dw().kini,S=SERI[k.s],[id,bl,lap]=S.kj[1][k.ke];return{jenis:'juara',seri:k.s,ke:k.ke,id,balik:!!bl,lap,pi:S.kj[2],jam:k.ke==S.kj[1].length-1?SORE:SIANG,lawan:5,cr:S.cr*.8,xp:S.xp*.8,biji:k.s*97+11,judul:S.kj[0]+', balapan '+(k.ke+1)+' dari '+S.kj[1].length}}
export function mulaiJuara(s){dw().kini={s,ke:0,poin:{aku:0}};for(const l of susunLawan({pi:SERI[s].kj[2],lawan:5,biji:s*97+11}))dw().kini.poin[l.i]=0;X.simpan(true)}
export const acaraBebas=(id,balik)=>{const n=nilaiMobil(X.x().mobil,md()),o=dw().o,s=tingkatNilai(n);return{jenis:'bebas',id,balik:!!balik,lap:o.lap,pi:n,jam:JAM[o.jam][1],lawan:5,cr:SERI[s].cr*.6*Math.min(1.6,.35+SK.buka(id,balik).L*o.lap/5200),xp:SERI[s].xp*.6,biji:Math.floor(Math.random()*1e5)+1,judul:'Balapan bebas'}};
export const acaraWaktu=(id,balik)=>({jenis:'waktu',id,balik:!!balik,lap:0,pi:0,jam:JAM[dw().o.jam][1],lawan:0,cr:0,xp:0,judul:'Kejar waktu'});
// papan waktu: rekor pemain dibandingkan waktu para lawan di sirkuit itu
const WL=new Map;export function papan(id){if(!WL.has(id)){const J=SK.buka(id.replace(/-b$/,''),id.endsWith('-b'));WL.set(id,RIVAL.map(([nm,w],i)=>{const pi=[240,320,410,500,590,680,780,880][7-i],r=rng(id.length*77+id.charCodeAt(0)*13+i*131);r();return{nm,w,pi,t:SK.waktuLap(J,SK.profil(J,SK.kemampuanNilai(pi),{rem:20,g:1}))*(1.05+.04*r())}}))}const l=dw().lb[id],P=WL.get(id).slice();if(l)P.push({nm:'Kamu',aku:1,t:l.t,m:l.m});return P.sort((a,b)=>a.t-b.t)}
// ---------- kondisi mobil: ban dan badan ----------
export function rusak(){const m=md();m.rs=Array.isArray(m.rs)?m.rs:[0,0,0,0];m.bn=Array.isArray(m.bn)?m.bn:[0,0,0,0];return Math.max(...m.rs)}
export const aus=()=>{rusak();return md().bn.reduce((a,b)=>a+b,0)/4},parah=()=>{rusak();const r=md().rs;return clamp((r[0]*1.2+r[1]*.8+r[2]*.9+r[3]*.9)/2.2,0,1)};
export const biayaServis=()=>{const f=.6+.4*Math.min(3,harga(X.x().mobil)/20000);return Math.round((aus()*700+parah()*1100)*f/10)*10};
export function servis(){const x=X.x(),h=biayaServis();x.bintang=Math.max(0,x.bintang-h);const m=md();m.rs=[0,0,0,0];m.bn=[0,0,0,0];m.oli=1;m.bb=1;kondisi();X.tampilB();X.simpan(true);return h}
// ban aus dan badan rusak dipakai di sini: cengkraman, tenaga, dan kecepatan berkurang sedikit, mobil tidak pernah mati total
export function pasang(){const s=X.setir;s.c0=s.cengkram;s.t0=s.tenaga;if(on)kondisi()}
function kondisi(){const s=X.setir;if(!s.c0)return;rusak();const m=md(),a=aus(),r=m.rs;s.cengkram=s.c0*(1-.22*Math.pow(a,1.6))*(1-.05*(r[2]+r[3]));s.tenaga=s.t0*(1-.25*r[0]);s.bantu=(1-.14*r[0]-.05*r[1])*(1+(B?.055*B.slip:0))}
function kenaRusak(a,n,b){const m=md();rusak();const d=n=='pagar'?clamp((a-8)/140,0,.12):b?.mb?clamp((a-4)/110,0,.1):clamp((a-5)/60,0,.28);if(d<=0)return;let i=0;if(b&&b.nx!=null){const f=X.setir.maju(),q=-(b.nx*f.x+b.nz*f.z),w=-(b.nx*f.z-b.nz*f.x);i=Math.abs(q)>.62?(q>0?0:1):w>0?3:2}m.rs[i]=Math.min(1,m.rs[i]+d);if(B&&B.t>0){B.nabrak++;B.lapNabrak++}kondisi()}
// dipanggil dari kejadian fisika di main.js
export function kejadian(n,a,b){if(!on)return;if(n=='tabrak')kenaRusak(a,n,b);else if(n=='pagar'&&a>7&&t>pT){pT=t+.35;const s=X.setir,sd=(s.p.x-b.ax)*b.uz-(s.p.z-b.az)*b.ux>0?1:-1;kenaRusak(a,n,{nx:b.uz*sd,nz:-b.ux*sd})}else if(n=='mendarat'&&a>11)kenaRusak(a*.6,n,null);else if((n=='macet'||n=='cebur')&&B)B.kb=1;else if(n=='driftUsai'){const st=dw().st;st.drM=Math.max(st.drM,a);st.drT+=a}}
let t=0,pT=0,aT=0,HT=0,asT=0;
// tiap bingkai selama main, waktu balapan maupun jalan-jalan
export function jalan(dt){t+=dt;const s=X.setir,v=Math.hypot(s.v.x,s.v.z),m=md(),st=dw().st;rusak();st.m+=v*dt;if(s.pakaiNitro&&B&&B.t>0)B.nitro=1;
 if(s.udara<=0&&!s.terbang&&!s.loop&&s.jenis!='laut'){const lt=Math.min(1.5,Math.abs(s.yaw)*v/(s.c0||22)),sl=clamp((s.slip-2.2)*.12,0,1),k=dt*(v/40*.0008+lt*lt*.0019+sl*.0048)*(s.jenis=='aspal'?1:.6),kn=clamp(s.yaw*v*.02,-.6,.6);m.bn[0]=Math.min(1,m.bn[0]+k*(1.05+kn*-1));m.bn[1]=Math.min(1,m.bn[1]+k*(1.05+kn));m.bn[2]=Math.min(1,m.bn[2]+k*(.95-kn+sl*.6));m.bn[3]=Math.min(1,m.bn[3]+k*(.95+kn+sl*.6))}
 if(m.rs[0]>.55&&(asT-=dt)<0){asT=.09/m.rs[0];X.semprot(s.p.clone().addScaledVector(s.maju(),1.5).add(V(0,1,0)),1,m.rs[0]>.8?'#3a3d42':'#8d9299',{s:.4,y:1.6,z:.7,b:2.2,umur:1.1,a:.34,v:s.v.clone().multiplyScalar(.5)})}
 aT-=dt;if(aT<0){aT=1.5;st.v=Math.max(st.v,v*3.6);kondisi();cekCapai()}}
// ---------- tampilan saat main ----------
export function tampil(dt){HT-=dt;if(HT>0)return;HT=.08;if(!on){if(B?.a.anak)B.a.anak.tampil(B,waktu1);return}const m=md();rusak();TD.kondisi(m.bn,m.rs,aus(),parah());if(!B)return;TD.balap(B,waktu1)}
// tiap bingkai: pita ikut mobil. Kalau lagi jeda, suara mesin lawan dimatikan
let snp=false;export function bingkai(dt,mn){if(mn){tampil(dt);if(B)SK.aturPita(B.beres?0:B.garis,B.s,Math.hypot(X.setir.v.x,X.setir.v.z))}if(B&&!mn&&!snp)for(const l of B.L)X.A.mesinTeman(l.id,null,3,.1,false,999);snp=!mn}
export const layarAwal=()=>TD.awal(),kurang=(h,n)=>TD.kurang(h,n),jeda=()=>TD.jeda(),dariGarasi=()=>TD.dariGarasi(),tawarServis=b=>TD.tawarServis(b);
export const lencana=(t,m)=>{const n=nilaiMobil(t,m);if(!n)return'';const k=SK.kelas(n);return`<span id="gKls" style="background:${k[2]}">${k[0]} ${n}</span>`};
export function petaMini(c,pk,x,y){if(!B)return;const J=B.J,st=Math.max(1,Math.floor(J.n/260));for(const[w,l]of[['#0d2036',8],['#ff5a1f',5]]){c.strokeStyle=w;c.lineWidth=l;c.lineJoin=c.lineCap='round';c.beginPath();for(let i=0;i<=J.n;i+=st){const q=pk(J.x[i%J.n],J.z[i%J.n]);c[i?'lineTo':'moveTo'](q[0]-x,q[1]-y)}c.closePath();c.stroke()}const a=pk(J.x[0],J.z[0]);c.fillStyle='#fff';c.fillRect(a[0]-x-3,a[1]-y-3,6,6)}
// ---------- pencapaian ----------
const mobilku=()=>Object.keys(X.x().punya).filter(t=>MB.TIPE[t]).length,mentok=()=>Object.keys(X.x().punya).some(t=>{const m=X.x().mod[t];return m&&m.mesin>=5&&m.turbo>=3&&m.kaki>=3&&m.trans>=3})?1:0,puncak=()=>Object.keys(dw().lb).filter(k=>papan(k)[0].aku).length;
export const CAPAI=[['menang1','Menang perdana','Menang 1 balapan',1,d=>d.st.menang,1000,60],['podium10','Langganan podium','Masuk 3 besar 10 kali',10,d=>d.st.podium,2500,120],['menang25','Susah dikejar','Menang 25 balapan',25,d=>d.st.menang,8000,300],['beda','Tipis banget','Menang beda kurang dari 0,5 detik',1,d=>d.st.beda<.5?1:0,2000,100],['bersih','Mulus','Selesai balapan tanpa nabrak',1,d=>d.st.balapB,1200,60],['lap10','Rapi','10 lap tanpa nabrak',10,d=>d.st.lapB,2500,120],['v250','Tembus 250','Capai 250 km/jam',250,d=>d.st.v,1500,80],['v300','Tembus 300','Capai 300 km/jam',300,d=>d.st.v,5000,200],['drift5','Samping terus','Drift 5 detik tanpa putus',5,d=>d.st.drM,1500,80],['drift300','Tukang bakar ban','Drift total 5 menit',300,d=>d.st.drT,5000,200],['km100','100 kilometer','Nyetir total 100 km',100,d=>d.st.m/1000,2500,120],['km500','500 kilometer','Nyetir total 500 km',500,d=>d.st.m/1000,10000,400],['mobil5','Kolektor','Punya 5 mobil',5,mobilku,2500,120],['mobil15','Garasi penuh','Punya 15 mobil',15,mobilku,12000,400],['mentok','Mentok','Satu mobil upgrade penuh',1,mentok,5000,200],['piala1','Piala pertama','Juara 1 satu kejuaraan',1,d=>Object.values(d.kj).filter(k=>k.m==1).length,4000,200],['piala5','Juara Pulau','Juara 1 semua kejuaraan',5,d=>Object.values(d.kj).filter(k=>k.m==1).length,30000,1000],['emas','Emas semua','20 emas di karier',20,jmlEmas,25000,800],['papan1','Nama di puncak','Waktu tercepat di 1 sirkuit',1,puncak,3000,150],['papan12','Raja lap','Tercepat di 12 sirkuit',12,puncak,25000,800],['malam','Kelelawar','Menang balapan malam',1,d=>d.st.malam,1500,80],['garis','Hafal tikungan','Menang tanpa garis balap',1,d=>d.st.garis,2500,120],['nitro','Murni mesin','Menang tanpa nitro',1,d=>d.st.nitro,2000,100],['motor','Dua roda','Menang pakai motor',1,d=>d.st.motor,2000,100],['truk','Beban berat','Menang pakai truk atau bus',1,d=>d.st.truk,2500,120],['jago','Nggak takut','Menang lawan level Jago',1,d=>d.st.jago,3000,150]];
let cC=0;function cekCapai(){const d=dw();for(const c of CAPAI)if(!d.ach[c[0]]&&!(B&&c[0].startsWith('papan'))&&c[4](d)>=c[3]){d.ach[c[0]]=1;kabar(c[1].toUpperCase(),c[2]+'. +Cr '+uang(c[5]),'capai');beri(c[5],c[6]);cC=1}if(cC){cC=0;X.simpan(true)}}
// ---------- pemberitahuan ----------
export const kabar=(a,b,j)=>TD.kabar(a,b,j);
// ---------- pasang dan nyalakan ----------
export function siap(k){X=k;TD.siap(k,mod)}
export function nyala(b){on=b;$('stage').classList.toggle('dw',b);X.A.bisu(b);X.setir.bantu=1;if(b)TD.bangun()}
export const muat=()=>SK.muat();
const mod={kunciS,muat:()=>SK.muat(),get on(){return on},get B(){return B},get X(){return X},dw,md,uang,waktu,KX,TOKO,harga,levelMobil,nilaiMobil,kemampuan,level,xpKe,gelar,SERI,JAM,RIVAL,TINGKAT,BONUS,CAPAI,kunciEv,medali,poinSeri,seriBuka,pialaBuka,jmlEmas,klasemen,acaraKarier,acaraJuara,mulaiJuara,acaraBebas,acaraWaktu,papan,aus,parah,biayaServis,servis,mulai,batal,kembali,SK,MB,susunLawan};
export const uji={SK,TD,mod,hasil:()=>hasil(),susunLawan,langkahLawan};
