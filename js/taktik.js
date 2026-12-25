// Taktik lawan dan bendera, khusus mode Dewasa: bertahan di sisi dalam, menyerang, kepancing salah ngerem, mobil mutar,
// bendera kuning dan biru, plus hitungan nyalip bersih dan tahan posisi. Bendera di pinggir lintasan digambar oleh arena.js.
import * as T from 'three';
import * as SK from './sirkuit.js';
import * as TK from './tikungan.js';
import * as AT from './aturan.js';
import * as AR from './arena.js';
const clamp=T.MathUtils.clamp,acak=(a,b)=>a+Math.random()*(b-a);let X;export const siap=k=>{X=k};
export function mulai(b,tk){const pj=SK.ujung(b);b.tt={tk,fl:'',biruT:0,tahan:0,ins:null,kn:0,n:{salip:0,tahan:0,tekan:0},Q:TK.daftar(b.J)};for(const l of b.L)Object.assign(l,{bt:0,btC:acak(2,6),bo:0,sr:0,srC:acak(4,12),so:0,tkn:0,sl:0,slC:0,pu:0,mu:0,aB:0,dpn:l.m>b.m});
 // paling banyak satu mobil mutar per balapan, dan tidak selalu ada
 if(!b.wk&&!b.sekolah&&!b.a.tanpaIns&&b.L.length>=3&&pj>2600&&Math.random()<.38+.3*(b.cu.j?1:0))b.tt.ins={di:acak(.22,.7)*pj,l:null}}
// tikungan berikutnya di depan sebuah mobil: [tikungan, jarak]
const depan=(b,m)=>{const L=b.J.L,s=((m%L)+L)%L;let c0=null,d0=1e9;for(const c of b.tt.Q){let d=c.a-s;if(d<0)d+=L;if(d<d0&&(c.berat>3||c.sd>=45)){d0=d;c0=c}}return[c0,d0]};
// dipanggil tiap langkah buat tiap lawan. o = letak yang dituju (null = ikut garis balap), v = pengali laju
export function lawan(b,l,dt){const tt=b.tt,h={o:null,v:1};if(!tt||b.t<7||b.beres||l.fin!=null)return h;l.aB=Math.min(1,l.aB+l.v*dt/(b.J.L*7));h.v*=1.008-.026*l.aB;
 const d=b.m-l.m,tk=tt.tk,di=l.pit&&!l.pit.sd&&Math.abs(l.m-(l.pit.lap*b.J.L+AR.letakPit(b.J)))<170||b.pt.st>1,ins=tt.ins?.l;l.bt-=dt;l.btC-=dt;l.sr-=dt;l.srC-=dt;l.sl-=dt;l.slC-=dt;
 if(l.sl>0){h.o=l.bo;h.v*=.84;return h}
 if(di)return h;
 // disusul satu putaran atau lebih: kasih jalan
 if(d>.55*b.J.L){const da=((l.m-b.m)%b.J.L+b.J.L)%b.J.L;if(da<48){h.o=l.q.hi>-l.q.lo?l.q.hi-.9:l.q.lo+.9;h.v*=.86;l.kasih=1;return h}}else l.kasih=0;
 // zona bendera kuning: pelan dan tidak menyalip
 if(ins&&ins!==l){const z=ins.m-l.m;if(z>-20&&z<150){h.v*=.8;return h}}
 if(d<0&&d>-19&&b.v>l.v-3){
  // pemain nempel di belakang: sebagian lawan menutup sisi dalam. Cuma sekali pindah jalur per lurusan
  if(l.bt<=0&&l.btC<=0){const[c,j]=depan(b,l.m);if(c&&j>16&&j<140){if(Math.random()<[0,.45,.85][tk]){l.bt=2.8;l.btC=9;l.bo=clamp((c.kn?-1:1)*1.9,l.q.lo+.5,l.q.hi-.5)}else l.btC=5}}
  // ditekan terus dari belakang: bisa kepancing ngerem telat lalu melebar
  if(d>-9)l.tkn+=dt;else l.tkn=Math.max(0,l.tkn-dt);if(l.tkn>3&&l.slC<=0){const[c,j]=depan(b,l.m);if(c&&j<20&&c.jn!='chicane'){l.slC=14;if(Math.random()<[.55,.34,.17][tk]){l.sl=1.7;l.tkn=0;l.bo=clamp((c.kn?1:-1)*3.4,l.q.lo-.6,l.q.hi+.6);tt.n.tekan++;X.pas('tekan')}}}
 }else l.tkn=Math.max(0,l.tkn-dt*.5);
 if(l.bt>0){h.o=l.bo;h.v*=.986}
 // menyerang: nebeng dulu, lalu keluar ke sisi yang kosong
 if(tk&&d>4.5&&d<19&&l.v>=b.v-3&&l.sr<=0&&l.srC<=0&&Math.abs(b.J.kur[l.q.i])<1/140){l.sr=2.9;l.srC=acak(9,17)-2*tk;const a=b.of-2.7,c=b.of+2.7;l.so=a<l.q.lo+.4?c:c>l.q.hi-.4?a:b.of>0?a:c}
 if(l.sr>0&&d>-6){h.o=clamp(l.so,l.q.lo+.3,l.q.hi-.3);h.v*=1.03+.012*tk}
 return h}
// mobil mutar: berhenti sambil berputar, diam sebentar, lalu jalan lagi. true = langkah biasa dilewati
export function mutar(b,l,dt,taruh){if(!(l.pu>0))return false;l.pu-=dt;const u=1-clamp((l.pu-2.6)/1.7,0,1);l.v=Math.max(0,l.v-17*dt);l.mu=l.pu>1.1?l.mA*u*u*(3-2*u):l.mu+(Math.round(l.mA/6.2832)*6.2832-l.mu)*(1-Math.exp(-dt*3.4));l.m+=l.v*dt;l.of=clamp(l.of+Math.sign(l.of||1)*dt*(l.v>3?1.6:0),l.q.lo-1,l.q.hi+1);if(l.v>4&&Math.random()<dt*40)X.semprot(l.p.clone().add(new T.Vector3(acak(-1,1),.3,acak(-1,1))),1,'#e8eaed',{s:.9,y:.9,z:1.1,b:2.6,umur:1,a:.38});if(l.pu<=0)l.mu=0;taruh(l,dt);return true}
// satu langkah: bendera, kejadian, dan hitungan taktik
export function langkah(b,dt,v){const tt=b.tt;if(!tt||b.t<0)return;const L=b.J.L,I=tt.ins;
 if(I&&!I.l&&!b.beres&&b.m>I.di){const C=b.L.filter(l=>{const d=l.m-b.m;return d>80&&d<480&&l.fin==null&&!(l.pit&&!l.pit.sd&&Math.abs(l.m-(l.pit.lap*L+AR.letakPit(b.J)))<260)&&l.v>12});if(C.length){const l=C[Math.floor(Math.random()*C.length)];I.l=l;l.pu=4.3+acak(0,1.4);l.mA=(Math.random()<.5?-1:1)*(7.2+acak(0,2));I.t=0}else if(b.m>.86*SK.ujung(b))tt.ins=null}
 const zl=I?.l;if(zl){I.t+=dt;if(zl.pu<=0&&zl.v>14||I.t>14||zl.m<b.m-40){tt.ins=null}}
 let f='';if(zl&&!b.beres){const d=zl.m-b.m;if(d>-14&&d<190)f='kuning'}if(b.sc&&b.sc.fs!='pergi'&&!b.beres)f='kuning';
 let bb=null;if(!f&&!b.beres&&b.pt.st<2)for(const l of b.L)if(l.m-b.m>.55*L&&l.fin==null){const d=((b.m-l.m)%L+L)%L;if(d<42){f='biru';bb=[l,d]}}
 if(f!=tt.fl){if(f=='kuning'){if(!b.sc)X.kabar('Bendera kuning. Pelan, jangan nyalip',3400,'kuning')}else if(f=='biru')X.kabar('Bendera biru. Kasih jalan',3400,'biru');else if(tt.fl=='kuning')X.kabar('Bendera hijau. Gas lagi',1500,'hijau');tt.fl=f;tt.flT=0}tt.flT+=dt;
 // ngalangin yang mau lewat satu putaran
 if(bb&&bb[1]<15&&Math.abs(bb[0].of-b.of)<1.9){tt.biruT+=dt;if(tt.biruT>5){tt.biruT=-6;X.denda(2,'ngalangin bendera biru')}}else tt.biruT=Math.max(tt.biruT<0?tt.biruT:0,tt.biruT-dt*.7)+(tt.biruT<0?dt:0);
 // nyalip dan disalip
 let nempel=false;for(const l of b.L){const d=l.m-b.m;if(l.dpn&&d<-2.5){l.dpn=false;if(b.t>7&&!b.beres&&b.pt.st<2&&!(l.pit&&!l.pit.sd&&l.v<21)&&l.pu<=0&&l!==zl){if(tt.fl=='kuning'){if(tt.flT>1.6&&I&&!I.dn){I.dn=1;X.denda(3,'nyalip pas bendera kuning')}}else if(b.t-(b.tbT??-9)>2){tt.n.salip++;X.pas('salip')}}}else if(!l.dpn&&d>2.5)l.dpn=true;if(d<-2&&d>-13&&l.v>9)nempel=true}
 if(nempel&&v>14&&!b.beres&&b.pt.st<2){tt.tahan+=dt;if(tt.tahan>8){tt.tahan=0;tt.n.tahan++;X.pas('tahan')}}else tt.tahan=Math.max(0,tt.tahan-dt*2)}
