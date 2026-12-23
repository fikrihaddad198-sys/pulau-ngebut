// Gunung salju: lift ke puncak, perosotan, dan manusia salju yang pecah kalau ditabrak.
import * as T from 'three';
import {mergeGeometries} from './../lib/BufferGeometryUtils.js';
import {RoundedBoxGeometry} from './../lib/RoundedBoxGeometry.js';
import * as W from './dunia.js';
const V=W.V,clamp=T.MathUtils.clamp,cat=(g,c)=>{if(g.index)g=g.toNonIndexed();const n=g.attributes.position.count,a=new Float32Array(n*3),k=new T.Color(c);for(let i=0;i<n;i++)a.set([k.r,k.g,k.b],i*3);g.setAttribute('color',new T.BufferAttribute(a,3));g.deleteAttribute('uv');return g};
const box=(a,b,c,x,y,z,k,q=.1)=>cat(new RoundedBoxGeometry(a,b,c,2,q).translate(x,y,z),k);
export const orang=[];let K,gd,A0,A1,td=0;export const lift={jalan:false,u:0,ulang:0};
export function siap(S){const D=W.D,G=D.gunung;
 const o=(r,y,c='#ffffff')=>cat(new T.SphereGeometry(r,16,12).translate(0,y,0),c),t=[];for(const[x,y,z,r]of[[.2,2.95,.52,.075],[-.2,2.95,.52,.075],[0,2.05,.76,.08],[0,1.7,.83,.08]])t.push(cat(new T.SphereGeometry(r,8,6).translate(x,y,z),'#1b2027'));
 const sg=mergeGeometries([o(1.05,.85),o(.78,1.98),o(.56,2.86),...t,cat(new T.ConeGeometry(.1,.55,8).rotateX(Math.PI/2).translate(0,2.8,.8),'#ff7a1f'),cat(new T.TorusGeometry(.52,.13,8,18).rotateX(Math.PI/2).translate(0,2.42,0),'#e2333b'),box(.24,.8,.12,.3,2.05,.72,'#e2333b',.04),cat(new T.CylinderGeometry(.62,.62,.08,18).translate(0,3.26,0),'#23303f'),cat(new T.CylinderGeometry(.38,.42,.55,18).translate(0,3.55,0),'#23303f'),cat(new T.CylinderGeometry(.43,.43,.12,18).translate(0,3.36,0),'#ffc21a'),...[1,-1].map(s=>cat(new T.CylinderGeometry(.045,.06,1.1,6).rotateZ(-s*1.05).translate(s*1.12,2.3,0),'#7a4a28'))]);
 K=new T.InstancedMesh(sg,new T.MeshLambertMaterial({vertexColors:true}),64);K.castShadow=true;K.frustumCulled=false;K.count=0;S.add(K);
 const hd=Math.atan2(-G.h[0],-G.h[1]);G.pin.forEach(([x,z])=>orang.push({x,z,r:hd,pin:1,t:0,s:1}));D.sj.forEach(([x,z],i)=>orang.push({x,z,r:i*2.4,t:0,s:.85+(i%4)*.12}));for(const q of orang)q.y=W.tanah(q.x,q.z)-.12;
 // lift
 const[x0,z0,x1,z1]=G.lift;A0=V(x0,W.tanah(x0,z0)+.25,z0);A1=V(x1,W.tanah(x1,z1)+.25,z1);const ry=Math.atan2(x1-x0,z1-z0),P=new T.MeshLambertMaterial({vertexColors:true});lift.ry=ry;
 gd=new T.Mesh(mergeGeometries([box(7,.4,9,0,-.2,0,'#e2333b'),box(6.4,.1,8.4,0,.03,0,'#ffc21a',.03),...[-1,1].flatMap(s=>[box(.25,1,9,s*3.4,.5,0,'#ffffff'),box(.25,5.6,.25,s*3.4,2.8,3.6,'#ffffff'),box(.25,5.6,.25,s*3.4,2.8,-3.6,'#ffffff')]),box(7.4,.35,9.2,0,5.7,0,'#e2333b'),box(.6,2.6,.6,0,7.1,0,'#5b6472')]),P);gd.castShadow=true;gd.position.copy(A0);gd.rotation.y=ry;S.add(gd);
 const st=(p,t)=>{const m=new T.Mesh(mergeGeometries([...[-1,1].map(s=>box(1,12,1,s*5.4,5,t*5.5,'#1f7fe0')),box(12,1.2,1.4,0,11,t*5.5,'#1f7fe0'),box(1.2,1.2,8,0,10.4,t*2,'#5b6472')]),P);m.position.copy(p);m.rotation.y=ry;m.castShadow=true;S.add(m);const c=Math.cos(ry),s=Math.sin(ry);for(const q of[-1,1])W.lingkar(p.x+q*5.4*c+t*5.5*s,p.z-q*5.4*s+t*5.5*c,.7,p.y+9)};st(A0,1);st(A1,1);
 const cv=document.createElement('canvas');cv.width=512;cv.height=128;const c=cv.getContext('2d');c.fillStyle='#1f7fe0';c.fillRect(0,0,512,128);c.fillStyle='#fff';c.font="76px 'Lilita One',sans-serif";c.textAlign='center';c.textBaseline='middle';c.fillText('LIFT NAIK',256,68);const tx=new T.CanvasTexture(cv);tx.colorSpace=T.SRGBColorSpace;const pl=new T.Mesh(new T.PlaneGeometry(9,2.25),new T.MeshBasicMaterial({map:tx}));pl.position.copy(A0).add(V(-Math.sin(ry)*4.7,8,-Math.cos(ry)*4.7));pl.rotation.y=ry+Math.PI;S.add(pl);
 const pt=[];for(let i=0;i<=16;i++)pt.push(jalur(i/16).add(V(0,8.3,0)));for(const q of[-3.4,3.4])S.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pt.map(p=>p.clone().add(V(q*Math.cos(ry),-2.6,-q*Math.sin(ry))))),40,.1,6),new T.MeshLambertMaterial({color:'#3a4048'})));
 // gundukan salju di pinggir puncak, supaya tidak jatuh
 {const g=mergeGeometries(G.pagar.map(([x,z],i)=>{const r=1.75+(i*7%5)*.1,y=W.tanah(x,z)+.25;W.lingkar(x,z,1.5,y+2.2);return cat(new T.IcosahedronGeometry(r,2).scale(1,.95,1).translate(x-G.c[0],y,z-G.c[1]),'#ffffff')}));const m=new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true}));m.position.set(G.c[0],0,G.c[1]);m.castShadow=m.receiveShadow=true;S.add(m)}
 // bendera puncak
 const[gx,gz]=G.c,y=W.tanah(gx,gz),b=new T.Mesh(mergeGeometries([cat(new T.CylinderGeometry(.12,.16,13,8).translate(0,6.5,0),'#f4f4f0'),cat(new T.ConeGeometry(1.6,4.6,3).rotateZ(-Math.PI/2).scale(1,1,.08).translate(2.3,11.4,0),'#ff3b5c')]),new T.MeshLambertMaterial({vertexColors:true}));b.position.set(gx+6,y,gz-10);S.add(b)}
const jalur=u=>A0.clone().lerp(A1,u).add(V(0,24*Math.sin(Math.PI*u)**.8,0));
// lift: mobil naik ke lantai lift lalu dibawa ke puncak. Kembalikan 'mulai' | 'sampai' | null
export function majuLift(dt,s){if(lift.jalan){lift.u=Math.min(1,lift.u+dt/9.5);const e=lift.u*lift.u*(3-2*lift.u),p=jalur(e);gd.position.copy(p);s.p.copy(p).add(V(0,.08,0));s.v.set(0,0,0);s.vy=0;s.udara=0;s.yaw=0;s.macet=0;s.lc=0;s.potT=s.pot=0;let a=lift.ry-s.arah;a=Math.atan2(Math.sin(a),Math.cos(a));s.arah+=a*(1-Math.exp(-dt*3));s.n.set(0,1,0);s.jenis='aspal';if(lift.u>=1){lift.jalan=false;lift.ulang=1.5;const G=W.D.gunung;s.taruh(p.x+Math.sin(lift.ry)*8,p.y+.6,p.z+Math.cos(lift.ry)*8,Math.atan2(G.awal[0]-p.x,G.awal[1]-p.z));return'sampai'}return null}
 if(lift.ulang>0){lift.ulang-=dt;if(lift.ulang<=0)lift.u=1e-6}else if(lift.u>0){lift.u=Math.max(0,1-(lift.tr=(lift.tr||0)+dt/3));gd.position.copy(jalur(lift.u));if(lift.u<=0){lift.u=0;lift.tr=0}}
 else{const d=Math.hypot(s.p.x-A0.x,s.p.z-A0.z);if(d>9)lift.siap=true;if(lift.siap!==false&&d<5.4&&Math.abs(s.p.y-A0.y)<3&&!s.loop&&!s.terbang){lift.jalan=true;lift.siap=false;return'mulai'}}return null}
export const lantai=(x,z)=>{if(lift.u>0&&!lift.jalan)return-99;const ax=x-A0.x,az=z-A0.z,c=Math.cos(lift.ry),s=Math.sin(lift.ry);return Math.abs(ax*c-az*s)<3.3&&Math.abs(ax*s+az*c)<4.6?A0.y+.08:-99};
// manusia salju
const m4=new T.Matrix4,q4=new T.Quaternion,UP=V(0,1,0);export function maju(dt,t,p,v){const kena=[];let ubah=false;for(const q of orang){if(q.t>0){if(t>q.t&&Math.hypot(q.x-p.x,q.z-p.z)>55){q.t=0;ubah=true}continue}const dx=q.x-p.x,dz=q.z-p.z;if(dx*dx+dz*dz<6.2&&Math.abs(q.y-p.y)<3.4&&v>2.5){q.t=t+(q.pin?25:40);kena.push(q);ubah=true}}
 td-=dt;if(td<0||ubah){td=.6;let i=0;for(const q of orang)if(!q.t&&i<64&&Math.hypot(q.x-p.x,q.z-p.z)<340)K.setMatrixAt(i++,m4.compose(V(q.x,q.y,q.z),q4.setFromAxisAngle(UP,q.r),V(q.s,q.s,q.s)));K.count=i;K.instanceMatrix.needsUpdate=true}return kena}
export const pinHabis=()=>orang.every(q=>!q.pin||q.t>0);
