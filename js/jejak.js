// Bekas ban di salju, pasir, dan rumput.
// Mutu Bagus ke atas: petak 51 x 51 meter di sekeliling mobil disimpan sebagai gambar tinggi rendah (1024 x 1024, tiap petak 5 cm). Roda menekan ke bawah dan mendorong gundukan kecil ke samping,
// lalu bahan tanah membacanya, jadi bekasnya benar-benar kelihatan tenggelam. Petaknya berputar (toroidal): waktu mobil maju, cuma lajur yang baru masuk yang dihapus.
// Mutu di bawahnya: garis tipis di permukaan tanah, hampir tanpa beban.
import * as T from 'three';
import * as CH from './cahaya.js';
const N=1024,L=51.2,G=1.6,MX=96;let R,S,rt=null,cx=1e9,cz=1e9,pd=0,ada=false,A=[],tm,ti=0;
const kam=new T.OrthographicCamera(-1,1,1,-1,0,1),sc=new T.Scene,ps=new Float32Array(MX*12),vv=new Float32Array(MX*12),g=new T.BufferGeometry;sc.matrixWorldAutoUpdate=false;
g.setAttribute('position',new T.BufferAttribute(new Float32Array(MX*18),3));g.setAttribute('p',new T.BufferAttribute(ps,2).setUsage(T.DynamicDrawUsage));g.setAttribute('q',new T.BufferAttribute(vv,2).setUsage(T.DynamicDrawUsage));
const um={side:T.DoubleSide,depthTest:false,depthWrite:false,toneMapped:false,fog:false,transparent:true},VS='attribute vec2 p,q;varying vec2 v;void main(){v=q;gl_Position=vec4(p,0.,1.);}',
 // merah = alur yang tertekan, hijau = gundukan di pinggirnya. Yang diambil selalu yang paling dalam
 injakM=new T.ShaderMaterial({...um,vertexShader:VS,fragmentShader:'varying vec2 v;void main(){float a=abs(v.x);gl_FragColor=vec4((1.-smoothstep(.46,.62,a))*(.82+.18*sin(v.y*40.)),smoothstep(.52,.72,a)*(1.-smoothstep(.76,1.,a)),0.,1.);}',blending:T.CustomBlending,blendEquation:T.MaxEquation,blendSrc:T.OneFactor,blendDst:T.OneFactor}),
 // salju dan pasir pelan-pelan menutup bekasnya lagi
 pudarM=new T.ShaderMaterial({...um,vertexShader:'void main(){gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'void main(){gl_FragColor=vec4(vec3(1.5/255.),0.);}',blending:T.CustomBlending,blendEquation:T.ReverseSubtractEquation,blendSrc:T.OneFactor,blendDst:T.OneFactor}),
 jejak=new T.Mesh(g,injakM),penuh=new T.Mesh(new T.BufferGeometry().setAttribute('position',new T.BufferAttribute(new Float32Array([-1,-1,0,3,-1,0,-1,3,0]),3)),pudarM);
jejak.frustumCulled=penuh.frustumCulled=false;sc.add(jejak,penuh);
const WR={salju:['#a9bbd6',.62],pasir:['#a97b41',.42],rumput:['#2f6a22',.34]},JN=260,m4=new T.Matrix4,qt=new T.Quaternion,mb=new T.Matrix4,v1=new T.Vector3,v2=new T.Vector3,kr=new T.Color;
export function siap(r,s){R=r;S=s;const m=new T.MeshBasicMaterial({color:'#fff',transparent:true,opacity:.5,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-6,polygonOffsetUnits:-6});tm=new T.InstancedMesh(new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),m,JN);tm.setColorAt(0,kr.set('#fff'));tm.count=0;tm.frustumCulled=false;tm.renderOrder=6;S.add(tm)}
export const dalam=()=>CH.tingkat()>2&&!CH.MATI.ban;
function hapus(x,y,w,h){rt.scissorTest=true;rt.scissor.set(x,y,w,h);R.setRenderTarget(rt);R.clear(true,false,false);rt.scissorTest=false}
const md=(a,n)=>((a%n)+n)%n;
// lajur dari kolom a sampai b (dalam petak) dihapus. Kalau melewati tepi gambar, jadi dua potong
function lajur(a,b,tegak){if(b<=a)return;if(b-a>=N){hapus(0,0,N,N);return}const x=md(a,N),n=b-a,k=Math.min(n,N-x),f=(u,w)=>tegak?hapus(u,0,w,N):hapus(0,u,N,w);f(x,k);if(n>k)f(0,n-k)}
// pusat petak ikut mobil, dibulatkan tiap 1,6 meter
function geser(x,z){const a=Math.round(x/G)*G,b=Math.round(z/G)*G;if(a==cx&&b==cz&&ada)return;const t=N/L,h=L/2,ka=R.getClearAlpha(),kw=R.getClearColor(new T.Color);R.setClearColor(0,0);if(!ada||Math.abs(a-cx)>=L||Math.abs(b-cz)>=L)hapus(0,0,N,N);
 else{const i=q=>Math.round(q*t);if(a>cx)lajur(i(cx+h),i(a+h),1);else lajur(i(a-h),i(cx-h),1);if(b>cz)lajur(i(cz+h),i(b+h),0);else lajur(i(b-h),i(cz-h),0)}R.setClearColor(kw,ka);cx=a;cz=b;ada=true}
// Q = titik tapak tiap roda di tanah, w = lebar bannya, j = jenis tanah, atau null kalau sedang di aspal atau di udara
export function langkah(dt,p,Q,j,w=.3){const P=CH.PU;if(!dalam()){P[63]=0;ada=false;if(tm)garis(Q,j,w);return}if(tm)tm.visible=false;
 if(!rt){rt=new T.WebGLRenderTarget(N,N,{depthBuffer:false,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,magFilter:T.LinearFilter,anisotropy:4,wrapS:T.RepeatWrapping,wrapT:T.RepeatWrapping});CH.JEJAK.value=rt.texture}
 const T0=R.getRenderTarget(),ac=R.autoClear;R.autoClear=false;geser(p.x,p.z);let n=0;
 if(j&&A.length==Q.length){Q.forEach((q,i)=>{const b=A[i];let dx=q.x-b.x,dz=q.z-b.z;const l=Math.hypot(dx,dz);if(l>3)A[i]=q;if(l<.07||l>3)return;dx/=l;dz/=l;/* alurnya melebar sedikit ke samping buat gundukannya */const s=w*1.15,nx=-dz*s,nz=dx*s,e=.05,X0=b.x-dx*e,Z0=b.z-dz*e,X1=q.x+dx*e,Z1=q.z+dz*e,k=b.k||0,m=k+l;
   const C=[[X0-nx,Z0-nz,-1,k],[X0+nx,Z0+nz,1,k],[X1-nx,Z1-nz,-1,m],[X1+nx,Z1+nz,1,m]],bx=Math.floor((X0+X1)/2/L),bz=Math.floor((Z0+Z1)/2/L),fx=(X0+X1)/2/L-bx,fz=(Z0+Z1)/2/L-bz,mr=(l/2+s+.2)/L;
   for(const ox of fx<mr?[0,1]:fx>1-mr?[0,-1]:[0])for(const oz of fz<mr?[0,1]:fz>1-mr?[0,-1]:[0]){if(n>=MX)return;[0,1,2,2,1,3].forEach((c,u)=>{const o=(n*6+u)*2,[x,z,a,t]=C[c];ps[o]=(x/L-bx+ox)*2-1;ps[o+1]=(z/L-bz+oz)*2-1;vv[o]=a;vv[o+1]=t});n++}
   q.k=m%1e3;A[i]=q});}
 else A=j?Q:[];
 pd+=dt;const pu=pd>.9;if(pu)pd=0;if(n||pu){const r=(a,b)=>{jejak.visible=a;penuh.visible=b;R.setRenderTarget(rt);R.render(sc,kam)};if(pu)r(false,true);if(n){g.setDrawRange(0,n*6);for(const k of['p','q']){const a=g.attributes[k];a.clearUpdateRanges();a.addUpdateRange(0,n*12);a.needsUpdate=true}r(true,false)}}
 R.setRenderTarget(T0);R.autoClear=ac;P[60]=cx;P[61]=cz;P[62]=1/L;P[63]=Math.min(1,P[63]+.05)}
// mutu ringan: garis tipis di permukaan
function garis(Q,j,w){tm.visible=tm.count>0;const c=WR[j];if(!c){A=[];return}if(A.length!=Q.length){A=Q;return}if(Q[0].distanceToSquared(A[0])<.36)return;let baru=0;Q.forEach((q,i)=>{const b=A[i],l=v1.copy(q).sub(b).length();if(l>4||l<.1)return;qt.setFromRotationMatrix(mb.lookAt(q,b,v2.set(0,1,0)));tm.setMatrixAt(ti,m4.compose(v1.copy(q).add(b).multiplyScalar(.5).add(v2.set(0,.03,0)),qt,v2.set(w*.95,1,l+.05)));tm.setColorAt(ti,kr.set(c[0]));ti=(ti+1)%JN;tm.count=Math.max(tm.count,ti||JN);baru=1});A=Q;if(baru){tm.instanceMatrix.needsUpdate=true;tm.instanceColor.needsUpdate=true}}
export const lupa=()=>{A=[]},uji={get rt(){return rt},get A(){return A},get tm(){return tm}};
