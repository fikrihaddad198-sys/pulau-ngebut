// Sirkuit mode Dewasa: garis balap terbaik, kecepatan ideal tiap titik, pita penunjuk di aspal, dan letak mobil di lintasan.
// Garis balapnya sudah dihitung sebelumnya (data/sirkuit.json). Kecepatan idealnya dihitung di sini, sesuai kemampuan mobil.
import * as T from 'three';
import * as W from './dunia.js';
const clamp=T.MathUtils.clamp,lerp=T.MathUtils.lerp;let D=null;const TK=new Map;
export async function muat(){return D||=await(await fetch('data/sirkuit.json?v=36b439ff')).json()}
export const ada=()=>!!D,daftar=()=>D;
// ---------- lintasan ----------
// ck = pakai chicane: garis balapnya ikut berkelok lewat celah tembok, jadi lawan, pita penunjuk, dan kecepatan idealnya ikut menyesuaikan
export function buka(id,balik=false,ck=false){const kn=id+(balik?'<':'')+(ck?'#':'');if(TK.has(kn))return TK.get(kn);const d=D[id],n=d.lo.length,A=()=>new Float32Array(n),J={id,balik,nama:d.nama,n,x:A(),y:A(),z:A(),lo:A(),hi:A(),kur:A(),S:new Float32Array(n+1),tol:new Uint8Array(n),ck:[]};let X=0,Z=0;
 for(let i=0;i<n;i++){X+=d.p[i*2];Z+=d.p[i*2+1];const k=balik?(n-i)%n:i;J.x[k]=X/100;J.z[k]=Z/100;J.lo[k]=balik?-d.hi[i]/10:d.lo[i]/10;J.hi[k]=balik?-d.lo[i]/10:d.hi[i]/10;/* sirkuit khusus: tinggi dan kemiringannya sudah ada di data */if(d.y){J.bk||=A();J.y[k]=d.y[i]/100+.05;J.bk[k]=(balik?-1:1)*d.b[i]/1000}}
 if(ck)pasangChicane(J);
 for(let i=0;i<n;i++){if(!d.y){const h=d.h?d.h[balik?(n-i)%n:i]:null,q=W.jalanDekat(J.x[i],J.z[i],h==null?{maks:20}:{maks:20,y:h+.4});/* h = tinggi lintasan, supaya di jembatan dan underpass tidak tertukar */J.y[i]=(q?q.y:W.tanah(J.x[i],J.z[i]))+.05;J.tol[i]=q&&W.roads[q.r].tol==2?1:0}const k=(i+1)%n;J.S[i+1]=J.S[i]+Math.hypot(J.x[k]-J.x[i],J.z[k]-J.z[i])}
 J.L=J.S[n];J.ds=J.L/n;
 // lengkungan (1 / jari-jari), + = belok kanan
 const K=A();for(let i=0;i<n;i++){const a=(i+n-2)%n,b=(i+2)%n,x1=J.x[i]-J.x[a],z1=J.z[i]-J.z[a],x2=J.x[b]-J.x[i],z2=J.z[b]-J.z[i],l1=Math.hypot(x1,z1),l2=Math.hypot(x2,z2),l3=Math.hypot(x1+x2,z1+z2);K[i]=2*(z1*x2-x1*z2)/(l1*l2*l3||1)}
 for(let i=0;i<n;i++)J.kur[i]=(K[(i+n-1)%n]+2*K[i]+K[(i+1)%n])/4;/* di celah chicane dikasih jarak aman: kecepatan idealnya sedikit diturunkan */for(const c of J.ck)for(let i=0;i<n;i++){const u=((J.S[i]-c.s+J.L*1.5)%J.L)-J.L/2;if(Math.abs(u)<46)J.kur[i]*=1.32}
 // tikungan miring: ban lebih nempel kalau sisi luarnya lebih tinggi
 if(J.bk){J.gk=A();for(let i=0;i<n;i++)J.gk[i]=1+.62*clamp(-J.bk[i]*Math.sign(J.kur[i]),0,.5)}
 TK.set(kn,J);return J}
// Potongan sirkuit: dari titik s0 sejauh jarak meter, bukan putaran. Sesudah finis masih ada ekor buat ngerem, dan sebelum start ada tempat antre.
// Susunannya tetap seperti lingkaran supaya semua hitungan lain tetap jalan: [start ... finis, ekor, tempat antre]
export function potong(J0,s0,jarak,{ekor=240,kepala=100,nama}={}){const kn=['ptg',J0.id,J0.balik?'<':'',Math.round(s0),Math.round(jarak)].join('|');if(TK.has(kn))return TK.get(kn);const ds=J0.ds,nB=Math.round((jarak+ekor)/ds),nK=Math.round(kepala/ds),n=nB+nK,A=()=>new Float32Array(n),J={id:J0.id,balik:J0.balik,nama:nama||J0.nama,n,x:A(),y:A(),z:A(),lo:A(),hi:A(),kur:A(),S:new Float32Array(n+1),tol:new Uint8Array(n),ck:[],ptg:1,s0},q={};
 for(let i=0;i<n;i++){di(J0,i<nB?s0+i*ds:s0-(n-i)*ds,0,q);J.x[i]=q.x;J.y[i]=q.y;J.z[i]=q.z;J.lo[i]=q.lo;J.hi[i]=q.hi;J.kur[i]=Math.abs(i-nB)<3?0:lerp(J0.kur[q.i],J0.kur[(q.i+1)%J0.n],q.t);J.tol[i]=J0.tol[q.i]}
 for(let i=0;i<n;i++){const k=(i+1)%n;J.S[i+1]=J.S[i]+(i==nB-1?ds:Math.hypot(J.x[k]-J.x[i],J.z[k]-J.z[i]))}J.L=J.S[n];J.ds=J.L/n;J.ujung=jarak;TK.set(kn,J);return J}
// panjang balapan: semua lap, atau sampai garis finis kalau lintasannya potongan
export const ujung=b=>b.J.ujung||b.laps*b.J.L;
// waktu ideal dari diam di garis start sampai finis
export function waktuIdeal(J,k,laps=1,o={rem:16,g:.98}){const v=profil(J,k,o),pj=J.ujung||J.L*laps;let t=0,s=0,u=1;for(let i=0;s<pj;i++){const k1=i%J.n,l=J.S[k1+1]-J.S[k1],a=k.tenaga*Math.max(0,1-Math.pow(Math.min(1,u/k.maks),k.pt)),w=Math.min(v[(k1+1)%J.n],Math.sqrt(u*u+2*a*l));t+=2*l/(u+w);u=Math.max(1,w);s+=l}return t}
const lengkung=(J,i,m=2)=>{const n=J.n,a=(i+n-m)%n,b=(i+m)%n,x1=J.x[i]-J.x[a],z1=J.z[i]-J.z[a],x2=J.x[b]-J.x[i],z2=J.z[b]-J.z[i],l1=Math.hypot(x1,z1),l2=Math.hypot(x2,z2),l3=Math.hypot(x1+x2,z1+z2);return 2*(z1*x2-x1*z2)/(l1*l2*l3||1)};
// Chicane: dua tembok berselang-seling di lurusan paling panjang. Mobil harus lewat celah kanan lalu kiri, atau sebaliknya
function pasangChicane(J){const n=J.n,S=[0];for(let i=0;i<n;i++){const k=(i+1)%n;S.push(S[i]+Math.hypot(J.x[k]-J.x[i],J.z[k]-J.z[i]))}const L=S[n],lurus=i=>Math.abs(lengkung(J,i,3))<1/330&&S[i]>150&&S[i]<L-150&&J.hi[i]-J.lo[i]>9.5,R=[];for(let i=0;i<n;){if(!lurus(i)){i++;continue}let j=i;while(j<n&&lurus(j))j++;const p=S[Math.min(j,n-1)]-S[i];if(p>=105)R.push([p,(S[i]+S[Math.min(j,n-1)])/2]);i=j}
 R.sort((a,b)=>b[0]-a[0]);/* tidak ada lurusan panjang: pilih bagian yang lengkungannya paling tipis */if(!R.length){const m=Math.round(45/(L/n));let b=1/80,bi=-1;for(let i=0;i<n;i++){if(S[i]<190||S[i]>L-190||J.hi[i]-J.lo[i]<9.5)continue;let k=0;for(let q=-m;q<=m;q+=2)k=Math.max(k,Math.abs(lengkung(J,(i+q+n)%n,3)));if(k<b){b=k;bi=i}}if(bi>=0)R.push([0,S[bi]])}const cs=(a,b,t)=>a+(b-a)*(.5-.5*Math.cos(Math.PI*clamp(t,0,1)));for(const[,sc]of R.slice(0,L>3300?2:1)){let i0=0;while(S[i0]<sc)i0++;const c=(J.lo[i0]+J.hi[i0])/2,A=Math.min(2.4,(J.hi[i0]-J.lo[i0])/2-1.5),kn=Math.abs(c+A)<=Math.abs(c-A),o1=kn?c+A:c-A,o2=kn?c-A:c+A,G=2.5,d1=kn?-1:1;
  J.ck.push({s:sc,kn,t:[{u:-17,sisi:d1,dalam:o1+d1*G,luar:d1<0?J.lo[i0]-1.3:J.hi[i0]+1.3},{u:17,sisi:-d1,dalam:o2-d1*G,luar:d1<0?J.hi[i0]+1.3:J.lo[i0]-1.3}]});
  for(let i=0;i<n;i++){const u=S[i]-sc;if(Math.abs(u)>62)continue;const o=clamp(u<-17?cs(0,o1,(u+60)/43):u<17?cs(o1,o2,(u+17)/34):cs(o2,0,(u-17)/43),J.lo[i]+1.25,J.hi[i]-1.25);J.gs??=[];J.gs.push([i,o]);let lo=J.lo[i]-o,hi=J.hi[i]-o;for(const[w,sd]of[[-17,d1],[17,-d1]]){const f=1-clamp((Math.abs(u-w)-6)/11,0,1);if(f>0){if(sd<0)lo=Math.max(lo,lerp(lo,-.8,f));else hi=Math.min(hi,lerp(hi,.8,f))}}J.lo[i]=lo;J.hi[i]=hi}}
 // semua titik digeser sekaligus, arah jalannya diambil dari garis yang belum berubah
 const G=(J.gs||[]).map(([i,o])=>{const a=(i+n-1)%n,b=(i+1)%n,x=J.x[b]-J.x[a],z=J.z[b]-J.z[a],l=Math.hypot(x,z)||1;return[i,J.x[i]+z/l*o,J.z[i]-x/l*o]});for(const c of J.ck){let i=0;while(S[i]<c.s)i++;const a=(i+n-1)%n,b=(i+1)%n,l=Math.hypot(J.x[b]-J.x[a],J.z[b]-J.z[a])||1;c.x=J.x[i];c.z=J.z[i];c.dx=(J.x[b]-J.x[a])/l;c.dz=(J.z[b]-J.z[a])/l}for(const[i,x,z]of G){J.x[i]=x;J.z[i]=z}delete J.gs}
export const lipat=(J,s)=>{s%=J.L;return s<0?s+J.L:s};
const cr=(a,b,c,d,t)=>.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t),cd=(a,b,c,d,t)=>.5*((c-a)+2*(2*a-5*b+4*c-d)*t+3*(3*b-a-3*c+d)*t*t);
// titik di jarak s dari garis start, digeser o meter ke kanan dari garis balap
export function di(J,s,o=0,q={}){s=lipat(J,s);const n=J.n;let i=Math.min(n-1,Math.floor(s/J.ds));while(i>0&&J.S[i]>s)i--;while(i<n-1&&J.S[i+1]<=s)i++;const t=clamp((s-J.S[i])/(J.S[i+1]-J.S[i]||1),0,1),a=(i+n-1)%n,b=(i+1)%n,c=(i+2)%n;
 let dx=cd(J.x[a],J.x[i],J.x[b],J.x[c],t),dz=cd(J.z[a],J.z[i],J.z[b],J.z[c],t);const l=Math.hypot(dx,dz)||1;dx/=l;dz/=l;q.x=cr(J.x[a],J.x[i],J.x[b],J.x[c],t)+dz*o;q.z=cr(J.z[a],J.z[i],J.z[b],J.z[c],t)-dx*o;q.y=lerp(J.y[i],J.y[b],t);if(J.bk){q.bk=lerp(J.bk[i],J.bk[b],t);q.y+=o*q.bk}else q.bk=0;q.dx=dx;q.dz=dz;q.i=i;q.t=t;q.lo=lerp(J.lo[i],J.lo[b],t);q.hi=lerp(J.hi[i],J.hi[b],t);return q}
// letak mobil di lintasan: hanya dicari di sekitar letak terakhir, jadi memotong jalan tidak dihitung maju
export function cari(J,x,z,k,blk=14,dpn=34){const n=J.n;let b=1e18,q=null;for(let m=-blk;m<=dpn;m++){const i=((k+m)%n+n)%n,j=(i+1)%n,dx=J.x[j]-J.x[i],dz=J.z[j]-J.z[i],l=dx*dx+dz*dz||1,u=clamp(((x-J.x[i])*dx+(z-J.z[i])*dz)/l,0,1),ex=x-J.x[i]-dx*u,ez=z-J.z[i]-dz*u,d=ex*ex+ez*ez;if(d<b){b=d;const h=Math.sqrt(l);q={k:i,s:J.S[i]+u*h,d:0,lat:(ex*dz-ez*dx)/h,dx:dx/h,dz:dz/h,lo:lerp(J.lo[i],J.lo[j],u),hi:lerp(J.hi[i],J.hi[j],u)}}}q.d=Math.sqrt(b);return q}
export const terdekat=(J,x,z)=>cari(J,x,z,0,0,J.n-1);
// ---------- kecepatan ideal ----------
// k = kemampuan mobil {maks,tenaga,pt,cengkram}. rem = seberapa kuat ngeremnya (m/dtk2). g = pemakaian cengkraman ban
export function profil(J,k,{rem=17,g=1.03}={}){const n=J.n,v=new Float32Array(n),gl=k.cengkram*g,mx=i=>k.maks*(J.tol[i]?1.2:1),ln=i=>J.S[i+1]-J.S[i];for(let i=0;i<n;i++)v[i]=Math.min(mx(i)*.985,Math.sqrt(gl*(J.gk?J.gk[i]:1)/Math.max(1e-5,Math.abs(J.kur[i]))));
 const sisa=i=>{const a=v[i]*v[i]*Math.abs(J.kur[i])/(gl*(J.gk?J.gk[i]:1));return Math.sqrt(Math.max(.04,1-a*a))};
 for(let p=0;p<2;p++){for(let m=0;m<n*(p?1:2);m++){const i=m%n,j=(i+1)%n,a=k.tenaga*Math.max(0,1-Math.pow(v[i]/mx(i),k.pt));v[j]=Math.min(v[j],Math.sqrt(v[i]*v[i]+2*a*ln(i)))}for(let m=n*(p?1:2);m>0;m--){const i=m%n,j=(i+n-1)%n;v[j]=Math.min(v[j],Math.sqrt(v[i]*v[i]+2*rem*sisa(i)*ln(j)))}}
 return v}
export function waktuLap(J,v){let t=0;for(let i=0;i<J.n;i++)t+=2*(J.S[i+1]-J.S[i])/(v[i]+v[(i+1)%J.n]);return t}
export const laju=(J,v,q)=>lerp(v[q.i],v[(q.i+1)%J.n],q.t);
// ---------- pita garis balap di aspal ----------
let pita=null,pm;
export function pasangPita(S,J,v){lepasPita();const n=J.n,m=n+1,p=new Float32Array(m*6),a=new Float32Array(m*8),ix=[],q={};let vm=0;for(let i=0;i<n;i++)vm=Math.max(vm,v[i]);
 // titik "penting" = tikungan dan daerah ngerem sebelumnya, dipakai waktu garisnya cuma ditampilkan di tikungan
 const pt=new Float32Array(n);for(let i=0;i<n;i++){const j=(i+1)%n;pt[i]=v[j]<v[i]-.02||Math.abs(J.kur[i])>1/170?1:0}for(let r=0;r<4;r++){const o=pt.slice();for(let i=0;i<n;i++)pt[i]=Math.max(o[i]*.999,(o[(i+n-1)%n]+o[i]*2+o[(i+1)%n])/4)}
 for(let i=0;i<m;i++){const k=i%n;di(J,J.S[k],0,q);for(const s of[-1,1]){const w=(i*2+(s>0?1:0)),x=q.x+q.dz*1.05*s,z=q.z-q.dx*1.05*s,g=W.jalanDekat(x,z,{maks:20}),y=g?g.y+.05:q.y;p.set([x,y+.045,z],w*3);a.set([i<n?J.S[i]:J.L,v[k],pt[k],s],w*4)}if(i<n)ix.push(i*2,i*2+2,i*2+1,i*2+1,i*2+2,i*2+3)}
 const g=new T.BufferGeometry;g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('a',new T.BufferAttribute(a,4));g.setIndex(ix);
 pm||=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-7,polygonOffsetUnits:-7,toneMapped:false,uniforms:{s0:{value:0},v0:{value:0},L:{value:1},tk:{value:0},jauh:{value:140}},vertexShader:'attribute vec4 a;uniform float s0,v0,L,tk,jauh;varying vec2 u;varying vec4 w;void main(){float d=mod(a.x-s0+L,L);float o=smoothstep(1.5,7.,d)*(1.-smoothstep(jauh*.62,jauh,d))*mix(1.,a.z,tk);float r=max(v0,9.)/max(a.y,1.);vec3 h=vec3(.10,.86,.35),k=vec3(1.,.80,.06),m=vec3(1.,.13,.10);vec3 c=mix(h,k,smoothstep(.90,1.,r));c=mix(c,m,smoothstep(1.02,1.12,r));u=vec2(a.w,a.x);w=vec4(c,o);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 u;varying vec4 w;void main(){float f=fract((u.y+abs(u.x)*1.7)/4.6);float t=smoothstep(0.,.05,f)*(1.-smoothstep(.58,.63,f))*(1.-smoothstep(.88,1.,abs(u.x)));float o=w.a*t*.9;if(o<.02)discard;gl_FragColor=vec4(w.rgb,o);}'});
 pita=new T.Mesh(g,pm);pita.frustumCulled=false;pita.renderOrder=-1;pm.uniforms.L.value=J.L;S.add(pita);return pita}
// ---------- jejak karet: makin banyak mobil lewat, garis balapnya makin gelap dan makin nempel ----------
let karet=null,kmt;export function pasangKaret(S,J){lepasKaret();if(!pita)return;kmt||=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-5,polygonOffsetUnits:-5,toneMapped:false,uniforms:{s0:{value:0},L:{value:1},k:{value:0}},vertexShader:'attribute vec4 a;uniform float s0,L;varying vec3 u;void main(){float d=mod(a.x-s0+L*.5,L)-L*.5;u=vec3(a.w,a.x,smoothstep(-45.,-20.,d)*(1.-smoothstep(120.,210.,d)));gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform float k;varying vec3 u;void main(){float b=1.-smoothstep(.35,1.,abs(u.x)),s=.62+.22*sin(u.x*10.+.6)+.16*sin(u.x*23.+u.y*.05),o=k*u.z*b*s*.42;if(o<.01)discard;gl_FragColor=vec4(.035,.037,.042,o);}'});karet=new T.Mesh(pita.geometry,kmt);karet.frustumCulled=false;karet.renderOrder=-2;kmt.uniforms.L.value=J.L;S.add(karet)}
export function lepasKaret(){karet?.removeFromParent();karet=null}
export function aturKaret(k,s){if(!karet)return;karet.visible=k>.03;kmt.uniforms.k.value=k;kmt.uniforms.s0.value=s}
export function lepasPita(){lepasKaret();if(!pita)return;pita.removeFromParent();pita.geometry.dispose();pita=null}
// cengkraman berubah (hujan, ganti ban): warna pitanya dihitung ulang tanpa membuat pita baru
export function ubahPita(J,v){if(!pita)return;const a=pita.geometry.attributes.a;for(let i=0;i<=J.n;i++)for(const q of[0,1])a.setY(i*2+q,v[i%J.n]);a.needsUpdate=true}
export function aturPita(mode,s,v){if(!pita)return;pita.visible=mode>0;if(!mode)return;const u=pm.uniforms;u.s0.value=s;u.v0.value=v;u.tk.value=mode==1?1:0;u.jauh.value=clamp(95+v*2.1,110,210)}
// ---------- nilai mobil: rata-rata laju di lintasan patokan, dijadikan angka 100 sampai 999 ----------
const NL=new Map;export const KELAS=[['S',850,'#ff3bd0'],['A',700,'#ff5a1f'],['B',550,'#ffc21a'],['C',400,'#35c46a'],['D',250,'#19a7ff'],['E',0,'#9fb0c2']],kelas=n=>KELAS.find(k=>n>=k[1]);
export function rataLaju(k){let s=0,t=0;for(const id of['blok','hutan','kota']){const J=buka(id);s+=J.L;t+=waktuLap(J,profil(J,k,{rem:20}))}return s/t}
export function nilai(k){const kn=[k.maks,k.tenaga,k.pt,k.cengkram].map(v=>v.toFixed(2)).join();if(!NL.has(kn))NL.set(kn,Math.round(clamp(200+(rataLaju(k)-36.5)*38.3,50,999)));return NL.get(kn)}
// kemampuan mobil khayalan dengan nilai tertentu, untuk lawan
const KM=new Map;export function kemampuanNilai(n){n=Math.round(n/5)*5;if(KM.has(n))return KM.get(n);let a=-.25,b=1.3,k;for(let i=0;i<18;i++){const u=(a+b)/2;k={maks:lerp(36,64,u),tenaga:lerp(10.5,24,u),pt:lerp(1.7,2.5,u),cengkram:lerp(21,31,u)};if(nilai(k)<n)a=u;else b=u}KM.set(n,k);return k}
// gambar bentuk lintasan sebagai jalur SVG
export function bentuk(id,w,h,pad=8){const d=D[id],n=d.lo.length;let X=0,Z=0,x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;const P=[];for(let i=0;i<n;i++){X+=d.p[i*2];Z+=d.p[i*2+1];P.push([X/100,Z/100]);x0=Math.min(x0,X/100);x1=Math.max(x1,X/100);z0=Math.min(z0,Z/100);z1=Math.max(z1,Z/100)}const k=Math.min((w-pad*2)/(x1-x0),(h-pad*2)/(z1-z0)),ox=(w-(x1-x0)*k)/2,oz=(h-(z1-z0)*k)/2,st=Math.max(1,Math.floor(n/110)),f=p=>[(ox+(p[0]-x0)*k).toFixed(1),(oz+(p[1]-z0)*k).toFixed(1)];let s='';for(let i=0;i<n;i+=st)s+=(i?'L':'M')+f(P[i]).join(' ');const a=P[0],b=P[Math.min(n-1,3)],an=Math.atan2(b[1]-a[1],b[0]-a[0]);return{d:s+'Z',x:+f(a)[0],y:+f(a)[1],a:an*57.3,f,P}}
export const uji={get pita(){return pita},get pm(){return pm}};
