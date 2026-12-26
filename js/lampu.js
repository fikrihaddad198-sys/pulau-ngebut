// Lampu mobil: rem, mundur, dan sein. Dipakai mobil pemain, mobil lain di jalan, lawan balapan, dan mobil teman.
// Kacanya dipotong dari bentuk lampu belakang yang sudah ada, jadi selalu menempel di badan mobil apa pun.
// Semua mobil memakai satu bahan. Tiap lampu satu benda, dan cuma digambar waktu menyala.
import * as T from 'three';
import {tex} from './bangunan.js';
const MERAH=[1,.012,.02],INTI=[1,.42,.30],PUTIH=[1,.97,.9],KUNING=[1,.33,0],LEBAR=.17,v=new T.Vector3;
let bahan;const bahanL=()=>bahan||=new T.MeshBasicMaterial({map:tex(64,64,c=>{const g=c.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'#fff');g.addColorStop(.16,'#fff');g.addColorStop(.38,'#ffffff8c');g.addColorStop(.7,'#ffffff2b');g.addColorStop(1,'#fff0');c.fillStyle=g;c.fillRect(0,0,64,64)}),vertexColors:true,transparent:true,depthWrite:false,toneMapped:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-6});
// segitiga dari beberapa benda, dalam ukuran induknya
function segitiga(L,induk){const o=[],inv=induk.matrixWorld.clone().invert(),m=new T.Matrix4;for(const e of L){e.updateMatrixWorld();m.multiplyMatrices(inv,e.matrixWorld);const p=e.geometry.attributes.position,ix=e.geometry.index,n=ix?ix.count:p.count;for(let i=0;i<n;i+=3){const s=[];for(let k=0;k<3;k++){v.fromBufferAttribute(p,ix?ix.getX(i+k):i+k).applyMatrix4(m);s.push([v.x,v.y,v.z])}o.push(s)}}return o}
// buang bagian segitiga yang ada di luar a..b pada sumbu k
function potong(S,k,a,b){const o=[];for(const s of S){let P=s;for(const[t,g]of[[a,1],[b,-1]]){const Q=[];for(let i=0;i<P.length;i++){const p=P[i],q=P[(i+1)%P.length],dp=(p[k]-t)*g,dq=(q[k]-t)*g;if(dp>=0)Q.push(p);if(dp*dq<0){const u=dp/(dp-dq);Q.push(p.map((w,j)=>w+(q[j]-w)*u))}}P=Q;if(P.length<3)break}for(let i=1;i+1<P.length;i++)o.push([P[0],P[i],P[i+1]])}return o}
const ukur=S=>{const a=[1e9,1e9,1e9],b=[-1e9,-1e9,-1e9];for(const s of S)for(const p of s)for(let k=0;k<3;k++){a[k]=Math.min(a[k],p[k]);b[k]=Math.max(b[k],p[k])}return{a,b,x:(a[0]+b[0])/2,y:(a[1]+b[1])/2,w:b[0]-a[0],h:b[1]-a[1]}};
// kaca lampu yang mengikuti lengkung bodi: titiknya dicari dengan garis lurus dari belakang mobil
export function tempel(bodi,x0,x1,y,t,zb){const p=bodi.attributes.position,ix=bodi.index,n=ix?ix.count:p.count,S=[],q=i=>{const k=ix?ix.getX(i):i;return[p.getX(k),p.getY(k),p.getZ(k)]};for(let i=0;i<n;i+=3){const a=q(i),b=q(i+1),c=q(i+2);if(Math.min(a[2],b[2],c[2])<zb*.45&&Math.max(a[0],b[0],c[0])>x0-.02&&Math.max(a[1],b[1],c[1])>y-t-.1&&Math.min(a[1],b[1],c[1])<y+t+.1)S.push([a,b,c])}
 const z=(x,yy)=>{let m=1e9;for(const[a,b,c]of S){const d=(b[1]-c[1])*(a[0]-c[0])+(c[0]-b[0])*(a[1]-c[1]);if(Math.abs(d)<1e-9)continue;const u=((b[1]-c[1])*(x-c[0])+(c[0]-b[0])*(yy-c[1]))/d,w=((c[1]-a[1])*(x-c[0])+(a[0]-c[0])*(yy-c[1]))/d,r=1-u-w;if(u<-1e-4||w<-1e-4||r<-1e-4)continue;m=Math.min(m,u*a[2]+w*b[2]+r*c[2])}return m};
 const NX=9,NY=3,P=[],Z=[];for(let j=0;j<=NY;j++)for(let i=0;i<=NX;i++){const u=i/NX,x=x0+(x1-x0)*u,/* ujung dalamnya meruncing */yy=y+t*(j/NY*2-1)*(.55+.45*Math.min(1,u*2.2))+t*.25*u;P.push([x,yy]);Z.push(z(x,yy)-.012)}
 const v3=[],T3=(a,b,c,s)=>{for(const k of s>0?[a,b,c]:[a,c,b])v3.push(s*P[k][0],P[k][1],Z[k])};for(const s of[1,-1])for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){const a=j*(NX+1)+i,b=a+1,c=a+NX+1,d=c+1;if([a,b,c,d].some(k=>Z[k]>0))continue;T3(a,c,b,s);T3(b,c,d,s)}if(!v3.length)return null;const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(v3,3));g.computeVertexNormals();return g}
class Bentuk{constructor(){this.p=[];this.u=[];this.c=[]}
 kaca(S,w,geser){for(const s of S)for(const p of s){this.p.push(p[0],p[1],p[2]+geser);this.u.push(.5,.5);this.c.push(...w,1)}return this}
 pijar(x,y,z,l,t,w,a){for(const[i,j]of[[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]]){this.p.push(x+i*l,y+j*t,z);this.u.push(.5+i*.5,.5+j*.5);this.c.push(...w,a)}return this}
 // cahaya yang jatuh di aspal: rebah, x tengah, z tengah, setengah lebar, setengah panjang
 aspal(x,z,l,p,w,a){for(const[i,j]of[[-1,-1],[1,1],[1,-1],[-1,-1],[-1,1],[1,1]]){this.p.push(x+i*l,.09,z+j*p);this.u.push(.5+i*.5,.5+j*.5);this.c.push(...w,a)}return this}
 jadi(induk){if(!this.p.length)return null;return benda(this.g(),induk)}
 g(){const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(this.p,3));g.setAttribute('uv',new T.Float32BufferAttribute(this.u,2));g.setAttribute('color',new T.Float32BufferAttribute(this.c,4));return g}}
export function benda(g,induk,b){const m=new T.Mesh(g,b||bahanL());m.visible=false;m.renderOrder=3;m.castShadow=false;induk.add(m);return m}
// Pasang di mobil yang baru dibuat. R rem, M mundur, K sein kiri, N sein kanan
export function siap(G){const u=G.userData,B=u.badan,R=new Bentuk,M=new Bentuk,K=[new Bentuk,new Bentuk];G.updateMatrixWorld(true);const S=segitiga(u.lampu.rem,B);if(!S.length)return u.lampu.tmb={};const A=ukur(S),mx=A.b[0],motor=!!u.D.motor,tunggal=mx<.25;R.kaca(S,MERAH,-.006);
 if(tunggal){R.pijar(0,A.y,A.a[2]-.05,.42,.36,MERAH,.75).pijar(0,A.y,A.a[2]-.06,.04+A.w*.5,.04+A.h*.6,INTI,.95);if(motor)for(const[i,s]of[[0,1],[1,-1]]){/* motor: sein kecil di kiri kanan lampu belakang */const z=A.a[2]+.02,x=s*(mx+.13);K[i].pijar(x,A.y,z,.05,.04,KUNING,1).pijar(x,A.y,z-.02,.24,.2,KUNING,.7)}}
 else for(const[i,s]of[[0,1],[1,-1]]){let L=s>0?potong(S,0,mx*.3,9):potong(S,0,-9,-mx*.3);if(!L.length)continue;/* lampu rem ketiga di atas tidak ikut dihitung */const t=ukur(L);if(t.h>.42)L=potong(L,1,t.a[1],t.a[1]+Math.min(.42,t.h*.55));const q=ukur(L),luar=s>0?q.b[0]:-q.a[0],dalam=s>0?q.a[0]:-q.b[0];
  R.pijar(q.x,q.y,q.a[2]-.05,.30+q.w*.62,.34+q.h*.5,MERAH,.8).pijar(q.x,q.y,q.a[2]-.06,.05+q.w*.5,.05+q.h*.55,INTI,.95);
  /* lampu tinggi dibagi atas bawah, lampu lebar dibagi luar dalam */const tg=q.h>q.w*1.15,ln=Math.min(LEBAR,(luar-dalam)*.36),sj=(a,b)=>s>0?potong(L,0,a,b):potong(L,0,-b,-a),sn=tg?potong(L,1,q.b[1]-q.h*.34,9):sj(luar-ln,9),md=tg?potong(L,1,-9,q.a[1]+q.h*.34):sj(luar-ln*2.1,luar-ln*1.05);
  if(sn.length){const e=ukur(sn);K[i].kaca(sn,KUNING,-.012).pijar(e.x,e.y,e.a[2]-.06,.36,.32,KUNING,.72)}
  if(md.length){const e=ukur(md);M.kaca(md,PUTIH,-.012).pijar(e.x,e.y,e.a[2]-.06,.34,.30,PUTIH,.6)}}
 // sein depan: di ujung luar lampu depan
 if(!motor&&!tunggal){const H=[];B.traverse(e=>{if(e.isMesh&&e.material===u.H.head)H.push(e)});const D=segitiga(H,B);for(const[i,s]of[[0,1],[1,-1]]){const L=s>0?potong(D,0,mx*.45,9):potong(D,0,-9,-mx*.45);if(!L.length)continue;const q=ukur(L),x=s>0?q.b[0]-.05:q.a[0]+.05,z=Math.max(...(s>0?potong(L,0,x-.05,9):potong(L,0,-9,x+.05)).flat().map(p=>p[2]),-9);if(z<-8)continue;K[i].pijar(x,q.y,z+.04,.09,.06,KUNING,1).pijar(x,q.y,z+.06,.30,.27,KUNING,.7)}}
 return u.lampu.tmb={R:R.jadi(B),M:motor?null:M.jadi(B),K:K[0].jadi(B),N:K[1].jadi(B)}}
// Lampu malam mobil yang digerakkan game: lampu depan, sorotnya di aspal, dan lampu belakang. Satu benda per mobil, tanpa lampu sungguhan.
// Semua mobil memakai satu bahan, dan terangnya ikut gelapnya langit
let bahanN,gelap=0;export const bahanM=()=>{if(!bahanN){bahanN=bahanL().clone();/* sorotnya tidak boleh tenggelam di jalan yang naik turun */bahanN.polygonOffsetFactor=-4;bahanN.polygonOffsetUnits=-1500;bahanN.opacity=gelap}return bahanN};
export function setMalam(m){gelap=m>.05?Math.min(1,m*1.25):0;if(bahanN)bahanN.opacity=gelap}
const SOROT=[1,.93,.74],DEPANW=[1,.96,.84];
export function siapMalam(G){const u=G.userData,B=u.badan,t=u.lampu.tmb;if(!t)return;G.updateMatrixWorld(true);const D=new Bentuk,H=[];B.traverse(e=>{if(e.isMesh&&e.material===u.H.head)H.push(e)});
 const dua=(S,f)=>{if(!S.length)return;const A=ukur(S);if(A.b[0]<.25){f(A,1);return}for(const s of[1,-1]){const L=s>0?potong(S,0,A.b[0]*.3,9):potong(S,0,-9,-A.b[0]*.3);if(L.length)f(ukur(L),0)}};
 let zd=-9,ld=.6;dua(segitiga(H,B),q=>{const z=q.b[2]+.05;zd=Math.max(zd,z);ld=Math.max(ld,Math.abs(q.x));D.pijar(q.x,q.y,z,.62,.56,SOROT,.8).pijar(q.x,q.y,z+.01,.24,.21,DEPANW,1)});if(zd<-8)zd=u.D.kotak?2.9:u.D.motor?1:2;
 /* sorotnya melebar ke depan: satu lebar dan lembut, satu lagi terang di dekat bemper */D.aspal(0,zd+6.6,ld+2.1,7,SOROT,.40).aspal(0,zd+2.5,ld+1,3.3,SOROT,.42);
 const S=segitiga(u.lampu.rem,B);if(S.length)D.kaca(S,[.75,.01,.015],-.004);dua(S,q=>{D.pijar(q.x,q.y,q.a[2]-.04,.30+q.w*.45,.26+Math.min(.3,q.h*.45),MERAH,.62)});t.D=benda(D.g(),B,bahanM());
 // lampu remnya lebih besar, dan merahnya jatuh di aspal belakang mobil
 if(t.R&&S.length){const R=new Bentuk;let z=9;dua(S,q=>{z=Math.min(z,q.a[2]);R.pijar(q.x,q.y,q.a[2]-.07,.62,.52,MERAH,.62)});R.aspal(0,z-1.3,ld+.7,1.7,MERAH,.42);const a=t.R.geometry,b=R.g(),g=new T.BufferGeometry;for(const k of['position','uv','color']){const p=a.attributes[k],q=b.attributes[k],o=new Float32Array(p.array.length+q.array.length);o.set(p.array);o.set(q.array,p.array.length);g.setAttribute(k,new T.BufferAttribute(o,p.itemSize))}t.R.geometry=g}}
// sein: 1 kiri, -1 kanan, 2 dua-duanya, 0 mati
export function atur(lampu,rem,mundur,sein=0,t=0){const L=lampu?.tmb;if(!L)return;const k=sein&&t*1.45%1<.55;if(L.R)L.R.visible=!!rem;if(L.D)L.D.visible=gelap>0;if(L.M)L.M.visible=!!mundur;if(L.K)L.K.visible=!!k&&(sein>0);if(L.N)L.N.visible=!!k&&(sein<0||sein>1)}
// mobil yang digerakkan game: lampu remnya ikut perlambatan. Ada jeda supaya tidak kedip-kedip
export function duga(o,v,dt){if(!(dt>0))return!!o.lrT;const a=(v-(o.lrV??v))/dt;o.lrV=v;o.lrA=(o.lrA||0)+(a-(o.lrA||0))*Math.min(1,dt*14);if(o.lrA<-2.6)o.lrT=.28;else o.lrT=Math.max(0,(o.lrT||0)-dt);return o.lrT>0}
