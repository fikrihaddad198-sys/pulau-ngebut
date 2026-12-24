// Meringankan kerja prosesor HP tanpa mengubah tampilan:
// 1. benda diam yang bahannya sama disatukan per petak, jadi perintah gambarnya jauh lebih sedikit
// 2. benda diam tidak dihitung ulang posisinya tiap bingkai
// 3. bayangan digambar dari salinan sederhana, bukan dari semua benda satu-satu
import * as T from 'three';

const V3=new T.Vector3,NM=new T.Matrix3;
let S,W,akar=null,kotor=true;

// ---------- bayangan halus yang murah ----------
// Hasilnya sama persis dengan bayangan halus bawaan three.js, tapi pembandingnya dikerjakan GPU: 4 kali baca, bukan 16
{const C=T.ShaderChunk,a=C.shadowmap_pars_fragment,b=a.replace('uniform sampler2D directionalShadowMap[','uniform sampler2DShadow directionalShadowMap[').replace('float getShadow( sampler2D shadowMap','float getShadow( sampler2DShadow shadowMap').replace(/(#elif defined\( SHADOWMAP_TYPE_PCF_SOFT \))[\s\S]*?(#elif defined\( SHADOWMAP_TYPE_VSM \))/,`$1
			vec2 st=shadowCoord.xy*shadowMapSize+.5,bs=floor(st),f=st-bs,wa=2.-f,wb=1.+f,ta=(bs-1.5+1./wa)/shadowMapSize,tb=(bs+.5+f/wb)/shadowMapSize;
			shadow=(wa.x*wa.y*texture(shadowMap,vec3(ta,shadowCoord.z))+wb.x*wa.y*texture(shadowMap,vec3(tb.x,ta.y,shadowCoord.z))+wa.x*wb.y*texture(shadowMap,vec3(ta.x,tb.y,shadowCoord.z))+wb.x*wb.y*texture(shadowMap,vec3(tb,shadowCoord.z)))/9.;
		$2`);if(b.includes('sampler2DShadow directionalShadowMap')&&b.includes('wa.x*wa.y'))C.shadowmap_pars_fragment=b}
// Lampu depan mobil selalu terpasang, siang tenaganya nol. Titik di luar sorotnya langsung dilewati, jadi waktu mulai gelap tidak ada bahan yang disusun ulang
{const C=T.ShaderChunk,s=C.lights_fragment_begin,a=s.indexOf('NUM_SPOT_LIGHTS > 0'),b=s.indexOf('NUM_DIR_LIGHTS > 0');if(a>0&&b>a)C.lights_fragment_begin=s.slice(0,a)+s.slice(a,b).replace('RE_Direct( directLight,','if(directLight.visible)RE_Direct( directLight,')+s.slice(b)}
export function petaBayangan(l,px){const s=l.shadow;s.peta?.depthTexture?.dispose();s.peta?.dispose();s.map=s.peta=null;if(!px)return;const r=s.peta=new T.WebGLRenderTarget(px,px,{minFilter:T.NearestFilter,magFilter:T.NearestFilter,format:T.RedFormat,generateMipmaps:false}),d=r.depthTexture=new T.DepthTexture(px,px,T.UnsignedIntType);d.compareFunction=T.LessEqualCompare;d.minFilter=d.magFilter=T.LinearFilter;s.map=r;s.sampul={texture:d}}

// ---------- menyatukan benda ----------
// ambil titik dan segitiga satu benda, sudah di posisi dunia
function urai(o,uv,lebur){o.updateMatrixWorld(true);const g=o.geometry,a=g.attributes,m=o.matrixWorld,n=a.position.count,P=new Float32Array(n*3),N=new Float32Array(n*3),C=new Float32Array(n*3),U=uv?new Float32Array(n*2):null,sama=m.elements.every((v,i)=>v==(i%5?0:1)),cm=lebur?o.material.color:null,r=cm?cm.r:1,gg=cm?cm.g:1,b=cm?cm.b:1,vc=o.material.vertexColors&&a.color;NM.getNormalMatrix(m);
 for(let i=0;i<n;i++){V3.fromBufferAttribute(a.position,i);if(!sama)V3.applyMatrix4(m);P[i*3]=V3.x;P[i*3+1]=V3.y;P[i*3+2]=V3.z;if(a.normal){V3.fromBufferAttribute(a.normal,i);if(!sama)V3.applyMatrix3(NM).normalize();N[i*3]=V3.x;N[i*3+1]=V3.y;N[i*3+2]=V3.z}C[i*3]=r*(vc?a.color.getX(i):1);C[i*3+1]=gg*(vc?a.color.getY(i):1);C[i*3+2]=b*(vc?a.color.getZ(i):1);if(U&&a.uv){U[i*2]=a.uv.getX(i);U[i*2+1]=a.uv.getY(i)}}
 let I=g.index?Uint32Array.from(g.index.array):Uint32Array.from({length:n},(_,i)=>i);if(!sama&&m.determinant()<0)for(let i=0;i<I.length;i+=3)[I[i+1],I[i+2]]=[I[i+2],I[i+1]];return{P,N,C,U,I}}
// potongan per petak. Benda kecil ikut petak titik tengahnya, benda yang membentang jauh dipotong per segitiga
function bagi(u,sel,cb){const{P,I}=u;let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(let i=0;i<P.length;i+=3){x0=Math.min(x0,P[i]);x1=Math.max(x1,P[i]);z0=Math.min(z0,P[i+2]);z1=Math.max(z1,P[i+2])}const K=(x,z)=>Math.floor(x/sel)+','+Math.floor(z/sel);if(Math.max(x1-x0,z1-z0)<sel*1.35){cb(K((x0+x1)/2,(z0+z1)/2),u,null);return}
 const M=new Map;for(let i=0;i<I.length;i+=3){const a=I[i]*3,b=I[i+1]*3,c=I[i+2]*3,k=K((P[a]+P[b]+P[c])/3,(P[a+2]+P[b+2]+P[c+2])/3);let L=M.get(k);if(!L)M.set(k,L=[]);L.push(I[i],I[i+1],I[i+2])}for(const[k,L]of M)cb(k,u,L)}
// susun jadi satu geometri, titik asalnya di tengah petak
function susun(L,cx,cz,pakai){let nv=0,ni=0;const Q=L.map(([u,T3])=>{if(!T3){nv+=u.P.length/3;ni+=u.I.length;return{u,I:u.I,n:u.P.length/3,ke:null}}const ke=new Int32Array(u.P.length/3).fill(-1),dari=[];for(const i of T3)if(ke[i]<0){ke[i]=dari.length;dari.push(i)}nv+=dari.length;ni+=T3.length;return{u,I:T3,n:dari.length,ke,dari}});
 const P=new Float32Array(nv*3),N=pakai.N&&new Float32Array(nv*3),C=pakai.C&&new Float32Array(nv*3),U=pakai.U&&new Float32Array(nv*2),X=nv>65535?new Uint32Array(ni):new Uint16Array(ni);let v=0,q=0;
 for(const{u,I,n,ke,dari}of Q){for(let i=0;i<n;i++){const s=dari?dari[i]:i,a=(v+i)*3,b=s*3;P[a]=u.P[b]-cx;P[a+1]=u.P[b+1];P[a+2]=u.P[b+2]-cz;if(N){N[a]=u.N[b];N[a+1]=u.N[b+1];N[a+2]=u.N[b+2]}if(C){C[a]=u.C[b];C[a+1]=u.C[b+1];C[a+2]=u.C[b+2]}if(U){U[(v+i)*2]=u.U[s*2];U[(v+i)*2+1]=u.U[s*2+1]}}for(let i=0;i<I.length;i++)X[q++]=v+(ke?ke[I[i]]:I[i]);v+=n}
 const g=new T.BufferGeometry;g.setAttribute('position',new T.BufferAttribute(P,3));if(N)g.setAttribute('normal',new T.BufferAttribute(N,3));if(C)g.setAttribute('color',new T.BufferAttribute(C,3));if(U)g.setAttribute('uv',new T.BufferAttribute(U,2));g.setIndex(new T.BufferAttribute(X,1));g.computeBoundingSphere();return g}
const polos=m=>m.type=='MeshLambertMaterial'&&!m.map&&!m.transparent&&!m.polygonOffset&&!m.alphaTest&&!m.emissiveMap&&m.emissive.getHex()==0&&m.depthWrite&&m.side!=T.BackSide;
const tengah=k=>k.split(',').map(Number);

export const catatan={asal:0,jadi:0,bayangan:0};
export function rapikan(scene,dunia){S=scene;W=dunia;const daftar=[];for(const e of W.inst)daftar.push([e.o,e.d]);for(const o of S.children)if(o.userData.diam)daftar.push([o,1e9]);
 const L=daftar.filter(([o])=>o.isMesh&&!o.isInstancedMesh&&!o.children.length&&o.parent===S&&!Array.isArray(o.material)),K=new Map,BY=new Map,buang=new Set;let pd=null;
 for(const[o,d]of L){const m=o.material,pk=polos(m),mt=pk?(m.side==T.DoubleSide?(pd||=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})):W.M.polos):m,uv=!!(m.map||m.emissiveMap||m.roughnessMap),u=urai(o,uv,pk);
  // salinan buat bayangan: cuma titiknya, petaknya lebih kecil supaya yang jauh tidak ikut
  if(o.castShadow&&!o.userData.utuh)bagi(u,110,(k,u,T3)=>{const q=k+'|'+m.side;BY.has(q)?BY.get(q).push([u,T3]):BY.set(q,[[u,T3]])});
  if(o.userData.utuh)continue;catatan.asal++;buang.add(o);const kd=d>1e8?3:d<=800?0:d<=1600?1:2,q=[mt.uuid,o.receiveShadow?1:0,o.renderOrder,kd].join('|');let G=K.get(q);if(!G)K.set(q,G={mt,o,d:0,kd,uv,ck:pk||m.vertexColors,U:[],n:0});G.d=Math.max(G.d,d);G.U.push(u);G.n+=u.I.length/3}
 for(const o of buang){S.remove(o);o.geometry.dispose()}for(let i=W.inst.length-1;i>=0;i--)if(buang.has(W.inst[i].o))W.inst.splice(i,1);
 // yang segitiganya sedikit cukup satu benda sepulau, yang banyak dibagi per petak
 for(const G of K.values()){const sel=G.n<5e3?1e5:[520,1300,1400,2200][G.kd],P=new Map;for(const u of G.U)bagi(u,sel,(k,u,T3)=>{P.has(k)?P.get(k).push([u,T3]):P.set(k,[[u,T3]])});
  for(const[k,L]of P){const[a,b]=tengah(k),cx=sel>5e4?0:(a+.5)*sel,cz=sel>5e4?0:(b+.5)*sel,g=susun(L,cx,cz,{N:1,C:G.ck,U:G.uv}),m=new T.Mesh(g,G.mt);m.position.set(cx,0,cz);m.receiveShadow=G.o.receiveShadow;m.renderOrder=G.o.renderOrder;S.add(m);const c=g.boundingSphere;W.inst.push({o:m,x:cx+c.center.x,z:cz+c.center.z,r:c.radius,d:G.d});catatan.jadi++}}
 // salinan bayangan
 const sisi={};akar={visible:true,layers:S.layers,children:[],tetap:[]};for(const[q,L]of BY){const[k,sd]=q.split('|'),[a,b]=tengah(k),cx=(a+.5)*110,cz=(b+.5)*110,m=new T.Mesh(susun(L,cx,cz,{}),sisi[sd]||=new T.MeshBasicMaterial({side:+sd}));m.castShadow=true;m.matrixWorld.makeTranslation(cx,0,cz);m.matrixAutoUpdate=false;akar.tetap.push(m);catatan.bayangan++}}

// ---------- menyatukan potongan di dalam satu kelompok (mobil) ----------
// L = daftar [benda, matriks]. pakai: N normal, U uv, C warna titik, W warna bahan ikut dilebur, RM kasar dan logam ikut dilebur
export function lebur(L,pakai={}){let nv=0,ni=0;for(const[o]of L){const g=o.geometry;nv+=g.attributes.position.count;ni+=g.index?g.index.count:g.attributes.position.count}
 const P=new Float32Array(nv*3),N=pakai.N&&new Float32Array(nv*3),C=(pakai.C||pakai.W)&&new Float32Array(nv*3),U=pakai.U&&new Float32Array(nv*2),K=pakai.RM&&new Float32Array(nv*2),X=nv>65535?new Uint32Array(ni):new Uint16Array(ni);let v=0,q=0;
 for(const[o,m]of L){const g=o.geometry,a=g.attributes,n=a.position.count,c=o.material.color,vc=pakai.C&&a.color;NM.getNormalMatrix(m);for(let i=0;i<n;i++){const k=v+i;V3.fromBufferAttribute(a.position,i).applyMatrix4(m).toArray(P,k*3);if(N&&a.normal)V3.fromBufferAttribute(a.normal,i).applyMatrix3(NM).normalize().toArray(N,k*3);if(C){C[k*3]=(pakai.W?c.r:1)*(vc?a.color.getX(i):1);C[k*3+1]=(pakai.W?c.g:1)*(vc?a.color.getY(i):1);C[k*3+2]=(pakai.W?c.b:1)*(vc?a.color.getZ(i):1)}if(U&&a.uv){U[k*2]=a.uv.getX(i);U[k*2+1]=a.uv.getY(i)}if(K){K[k*2]=o.material.roughness;K[k*2+1]=o.material.metalness}}
  const nI=g.index?g.index.count:n,bl=m.determinant()<0;for(let i=0;i<nI;i++){const j=bl&&i%3?i-i%3+3-i%3:i;X[q++]=v+(g.index?g.index.getX(j):j)}v+=n}
 const g=new T.BufferGeometry;g.setAttribute('position',new T.BufferAttribute(P,3));if(N)g.setAttribute('normal',new T.BufferAttribute(N,3));if(C)g.setAttribute('color',new T.BufferAttribute(C,3));if(U)g.setAttribute('uv',new T.BufferAttribute(U,2));if(K)g.setAttribute('rm',new T.BufferAttribute(K,2));g.setIndex(new T.BufferAttribute(X,1));return g}

// ---------- titik kembar dibuang ----------
// Banyak benda menyimpan titik yang sama berkali-kali. Setelah dirapatkan, GPU menghitung titik jauh lebih sedikit dan memorinya hemat. Bentuknya tetap sama persis
let HT=new Int32Array(1<<18),FT=new Int32Array(1<<20);
export function rapatkan(g){if(!g||g.userData.rapat)return 0;g.userData.rapat=1;const nm=Object.keys(g.attributes),A=nm.map(k=>g.attributes[k]);if(!A.length||A.some(a=>a.isInterleavedBufferAttribute||a.isInstancedBufferAttribute||a.usage!=T.StaticDrawUsage)||Object.keys(g.morphAttributes).length)return 0;const n=A[0].count;if(n<60)return 0;
 // semua sifat titik dijajarkan jadi deretan bilangan bulat, lalu dicari yang kembar
 let sz=0;for(const a of A)sz+=a.itemSize;if(FT.length<n*sz)FT=new Int32Array(n*sz);const F=FT;let of=0;for(const a of A){const s=a.itemSize,R=a.array;if(R instanceof Float32Array){for(let i=0;i<R.length;i++)if(R[i]===0)R[i]=0;const Q=new Int32Array(R.buffer,R.byteOffset,R.length);for(let i=0,k=0,p=of;i<n;i++,p+=sz)for(let e=0;e<s;e++)F[p+e]=Q[k++]}else for(let i=0,k=0,p=of;i<n;i++,p+=sz)for(let e=0;e<s;e++)F[p+e]=R[k++];of+=s}
 let m=1024;while(m<n*2)m*=2;if(HT.length<m)HT=new Int32Array(m);else HT.fill(0,0,m);const ke=new Uint32Array(n),dari=new Uint32Array(n),ms=m-1,H=HT;let u=0;
 for(let i=0,p=0;i<n;i++,p+=sz){let h=0x811c9dc5|0;for(let k=p,e=p+sz;k<e;k++){h=Math.imul(h^F[k],0x01000193);h^=h>>>15}h&=ms;for(;;){const q=H[h]-1;if(q<0){H[h]=u+1;dari[u]=i;ke[i]=u++;break}let a=p,b=dari[q]*sz,e=p+sz;while(a<e&&F[a]===F[b]){a++;b++}if(a===e){ke[i]=q;break}h=(h+1)&ms}}
 if(u>n*.9&&g.index)return 0;const I0=g.index?.array,ni=I0?I0.length:n,I=u>65535?new Uint32Array(ni):new Uint16Array(ni);for(let i=0;i<ni;i++)I[i]=ke[I0?I0[i]:i];
 nm.forEach((k,q)=>{const a=A[q],s=a.itemSize,B=new a.array.constructor(u*s);for(let i=0;i<u;i++)for(let e=0,j=dari[i]*s;e<s;e++)B[i*s+e]=a.array[j+e];g.setAttribute(k,new T.BufferAttribute(B,s,a.normalized))});g.setIndex(new T.BufferAttribute(I,1));return n-u}
export async function rapatkanSemua(jeda){const G=new Set;S.traverse(o=>{if(o.isMesh)G.add(o.geometry)});for(const m of akar.tetap)G.add(m.geometry);let t=performance.now(),b=0;for(const g of G){b+=rapatkan(g);if(performance.now()-t>24){await jeda();t=performance.now()}}catatan.titikDibuang=b}

// ---------- benda diam tidak dihitung ulang ----------
export function bekukan(gerak=()=>false){for(const o of S.children){if(o.isCamera||o.isLight||gerak(o))continue;const d=W.inst.some(e=>e.o===o)||o.userData.diam||o.userData.utuh||o.isInstancedMesh;if(!d)continue;let hidup=false;o.traverse(e=>{if(e.userData.hidup)hidup=true});o.updateMatrixWorld(true);if(hidup)continue;o.userData.beku=1;o.traverse(e=>{e.matrixAutoUpdate=false})}
 S.matrixAutoUpdate=false;S.updateMatrixWorld=function(f){for(const c of this.children)if(c.visible&&!c.userData.beku)c.updateMatrixWorld(f)};
 const ad=S.add,rm=S.remove;S.add=function(...a){kotor=true;if(!terima)for(const o of a)aturT(o,false);return ad.apply(this,a)};S.remove=function(...a){kotor=true;return rm.apply(this,a)}}

// ---------- bayangan ----------
const adaBayangan=o=>{let a=false;o.traverse(e=>{if(e.isMesh&&e.castShadow)a=true});return a};
let sembunyi=[];
export function pasangBayangan(R){const asli=R.shadowMap.render,tetap=new Set;
 R.shadowMap.render=function(l,sc,c){if(!l.length)return asli.call(this,l,sc,c);if(kotor&&sc===S){kotor=false;/* mobil yang sudah dibuang ikut keluar dari daftar */sembunyi=sembunyi.filter(m=>{let q=m;while(q.parent)q=q.parent;return q.isScene});akar.children=[...akar.tetap,...S.children.filter(o=>!(o.isMesh&&!o.isInstancedMesh&&!o.children.length&&(tetap.has(o)||W.inst.some(e=>e.o===o)||o.userData.diam&&!o.userData.utuh))&&(o.isInstancedMesh?o.castShadow:adaBayangan(o)))]}
  for(const q of l)if(q.shadow.peta)q.shadow.map=q.shadow.peta;for(const m of sembunyi)m.visible=!m.isInstancedMesh||m.count>0;asli.call(this,l,sc===S?akar:sc,c);for(const q of l)if(q.shadow.peta)q.shadow.map=q.shadow.sampul;for(const m of sembunyi)m.visible=false}}
// benda yang cuma muncul di peta bayangan, tidak ikut digambar
export const cumaBayangan=m=>{m.visible=false;sembunyi.push(m);kotor=true};
export const lepasBayangan=m=>{sembunyi=sembunyi.filter(q=>q!==m)};
export const segarkan=()=>{kotor=true};
// bayangan dimatikan tanpa menyusun ulang bahan: benda cuma berhenti membaca peta bayangan
let terima=true;const aturT=(o,b)=>o.traverse(e=>{if(!e.isMesh)return;if(e.userData.tb===undefined)e.userData.tb=e.receiveShadow;e.receiveShadow=b&&e.userData.tb});
export function terimaBayangan(b){terima=b;aturT(S,b)}
// ketajaman tekstur jalan dan tanah yang dilihat miring
export function miring(R,n){const gl=R.getContext(),x=R.extensions.get('EXT_texture_filter_anisotropic'),TX=new Set;if(!x)return;S.traverse(o=>{if(o.material)for(const m of[].concat(o.material))for(const k of['map','emissiveMap','roughnessMap'])if(m[k])TX.add(m[k])});for(const t of TX){t.userData.mr??=t.anisotropy;const v=Math.min(t.userData.mr,n);if(v==t.anisotropy)continue;t.anisotropy=v;const w=R.properties.get(t).__webglTexture;if(w){R.state.bindTexture(gl.TEXTURE_2D,w);gl.texParameterf(gl.TEXTURE_2D,x.TEXTURE_MAX_ANISOTROPY_EXT,Math.max(1,Math.min(v,R.capabilities.getMaxAnisotropy())))}}}
// Bahan yang dipakai benda biasa dan benda berulang sekaligus bikin three.js memeriksa ulang programnya tiap bingkai. Jadi benda berulang dapat kembarannya
const KB=new Map;let dalamI=null;export function kembar(m){let k=KB.get(m);if(!k){k=m.clone();k.color=m.color;if(m.emissive)k.emissive=m.emissive;k.onBeforeCompile=m.onBeforeCompile;k.customProgramCacheKey=m.customProgramCacheKey;for(const n of['opacity','emissiveIntensity'])if(n in m)Object.defineProperty(k,n,{get:()=>m[n],set(){},enumerable:true,configurable:true});KB.set(m,k)}return k}
export function pisahkan(){const A=new Map;S.traverse(o=>{if(!o.isMesh||Array.isArray(o.material))return;let e=A.get(o.material);if(!e)A.set(o.material,e=[0,[]]);if(o.isInstancedMesh)e[1].push(o);else e[0]++});for(const[m,[n,L]]of A)if(n&&L.length)for(const o of L)o.material=kembar(m);
 dalamI=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking});S.traverse(o=>{if(o.isInstancedMesh&&o.castShadow&&!(o.material.alphaTest&&o.material.map))o.customDepthMaterial=dalamI})}
export const titikSaja=G=>lebur(G.map(g=>[{geometry:g,material:{}},new T.Matrix4]));
