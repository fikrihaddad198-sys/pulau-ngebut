// Membaca lintasan jadi daftar tikungan, lalu menilai cara nyetir di tiap tikungan: titik rem, trail braking, apex, gas, dan kerapian garis.
// Tanda lengkungan di data: angka minus = belok kanan.
import * as T from 'three';
import * as SK from './sirkuit.js';
const clamp=T.MathUtils.clamp,DT=new WeakMap;
export const NAMA={konde:'Tusuk konde',chicane:'Chicane',s:'Tikungan S',tajam:'Tikungan tajam',sedang:'Tikungan',panjang:'Tikungan panjang',tipis:'Tekukan'};
// a = awal tikungan, p = apex, z = akhir (meter dari garis start; p dan z boleh melewati panjang lap), sd = sudut (derajat), r = jari-jari terkecil, kn = belok kanan
export function daftar(J){if(DT.has(J))return DT.get(J);const n=J.n,L=[],ln=i=>J.S[i+1]-J.S[i];let i0=0;while(i0<n-1&&Math.abs(J.kur[i0])>1/240)i0++;
 for(let k=0;k<n;){const i=(i0+k)%n;if(Math.abs(J.kur[i])<=1/190){k++;continue}const s=Math.sign(J.kur[i]);let a=0,j=k,rm=1e9,gap=0,ap=k,pj=0,akhir=k,la=0;while(j<n){const q=(i0+j)%n,c=J.kur[q],m=Math.sign(c)==s;if(!m&&Math.abs(c)>1/190)break;if(m&&Math.abs(c)>1/240){gap=0;akhir=j;if(1/Math.abs(c)<rm-.01){rm=1/Math.abs(c);ap=j}}else if(++gap>4)break;a+=c*ln(q);if(gap==0)la=a;j++}
  const d=(x,y)=>{let m=0;for(let q=x;q<y;q++)m+=ln((i0+q)%n);return m},A=J.S[i];L.push({a:A,p:A+d(k,ap),z:A+d(k,akhir),sd:Math.round(Math.abs(la)*57.3),r:rm,kn:s<0});k=Math.max(j-gap,k+1)}
 L.sort((a,b)=>a.a-b.a);const Q=L.filter(c=>c.sd>=16);for(const c of Q)c.jn=c.sd>=140&&c.r<48?'konde':c.sd>=55&&c.r<62||c.r<38&&c.sd>40?'tajam':c.sd>=60&&c.r>=80?'panjang':c.sd>=28?'sedang':'tipis';
 // dua tikungan berlawanan arah yang berdempetan = tikungan S. Yang di antara tembok = chicane
 Q.forEach((c,i)=>{const e=Q[(i+1)%Q.length],jr=((e.a-c.z)%J.L+J.L)%J.L;if(Q.length>1&&e.kn!=c.kn&&jr<45&&c.sd>=26&&e.sd>=26&&c.jn!='konde'&&e.jn!='konde'&&c.jn!='s2'){c.jn='s';e.jn='s2'}});for(const c of Q){for(const k of J.ck){const d=((c.p-k.s+J.L*1.5)%J.L)-J.L/2;if(Math.abs(d)<50)c.jn='chicane'}if(c.jn=='s2')c.jn='s'}Q.forEach((c,i)=>c.no=i+1);DT.set(J,Q);return Q}
// kecepatan ideal di tiap tikungan, dan di mana mulai ngerem menurut garis balap
export function hitung(J,v){const n=J.n,Q=daftar(J),ix=s=>{s=SK.lipat(J,s);let i=Math.min(n-1,Math.floor(s/J.ds));while(i>0&&J.S[i]>s)i--;while(i<n-1&&J.S[i+1]<=s)i++;return i};for(const c of Q){const i0=ix(c.a),m=Math.max(1,Math.round((c.z-c.a)/J.ds)+1);let b=1e9,bi=0;for(let k=-2;k<=m;k++){const q=v[(i0+k+n)%n];if(q<b-.01){b=q;bi=k}}c.v=b;let k=bi,e=v[(i0+bi+n)%n];while(k>bi-90){const q=v[((i0+k-1)%n+n)%n];if(q<=e+.03)break;e=q;k--}c.masuk=e;c.rem=c.a+k*J.ds;c.vs=c.a+bi*J.ds;c.berat=e-b}return Q}
// letak mulai ngerem yang pas kalau datang dengan kecepatan u (meter dari garis start)
export function titikRem(J,v,c,u){const n=J.n;let s=SK.lipat(J,c.vs),i=Math.min(n-1,Math.floor(s/J.ds)),d=0,p=v[i];for(let k=0;k<90;k++){const h=(i+n-1)%n,l=J.S[h+1]-J.S[h];if(v[h]<p-.05)break;if(v[h]>=u)return c.vs-d-l*(u-p)/Math.max(.01,v[h]-p);p=v[h];d+=l;i=h}return c.vs-d-Math.max(0,u*u-p*p)/32}
// ---------- penilaian selama balapan ----------
export const TEKNIK={start:'START MANTAP',rem:'REM PAS',trail:'TRAIL BRAKING',apex:'APEX PAS',gas:'GAS HALUS',balas:'SETIR BALAS',heel:'HEEL-AND-TOE',nebeng:'NEBENG ANGIN',oper:'OPER GIGI PAS',salip:'SALIP BERSIH',tahan:'TAHAN POSISI',tekan:'LAWAN KEPANCING'};
export function mulai(b){const Q=hitung(b.J,b.vP);b.tk={Q,i:0,lp:0,c:null,g0:0,g1:0,jml:{},rugi:[],bl:0,on:-9};if(!Q.length)return;const m=b.m;let i=0,lp=Math.floor(m/b.J.L);while(lp*b.J.L+Q[i].z<m){i++;if(i>=Q.length){i=0;lp++}}b.tk.i=i;b.tk.lp=lp}
const baru=()=>({rem:null,vr:0,tr:0,trOk:0,ap:null,va:0,gT:0,gas:0,ln:0,t:0,ti:0,lur:0});
// letak tikungan yang akan datang: dipakai papan nama tikungan di layar
export function depan(b){const k=b.tk;if(!k||!k.Q.length)return null;let i=k.i,lp=k.lp;for(let q=0;q<3;q++){const c=k.Q[i],d=lp*b.J.L+c.a-b.m;if(lp*b.J.L+c.p>b.m&&c.jn!='tipis')return{c,d};i++;if(i>=k.Q.length){i=0;lp++}}return null}
// pas(nama) dipanggil tiap teknik berhasil. k = tombol, s = fisika mobil, vi = kecepatan ideal di titik ini
export function langkah(b,dt,k,s,vi,pas){const e=b.tk,J=b.J;if(!e||!e.Q.length||b.t<0||b.beres)return;const v=b.v,m=b.m;
 if(v>8&&!b.pt?.st){const w=v*dt;e.g0+=w;e.g1+=w*clamp(1-(Math.abs(b.of)-.8)/3.6,0,1)}
 // setir balas: ekor lepas, setirnya dibalik, dan mobilnya kepegang lagi
 {const ek=s.dG?s.be:s.ln>.35?s.st*s.ln*.5:0;if(Math.abs(ek)>.16&&v>9){e.ek=Math.sign(ek);e.ekT=0}else if(e.ek){e.ekT+=dt;if(e.ekT>1.2)e.ek=0}if(e.ek&&!e.bls&&Math.abs(k.belok)>.1&&Math.sign(k.belok)==-(s.dS||e.ek)&&v>8){e.bls=1}if(e.bls&&!s.dG&&s.ln<.2){e.bls=0;e.ek=0;if(v>8&&b.luarT<=0)pas('balas')}}
 let c=e.Q[e.i],o=e.lp*J.L;let st=e.c||=baru();if(m<o+c.a-260)return;const A=o+c.a,P=o+c.p,Z=o+c.z;
 if(m>A-60){st.t+=dt;st.ti+=dt*v/Math.max(4,vi)}if(b.luarT>0)st.lur=1;if(b.pt?.st>1||e.lp==0&&A<230)st.bts=1;
 if(m<P){if(k.mundur&&v>9&&st.rem==null){st.rem=m;st.vr=v}if(k.mundur&&v>9&&m>A-14&&Math.abs(s.st)>.3&&(s.st>0)==c.kn)st.tr+=dt;else if(st.tr>.16&&!k.mundur&&!st.trOk){st.trOk=1;if(!st.lur&&s.slip<4.5&&c.berat>2)pas('trail')}}
 else{if(st.ap==null){st.ap=b.of;st.va=v;const br=c.berat>4;let n=0;
   // titik rem: jarak ngerem yang dibutuhkan mobil ini dibandingkan jarak yang dipakai
   if(br&&st.rem!=null){/* titik idealnya = tempat pitanya berubah merah untuk kecepatan itu. Telat sedikit masih bagus selama remnya kuat */const e2=st.vr*st.vr-c.v*c.v,kr=(s.dayaRem||27)/27,lb=titikRem(J,b.vP,c,st.vr)-(st.rem-o);if(st.vr>c.v+3&&!st.lur){if(lb<17&&lb>-e2*(1/32-1/(50*kr))-4)pas('rem');else if(lb>=22)st.sb='remnya lebih telat';else if(lb<0)st.sb='remnya lebih awal'}}else if(br&&v>c.v*1.12)st.sb='ngerem dulu sebelum belok';
   if(Math.abs(b.of)<1.25&&v>c.v*.78&&c.sd>=34&&!st.lur&&c.jn!='tipis')pas('apex');else if(Math.abs(b.of)>2.6)st.sb||='lebih mepet ke sisi dalam'}
  st.gT+=dt;if(k.gas)st.gas+=dt;st.ln=Math.max(st.ln,s.ln||0,s.sp0||0);if(m>=Z+16||m>=P+90){if(c.v<27&&c.sd>=45&&st.gas>st.gT*.7&&st.ln<.22&&!st.lur&&s.slip<3.2&&s.mudahSelip&&s.mudahSelip())pas('gas');else if(st.ln>.45)st.sb||='gasnya lebih halus waktu keluar';
   const rg=st.t-st.ti*1.03;if(rg>.12&&!st.bts&&c.jn!='tipis')e.rugi.push([rg,c,st.sb||'keluar tikungannya lebih cepat']);e.c=null;e.i++;if(e.i>=e.Q.length){e.i=0;e.lp++}}}
 if(m>Z+140){e.c=null;e.i++;if(e.i>=e.Q.length){e.i=0;e.lp++}}}
export const garisP=b=>b.tk&&b.tk.g0>50?Math.round(100*b.tk.g1/b.tk.g0):null;
// satu saran paling berguna: tikungan yang paling banyak buang waktu sepanjang balapan
export function saran(b){const M=new Map;for(const[r,c,s]of b.tk?.rugi||[]){const q=M.get(c)||[0,{}];q[0]+=r;q[1][s]=(q[1][s]||0)+r;M.set(c,q)}let g=null;for(const[c,q]of M)if(!g||q[0]>g[1][0])g=[c,q];if(!g||g[1][0]<.35)return null;const s=Object.entries(g[1][1]).sort((a,b)=>b[1]-a[1])[0][0];return{c:g[0],r:g[1][0],s}}
