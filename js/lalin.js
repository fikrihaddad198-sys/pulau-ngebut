// Lampu merah di persimpangan: tiang, lampu, zebra cross, dan gilirannya.
import * as T from 'three';
import {mergeGeometries} from './../lib/BufferGeometryUtils.js';
import * as W from './dunia.js';
const V=W.V,cat=(g,c)=>{if(g.index)g=g.toNonIndexed();const n=g.attributes.position.count,a=new Float32Array(n*3),k=new T.Color(c);for(let i=0;i<n;i++)a.set([k.r,k.g,k.b],i*3);g.setAttribute('color',new T.BufferAttribute(a,3));g.deleteAttribute('uv');return g};
export const lengan=[];const HIJAU=7,KUNING=1.6,JEDA=.8,SIKLUS=2*(HIJAU+KUNING+JEDA);let KT,KL,KZ,td=0,lama='';
const jln=(r,k,o,d)=>{const p=W.roads[r].p,n=p.length/3;let x=k,s=0;while(s<d&&x+o>=0&&x+o<n){s+=Math.hypot(p[(x+o)*3]-p[x*3],p[(x+o)*3+2]-p[x*3+2]);x+=o}return s>=d?x:-1};
// status: 0 merah, 1 kuning, 2 hijau
export const status=(l,t)=>{const u=(t+l.geser+(l.grup?SIKLUS/2:0))%SIKLUS;return u<HIJAU?2:u<HIJAU+KUNING?1:0};
export const sisaMerah=(l,t)=>{const u=(t+l.geser+(l.grup?SIKLUS/2:0))%SIKLUS;return SIKLUS-u};
export function siap(S){const X=W.simpang.filter(s=>!W.roads[s.a[0]].tol&&!W.roads[s.b[0]].tol).map(s=>({x:s.x,z:s.z,a:s.a,b:s.b}));
 // perempatan di dalam kota
 const K=W.roads.map((r,i)=>r.t==1?i:-1).filter(i=>i>=0);for(const i of K)for(const j of K)if(i<j){const p=W.roads[i].p,q=W.roads[j].p;let b=5,h=null;for(let a=0;a<p.length/3;a++)for(let c=0;c<q.length/3;c++){const d=Math.hypot(p[a*3]-q[c*3],p[a*3+2]-q[c*3+2]);if(d<b){b=d;h=[a,c]}}if(h&&!X.some(s=>Math.hypot(s.x-p[h[0]*3],s.z-p[h[0]*3+2])<18))X.push({x:p[h[0]*3],z:p[h[0]*3+2],a:[i,h[0]],b:[j,h[1]]})}
 const pakai=[];X.forEach((s,si)=>{if(pakai.some(q=>Math.hypot(q.x-s.x,q.z-s.z)<34))return;pakai.push(s);const R=Math.max(W.roads[s.a[0]].w,W.roads[s.b[0]].w)+3.4;for(const[g,[r,k]]of[[0,s.b],[1,s.a]])for(const o of[1,-1]){const e=jln(r,k,o,R+4),z=jln(r,k,o,R);if(e<0||z<0)continue;const p=W.roads[r].p,w=W.roads[r].w,x=p[e*3],y=p[e*3+1],zz=p[e*3+2],e2=Math.max(0,Math.min(p.length/3-1,e+o)),e1=e-o;let dx=p[e1*3]-p[e2*3],dz=p[e1*3+2]-p[e2*3+2];const l=Math.hypot(dx,dz);dx/=l;dz/=l;const mir=Math.atan2(p[e1*3+1]-p[e2*3+1],l);
  lengan.push({s:si,sx:s.x,sz:s.z,r,k:e,o:-o,grup:g,geser:(si*5.3)%SIKLUS,x,y,z:zz,dx,dz,w,mir,px:x+dz*(w+1.1),pz:zz-dx*(w+1.1),zx:p[z*3],zy:p[z*3+1],zz:p[z*3+2]})}});
 for(const l of lengan){l.py=Math.max(W.tanah(l.px,l.pz),l.y-.3)-.1;W.lingkar(l.px,l.pz,.22,l.py+6)}
 const tg=mergeGeometries([cat(new T.CylinderGeometry(.13,.17,6.6,10).translate(0,3.3,0),'#5b6472'),cat(new T.CylinderGeometry(.1,.1,3.3,8).rotateZ(Math.PI/2).translate(-1.6,6.3,0),'#5b6472'),cat(new T.BoxGeometry(1.05,2.9,.5).translate(-3.1,5.9,0),'#1b2027'),cat(new T.BoxGeometry(1.3,3.15,.12).translate(-3.1,5.9,.24),'#ffc21a'),cat(new T.BoxGeometry(.8,2.2,.42).translate(0,3.2,-.05),'#1b2027'),cat(new T.CylinderGeometry(.32,.4,.5,10).translate(0,.25,0),'#ffc21a')]);
 const N=40;KT=new T.InstancedMesh(tg,new T.MeshLambertMaterial({vertexColors:true}),N);KT.castShadow=true;KL=new T.InstancedMesh(new T.CircleGeometry(1,18).rotateY(Math.PI),new T.MeshBasicMaterial({color:'#fff'}),N*6);KL.setColorAt(0,new T.Color('#fff'));
 const cv=document.createElement('canvas');cv.width=512;cv.height=256;const c=cv.getContext('2d');c.fillStyle='#f6f6f2';for(let i=0;i<10;i++)c.fillRect(14+i*50,6,27,150);c.fillRect(256,212,250,26);const tx=new T.CanvasTexture(cv);tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=8;
 KZ=new T.InstancedMesh(new T.PlaneGeometry(1,1).rotateX(-Math.PI/2).rotateY(Math.PI),new T.MeshLambertMaterial({map:tx,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-5,polygonOffsetUnits:-5}),N);for(const m of[KT,KL,KZ]){m.count=0;m.frustumCulled=false;S.add(m)}KZ.receiveShadow=true}
const m4=new T.Matrix4,q4=new T.Quaternion,eu=new T.Euler,WM=['#ff2a1c','#ffb400','#1ee04a'].map(c=>new T.Color(c)),MT=['#3a0d0a','#3a2a06','#07300f'].map(c=>new T.Color(c));let dekat=[];
export function maju(dt,t,p){td-=dt;if(td<0){td=.5;dekat=[];const L=[];for(const l of lengan){const d=Math.hypot(l.x-p.x,l.z-p.z);if(d<330)L.push([d,l])}L.sort((a,b)=>a[0]-b[0]);dekat=L.slice(0,40).map(a=>a[1]);let i=0,j=0;for(const l of dekat){const ry=Math.atan2(l.dx,l.dz);KT.setMatrixAt(i,m4.makeRotationY(ry).setPosition(l.px,l.py,l.pz));
   for(const[ox,oy,r,s]of[[-3.1,5.9,.36,.86],[0,3.2,.27,.66]])for(let e=0;e<3;e++){const a=ox,b=-.29,x=l.px+a*l.dz+b*l.dx,z=l.pz-a*l.dx+b*l.dz;KL.setMatrixAt(j++,m4.compose(V(x,l.py+oy+(1-e)*s,z),q4.setFromEuler(eu.set(0,ry,0)),V(r,r,r)))}
   eu.set(-l.mir,ry,0,'YXZ');KZ.setMatrixAt(i,m4.compose(V((l.x+l.zx)/2,(l.y+l.zy)/2+.12,(l.z+l.zz)/2),q4.setFromEuler(eu),V(l.w*2-2,1,8)));eu.order='XYZ';i++}KT.count=KZ.count=i;KL.count=j;for(const m of[KT,KL,KZ])m.instanceMatrix.needsUpdate=true;lama=''}
 let kd='';for(const l of dekat)kd+=status(l,t);if(kd!=lama){lama=kd;let j=0;for(const l of dekat){const s=status(l,t);for(let q=0;q<2;q++)for(let e=0;e<3;e++)KL.setColorAt(j++,e==s?WM[e]:MT[e])}KL.instanceColor.needsUpdate=true}}
// lampu berikutnya di jalan yang sama, dilihat dari jauh. Kembalikan jarak dan apakah merah saat mobil sampai
export function depan(x,z,fx,fz,v,t){const j=W.jalanDekat(x,z,{maks:14});if(!j||j.d>j.w)return null;const c=j.dx*fx+j.dz*fz;if(Math.abs(c)<.6)return null;const o=c>0?1:-1,r=W.roads[j.r],n=r.p.length/3,sg=Math.sqrt(j.l||1);let b=1e9,h=null;for(const l of lengan){if(l.r!=j.r||l.o!=o)continue;let d=(l.k-j.k-j.t)*o;if(r.c&&d<0)d+=n-1;d*=sg;if(d>0&&d<b){b=d;h=l}}if(!h)return null;return{l:h,d:b,merah:status(h,t+b/Math.max(5,v))<2}}
// lampu yang sedang dihadapi mobil. a = jarak ke garis berhenti
export function hadap(x,z,fx,fz,R){let b=R,h=null;for(const l of dekat){const ax=l.x-x,az=l.z-z,a=ax*l.dx+az*l.dz,c=Math.abs(ax*l.dz-az*l.dx);if(a>-3&&a<b&&c<l.w+1&&fx*l.dx+fz*l.dz>.7){b=a;h=l}}return h&&{l:h,a:b}}
