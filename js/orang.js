// Orang di trotoar kota dan di depan rumah desa. Mereka cuma ada di luar jalan, minggir sendiri kalau mobil mendekat, dan tidak bisa ketabrak.
// Semuanya satu benda berulang: baju, celana, topi, dan gerak kakinya dihitung di kartu gambar.
import * as T from 'three';
import * as CH from './cahaya.js';
import * as W from './dunia.js';
const clamp=T.MathUtils.clamp,lerp=T.MathUtils.lerp,C=c=>new T.Color(c);
let KK=[],BY=null,X=null,O=[],AK=[],tP=0,ada=0;
const uO={uW:{value:0}};
// ---------- badan. anggota: 0 badan 1 kaki kiri 2 kaki kanan 3 tangan kiri 4 tangan kanan. ragam: 0 selalu, 1-8 kepala, 11-13 bawahan, 14 ransel, 15 payung. cat: 0 tetap 1 baju 2 bawahan 3 kulit 4 topi/rambut
// j = 1: bentuk ringkas untuk yang jauh
function badan(j=0){const p=[],n=[],c=[],a=[],ix=[],u6=q=>j?Math.max(4,Math.round(q*.55)):q,u4=q=>j?Math.max(2,Math.round(q*.55)):q;const G=(g,w,k,r=0,s=0)=>{const q=C(w),m=g.attributes.position.count,o=p.length/3;p.push(...g.attributes.position.array);n.push(...g.attributes.normal.array);for(const i of g.index.array)ix.push(i+o);for(let i=0;i<m;i++){c.push(q.r,q.g,q.b);a.push(k,r,s)}},
 cy=(r1,r2,h,s,x,y,z,buka=1)=>new T.CylinderGeometry(r1,r2,h,u6(s),1,!!buka).translate(x,y,z),sp=(r,a,b,x,y,z,...q)=>new T.SphereGeometry(r,u6(a),u4(b),...q).translate(x,y,z);
 for(const s of[-1,1]){const k=s<0?1:2,x=.098*s;
  G(sp(.075,6,4,0,0,0).scale(.95,.72,1.75).translate(x,.055,.035),'#2b2f38',k);
  G(cy(.092,.066,.78,6,x,.47,0),'#ffffff',k,11,2);
  G(cy(.1,.105,.36,6,x,.68,0),'#ffffff',k,12,2);G(cy(.062,.046,.42,6,x,.29,0),'#ffffff',k,12,3);
  G(cy(.05,.046,.3,5,x,.22,0),'#ffffff',k,13,3);
  const t=k+2,u=.235*s;if(!j)G(sp(.071,6,4,u,1.305,0),'#ffffff',t,0,1);G(cy(.068,.058,.27,6,u,1.185,0),'#ffffff',t,0,1);G(cy(.042,.034,.27,5,u,.93,0),'#ffffff',t,0,3);G(sp(.052,6,4,u,.77,.005),'#ffffff',t,0,3)}
 G(new T.CylinderGeometry(.165,.285,.76,u6(9),1,true).translate(0,.55,0),'#ffffff',0,13,2);
 G(new T.LatheGeometry([[.168,.8],[.172,.98],[.2,1.2],[.185,1.31],[.075,1.38]].map(q=>new T.Vector2(...q)),u6(9)),'#ffffff',0,0,1);
 G(cy(.062,.066,.1,6,0,1.4,0),'#ffffff',0,0,3);
 G(sp(.188,10,8,0,1.585,0),'#ffffff',0,0,3);if(!j){for(const s of[-1,1])G(sp(.024,5,4,.066*s,1.6,.172),'#15161a',0);G(sp(.03,5,3,0,1.56,.186),'#ffffff',0,0,3);G(new T.TorusGeometry(.046,.011,3,6,2.5).rotateZ(Math.PI+.32).translate(0,1.525,.168),'#7a2b22',0)}
 const cap=(r,th,z=0)=>new T.SphereGeometry(r,u6(10),u4(5),0,6.2832,0,th).rotateX(z).translate(0,1.585,0);
 G(cap(.206,1.72,-.42),'#ffffff',0,1,4);
 G(cap(.21,1.75,-.4),'#ffffff',0,2,4);G(sp(.185,8,6,0,0,0).scale(1,1.3,.62).translate(0,1.43,-.1),'#ffffff',0,2,4);
 G(new T.SphereGeometry(.214,u6(10),u4(7),1.5708+.86,6.2832-1.72).translate(0,1.585,-.006),'#ffffff',0,3,4);G(cap(.215,.82,.12),'#ffffff',0,3,4);G(cy(.14,.262,.27,9,0,1.31,0),'#ffffff',0,3,4);
 G(cap(.21,1.5,-.1),'#ffffff',0,4,4);G(new T.CylinderGeometry(.17,.17,.018,9,1,false,-1.5708,3.1416).scale(1,1,1.25).translate(0,1.63,.12),'#ffffff',0,4,4);
 G(cap(.213,1.5,-.12),'#ffffff',0,5,4);G(cy(.219,.219,.075,10,0,1.612,-.012),'#f4f4f0',0,5);G(sp(.062,6,4,0,1.82,-.03),'#f4f4f0',0,5);
 G(new T.ConeGeometry(.42,.24,u6(12),1).translate(0,1.8,-.01),'#e8c878',0,6);
 G(sp(.235,9,6,0,0,0).scale(1,.62,1.02).translate(0,1.72,-.02),'#ffffff',0,7,4);
 G(new T.CylinderGeometry(.37,.39,.022,u6(14)).translate(0,1.68,-.01),'#f0d58c',0,8);G(cap(.21,1.35,-.08).translate(0,.02,0),'#f0d58c',0,8);G(cy(.214,.214,.05,10,0,1.715,-.005),'#d8432f',0,8);
 G(sp(.17,8,6,0,0,0).scale(.95,1.25,.62).translate(0,1.13,-.215),'#ffffff',0,14,4);
 G(new T.SphereGeometry(.86,u6(12),u4(4),0,6.2832,0,1.08).scale(1,.62,1).translate(.16,1.72,.3),'#ffffff',0,15,1);G(cy(.014,.014,1.3,4,.2,1.6,.42),'#4a4f58',0,15);
 const g=new T.BufferGeometry,A=(k,v,s)=>g.setAttribute(k,new T.BufferAttribute(new Float32Array(v),s));A('position',p,3);A('normal',n,3);A('color',c,3);A('aB',a,3);g.setIndex(ix);return g}
function bahan(){const m=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),k=C('#ffcfa8'),h=C('#8a5636'),v=q=>`vec3(${q.r.toFixed(4)},${q.g.toFixed(4)},${q.b.toFixed(4)})`;
 m.onBeforeCompile=s=>{s.uniforms.uW=uO.uW;s.vertexShader='attribute vec3 aB,iC,iD;attribute vec4 iA,iB;uniform float uW;\n'+s.vertexShader.replace('#include <color_vertex>',`vColor=color;if(aB.z>3.5)vColor*=iD;else if(aB.z>2.5)vColor*=mix(${v(k)},${v(h)},iB.w);else if(aB.z>1.5)vColor*=iC;else if(aB.z>.5)vColor*=instanceColor;`).replace('#include <begin_vertex>',`#include <begin_vertex>
float tm=aB.y<.5||abs(aB.y-iB.x)<.5||abs(aB.y-iB.y)<.5||abs(aB.y-iB.z)<.5||(aB.y>14.5&&iA.w>.5)?1.:0.;
if(aB.x>.5){float kaki=aB.x<2.5?1.:0.,sg=aB.x<1.5||aB.x>3.5?1.:-1.,an=sin(iA.x)*iA.y*sg*(kaki>.5?.6:.5),py=kaki>.5?.84:1.3;vec3 q=transformed;if(kaki>.5&&abs(iB.y-13.)<.5)an*=.42;
if(kaki>.5){float kn=max(0.,-cos(iA.x)*sg)*min(iA.y,1.6)*(abs(iB.y-13.)<.5?.35:.95);if(q.y<.46){float a=.46-q.y;q=vec3(q.x,.46-a*cos(kn)-q.z*sin(kn)*.3,q.z*cos(kn)-a*sin(kn));}}
else{float w=aB.x>3.5?clamp(iA.z,0.,1.):clamp(iA.z-1.,0.,1.);if(aB.x>3.5&&iA.w>.5){an=-1.05;w=0.;}an=mix(an,0.,w)+.04*sin(uW*1.6+iA.x);float s2=aB.x>3.5?1.:-1.,az=s2*w*(2.55+.36*sin(uW*9.+iB.w*20.));vec3 pv=vec3(s2*.2,1.3,0.),r=q-pv;q=pv+vec3(r.x*cos(az)-r.y*sin(az),r.x*sin(az)+r.y*cos(az),r.z);}
float y=q.y-py;q=vec3(q.x,py+y*cos(an)-q.z*sin(an),y*sin(an)+q.z*cos(an));transformed=q;}
transformed.y+=abs(cos(iA.x))*min(iA.y,1.)*.035;transformed*=tm;`)};m.customProgramCacheKey=()=>CH.kunci('pejalan');return CH.tembus(CH.tepi(m,.7),.4,'1.,.62,.5')}
// ---------- dandanan tiap daerah ----------
const RB=['#1c1512','#2c1c12','#4a2f1c','#6b4425','#181a1f'],BJ=['#e2333b','#1f8fff','#ffc21a','#35c46a','#f4f6f8','#ff8a1f','#8b5be0','#ff7eb0','#18c3c9','#2f4d8a','#7fc8a9','#d9d2c4'],CL=['#2f3d55','#4a4f58','#6b5a45','#23304a','#8a7a62','#39424d'],PL=['#e7dfcf','#f4efe4','#c9b48c','#b56a4a','#5d7f86'],CR=['#ff6f61','#ffd23c','#42c6e8','#7bd66b','#ff9ecb'];
function dandan(d,r){const p=a=>a[Math.floor(r()*a.length)],anak=r()<.24,o={sk:anak?.66+r()*.12:.94+r()*.12,kl:r()*r()*.95,kp:1,bw:11,ex:-1,baju:p(BJ),bwh:p(CL),topi:p(RB)};
 if(d=='salju'){o.kp=r()<.8?5:2;o.topi=o.kp==5?p(BJ):p(RB);o.kl=r()*.3}
 else if(d=='gurun'){o.kp=r()<.55?7:3;o.topi=p(PL);o.bw=r()<.75?13:11;o.baju=p(PL);o.bwh=o.bw==13?o.baju:p(CL);o.kl=.35+r()*.5}
 else if(d=='semi'){const w=r()<.5;o.kp=w?2:r()<.4?6:1;o.bw=w&&r()<.7?13:11;if(o.bw==13)o.bwh=o.baju;o.kl=r()*.35}
 else if(d=='hujan'){o.kp=r()<.45?6:r()<.5?3:1;if(o.kp==3)o.topi=p(CR);o.bw=r()<.5?12:o.kp==3?13:11;o.kl=.3+r()*.5}
 else if(d=='pantai'){o.kp=r()<.5?8:r()<.5?2:4;if(o.kp==4)o.topi=p(CR);o.bw=r()<.75?12:13;o.bwh=p(r()<.6?CR:CL);o.baju=p(CR);o.kl=.25+r()*.5}
 else{const u=r();o.kp=u<.34?1:u<.56?2:u<.84?3:4;if(o.kp>2)o.topi=p(o.kp==3?[...CR,...PL,'#2f4d8a','#8b5be0']:BJ);if(o.kp==3||o.kp==2&&r()<.4)o.bw=r()<.65?13:11;else if(anak&&r()<.6)o.bw=12;if(o.bw==13&&r()<.4)o.bwh=o.baju}
 if(anak&&d!='gurun'&&r()<.55)o.ex=14;if(o.ex==14&&(o.kp==1||o.kp==2))o.topi=p(RB);o.anak=anak;return o}
// ---------- letak: trotoar kota + depan rumah ----------
const acak=s=>()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296};
const kosong=(x,y,z,R)=>{let a=1;W.tabrak(x,y+.5,z,R,()=>{a=0});return a},luar=(x,z,m)=>{const j=W.jalanDekat(x,z,{maks:22});return!j||j.d>=j.w+m};
function siapkan(){const r=acak(77);O=[];const orang=(L,s,d,ik)=>{const o={L,s,dir:r()<.5?1:-1,v:1+r()*.5,T:r()*9,henti:0,q:0,e:0,fs:r()*6.28,amp:0,lm:0,h:r()*6.28,sk:1,c:r(),x:0,y:0,z:0,q0:0,mn:L.mn,ik,D:dandan(d,r)};if(ik){o.c=clamp(ik.c+.004,0,1);o.v=ik.v;if(!ik.D.anak&&r()<.6){Object.assign(o.D,{sk:.62+r()*.12,anak:true});if(o.D.bw==13)o.D.bw=11}}else o.v*=.55+.45*o.D.sk;taruh(o);O.push(o);return o};
 // trotoar: coba beberapa jarak dari jalan, ambil yang paling panjang tanpa halangan
 W.roads.forEach(R=>{if(R.t!=1)return;const n=R.p.length/3,p=R.p;for(const sd of[-1,1]){let bs=null;for(const of of[1.7,2.5,3.3,4.1,4.9]){const J=[];let g=null,L=0;for(let k=0;k<n;k++){const a=k?k-1:R.c?n-1:0,b=k<n-1?k+1:R.c?0:n-1;let dx=p[b*3]-p[a*3],dz=p[b*3+2]-p[a*3+2];const l=Math.hypot(dx,dz)||1;dx/=l;dz/=l;const nx=-dz*sd,nz=dx*sd,x=p[k*3]+nx*(R.w+of),z=p[k*3+2]+nz*(R.w+of),y=W.tanah(x,z),ok=!(R.js&&R.js[k])&&!R.bw?.some(q=>k>=q[0]-2&&k<=q[1]+2)&&W.daerah(x,z)==0&&luar(x,z,1.2)&&Math.abs(y-p[k*3+1])<1.4&&kosong(x,y,z,.5);if(ok){g||=[];g.push({x,y,z,nx,nz})}if((!ok||k==n-1)&&g){let s=0;g[0].s=0;for(let i=1;i<g.length;i++)g[i].s=s+=Math.hypot(g[i].x-g[i-1].x,g[i].z-g[i-1].z);if(s>13){L+=s;J.push({P:g,l:s,of,sd})}g=null}}if(!bs||L>bs.L)bs={L,J}}
   for(const S of bs.J){for(const q of S.P){let m=0;while(m<4.5&&kosong(q.x+q.nx*(m+.5),q.y,q.z+q.nz*(m+.5),.45)&&luar(q.x+q.nx*(m+.5),q.z+q.nz*(m+.5),1))m+=.5;q.m=m}S.mn=-(S.of-.75);const jm=Math.max(1,Math.round(S.l/10));for(let i=0;i<jm;i++){const a=orang(S,(i+r()*.8)/jm*S.l,'kota');if(r()<.32)orang(S,a.s,'kota',a)}}}});
 // desa: satu dua orang di halaman depan
 for(const h of W.D.houses){if(r()>.78)continue;const d=h[4].slice(0,-1),jm=r()<.45?2:1,s=Math.sin(h[3]),c=Math.cos(h[3]);for(let i=0;i<jm;i++){const a=(r()-.5)*6.4,b=5.6+r()*2.2,x=h[0]+s*b+c*a,z=h[2]+c*b-s*a,y=W.tanah(x,z);if(y<.4||Math.abs(y-h[1])>1.6||!luar(x,z,1.8)||!kosong(x,y,z,.5))continue;orang({P:[{x,y,z,nx:s,nz:c,m:1.5,s:0}],l:0,mn:-1.5,rm:1},0,d)}}}
// letak dan arah di garisnya
function taruh(o,dt=9){const P=o.L.P,l=o.L.l;if(l){const mau=clamp(o.dir*.45+(o.ik?.8*(o.ik.q0<0?-1:1)*-1:0),o.L.mn+.05,Math.max(o.L.mn+.05,(o.m0??0)-.05));o.q0+=(mau-o.q0)*Math.min(1,dt*1.6)}if(!l){const a=P[0];o.i=0;o.a=a;o.nx=a.nx;o.nz=a.nz;o.bx=a.x;o.by=a.y;o.bz=a.z;o.m=a.m;return}let i=clamp(o.i||0,0,P.length-2);while(i>0&&P[i].s>o.s)i--;while(i<P.length-2&&P[i+1].s<o.s)i++;o.i=i;const a=P[i],b=P[i+1],u=clamp((o.s-a.s)/(b.s-a.s||1),0,1);o.nx=lerp(a.nx,b.nx,u);o.nz=lerp(a.nz,b.nz,u);o.bx=lerp(a.x,b.x,u);o.by=lerp(a.y,b.y,u);o.bz=lerp(a.z,b.z,u);o.m0=Math.min(a.m,b.m);o.bx+=o.nx*o.q0;o.bz+=o.nz*o.q0;o.m=o.m0-o.q0;o.mn=o.L.mn-o.q0}
export function siap(S,x){X=x;const N=40,mt=bahan();for(const j of[0,1]){const g=badan(j),K=new T.InstancedMesh(g,mt,N);K.count=0;K.frustumCulled=false;K.userData.hidup=1;K.instanceColor=new T.InstancedBufferAttribute(new Float32Array(N*3),3);const A=(k,s)=>{const a=new T.InstancedBufferAttribute(new Float32Array(N*s),s);a.setUsage(T.DynamicDrawUsage);g.setAttribute(k,a);return a};K.iA=A('iA',4);K.iB=A('iB',4);K.iC=A('iC',3);K.iD=A('iD',3);KK.push(K)}
 const c=document.createElement('canvas');c.width=c.height=64;const q=c.getContext('2d'),gr=q.createRadialGradient(32,32,4,32,32,31);gr.addColorStop(0,'rgba(0,0,0,.62)');gr.addColorStop(.55,'rgba(0,0,0,.36)');gr.addColorStop(1,'rgba(0,0,0,0)');q.fillStyle=gr;q.fillRect(0,0,64,64);const tx=new T.CanvasTexture(c);
 BY=new T.InstancedMesh(new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),new T.MeshBasicMaterial({map:tx,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),N);BY.count=0;BY.frustumCulled=false;BY.userData.hidup=1;BY.renderOrder=7;S.add(BY,...KK);siapkan()}
const banyak=()=>{const g=X.gambar();return g<0?9:g<1?16:g<2?26:36},ramai=j=>{const h=j*24;return h>6.5&&h<18.5?1:h>5&&h<21?.7:.32};
const m4=new T.Matrix4,q4=new T.Quaternion,Y=new T.Vector3(0,1,0),v1=new T.Vector3,v2=new T.Vector3,sudut=(a,b,k)=>{let d=(b-a)%6.28319;if(d>Math.PI)d-=6.28319;if(d<-Math.PI)d+=6.28319;return a+d*k};
export const sembunyi=()=>{if(BY){KK[0].count=KK[1].count=BY.count=0;ada=0;tP=0}};
// klakson: yang dekat melambai dua tangan. Hasilnya jumlah orang yang melihat
export function klakson(){if(!ada)return 0;const p=X.p();let n=0;for(const o of AK)if(Math.hypot(o.x-p.x,o.z-p.z)<30){o.riang=2.6+o.c;n++}return n}
// mobil: p letak, f arah hadap, v kecepatan (vektor), w setengah lebar, l setengah panjang
export function maju(dt,t,p,mb,jam,basah,lain){if(!BY)return;uO.uW.value=t%1e3;tP-=dt;if(tP<=0){tP=.45;const N=banyak(),rm=ramai(jam)*(basah>.35?.7:1),L=[],px=p.x+mb.f.x*30,pz=p.z+mb.f.z*30;/* yang di depan mobil didahulukan */for(const o of O){const dx=o.bx-px,dz=o.bz-pz,d=dx*dx+dz*dz;if(d<14400&&(o.c<rm||d<900&&o.on))L.push([d-(o.on?900:0),o])}L.sort((a,b)=>a[0]-b[0]);for(const o of AK)o.on=0;AK=L.slice(0,N).map(q=>q[1]);for(const o of AK)o.on=1}
 ada=AK.length;const sp=Math.hypot(mb.v.x,mb.v.z),yP=p.y,gx=sp>1.2?mb.v.x/sp:mb.f.x,gz=sp>1.2?mb.v.z/sp:mb.f.z;let n=0;const n2=[0,0];
 for(const o of AK){const D=o.D,L=o.L;
  // jalan di garisnya, sesekali berhenti
  o.riang=Math.max(0,(o.riang||0)-dt);let vj=0;const dk=Math.hypot(o.x-p.x,o.z-p.z),sj=Math.abs(yP-o.by)<3.4,sapa=o.riang>0||sj&&dk<17&&sp<9&&o.c*7%1<.6;
  if(L.l){if(o.ik){const q=o.ik;o.s=clamp(o.m0<1.2?q.s-q.dir*.85:q.s,0,L.l);o.dir=q.dir;o.henti=q.henti;if(!(q.henti>0))vj=q.v}else if(o.henti>0)o.henti-=dt;else if(!sapa){o.T-=dt;if(o.T<0){o.T=7+o.c*14;o.henti=1.8+o.c*3.5}else{vj=o.v;o.s+=o.dir*vj*dt;if(o.s<.3||o.s>L.l-.3){o.s=clamp(o.s,.3,L.l-.3);o.dir*=-1;o.henti=.8+o.c*1.6}}}taruh(o,dt)}
  const tx=-o.nz,tz=o.nx;let x=o.bx+o.nx*o.q+tx*o.e,z=o.bz+o.nz*o.q+tz*o.e,lari=0;
  // minggir: menjauh tegak lurus dari arah jalannya mobil, pilih sisi yang masih trotoar
  const rx=x-p.x,rz=z-p.z,ln=rx*gx+rz*gz,lt=rx*gz-rz*gx,hw=mb.w+1.05;if(sj&&ln>-mb.l-.7&&ln<mb.l+1.6+sp*1.35&&Math.abs(lt)<hw){let bs=null;for(const sg of[1,-1]){const m=sg*hw-lt,mx=gz*m,mz=-gx*m,dq=mx*o.nx+mz*o.nz,de=mx*tx+mz*tz,q=o.q+dq,e2=o.e+de,s2=L.l?o.s-L.sd*e2:0,bad=Math.max(0,o.mn-q)*3+Math.max(0,q-o.m)*3+Math.max(0,Math.abs(e2)-(L.l?7:3.5))*2+(L.l?Math.max(0,-s2)+Math.max(0,s2-L.l):0)*3,n1=Math.abs(m)+bad*4;if(!bs||n1<bs.n)bs={n:n1,dq,de,m:Math.abs(m)}}/* tidak muat: tetap di trotoar dulu, baru menghilang kalau mobilnya benar-benar sampai */bs.dq=clamp(o.q+bs.dq,Math.min(o.q,o.mn),Math.max(o.q,o.m))-o.q;const wk=Math.max(.14,(ln-mb.l)/Math.max(sp,1)*.7),k=clamp(bs.m/wk,2.2,9),u=Math.min(1,k*dt/Math.max(.01,bs.m));o.q+=bs.dq*u;o.e+=bs.de*u;lari=k;o.diam=.9;if(sp>5&&!o.lp&&ln<mb.l+1.6+sp*.8)o.lp=.34}
  else if(o.diam>0)o.diam-=dt;else if(o.q||o.e){const l=Math.hypot(o.q,o.e),u=Math.min(1,1.5*dt/Math.max(l,.01)),q=o.q*(1-u),e=o.e*(1-u),X2=o.bx+o.nx*q+tx*e-p.x,Z2=o.bz+o.nz*q+tz*e-p.z,a=X2*gx+Z2*gz,b=X2*gz-Z2*gx;if(!(a>-mb.l-.8&&a<mb.l+1.8+sp*1.4&&Math.abs(b)<hw+.15)){o.q=l<.03?0:q;o.e=l<.03?0:e;vj=Math.max(vj,1.4)}}
  x=o.bx+o.nx*o.q+tx*o.e;z=o.bz+o.nz*o.q+tz*o.e;
  // jaminan: badan mobil tidak pernah kena orang
  if(sj){const ax=x-p.x,az=z-p.z,a=ax*mb.f.x+az*mb.f.z,b=ax*mb.f.z-az*mb.f.x,A=mb.l+.42,B=mb.w+.42;if(Math.abs(a)<A&&Math.abs(b)<B){const m=(b<0?-B:B)-b,mx=mb.f.z*m,mz=-mb.f.x*m;x+=mx;z+=mz;o.q+=mx*o.nx+mz*o.nz;o.e+=mx*tx+mz*tz;lari=6;o.diam=.9}}
  if(lain)for(const q of lain){const ax=x-q.x,az=z-q.z,d=Math.hypot(ax,az);if(d<2.7&&d>.01){const m=2.7-d;x+=ax/d*m;z+=az/d*m;o.q+=(ax*o.nx+az*o.nz)/d*m;o.e+=(ax*tx+az*tz)/d*m;lari=5;o.diam=.9}}
  // yang terdesak sampai masuk tembok menghilang sebentar, jadi tidak ada yang terjepit
  const geser=Math.abs(o.q)>.5||Math.abs(o.e)>.5,sesak=o.q>o.m+.6||o.q<o.mn-.3||Math.abs(o.e)>9||geser&&!luar(x,z,.35);o.sk=clamp(o.sk+(sesak?-6:3)*dt,0,1);
  const gx2=(x-o.x)/Math.max(dt,.001),gz2=(z-o.z)/Math.max(dt,.001),kc=Math.min(9,Math.hypot(gx2,gz2)),baru=o.t0!==1;o.t0=1;const jln=!baru&&kc>.25;
  const hd=jln?Math.atan2(gx2,gz2):sapa?Math.atan2(p.x-x,p.z-z):L.rm?Math.atan2(o.nx,o.nz)+(o.c-.5):o.henti>0?Math.atan2(o.nx,o.nz)*(1)+(o.c>.5?0:Math.PI):o.h;o.h=sudut(o.h,hd,1-Math.exp(-dt*(lari?14:6)));
  const v=jln?kc:0;o.fs+=dt*(v?2.2+v*3.1:0)/D.sk*.9;o.amp=lerp(o.amp,v?clamp(v/1.3,.55,1.55):0,1-Math.exp(-dt*10));const py=sapa&&!v?o.riang>0?2:1:0;o.lm=lerp(o.lm,basah>.35&&o.c>.3?Math.max(0,py-1)*0:py,1-Math.exp(-dt*7));
  o.x=x;o.z=z;const yy=geser?W.tanah(x,z):o.by;o.y=baru?yy:lerp(o.y,yy,1-Math.exp(-dt*12));let lp=0;if(o.lp>0){o.lp-=dt;lp=Math.sin(Math.PI*clamp(1-o.lp/.34,0,1))*.42;if(o.lp<=0)o.lp=-1.2}else if(o.lp<0)o.lp=Math.min(0,o.lp+dt);if(o.riang>0&&!v)lp=Math.max(lp,Math.abs(Math.sin(t*7+o.c*9))*.16);
  const s=D.sk*o.sk;if(s<.02)continue;m4.compose(v1.set(x,o.y+.01+lp,z),q4.setFromAxisAngle(Y,o.h),v2.set(s*(D.anak?1.12:1),s,s*(D.anak?1.12:1)));const j=dk<(o.dkt?32:27)?0:1,K=KK[j],i=n2[j]++;o.dkt=!j;K.setMatrixAt(i,m4);K.instanceColor.setXYZ(i,...(o.w1||=C(D.baju).toArray()));K.iA.setXYZW(i,o.fs%6.28319,o.amp,o.lm,basah>.35&&o.c>.3&&!L.rm?1:0);K.iB.setXYZW(i,D.kp,D.bw,D.ex,D.kl);K.iC.setXYZ(i,...(o.w2||=C(D.bwh).toArray()));K.iD.setXYZ(i,...(o.w3||=C(D.topi).toArray()));m4.compose(v1.set(x,o.y+.035,z),q4,v2.setScalar(s*(1.02-lp)));BY.setMatrixAt(n,m4);n++}
 BY.count=n;BY.material.opacity=lerp(.95,.45,basah);const kirim=(a,n)=>{a.clearUpdateRanges();a.addUpdateRange(0,n*a.itemSize);a.needsUpdate=true};if(n)kirim(BY.instanceMatrix,n);KK.forEach((K,j)=>{K.count=n2[j];if(n2[j])for(const a of[K.instanceMatrix,K.instanceColor,K.iA,K.iB,K.iC,K.iD])kirim(a,n2[j])})}
export const uji={get O(){return O},get AK(){return AK},get K(){return KK[0]},get KK(){return KK},get BY(){return BY}};
