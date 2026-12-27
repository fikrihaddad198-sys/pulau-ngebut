// Cipratan ban di aspal basah: butiran kecil yang muncrat rendah dari ban, jadi jalan di depan tetap kelihatan.
// Satu gambar untuk semua mobil. Geraknya dihitung kartu grafis; prosesor cuma mencatat butiran yang baru lahir.
import * as T from 'three';
const N=1100,JAUH=55,pos=new Float32Array(N*3),kec=new Float32Array(N*3),lahir=new Float32Array(N*3).fill(-9);
let ttk,lps,LS,w=0,n=0,sisa=new WeakMap,awal=0,banyak=0;const kl=new T.Vector3;
// l: waktu lahir, umur, ukuran. Ukuran di atas .2 = uap tipis di dekat ban, sisanya butiran yang memanjang sedikit searah geraknya terhadap kamera
const VS=`attribute vec3 v,l;uniform float w,h;uniform vec3 kk;varying float a,b,r;varying vec2 q;varying float zz;
void main(){float u=w-l.x,f=u/l.y;b=step(.2,l.z);q=vec2(1.,0.);r=1.;zz=0.;
vec3 p=position+v*u;p.y+=-mix(4.9,.4,b)*u*u;/* butiran yang sudah jatuh ke aspal hilang, tidak menggeletak di jalan */
if(f<0.||f>=1.||b<.5&&p.y<position.y-.09){gl_Position=vec4(2.,2.,2.,1.);gl_PointSize=0.;a=0.;return;}
vec4 m=modelViewMatrix*vec4(p,1.);float z=max(.5,-m.z),s=l.z*mix(1.,1.+f*1.6,b)*h/z;zz=z;gl_Position=projectionMatrix*m;
/* yang menempel kamera dipudarkan, yang lebih kecil dari satu titik layar juga */
a=(1.-f*f)*smoothstep(1.5,3.5,-m.z)*mix(.60*min(1.,s/1.4),.34*(1.-f)*min(1.,f*8.),b);
if(b<.5){s=clamp(s,1.4,5.);vec3 g=v-kk;g.y-=9.8*u;vec3 e=(modelViewMatrix*vec4(g,0.)).xyz*.010;vec2 d=(e.xy+m.xy/z*e.z)*h/z;float n=length(d);if(n>.5)q=d/n;float L=min(s+n,s*4.);r=s/L;gl_PointSize=L;}else gl_PointSize=min(s,110.);}`,
FS=`uniform vec3 c;varying float a,b,r;varying vec2 q;varying float zz;
#ifdef LAPIS
uniform sampler2D dt;uniform vec4 pa;uniform vec2 uk;
#endif
void main(){vec2 o=gl_PointCoord-.5;o.y=-o.y;float k;if(b>.5){k=smoothstep(.5,0.,length(o));k=a*k*k;}else{float x=dot(o,q),y=dot(o,vec2(-q.y,q.x));k=a*smoothstep(.5,.15,length(vec2(max(0.,abs(x)-(.5-.5*r)),y))/r);}
#ifdef LAPIS
float g=pa.x/(texture2D(dt,gl_FragCoord.xy/uk).r+pa.y);k*=mix(step(zz,g+.03),clamp((g-zz)*2.5+.5,0.,1.),b);
#endif
if(k<.01)discard;gl_FragColor=vec4(c,k);}`;
export function siap(S){
 const G=new T.BufferGeometry;for(const[k,a]of[['position',pos],['v',kec],['l',lahir]])G.setAttribute(k,new T.BufferAttribute(a,3).setUsage(T.DynamicDrawUsage));
 const U={w:{value:0},h:{value:400},c:{value:new T.Color},kk:{value:new T.Vector3}},mk=o=>{const p=new T.Points(G,new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:U,vertexShader:VS,fragmentShader:FS,...o}));p.frustumCulled=false;p.visible=false;return p};
 ttk=mk({});S.add(ttk);/* di mutu Ultra butirannya digambar paling akhir, di atas blur gerak. Kalau ikut diblur, tiap butir jadi garis putih panjang di aspal */
 lps=mk({depthTest:false,defines:{LAPIS:''},uniforms:{...U,dt:{value:null},pa:{value:new T.Vector4},uk:{value:new T.Vector2}}});LS=new T.Scene;LS.add(lps)}
/** dunia mau digambar ke luar layar: butirannya disimpan dulu. true = nanti harus dipanggil lapis() */
export const tahan=()=>{if(!ttk?.visible)return false;ttk.visible=false;return true};
export function lapis(R,cam,dt){const U=lps.material.uniforms,e=cam.projectionMatrix.elements;U.dt.value=dt;U.pa.value.set(e[14]*.5,(e[10]-1)*.5,0,0);R.getDrawingBufferSize(U.uk.value);lps.visible=true;R.render(LS,cam);lps.visible=false;ttk.visible=true}
const acak=(a,b)=>a+Math.random()*(b-a);
function satu(x,y,z,vx,vy,vz,umur,uk){const j=n*3;n=(n+1)%N;banyak++;pos[j]=x;pos[j+1]=y;pos[j+2]=z;kec[j]=vx;kec[j+1]=vy;kec[j+2]=vz;lahir[j]=w;lahir[j+1]=umur;lahir[j+2]=uk}
/** mobil m di p (setinggi aspal), arah a, laju v: air muncrat ke belakang dan ke samping dari ban */
export function ban(m,p,a,v,dt,cam,o={}){
 if(v<6)return;const dx=p.x-cam.x,dz=p.z-cam.z,d=Math.hypot(dx,dz);if(d>JAUH)return;
 let k=(sisa.get(m)||0)+dt*Math.min(1,v/26)*(o.n||60)*(1-.6*d/JAUH);const u=k|0;sisa.set(m,k-u);if(!u)return;
 const sa=Math.sin(a),ca=Math.cos(a),lb=(o.l||1)*.86,pj=(o.b||2)*.64,t=Math.min(1,v/34);
 for(let i=0;i<Math.min(u,12);i++){const s=Math.random()<.5?-1:1,hl=Math.random()<.16,dp=Math.random()<.3,sp=!hl&&Math.random()<.6,bl=dp?-pj:pj,
   sm=s*(hl?acak(.2,.9):sp?acak(.9,1.6+1.9*t):acak(-.3,.7)),ik=v*(hl?acak(.55,.8):sp?acak(.74,.95):acak(.55,.85)),nk=hl?acak(.2,.5):sp?acak(.7,1.2+1.5*t):acak(1,1.8+1.5*t);
  satu(p.x-sa*bl+ca*s*lb+acak(-.1,.1),p.y+.1,p.z-ca*bl-sa*s*lb+acak(-.1,.1),sa*ik+ca*sm,nk,ca*ik-sa*sm,hl?acak(.3,.45):acak(.3,.6),hl?acak(.22,.42):acak(.014,.036))}}
/** dipanggil sekali tiap gambar, sesudah semua mobil */
export function maju(dt,h,malam,cam){w+=dt;if(!ttk)return;const U=ttk.material.uniforms,K=U.kk.value;
 if(dt>0){K.copy(cam).sub(kl).divideScalar(dt);if(K.lengthSq()>1e4)K.set(0,0,0)}kl.copy(cam);
 if(w>600){for(let i=0;i<N;i++)lahir[i*3]-=w;w=0;banyak=N}
 U.w.value=w;U.h.value=h;U.c.value.setRGB(.86,.92,.97).multiplyScalar(1-.62*malam);
 if(banyak){awal=w;banyak=0;for(const k of['position','v','l'])ttk.geometry.attributes[k].needsUpdate=true}ttk.visible=w-awal<.6}
export const uji={get tampak(){return!!ttk?.visible},hidup:()=>{let k=0;for(let i=0;i<N;i++)if(w-lahir[i*3]<lahir[i*3+1])k++;return k},N};
