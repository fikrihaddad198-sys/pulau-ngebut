// Batas laut, pelampung, dan peti harta di dua pulau kecil.
import * as T from 'three';
import {mergeGeometries} from './../lib/BufferGeometryUtils.js';
import {RoundedBoxGeometry} from './../lib/RoundedBoxGeometry.js';
import * as W from './dunia.js';
let L,nx,nz,x0,z0;export const BATAS=138,peti=[];
const buka=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)),lerp=T.MathUtils.lerp,clamp=T.MathUtils.clamp;
// jarak (meter) dari daratan terdekat
export function jarak(x,z){const ex=Math.max(0,x0-x,x-x0-(nx-1)*32),ez=Math.max(0,z0-z,z-z0-(nz-1)*32),u=clamp((x-x0)/32,0,nx-1.001),v=clamp((z-z0)/32,0,nz-1.001),i=u|0,j=v|0,f=u-i,g=v-j,q=j*nx+i;return 2*lerp(lerp(L[q],L[q+1],f),lerp(L[q+nx],L[q+nx+1],f),g)+Math.hypot(ex,ez)}
export function arahKeluar(x,z){const a=jarak(x+24,z)-jarak(x-24,z),b=jarak(x,z+24)-jarak(x,z-24),l=Math.hypot(a,b)||1;return[a/l,b/l]}
export const diPulau=(x,z)=>W.D.pulau.some(p=>Math.hypot(p[0]-x,p[1]-z)<p[2]*1.6);
const cat=(g,c)=>{if(g.index)g=g.toNonIndexed();const n=g.attributes.position.count,a=new Float32Array(n*3),k=new T.Color(c);for(let i=0;i<n;i++)a.set([k.r,k.g,k.b],i*3);g.setAttribute('color',new T.BufferAttribute(a,3));g.deleteAttribute('uv');return g};
let K;export function siap(S){const D=W.D;({x0,z0}=D);nx=D.lx;nz=D.lz;L=buka(D.L);
 const o='#ff5a1f',w='#ffffff',g=mergeGeometries([cat(new T.CylinderGeometry(1,1.15,.9,14).translate(0,.2,0),o),cat(new T.CylinderGeometry(.62,.98,.7,14).translate(0,1,0),w),cat(new T.CylinderGeometry(.3,.6,.8,14).translate(0,1.75,0),o),cat(new T.SphereGeometry(.34,12,8).translate(0,2.35,0),'#ffd21f')]);
 K=new T.InstancedMesh(g,new T.MeshLambertMaterial({vertexColors:true}),90);K.frustumCulled=false;K.count=0;K.userData.hidup=1;S.add(K);
 const kayu=new T.MeshLambertMaterial({color:'#9a5a2a'}),emas=new T.MeshStandardMaterial({color:'#ffc21a',metalness:.5,roughness:.3,emissive:'#ff9d00',emissiveIntensity:.35}),B=(P,a,b,c,x,y,z,m)=>{const e=new T.Mesh(new RoundedBoxGeometry(a,b,c,2,.08),m);e.position.set(x,y,z);e.castShadow=true;P.add(e)};
 for(const[x,z]of[...D.pulau,[D.gunung.c[0],D.gunung.c[1]+2]]){const G=new T.Group,t=new T.Group;B(G,3.2,1.5,2.1,0,.75,0,kayu);for(const s of[-1.05,1.05])B(G,.3,1.56,2.2,s,.75,0,emas);B(G,3.28,.22,2.2,0,1.4,0,emas);const isi=new T.Mesh(new T.SphereGeometry(1,16,10),emas);isi.scale.set(1.35,.55,.85);isi.position.y=1.42;G.add(isi);t.position.set(0,1.5,-1.05);B(t,3.2,.75,2.1,0,.38,1.05,kayu);for(const s of[-1.05,1.05])B(t,.3,.82,2.2,s,.38,1.05,emas);B(t,.55,.6,.2,0,.1,2.15,emas);G.add(t);const y=W.tanah(x,z);G.position.set(x,y-.1,z);
  const tg=new T.Mesh(new T.CylinderGeometry(.1,.1,9,8).translate(0,4.5,0),new T.MeshLambertMaterial({color:'#f4f4f0'}));tg.position.set(2.6,0,-1.6);G.add(tg);const bd=new T.Mesh(new T.PlaneGeometry(3.2,1.9,8,1).translate(1.6,0,0),new T.MeshLambertMaterial({color:'#ff3b5c',side:T.DoubleSide}));bd.position.set(2.6,8,-1.6);G.add(bd);S.add(G);W.lingkar(x,z,1.9);peti.push({x,z,y,t,bd,G,buka:0,siap:0})}}
let td=0;const m4=new T.Matrix4;
// mengembalikan peti yang baru dicapai
export function maju(dt,t,p){let hasil=null;td-=dt;if(td<0){td=.4;let n=0;const P=W.D.pel;if(!W.adaLintasan()&&W.tanah(p.x,p.z)<30)for(let i=0;i<P.length&&n<90;i+=2)if(Math.hypot(P[i]-p.x,P[i+1]-p.z)<620)K.setMatrixAt(n++,m4.makeTranslation(P[i],-.05,P[i+1]));K.count=n;K.instanceMatrix.needsUpdate=true}K.position.y=Math.sin(t*1.7)*.14;
 for(const q of peti){const d=Math.hypot(q.x-p.x,q.z-p.z);q.G.visible=d<420;if(d>300)continue;const b=d<9&&p.y-q.y<4;q.buka+=((b?1:0)-q.buka)*(1-Math.exp(-dt*6));q.t.rotation.x=-1.9*q.buka;const a=q.bd.geometry.attributes.position;for(let i=0;i<a.count;i++)a.setZ(i,Math.sin(t*5+a.getX(i)*2)*.09*a.getX(i));a.needsUpdate=true;if(b&&t>q.siap){q.siap=t+240;hasil=q}else if(b)q.siap=Math.max(q.siap,t+60)}return hasil}
