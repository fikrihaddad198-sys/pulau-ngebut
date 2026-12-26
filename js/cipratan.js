// Cipratan ban di aspal basah: butiran kecil yang muncrat rendah dari ban, jadi jalan di depan tetap kelihatan.
// Satu gambar untuk semua mobil. Geraknya dihitung kartu grafis; prosesor cuma mencatat butiran yang baru lahir.
import * as T from 'three';
const N=1100,JAUH=55,pos=new Float32Array(N*3),kec=new Float32Array(N*3),lahir=new Float32Array(N*3).fill(-9);
let ttk,w=0,n=0,sisa=new WeakMap,awal=0,banyak=0;const kl=new T.Vector3;
export function siap(S){
 const G=new T.BufferGeometry;for(const[k,a]of[['position',pos],['v',kec],['l',lahir]])G.setAttribute(k,new T.BufferAttribute(a,3).setUsage(T.DynamicDrawUsage));
 const M=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{w:{value:0},h:{value:400},c:{value:new T.Color},kk:{value:new T.Vector3}},
  // l: waktu lahir, umur, ukuran. Ukuran di atas .3 = selaput tipis di belakang ban, sisanya butiran yang memanjang searah geraknya terhadap kamera
  vertexShader:`attribute vec3 v,l;uniform float w,h;uniform vec3 kk;varying float a,b,r;varying vec2 q;
void main(){float u=w-l.x,f=u/l.y;b=step(.3,l.z);q=vec2(1.,0.);r=1.;if(f<0.||f>=1.){gl_Position=vec4(2.,2.,2.,1.);gl_PointSize=0.;a=0.;return;}
vec3 p=position+v*u;p.y+=-mix(4.9,.6,b)*u*u;p.y=max(p.y,position.y-.08);vec4 m=modelViewMatrix*vec4(p,1.);float z=max(.5,-m.z),s=l.z*mix(1.,1.+f*.8,b)*h/z;gl_Position=projectionMatrix*m;
/* yang menempel kamera dipudarkan, yang lebih kecil dari satu titik layar juga */
a=(1.-f*f)*smoothstep(2.,5.,-m.z)*mix(.74*min(1.,s/1.5),.11*(1.-f),b);
if(b<.5){s=clamp(s,1.5,6.);vec3 g=v-kk;g.y-=9.8*u;vec3 e=(modelViewMatrix*vec4(g,0.)).xyz*.02;vec2 d=(e.xy+m.xy/z*e.z)*h/z;float n=length(d);if(n>.5)q=d/n;float L=min(s+n,s*7.);r=s/L;gl_PointSize=L;a*=mix(.55,1.,r);}else gl_PointSize=min(s,70.);}`,
  fragmentShader:`uniform vec3 c;varying float a,b,r;varying vec2 q;void main(){vec2 o=gl_PointCoord-.5;o.y=-o.y;float k;if(b>.5)k=a*smoothstep(.5,0.,length(o));else{float x=dot(o,q),y=dot(o,vec2(-q.y,q.x));k=a*smoothstep(.5,.2,length(vec2(max(0.,abs(x)-(.5-.5*r)),y))/r);}if(k<.01)discard;gl_FragColor=vec4(c,k);}`});
 ttk=new T.Points(G,M);ttk.frustumCulled=false;ttk.visible=false;S.add(ttk)}
const acak=(a,b)=>a+Math.random()*(b-a);
function satu(x,y,z,vx,vy,vz,umur,uk){const j=n*3;n=(n+1)%N;banyak++;pos[j]=x;pos[j+1]=y;pos[j+2]=z;kec[j]=vx;kec[j+1]=vy;kec[j+2]=vz;lahir[j]=w;lahir[j+1]=umur;lahir[j+2]=uk}
/** mobil m di p (setinggi aspal), arah a, laju v: air muncrat ke belakang dan ke samping dari ban */
export function ban(m,p,a,v,dt,cam,o={}){
 if(v<6)return;const dx=p.x-cam.x,dz=p.z-cam.z,d=Math.hypot(dx,dz);if(d>JAUH)return;
 let k=(sisa.get(m)||0)+dt*Math.min(1,v/26)*(o.n||60)*(1-.6*d/JAUH);const u=k|0;sisa.set(m,k-u);if(!u)return;
 const sa=Math.sin(a),ca=Math.cos(a),lb=(o.l||1)*.86,pj=(o.b||2)*.64,t=Math.min(1,v/34);
 for(let i=0;i<Math.min(u,10);i++){const s=Math.random()<.5?-1:1,hl=Math.random()<.05,dp=!hl&&Math.random()<.3,sp=!hl&&Math.random()<.65,bl=dp?-pj:pj,
   sm=s*(hl?.3:sp?acak(1.4,2.6+2*t):acak(-.4,.8)),ik=v*(hl?.6:sp?acak(.72,.92):acak(.5,.8)),nk=hl?.3:sp?acak(.9,1.5+1.5*t):acak(1.1,2+1.4*t);
  satu(p.x-sa*bl+ca*s*lb+acak(-.1,.1),p.y+.1,p.z-ca*bl-sa*s*lb+acak(-.1,.1),sa*ik+ca*sm,nk,ca*ik-sa*sm,hl?.35:acak(.3,.55),hl?acak(.45,.7):acak(.025,.06))}}
/** dipanggil sekali tiap gambar, sesudah semua mobil */
export function maju(dt,h,malam,cam){w+=dt;if(!ttk)return;const U=ttk.material.uniforms,K=U.kk.value;
 if(dt>0){K.copy(cam).sub(kl).divideScalar(dt);if(K.lengthSq()>1e4)K.set(0,0,0)}kl.copy(cam);
 if(w>600){for(let i=0;i<N;i++)lahir[i*3]-=w;w=0;banyak=N}
 U.w.value=w;U.h.value=h;U.c.value.setRGB(.86,.92,.97).multiplyScalar(1-.62*malam);
 if(banyak){awal=w;banyak=0;for(const k of['position','v','l'])ttk.geometry.attributes[k].needsUpdate=true}ttk.visible=w-awal<.6}
export const uji={get tampak(){return!!ttk?.visible},hidup:()=>{let k=0;for(let i=0;i<N;i++)if(w-lahir[i*3]<lahir[i*3+1])k++;return k},N};
