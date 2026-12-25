// Pandangan dari dalam mobil: kap mesin, kokpit, dan depan. Termasuk setir, jarum, spion, wiper, dan tetes hujan di kaca.
// Kokpitnya punya panggung sendiri yang digambar sesudah pulau, jadi tidak ikut kabur waktu ngebut dan tidak menambah kerja lampu pulau.
import * as T from 'three';
import * as W from './dunia.js';
import {rakit} from './upgrade.js';
import {RoundedBoxGeometry} from './../lib/RoundedBoxGeometry.js';
import {mergeGeometries as gabungG} from './../lib/BufferGeometryUtils.js';
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),lerp=T.MathUtils.lerp,clamp=T.MathUtils.clamp,HP=Math.PI/2;
export const LAPIS=3;
export const NAMA=['Kamera belakang','Kap mesin','Kokpit','Kamera depan'];
// mata: x + = kiri. Pengemudi duduk di kanan
const KS=new T.Scene,kc=new T.PerspectiveCamera(60,2,.04,9);let aktif=0,G=null,spG=null,K=null,hemi,sun,siapp=false,jen='';
export const pandang=()=>aktif;
const lam=(c,o={})=>new T.MeshLambertMaterial({color:c,...o});let B=null;
const bahan=()=>B||={gl:lam('#3d4654'),at:lam('#59636f'),pl:lam('#161a20'),ab:lam('#8a95a3'),kr:new T.MeshStandardMaterial({color:'#dfe5ec',roughness:.2,metalness:.95}),ak:lam('#e2262e'),kap:new T.MeshStandardMaterial({color:'#e2262e',roughness:.28,metalness:.35}),st:lam('#eef1f5'),lg:lam('#c8303a'),ln:lam('#ffffff',{vertexColors:true}),ly:new T.MeshBasicMaterial({color:'#4fc3ff'}),kc:new T.MeshBasicMaterial({color:'#ffffff'})};
// permukaan yang ditarik sepanjang lebar mobil: prof = potongan [z,y], f(u) = pergeseran [dz,dy] di u = -1..1
function sapu(prof,x0,x1,nx,f=()=>[0,0]){const P=[],I=[],n=prof.length;for(let i=0;i<=nx;i++){const u=i/nx*2-1,x=lerp(x0,x1,i/nx),[a,b]=f(u);for(const[z,y]of prof)P.push(x,y+b,z+a)}for(let i=0;i<nx;i++)for(let j=0;j<n-1;j++){const a=i*n+j,b=a+1,c=a+n,d=c+1;I.push(a,b,c,b,d,c)}const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(P.length/3*2),2));g.setIndex(I);g.computeVertexNormals();return g}
const kanvas=(w,h,f,o={})=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return Object.assign(t,o)};
// muka jam: kiri putaran mesin, kanan kecepatan
let mukaT=null;const muka=()=>mukaT||=kanvas(512,224,(c,w,h)=>{c.fillStyle='#07090d';c.fillRect(0,0,w,h);const jam=(x,y,r,n,lb,mr,ju)=>{const g=c.createRadialGradient(x,y,r*.2,x,y,r);g.addColorStop(0,'#1a2230');g.addColorStop(1,'#0a0e15');c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,7);c.fill();c.lineWidth=3;c.strokeStyle='#8d99a8';c.stroke();for(let i=0;i<=n*2;i++){const a=(135+270*i/(n*2))*Math.PI/180,b=i%2==0,u=i/(n*2);c.strokeStyle=u>=mr?'#ff3b30':'#fff';c.lineWidth=b?5:2.5;c.beginPath();c.moveTo(x+Math.cos(a)*r*(b?.80:.86),y+Math.sin(a)*r*(b?.80:.86));c.lineTo(x+Math.cos(a)*r*.94,y+Math.sin(a)*r*.94);c.stroke();if(b){c.fillStyle=u>=mr?'#ff6a5f':'#fff';c.font=`700 ${n>7?17:22}px 'Baloo 2','Trebuchet MS',sans-serif`;c.textAlign='center';c.textBaseline='middle';c.fillText(lb(i/2),x+Math.cos(a)*r*.62,y+Math.sin(a)*r*.62)}}c.fillStyle='#9fb0c4';c.font="600 15px 'Baloo 2','Trebuchet MS',sans-serif";c.fillText(ju,x,y+r*.42)};jam(116,112,100,8,i=>i,.82,'x1000');jam(396,112,100,9,i=>i*40,.95,'km/jam')});
let ggT=null,ggC=null,ggN='';const gigi=n=>{if(!ggT){const c=document.createElement('canvas');c.width=c.height=64;ggC=c.getContext('2d');ggT=new T.CanvasTexture(c);ggT.colorSpace=T.SRGBColorSpace}if(n===ggN)return ggT;ggN=n;const c=ggC;c.fillStyle='#07090d';c.fillRect(0,0,64,64);c.fillStyle='#ffc21a';c.font="800 58px 'Baloo 2','Trebuchet MS',sans-serif";c.textAlign='center';c.textBaseline='middle';c.fillText(n,32,37);ggT.needsUpdate=true;return ggT};
const jarumG=()=>new T.BoxGeometry(.0042,.040,.002).translate(0,.016,0);
// deretan lampu tanda ganti gigi
const lampuM=()=>new T.ShaderMaterial({uniforms:{n:{value:0}},vertexShader:'attribute float i;varying float q;void main(){q=i;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform float n;varying float q;void main(){vec3 c=q<3.5?vec3(.15,.95,.35):q<6.5?vec3(1.,.75,.1):vec3(1.,.15,.12);gl_FragColor=vec4(c*(q<n?1.:.13),1.);}'});
function bikinKokpit(j,warna){const b=bahan(),R=rakit(),g=new T.Group,tk=j=='truk',bk=j=='buka';b.ak.color.set(warna);b.kap.color.set(warna);const mel=u=>[-.30*u*u,-.012*u*u];
 // papan depan
 const yd=tk?-.30:-.235;R.tambah(b.gl,sapu([[1.34,yd-.10],[1.27,yd-.03],[1.1,yd],[.86,yd+.004],[.76,yd-.012]],1.02,-1.02,22,mel));R.tambah(b.at,sapu([[.76,yd-.012],[.735,yd-.04],[.73,yd-.11],[.70,yd-.17],[.62,yd-.24],[.60,yd-.5]],1.02,-1.02,22,mel));
 R.tambah(b.ak,sapu([[.728,yd-.062],[.722,yd-.075],[.722,yd-.088]],1.0,-1.0,22,mel));
 // tudung jarum dan muka jamnya
 const zc=tk?.70:.665,yc=yd-.018;R.kotak(b.pl,.335,.022,.16,[0,yc+.062,zc+.055],{q:.01,rx:-.10});for(const s of[-1,1])R.kotak(b.pl,.02,.105,.13,[s*.162,yc+.012,zc+.06],{q:.008});
 // layar tengah, kisi angin, dan tombol
 R.kotak(b.pl,.25,.135,.03,[.43,yd-.035,.70],{q:.012,ry:-.16,rx:-.12});for(const x of[.43,-.62,.86]){for(let i=0;i<4;i++)R.kotak(b.ab,.15,.007,.02,[x,yd-(x==.43?.125:.05)-i*.013,x==.86?.52:x==.43?.688:.62],{q:.002,ry:-x*.35})}
 for(let i=0;i<4;i++)R.tabung(i%2?b.ab:b.kr,.016,.016,.02,[.35+i*.055,yd-.205,.655],{rx:HP,n:12});
 // pintu
 for(const s of[-1,1]){R.kotak(b.at,.12,.5,1.5,[s*.93,yd-.27,.28],{q:.05});R.kotak(b.ak,.125,.03,1.5,[s*.925,yd-.045,.28],{q:.012})}
 // tiang kaca dan atap
 if(!bk){for(const s of[-1,1]){const P=tk?[[s*1.01,yd-.2,1.08],[s*1.0,yd-.02,1.02],[s*.98,.22,.92],[s*.95,.52,.80]]:[[s*1.06,yd-.16,1.17],[s*.98,yd-.02,1.06],[s*.80,.12,.82],[s*.58,.42,.48]];R.pipa(b.at,P,tk?.055:.042,14)}
  R.tambah(b.gl,sapu(tk?[[.90,.345],[.80,.325],[.5,.36],[0,.38]]:[[.66,.300],[.60,.282],[.45,.305],[.1,.33]],-.95,.95,12,u=>[-.12*u*u,.0]));for(const s of[-1,1])R.kotak(b.at,.40,.012,.15,[s*.34,tk?.312:.274,tk?.72:.535],{q:.005,rx:.20})}
 else{for(const s of[-1,1])R.pipa(b.kr,[[s*.98,yd-.14,1.10],[s*.94,yd-.02,1.02],[s*.86,.03,.90],[s*.72,.20,.72]],.022,12);R.pipa(b.kr,[[-.72,.20,.72],[-.36,.232,.79],[0,.24,.81],[.36,.232,.79],[.72,.20,.72]],.022,20)}
 // kap mesin di depan kaca, warnanya ikut mobil
 if(!tk)R.tambah(b.kap,sapu([[2.95,-.60],[2.78,-.475],[2.35,-.395],[1.85,-.345],[1.4,-.325],[1.28,-.36]],.98,-.98,26,u=>{const w=Math.abs(u);return[-.42*u*u,-.10*Math.pow(w,3)+.030*Math.exp(-Math.pow((w-.46)/.13,2))]}));
 // wiper di pangkal kaca
 const wp=[];for(const x of[-.42,.30]){const q=new T.Group,e=new T.Mesh(new RoundedBoxGeometry(.012,.56,.012,1,.005).translate(0,.28,0),b.pl);q.add(e);q.position.set(x,yd-.026,1.17);q.rotation.x=-.62;q.rotation.z=0;const r=new T.Group;r.add(q);e.rotation.z=1.45;g.add(r);wp.push(e)}
 // setir
 const S=new T.Group,D=rakit(),rs=tk?.235:.172;D.cincin(b.pl,rs,tk?.0165:.0185,[0,0,0],{n:40,k:10});for(const a of tk?[0,2.094,4.189]:[HP,-HP,Math.PI])D.kotak(b.ab,.030,rs*.92,.012,[Math.sin(a)*rs*.5,Math.cos(a)*rs*.5,.012],{q:.004,rz:-a});D.tabung(b.gl,.052,.058,.03,[0,0,.006],{rx:HP,n:24});D.tabung(b.ak,.026,.026,.012,[0,0,-.012],{rx:HP,n:18});D.kotak(b.ak,.034,.040,.040,[0,rs,0],{q:.012});
 // sarung tangan
 for(const s of[-1,1]){const a=s*1.32,x=Math.sin(a)*rs,y=Math.cos(a)*rs;D.bola(b.st,.030,.046,.034,[x*1.02,y,-.012]);D.bola(b.lg,.014,.030,.014,[x*.86,y+.022,-.030],{rz:s*.5});for(let i=0;i<4;i++)D.bola(b.st,.030,.0105,.014,[x*1.0,y+.030-i*.020,.018])}
 D.jadi(S);S.position.set(0,tk?-.345:-.262,tk?.50:.505);const sd=new T.Group;sd.add(S);const P=new T.Group;P.position.copy(S.position);S.position.set(0,0,0);P.rotation.x=tk?.62:.30;P.add(sd);g.add(P);
 // lengan
 const LG=function(){const a=new T.CylinderGeometry(.030,.056,1,12,1).translate(0,-.5,0).rotateX(-HP),c=new T.CylinderGeometry(.0335,.0345,.05,12,1).translate(0,-.028,0).rotateX(-HP),k=(q,w)=>{const o=new T.Color(w),n=q.attributes.position.count,f=new Float32Array(n*3);for(let i=0;i<n;i++)f.set([o.r,o.g,o.b],i*3);q.setAttribute('color',new T.BufferAttribute(f,3));return q};return gabungG([k(a,'#31508f'),k(c,'#f2f4f7')])}(),lg=[-1,1].map(s=>{const e=new T.Mesh(LG,b.ln);g.add(e);return{e,s,h:V(Math.sin(s*1.32)*rs*1.04,Math.cos(s*1.32)*rs-.02,-.03),b:V(s*.40,-.60,.06)}});
 // muka jam, jarum, gigi, dan lampu
 const mj=new T.Mesh(new T.PlaneGeometry(.29,.127).rotateY(Math.PI),new T.MeshBasicMaterial({map:muka()}));mj.position.set(0,yc,zc+.05);mj.rotation.x=.16;g.add(mj);const jr=[];for(const x of[.0795,-.0791]){const q=new T.Group,e=new T.Mesh(jarumG(),new T.MeshBasicMaterial({color:'#ff5a1f'}));q.position.set(x,0,-.004);q.add(e);mj.add(q);jr.push(e)}const gg=new T.Mesh(new T.PlaneGeometry(.030,.030).rotateY(Math.PI),new T.MeshBasicMaterial({map:gigi('1')}));gg.position.set(0,.008,-.003);mj.add(gg);
 const lp=new T.Mesh(function(){const L=[],n=8,p=[],ix=[];for(let i=0;i<n;i++){const x=.056-i*.016,a=p.length/3;p.push(x,.0,0,x-.0115,0,0,x-.0115,.009,0,x,.009,0);L.push(i,i,i,i);ix.push(a,a+1,a+2,a,a+2,a+3)}const q=new T.BufferGeometry;q.setAttribute('position',new T.Float32BufferAttribute(p,3));q.setAttribute('i',new T.Float32BufferAttribute(L,1));q.setIndex(ix);return q}(),lampuM());lp.position.set(0,yc+.054,zc-.029);g.add(lp);
 R.jadi(g);const ly=new T.Mesh(new T.PlaneGeometry(.215,.105).rotateY(Math.PI),new T.MeshBasicMaterial({map:layarT()}));ly.position.set(.432,yd-.034,.682);ly.rotation.set(.12,-.16,0);g.add(ly);
 g.traverse(e=>{e.castShadow=e.receiveShadow=false});KS.add(g);return{g,sd,lg,jr,gg,lp,wp,yd,tk,bk}}
let lyT=null;const layarT=()=>lyT||=kanvas(256,128,(c,w,h)=>{const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#123a63');g.addColorStop(1,'#0a1d33');c.fillStyle=g;c.fillRect(0,0,w,h);c.fillStyle='#1f7a4c';c.fillRect(0,0,150,h);c.strokeStyle='#e8eef5';c.lineWidth=14;c.lineCap='round';c.beginPath();c.moveTo(40,140);c.quadraticCurveTo(50,70,90,60);c.quadraticCurveTo(130,50,120,-10);c.stroke();c.strokeStyle='#ff8a1f';c.lineWidth=6;c.stroke();c.fillStyle='#ffc21a';c.beginPath();c.moveTo(66,64);c.lineTo(54,92);c.lineTo(66,85);c.lineTo(78,92);c.fill();c.fillStyle='#fff';c.font="700 24px 'Baloo 2','Trebuchet MS',sans-serif";c.fillText('PULAU',168,46);c.fillStyle='#ffc21a';c.fillText('NGEBUT',160,76);c.fillStyle='#38d06a';c.fillRect(164,94,70,10)});
// ---------- spion ----------
let rt=null,sm,sc,spN=0,spOn=true;export const spion=b=>{spOn=b;if(spG)spG.visible=b};
function bikinSpion(){const b=bahan(),R=rakit();spG=new T.Group;R.kotak(b.pl,.262,.092,.03,[0,0,.012],{q:.014});R.jadi(spG);sm=new T.ShaderMaterial({uniforms:{m:{value:null}},toneMapped:false,vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform sampler2D m;varying vec2 u;void main(){vec2 d=abs(u-.5)*2.;float r=length(max(d-vec2(.90,.72),0.)/vec2(.10,.28));if(r>1.)discard;gl_FragColor=vec4(texture2D(m,vec2(1.-u.x,u.y)).rgb*.96+.012,1.);}'});const e=new T.Mesh(new T.PlaneGeometry(.246,.076).rotateY(Math.PI),sm);e.position.z=-.0045;spG.add(e);sc=new T.PerspectiveCamera(15.5,3.24,.25,190);KS.add(spG)}
const mkB=V(),mkA=V(),mkU=V();
// pulau di belakang mobil digambar kecil-kecilan, tidak tiap bingkai
let spR=true;export function gambarSpion(R,S,mob,g){spR=g>=0;if(!aktif||!spOn||!spR)return;if(spN++%(g<1?4:g<2?3:2))return;const px=g<1?192:288,py=Math.round(px/3.24);if(!rt||rt.width!=px){rt?.dispose();rt=new T.WebGLRenderTarget(px,py,{depthBuffer:true,generateMipmaps:false});rt.texture.colorSpace=T.SRGBColorSpace;/* warnanya diolah sama persis dengan layar, jadi tidak ada bahan yang perlu disusun ulang */rt.isXRRenderTarget=true;sm.uniforms.m.value=rt.texture}
 const u=mob.userData;mob.updateMatrixWorld();mkA.set(0,0,-1).transformDirection(mob.matrixWorld);mkU.set(0,1,0).transformDirection(mob.matrixWorld);mkB.set(0,Math.min(u.atap||1.2,2.6)+.12,(u.belakang||-2)+.35);mob.localToWorld(mkB);sc.position.copy(mkB);sc.up.copy(mkU).lerp(ATAS,.5).normalize();mkA.y-=.045;sc.lookAt(mkB.add(mkA));sc.updateMatrixWorld();
 const a=R.shadowMap.autoUpdate,w=S.matrixWorldAutoUpdate,l=R.autoClear,v=mob.visible;R.shadowMap.autoUpdate=false;S.matrixWorldAutoUpdate=false;R.autoClear=true;mob.visible=false;R.getClearColor(wrn);const al=R.getClearAlpha();R.setClearColor(S.fog?S.fog.color:'#bcd9ee',1);R.setRenderTarget(rt);R.render(S,sc);R.setRenderTarget(null);R.setClearColor(wrn,al);mob.visible=v;R.shadowMap.autoUpdate=a;S.matrixWorldAutoUpdate=w;R.autoClear=l}
const ATAS=V(0,1,0),wrn=new T.Color;
// ---------- tetes hujan di kaca ----------
const NT=64;let tT,tQ;const mT=new T.Matrix4,qT=new T.Quaternion,sT=V(),pT=V();
function bikinTetes(){tT=new T.InstancedMesh(new T.CircleGeometry(1,7).rotateY(Math.PI),new T.MeshBasicMaterial({color:'#dcebf7',transparent:true,opacity:.34,depthWrite:false}),NT);tT.frustumCulled=false;tT.count=0;tT.renderOrder=5;tQ=[...Array(NT)].map(()=>({t:0,x:0,y:0,r:0}));KS.add(tT)}
let wpS=0,wpA=0;const zK=(y,tk)=>tk?1.0-(y+.3)*.18:1.14-(y+.217)*.71;
function hujan(dt,k,v,atap){const on=k>.12&&aktif==2&&atap;wpS=on?wpS+dt*(3.1+2*k):wpA>.02?wpS+dt*3.1:0;const wA=on||wpA>.02?.5-.5*Math.cos(wpS):0;wpA=wA;if(K)for(const e of K.wp){e.rotation.z=1.45-1.55*wA}
 if(!on&&!tT.count)return;const n=on?Math.min(NT,Math.round(NT*Math.min(1,k*1.25))):0,sd=1.45-1.55*wA;let c=0;for(let i=0;i<NT;i++){const q=tQ[i];q.t-=dt;if(q.t<=0){if(i>=n)continue;q.t=.35+Math.random()*1.3;q.x=(Math.random()*2-1)*.82;q.y=-.18+Math.random()*.44;q.r=.004+Math.random()*.0065}q.y+=dt*(v*.012-.05);q.x+=dt*q.x*v*.012;/* disapu wiper */for(const w of[-.42,.30]){const dx=q.x-w,dy=q.y+.2,d=Math.hypot(dx,dy),a=Math.atan2(-dx,dy);if(d<.56&&d>.08&&Math.abs(a-sd)<.10)q.t=0}if(q.t<=0||q.y>.3)continue;pT.set(q.x,q.y,zK(q.y,K?.tk));tT.setMatrixAt(c++,mT.compose(pT,qT,sT.set(q.r,q.r*(1.1+v*.012),1)))}tT.count=c;tT.instanceMatrix.needsUpdate=true}
// ---------- pasang ----------
let mtr=null;export function siap(S){mtr=S.children.find(o=>o.isDirectionalLight);/* pohon rinci tidak perlu ada di spion: dipindah ke lapisan yang cuma dilihat kamera utama */for(const o of S.children)if(o.isInstancedMesh){const g=o.geometry;if((g.index?g.index.count:g.attributes.position.count)/3>1e3)o.layers.set(LAPIS)}hemi=new T.HemisphereLight('#dcebff','#9aa3ad',1.7);sun=new T.DirectionalLight('#fff4dd',2.2);KS.add(hemi,sun,sun.target);KS.environment=S.environment;KS.environmentIntensity=.55;bikinSpion();bikinTetes();siapp=true}
export const jenis=D=>D.motor?'motor':D.kotak?'truk':D.buka||D.rod||D.formula?'buka':'mobil';
let wK='';export function mobil(D,warna){if(!siapp)return;const j=jenis(D);if(j=='motor'){if(K){K.g.visible=false}jen=j;return}if(j!=jen||!K){if(K){K.g.removeFromParent();K.g.traverse(e=>{if(e.isMesh&&!e.isInstancedMesh)e.geometry.dispose()})}K=bikinKokpit(j,warna);wK=warna;jen=j}else if(wK!=warna){bahan().ak.color.set(warna);bahan().kap.color.set(warna);wK=warna}K.g.visible=aktif==2}
export function atur(n){aktif=n;if(K)K.g.visible=n==2&&jen!='motor'}
// letak mata di tempat mobil: [x,y,z] terhadap mobil
const MATA_M={bebek:[0,1.43,-.16],matik:[0,1.46,-.12],mosport:[0,1.30,.05],moge:[0,1.40,-.22]};
export function mata(u,n){const D=u.D,p=u.pj||2.3,y0=u.yb||0;if(D.motor){const m=MATA_M[D.motor];return n==3?[0,.72,p+.12]:n==1?[0,m[1]-.16,m[2]+.34]:m}if(D.kotak)return n==3?[0,.95,p+.15]:n==1?[0,Math.min(u.atap,2.7)-.42,p+.02]:[-.42,Math.min(u.atap,2.75)-.62,p-1.05];if(D.rangka)return D.rangka=='gokart'?[[0,1.16,.02],[0,.86,.66],[0,1.16,.02],[0,.42,p+.1]][n]||[0,1.16,.02]:[[0,1.02,.02],[0,1.24,-.1],[0,1.02,.02],[0,.42,p+.1]][n]||[0,1.02,.02];const f=D.f;if(n==3)return[0,f(0,.42,2.3)[1]+y0,p+.10];if(n==1){const q=f(0,1.0,1.22);return[0,Math.max(q[1],f(0,.78,1.9)[1]+.2)+.16+y0,q[2]]}const e=f(-.28,1.0,.12);return[-.28,e[1]+y0,e[2]]}
const sB=V(),qI=new T.Quaternion;let gy=0,gx=0,gz=0,ht=0;
// tiap bingkai, sesudah kamera utama dipasang
// kepala menoleh waktu layar digeser
let lrY=0,lrP=0;export const lirik=(y,p)=>{lrY=y;lrP=p};
export function langkah(dt,o){if(!siapp||!aktif)return;const{s,v,malam,hujan:h,rpm,SW,SH,U}=o,kk=K&&aktif==2&&jen!='motor';kc.aspect=SW/SH;kc.fov=60;kc.updateProjectionMatrix();
 // kepala terdorong waktu gas, rem, dan belok; mesin besar bikin kabin bergetar
 gx=lerp(gx,clamp(s.yaw*v*.00075,-.022,.022),1-Math.exp(-dt*6));gz=lerp(gz,clamp(-(s.gasA||0)*.0011,-.014,.026),1-Math.exp(-dt*7));gy=lerp(gy,clamp((s.per||0)*.035,-.02,.02),1-Math.exp(-dt*20));ht+=dt;const gt=(.00035+.0011*rpm*rpm)*(s.kuat?1.5:1);kc.position.set(gx+Math.sin(ht*97)*gt,gy+Math.sin(ht*83+1)*gt,gz);kc.up.set(0,1,0);{const x=gx*.4-gx,y=-.075-gy-Math.sin(lrP*.8)*1.6,z=1.6-gz;kc.lookAt(gx+x*Math.cos(lrY)+z*Math.sin(lrY),gy+y,gz+z*Math.cos(lrY)-x*Math.sin(lrY))}
 // letak spion: sebelah kiri panel posisi, sama di semua ukuran layar
 const hh=Math.tan(kc.fov*Math.PI/360),z=.66,ux=Math.min(152,SW/U/2-284),yy=(.5*SH/U-(o.spY||78))/(.5*SH/U)*hh*z,xx=ux/(.5*SW/U)*hh*kc.aspect*z;spG.position.set(xx+gx*.4,yy-.075*z/1.6,z);spG.rotation.set(-.08,.10,0);spG.scale.setScalar(SW/U>1e3?1:.985);spG.visible=spOn&&spR;
 // cahaya: arah matahari ikut arah mobil
 const n=clamp(malam,0,1);hemi.intensity=lerp(1.75,.46,n)*(1-.25*h);sun.intensity=lerp(2.3,.12,n)*(1-.55*h);KS.environmentIntensity=lerp(.6,.12,n);if(mtr)sB.copy(mtr.position).sub(mtr.target.position).normalize();else sB.copy(ATAS);sB.applyQuaternion(qI.copy(o.q).invert());sun.position.copy(sB).multiplyScalar(4);
 if(kk){const a=clamp((s.sv||0),-1.4,1.4)*(K.tk?1.9:1.4);K.sd.rotation.z=lerp(K.sd.rotation.z,a,1-Math.exp(-dt*16));K.g.updateMatrixWorld(true);for(const l of K.lg){pT.copy(l.h);K.sd.children[0].localToWorld(pT);sB.copy(l.b).sub(pT);const d=sB.length();l.e.position.copy(pT);l.e.scale.set(1,1,d);l.e.quaternion.setFromUnitVectors(ZM,sB.normalize())}
  const jr=(e,u)=>{e.rotation.z=(135-270*clamp(u,0,1))*Math.PI/180*-1};jr(K.jr[0],(.8+rpm*6.9)/8);jr(K.jr[1],v*3.6/360);const g=s.mundurkah?'R':String(s.gigi);if(g!==ggN)gigi(g);K.lp.material.uniforms.n.value=rpm<.5?0:rpm>.93?(Math.floor(ht*14)%2?8:0):(rpm-.5)/.43*8.2}
 hujan(dt,h,v,kk&&!K.bk)}
const ZM=V(0,0,1);
export function gambar(R){if(!aktif||!siapp)return;const a=R.autoClear,w=R.shadowMap.autoUpdate;R.autoClear=false;R.shadowMap.autoUpdate=false;R.clearDepth();R.render(KS,kc);R.autoClear=a;R.shadowMap.autoUpdate=w}
// mobilnya disembunyikan kalau dilihat dari dalam, tapi tidak untuk motor dan kap mesin
export function tampak(mob,dalam){const u=mob.userData,sb=dalam&&(aktif==3||aktif==2&&jen!='motor');if(u.sbn===sb)return;u.sbn=sb;u.badan.visible=!sb;for(const w of u.rd)w.q.visible=!sb;if(u.rm)u.rm.visible=!sb}
export const uji={KS,kc,MATA:MATA_M,get K(){return K},get spG(){return spG},get rt(){return rt}};
