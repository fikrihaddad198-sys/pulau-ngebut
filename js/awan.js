// Awan volumetrik (mutu Ultra). Langitnya diisi awan tiga dimensi: garis pandang ditelusuri menembus lapisan awan setinggi 420 sampai 1.150 meter, dan cahaya matahari diredam oleh awan yang dilewatinya.
// Menghitungnya berat, jadi tidak dikerjakan sekaligus: hasilnya disimpan di peta setengah bola langit, dicicil dua petak tiap bingkai. Sekitar setengah detik sekali petanya baru semua, lalu berganti pelan-pelan.
import * as T from 'three';
import * as CH from './cahaya.js';
const N=768,TL=8,JT=TL*TL;let R=null,P=null,k=0,ke=2,sd=0,putar=0;
export const AV={a:{value:null},b:{value:null},m:{value:0},k:{value:0}};
const kam=new T.OrthographicCamera(-1,1,1,-1,0,1),sc=new T.Scene,ms=new T.Mesh(new T.BufferGeometry().setAttribute('position',new T.BufferAttribute(new Float32Array([-1,-1,0,3,-1,0,-1,3,0]),3)));ms.frustumCulled=false;sc.add(ms);sc.matrixWorldAutoUpdate=false;
// derau tiga dimensi yang menyambung di semua sisinya, 48 petak tiap sisi
function derau(n=48){const g=f=>{const a=new Float32Array(f*f*f);for(let i=0;i<a.length;i++)a[i]=Math.random();return(x,y,z)=>{x*=f;y*=f;z*=f;const i=Math.floor(x),j=Math.floor(y),l=Math.floor(z),s=t=>t*t*(3-2*t),u=s(x-i),v=s(y-j),w=s(z-l),q=(a1,b,c)=>a[((c%f)*f+(b%f))*f+(a1%f)],L=(p,r,t)=>p+(r-p)*t;return L(L(L(q(i,j,l),q(i+1,j,l),u),L(q(i,j+1,l),q(i+1,j+1,l),u),v),L(L(q(i,j,l+1),q(i+1,j,l+1),u),L(q(i,j+1,l+1),q(i+1,j+1,l+1),u),v),w)}},G=[g(4),g(8),g(16)],d=new Uint8Array(n*n*n);let mn=9,mx=-9;const f=new Float32Array(n*n*n);for(let z=0,i=0;z<n;z++)for(let y=0;y<n;y++)for(let x=0;x<n;x++,i++){const a=x/n,b=y/n,c=z/n,v=G[0](a,b,c)*.55+G[1](a,b,c)*.29+G[2](a,b,c)*.16;f[i]=v;if(v<mn)mn=v;if(v>mx)mx=v}for(let i=0;i<d.length;i++)d[i]=(f[i]-mn)/(mx-mn)*255;
 const t=new T.Data3DTexture(d,n,n,n);t.format=T.RedFormat;t.type=T.UnsignedByteType;t.minFilter=t.magFilter=T.LinearFilter;t.wrapS=t.wrapT=t.wrapR=T.RepeatWrapping;t.unpackAlignment=1;t.needsUpdate=true;return t}
const M=new T.ShaderMaterial({depthTest:false,depthWrite:false,blending:T.NoBlending,toneMapped:false,fog:false,uniforms:{n3:{value:null},nz:{value:CH.NOISE},s:{value:new T.Vector3(0,1,0)},c1:{value:new T.Vector3},cs:{value:new T.Vector3},cg:{value:new T.Vector3},w:{value:new T.Vector4},kp:{value:new T.Vector3},jt:{value:0}},
 vertexShader:'varying vec2 u;void main(){u=position.xy;gl_Position=vec4(position.xy,0.,1.);}',
 fragmentShader:`precision highp sampler3D;varying vec2 u;uniform sampler3D n3;uniform sampler2D nz;uniform vec3 s,c1,cs,cg,kp;uniform vec4 w;uniform float jt;
const float H0=420.,H1=1150.,RB=42000.;
/* kepadatan awan di titik p. w.xy geseran angin, w.z ambang, w.w lebar peralihan */
float pd(vec3 p,float h,float hl){if(h<=0.||h>=1.)return 0.;vec2 q=p.xz+kp.xz+w.xy;float c=smoothstep(w.z,w.z+w.w,texture2D(nz,q*.000105).r*.72+texture2D(nz,q*.00031+.4).r*.28);if(c<.02)return 0.;float g=smoothstep(0.,.14,h)*(1.-smoothstep(.25+.55*c,1.,h)),a=c*g;float b=texture(n3,vec3(q.x,p.y*1.25,q.y)*.00105).r;float d=clamp((b-(1.-a))/max(a,.05),0.,1.);
if(hl>.5&&d>0.){float e=texture(n3,vec3(q.x,p.y,q.y)*.0052+.3).r*.65+texture(n3,vec3(q.y,p.y,q.x)*.0131).r*.35;d=clamp((d-e*.34*(1.-d))/(1.-e*.34),0.,1.);}return d;}
float kulit(float y,float H){return -RB*y+sqrt(RB*RB*y*y+2.*RB*H+H*H);}
void main(){float r2=dot(u,u);vec4 o=vec4(0.,0.,0.,1.);if(r2<.995){vec3 v=vec3(2.*u.x,1.-r2,2.*u.y)/(1.+r2);float t0=kulit(v.y,H0-kp.y),t1=min(kulit(v.y,H1-kp.y),t0+3600.),n=38.,dt=(t1-t0)/n,j=fract(sin(dot(gl_FragCoord.xy+jt*17.3,vec2(12.9898,78.233)))*43758.5453),t=t0+dt*j,T1=1.;vec3 C=vec3(0.);
float m=dot(v,s),ph=.62+.38*m*m+.9*pow(max(m,0.),9.);
for(int i=0;i<38;i++){vec3 p=v*t;float h=(length(vec3(p.x,p.y+RB+kp.y,p.z))-RB-H0)/(H1-H0),d=pd(p,h,1.);if(d>.004){float od=0.;for(int e=0;e<3;e++){float l=e<1?55.:e<2?150.:330.;vec3 q=p+s*l;od+=pd(q,(q.y-H0+kp.y)/(H1-H0),0.)*(e<1?90.:e<2?140.:230.);}
/* cahaya yang lolos sampai ke sini, ditambah hamburan lembut di dalam awan */float b=exp(-od*.012)*.78+exp(-od*.0032)*.30,pw=1.-exp(-d*3.2);vec3 L=mix(cs*(.86+.40*h),c1*ph,clamp(b*mix(1.,pw,.30),0.,1.));float a=1.-exp(-d*dt*.017);C+=T1*a*L;T1*=1.-a;if(T1<.02)break;}t+=dt;}
/* yang jauh menyatu dengan kaki langit */float f=1.-exp(-t0/7800.);C=mix(C,cg*(1.-T1),f*.75);o=vec4(sqrt(clamp(C*.8,0.,1.)),T1);}gl_FragColor=o;}`});
ms.material=M;
const buat=()=>new T.WebGLRenderTarget(N,N,{depthBuffer:false,generateMipmaps:false,minFilter:T.LinearFilter,magFilter:T.LinearFilter});
export const mati=()=>{AV.k.value=Math.max(0,AV.k.value-.03);if(!AV.k.value&&P){for(const t of P.t)t.dispose();P=null;AV.a.value=AV.b.value=null}};
// o: s arah matahari, c1 awan yang kena cahaya, cs awan yang teduh, cg kaki langit, cov ambang awan, p kamera, t waktu
export function langkah(r,o,dt){R=r;if(!P){P={t:[buat(),buat(),buat()]};M.uniforms.n3.value||=derau();k=0;ke=2;sd=0;putar=0}
 const q=M.uniforms;if(!k){/* satu putaran penuh memakai keadaan langit yang sama */q.s.value.copy(o.s);if(o.s.y<.12)q.s.value.y=.12;q.s.value.normalize();q.c1.value.copy(o.c1);q.cs.value.copy(o.cs);q.cg.value.copy(o.cg);q.kp.value.copy(o.p);q.w.value.set(o.t*7,o.t*3.1,.19+o.cov*.66,.16+.12*o.cov);q.jt.value=putar%8}
 const T0=R.getRenderTarget(),ac=R.autoClear,tg=P.t[ke],n=putar<1?16:2,z=N/TL;R.autoClear=false;tg.scissorTest=true;for(let i=0;i<n&&k<JT;i++,k++){tg.scissor.set(k%TL*z,(k/TL|0)*z,z,z);R.setRenderTarget(tg);R.render(sc,kam)}tg.scissorTest=false;R.setRenderTarget(T0);R.autoClear=ac;
 if(k>=JT){k=0;putar++;/* yang baru jadi tujuan, yang paling lama ditimpa */const L=P.t;AV.a.value=(putar>1?L[(ke+2)%3]:L[ke]).texture;AV.b.value=L[ke].texture;ke=(ke+1)%3}
 AV.m.value=k/JT;if(putar)AV.k.value=Math.min(1,AV.k.value+dt*.8)}
export const uji={get P(){return P},M};
