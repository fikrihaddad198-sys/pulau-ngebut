// Jalan bertingkat: jalan layang (jb), jalan di bawah permukaan (bw), dan terowongan (tw).
// Titiknya sudah ada di data jalan. Di sini cuma digambar, dikasih pagar, dan didaftarkan sebagai permukaan yang bisa diinjak.
import * as T from 'three';
import {mergeGeometries} from './../lib/BufferGeometryUtils.js';
import * as W from './dunia.js';
import * as RL from './rel.js';
import * as CH from './cahaya.js';
const clamp=T.MathUtils.clamp,lerp=T.MathUtils.lerp,K3=c=>{const k=new T.Color(c);return[k.r,k.g,k.b]};
const BT=K3('#f0e6d6'),BT2=K3('#cbbfae'),BT3=K3('#a3988a'),PT=K3('#f2f4f6'),KU=K3('#ffb400'),HT=K3('#2a2e36');
// kumpulan segi empat berwarna, jadi satu benda per tempat
class Bahan{constructor(){this.p=[];this.c=[]}q(a,b,c,d,k){for(const v of[a,b,c,b,d,c]){this.p.push(v[0],v[1],v[2]);this.c.push(k[0],k[1],k[2])}}
 jadi(S,mat,x,z,d){if(!this.p.length)return null;const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(this.p,3));g.setAttribute('color',new T.Float32BufferAttribute(this.c,3));g.computeVertexNormals();const m=new T.Mesh(g,mat);m.receiveShadow=true;S.add(m);W.inst.push({o:m,x,z,d});return m}}
// titik di pinggir jalan: k = simpul, o = geser ke samping
function garis(r){const p=r.p,n=p.length/3,N=[];for(let i=0;i<n;i++){const a=Math.max(0,i-1),b=Math.min(n-1,i+1);let dx=p[b*3]-p[a*3],dz=p[b*3+2]-p[a*3+2];const l=Math.hypot(dx,dz)||1;N.push([-dz/l,dx/l])}return{n,y:i=>p[i*3+1],t:(i,o)=>[p[i*3]+N[i][0]*o,p[i*3+2]+N[i][1]*o],N}}
export function pasang(S){const beton=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),terang=CH.nyalakan(new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}),.4);W.M.beton=beton;
 const silang=[];W.roads.forEach((r,ri)=>{if(r.jb)for(const[a,b]of r.jb)silang.push([ri,a,b])});
 W.roads.forEach((r,ri)=>{for(const[a,b]of r.jb||[])layang(r,ri,a,b);for(const[a,b]of r.bw||[])bawah(r,ri,a,b);for(const[a,b]of r.tw||[])lorong(r,ri,a,b)});
 // ---------- jalan layang ----------
 function layang(r,ri,k0,k1){const G=garis(r),w=r.w,o=w+.38,a=[],B=new Bahan;k0=Math.max(0,k0-1);k1=Math.min(G.n-1,k1+1);let L=0;
  for(let i=k0;i<=k1;i++){const[x,z]=G.t(i,0);a.push(x,G.y(i)+.05,z,0,1,0)}W.tambahDek(a,{hw:w+.4,jb:1});
  const g=i=>{const[x,z]=G.t(i,0);return Math.max(W.tanah(x,z),0)},P=(i,s,y)=>{const[x,z]=G.t(i,s);return[x,y,z]};
  for(let i=k0;i<k1;i++){const y=[G.y(i)+.05,G.y(i+1)+.05],h=[y[0]-g(i),y[1]-g(i+1)],rd=Math.max(...h)<3.1,bk=[0,1].map(q=>rd?Math.min(W.tanah(...G.t(i+q,-o)),W.tanah(...G.t(i+q,o)))-1:y[q]-1.05);
   for(const s of[-1,1]){const A=e=>P(i,s*e[0],y[0]+e[1]),C=e=>P(i+1,s*e[0],y[1]+e[1]),pr=[[w-.05,.02],[w+.06,.86],[w+.42,.86],[w+.46,-.12]];for(let q=0;q<3;q++)B.q(A(pr[q]),C(pr[q]),A(pr[q+1]),C(pr[q+1]),q==1?PT:q?BT:(i>>1)%2?BT:BT2);
    B.q(P(i,s*(w+.46),y[0]-.12),P(i+1,s*(w+.46),y[1]-.12),P(i,s*(w+.3),bk[0]),P(i+1,s*(w+.3),bk[1]),BT2);
    const u=G.t(i,s*(w+.2)),v=G.t(i+1,s*(w+.2)),mn=Math.min(...y);W.pagarY(u[0],u[1],v[0],v[1],rd?mn-9:mn-1.6,Math.max(...y)+1.5)}
   if(!rd)B.q(P(i,-w-.3,bk[0]),P(i+1,-w-.3,bk[1]),P(i,w+.3,bk[0]),P(i+1,w+.3,bk[1]),BT3);
   // dinding melintang di tempat bagian yang padat berubah jadi terbuka
   const rs=i>k0&&Math.max(y[0]-g(i),G.y(i-1)+.05-g(i-1))<3.1,rn=i<k1-1&&Math.max(h[1],G.y(i+2)+.05-g(i+2))<3.1;if(!rd&&rs||!rd&&rn){const j=rs?i:i+1,Y=G.y(j)-.9;B.q(P(j,-w-.3,Y),P(j,w+.3,Y),P(j,-w-.3,g(j)-1),P(j,w+.3,g(j)-1),BT3);const u=G.t(j,-w),v=G.t(j,w);W.pagarY(u[0],u[1],v[0],v[1],g(j)-3,Y-.4)}
   // tiang
   L+=Math.hypot(r.p[i*3+3]-r.p[i*3],r.p[i*3+5]-r.p[i*3+2]);if(!rd&&h[0]>3.4&&L>=17){const T2=[-1,1].map(s=>G.t(i,s*(w-2.6)));if(T2.every(([x,z])=>{const j=W.jalanDekat(x,z,{maks:24});return(!j||j.d>j.w+1.6)&&!RL.dekat(x,z,6.5)})){L=0;for(const[x,z]of T2){const y1=bk[0]+.1,y0=W.tanah(x,z)-1,q=.75;for(let e=0;e<8;e++){const a=e*.7854,b=a+.7854;B.q([x+Math.cos(a)*q,y0,z+Math.sin(a)*q],[x+Math.cos(b)*q,y0,z+Math.sin(b)*q],[x+Math.cos(a)*q,y1,z+Math.sin(a)*q],[x+Math.cos(b)*q,y1,z+Math.sin(b)*q],BT)}W.lingkar(x,z,q+.1,y1)}}}}
  const m=(k0+k1)>>1,[x,z]=G.t(m,0),q=B.jadi(S,beton,x,z,1100);if(q)q.castShadow=true}
 // ---------- jalan di bawah permukaan ----------
 function bawah(r,ri,k0,k1){const G=garis(r),w=r.w,Y0=r.atas,B=new Bahan,sl=new Bahan,[cx,cz]=G.t((k0+k1)>>1,0),lwt=i=>{const[x,z]=G.t(i,0);for(const[q,a,b]of silang){if(q==ri)continue;const p=W.roads[q].p;for(let k=a;k<b;k++)if(Math.hypot(p[k*3]-x,p[k*3+2]-z)<W.roads[q].w+1.9&&Math.abs((p[k*3+3]-p[k*3])*(x-p[k*3])+(p[k*3+5]-p[k*3+2])*(z-p[k*3+2]))<30)return 1}return 0};
  const lw=[];for(let i=k0;i<=k1;i++)lw[i]=lwt(i);
  for(const s of[-1,1]){let a=[];const tutup=()=>{if(a.length>12)W.tambahDek(a,{hw:8.7,bebas:1});a=[]};
   for(let i=k0;i<=k1;i++){const P=(j,o,y)=>{const[x,z]=G.t(j,s*o);return[x,y,z]},yt=j=>lw[j]?G.y(j)<Y0[j]-3?Y0[j]-.95:Y0[j]:Y0[j]+.98;
    if(!lw[i]){const[x,z]=G.t(i,s*(w+.95+8.7));a.push(x,Y0[i]+.05,z,0,1,0)}else tutup();
    if(i<k1){const lb=[.5,.02][0],y=[G.y(i)-1,G.y(i+1)-1];const t0=yt(i),t1=yt(i+1),tr=(y[0]-Y0[i]<-1.9);if(tr||Y0[i]-G.y(i)>.35){const nb=(i>>2)%2;const mid=[lerp(G.y(i),t0,.42),lerp(G.y(i+1),t1,.42)];B.q(P(i,w+lb,y[0]),P(i+1,w+lb,y[1]),P(i,w+lb,mid[0]),P(i+1,w+lb,mid[1]),nb?BT2:BT3);B.q(P(i,w+lb,mid[0]),P(i+1,w+lb,mid[1]),P(i,w+lb,t0),P(i+1,w+lb,t1),BT);
      if(!lw[i]&&!lw[i+1]){B.q(P(i,w+lb,t0),P(i+1,w+lb,t1),P(i,w+.95,t0),P(i+1,w+.95,t1),PT);B.q(P(i,w+.95,t0),P(i+1,w+.95,t1),P(i,w+.95,Y0[i]-.2),P(i+1,w+.95,Y0[i+1]-.2),BT)}
      const u=G.t(i,s*(w+.6)),v=G.t(i+1,s*(w+.6));W.pagarY(u[0],u[1],v[0],v[1],G.y(i)-4,Math.max(t0,t1)+(lw[i]?-.3:.5))}
     if(!lw[i]&&!lw[i+1])sl.q(P(i,w+.95,Y0[i]+.05),P(i+1,w+.95,Y0[i+1]+.05),P(i,w+18.35,Y0[i]+.05),P(i+1,w+18.35,Y0[i+1]+.05),W.WLT)}}tutup();
   // ujung tembok
   for(const i of[k0,k1]){const P=(o,y)=>{const[x,z]=G.t(i,s*o);return[x,y,z]};B.q(P(w+.5,Y0[i]-1),P(w+.95,Y0[i]-1),P(w+.5,Y0[i]+.98),P(w+.95,Y0[i]+.98),KU)}}
  // lampu di kolong
  const LP=new Bahan;for(let i=k0;i<k1;i++)if(lw[i]&&lw[i+1])for(const s of[-1,1]){const P=(j,y)=>{const[x,z]=G.t(j,s*(w+.44));return[x,y,z]};LP.q(P(i,G.y(i)+3.3),P(i+1,G.y(i+1)+3.3),P(i,G.y(i)+3.65),P(i+1,G.y(i+1)+3.65),[1,.86,.55])}
  B.jadi(S,beton,cx,cz,900);LP.jadi(S,terang,cx,cz,500);
  // lantai di kiri kanan parit memakai bahan tanah kota
  if(sl.p.length){const g=new T.BufferGeometry,n=sl.p.length/3,uv=new Float32Array(n*2),nr=new Float32Array(n*3);for(let i=0;i<n;i++){uv[i*2]=sl.p[i*3];uv[i*2+1]=sl.p[i*3+2];nr[i*3+1]=1}/* arah segitiganya dibuat menghadap ke atas semua */for(let i=0;i<n;i+=3){const p=sl.p,q=i*3,ax=p[q+3]-p[q],az=p[q+5]-p[q+2],bx=p[q+6]-p[q],bz=p[q+8]-p[q+2];if(az*bx-ax*bz<0)for(let e=0;e<3;e++){[p[q+3+e],p[q+6+e]]=[p[q+6+e],p[q+3+e]]}}for(let i=0;i<n;i++){uv[i*2]=sl.p[i*3];uv[i*2+1]=sl.p[i*3+2]}g.setAttribute('position',new T.Float32BufferAttribute(sl.p,3));g.setAttribute('normal',new T.BufferAttribute(nr,3));g.setAttribute('color',new T.Float32BufferAttribute(sl.c,3));g.setAttribute('uv',new T.BufferAttribute(uv,2));const m=new T.Mesh(g,W.M.medan);m.receiveShadow=true;S.add(m);W.inst.push({o:m,x:cx,z:cz,d:1500})}}
 // ---------- terowongan ----------
 function lorong(r,ri,k0,k1){const TP=W.D.tutup.find(t=>t.r==ri),G=garis(r),w=r.w,A=w+1.25,TG=4.1,PC=7.7,n=14,pr=[[-A,-1]];for(let i=0;i<=n;i++){const t=Math.PI*(1-i/n);pr.push([Math.cos(t)*A,TG+Math.sin(t)*(PC-TG)])}pr.push([A,-1]);
  const x0=W.D.x0+TP.i*8,x1=x0+(TP.n-1)*8,zc=W.D.z0+(TP.j+4)*8,[cx,cz]=[(x0+x1)/2,zc],Y=x=>{let k=k0;const d=r.p[k1*3]>r.p[k0*3]?1:-1;while(k<k1-1&&(r.p[k*3+3]-x)*d<0)k++;const a=r.p[k*3],b=r.p[k*3+3];return lerp(r.p[k*3+1],r.p[k*3+4],clamp((x-a)/(b-a||1),-.6,1.6))};
  const B=new Bahan,LP=new Bahan,M=Math.round((x1-x0)/4);for(let i=0;i<M;i++){const xa=x0+i*4,xb=xa+4,ya=Y(xa),yb=Y(xb);for(let j=0;j<pr.length-1;j++){const[p,q]=[pr[j],pr[j+1]],f=.34+.3*Math.min(1,j/3,(pr.length-2-j)/3),gl=i%2?1:.93,k=j==0||j==pr.length-2?[.5*gl,.47*gl,.40*gl]:[f*gl*.86,f*gl*.8,f*gl*.68];B.q([xa,ya+p[1],zc+p[0]],[xb,yb+p[1],zc+p[0]],[xa,ya+q[1],zc+q[0]],[xb,yb+q[1],zc+q[0]],k)}
   for(const s of[-1,1]){const u=[[A-.03,1.15],[A-.03,1.42]];B.q([xa,ya+u[0][1],zc+s*u[0][0]],[xb,yb+u[0][1],zc+s*u[0][0]],[xa,ya+u[1][1],zc+s*u[1][0]],[xb,yb+u[1][1],zc+s*u[1][0]],i%2?[.85,.12,.1]:[.86,.86,.84]);if(i%2==0){const o=[[s*4.4,PC-.62],[s*5.3,PC-.86]];LP.q([xa+.3,ya+o[0][1],zc+o[0][0]],[xb-.3,yb+o[0][1],zc+o[0][0]],[xa+.3,ya+o[1][1],zc+o[1][0]],[xb-.3,yb+o[1][1],zc+o[1][0]],[1,.82,.5])}
    W.pagarY(xa,zc+s*(A-.45),xb,zc+s*(A-.45),Math.min(ya,yb)-3,Math.max(ya,yb)+6.4)}}
  const dl=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});B.jadi(S,dl,cx,cz,700);LP.jadi(S,terang,cx,cz,700);
  // aspal di dalam: gelap merata, tidak kena matahari
  const gl=new T.MeshBasicMaterial({map:W.M.jalan[r.mt].map,color:new T.Color(.68,.63,.56)}),ps=[],uv=[],ix=[];let L=0;for(let i=0;i<=M;i++){const x=x0+i*4,y=Y(x)+.09;ps.push(x,y,zc-w,x,y,zc+w);uv.push(0,i*4/14,1,i*4/14);if(i<M){const q=i*2;ix.push(q,q+1,q+2,q+1,q+3,q+2)}}{const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(ps,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);const m=new T.Mesh(g,gl);S.add(m);W.inst.push({o:m,x:cx,z:cz,d:600})}
  // atap: permukaan gunung di atas terowongan
  {const P=[],Nn=[],Cc=[],U=[],I=[],h=(i,j)=>TP.h[clamp(j,0,TP.m-1)*TP.n+clamp(i,0,TP.n-1)]/50,CC=W.warnaTanah;for(let j=0;j<TP.m;j++)for(let i=0;i<TP.n;i++){const x=x0+i*8,z=W.D.z0+(TP.j+j)*8;P.push(x,h(i,j),z);const dx=(h(i+1,j)-h(i-1,j))/16,dz=(h(i,j+1)-h(i,j-1))/16,l=Math.hypot(1,dx,dz);Nn.push(-dx/l,1/l,-dz/l);Cc.push(...CC(TP.i+i,j<4?TP.j-1:TP.j+TP.m));U.push(x,z);if(i<TP.n-1&&j<TP.m-1){const q=j*TP.n+i,W1=TP.n;I.push(q,q+W1,q+1,q+1,q+W1,q+W1+1)}}const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(Nn,3));g.setAttribute('color',new T.Float32BufferAttribute(Cc,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(I);const m=new T.Mesh(g,W.M.medan);m.receiveShadow=m.castShadow=true;S.add(m);W.inst.push({o:m,x:cx,z:cz,d:2600});
   // muka terowongan
   const tx=papan('TEROWONGAN LIUK','#c8371f');for(const[i,s]of[[0,-1],[TP.n-1,1]]){const x=x0+i*8,y=Y(x),sh=new T.Shape;sh.moveTo(-32,y-7);for(let j=0;j<TP.m;j++)sh.lineTo((j-4)*8,Math.max(h(i,j)+.35,y+PC+.8*(Math.abs(j-4)<2)));sh.lineTo(32,y-7);sh.closePath();const ho=new T.Path;ho.moveTo(-A+.02,y-6);for(const[a,b]of pr.slice(1,-1))ho.lineTo(a,y+b);ho.lineTo(A-.02,y-6);ho.closePath();sh.holes.push(ho);const gg=new T.ExtrudeGeometry(sh,{depth:1.1,bevelEnabled:false});/* bidang x,y -> z,y */gg.applyMatrix4(new T.Matrix4().set(0,0,s,x-(s>0?0:0),0,1,0,0,s>0?1:1,0,0,zc,0,0,0,1));gg.computeVertexNormals();const c=new Float32Array(gg.attributes.position.count*3);for(let q=0;q<c.length/3;q++)c.set(BT,q*3);gg.setAttribute('color',new T.BufferAttribute(c,3));const m=new T.Mesh(gg,beton);m.castShadow=m.receiveShadow=true;S.add(m);W.inst.push({o:m,x,z:zc,d:1300});
    // bingkai garis kuning hitam di mulutnya
    const F=new Bahan,xf=x+s*1.16;for(let j=1;j<pr.length-2;j++){const a=pr[j],b=pr[j+1],e=q=>[q[0]*1.07,TG+(q[1]-TG)*1.13+.05];F.q([xf,y+a[1],zc+a[0]],[xf,y+b[1],zc+b[0]],[xf,y+e(a)[1],zc+e(a)[0]],[xf,y+e(b)[1],zc+e(b)[0]],j%2?KU:HT)}F.jadi(S,beton,x,zc,600);
    const e=new T.Mesh(new T.PlaneGeometry(13,2),new T.MeshBasicMaterial({map:tx}));e.position.set(xf+s*.05,y+PC+1.9,zc);e.rotation.y=s>0?Math.PI/2:-Math.PI/2;S.add(e);W.inst.push({o:e,x,z:zc,d:700});
    for(const q of[-1,1])W.pagarY(x+s*.6,zc+q*(A-.2),x+s*.6,zc+q*34,y-6,y+9)}}}
 function papan(t,w){const c=document.createElement('canvas');c.width=1024;c.height=160;const x=c.getContext('2d');x.fillStyle=w;x.fillRect(0,0,1024,160);x.strokeStyle='#fff';x.lineWidth=12;x.strokeRect(8,8,1008,144);x.fillStyle='#fff';x.font="92px 'Lilita One',sans-serif";x.textAlign='center';x.textBaseline='middle';x.fillText(t,512,84);const q=new T.CanvasTexture(c);q.colorSpace=T.SRGBColorSpace;q.anisotropy=8;return q}
 // ---------- gerbang dan puncak Gunung Liuk ----------
 W.roads.forEach((r,ri)=>{if(!r.tw)return;const G=garis(r),tx=papan('GUNUNG LIUK','#1f6b3a'),L=[0];for(let i=1;i<G.n;i++)L[i]=L[i-1]+Math.hypot(r.p[i*3]-r.p[i*3-3],r.p[i*3+2]-r.p[i*3-1]);const kr=r.kr,aw=ri==10;let i=aw?L.findIndex(v=>v>95):L.findIndex(v=>v>L[G.n-1]-24);const w=r.w,y=G.y(i),B=new Bahan,[nx,nz]=G.N[i],t=[nz,-nx],m=aw?1:-1,[px,pz]=G.t(i,0);
  const kot=(o,y0,y1,a,b,k)=>{const P=(u,v,h)=>[px+nx*(o+u)+t[0]*v,h,pz+nz*(o+u)+t[1]*v],q=[[-a,-b],[a,-b],[a,b],[-a,b]];for(let e=0;e<4;e++){const c=q[e],d=q[(e+1)%4];B.q(P(...c,y0),P(...d,y0),P(...c,y1),P(...d,y1),k)}B.q(P(-a,-b,y1),P(a,-b,y1),P(-a,b,y1),P(a,b,y1),k);B.q(P(-a,-b,y0),P(a,-b,y0),P(-a,b,y0),P(a,b,y0),k)};
  for(const s of[-1,1]){const[x,z]=G.t(i,s*(w+1.7));kot(s*(w+1.7),W.tanah(x,z)-1,y+8.4,.5,.5,K3('#9c2f1c'));W.lingkar(x,z,.7,y+9)}kot(0,y+6.2,y+8.6,w+1.5,.35,K3('#1f6b3a'));kot(0,y+8.9,y+9.4,w+3.4,.6,K3('#9c2f1c'));B.jadi(S,beton,px,pz,900);
  for(const s of[1,-1]){const e=new T.Mesh(new T.PlaneGeometry(14.5,2.2),new T.MeshBasicMaterial({map:tx}));e.position.set(px+t[0]*s*.4,y+7.4,pz+t[1]*s*.4);e.rotation.y=Math.atan2(t[0]*s,t[1]*s);S.add(e);W.inst.push({o:e,x:px,z:pz,d:700})}});
 {const r=W.roads.find(r=>r.pz);if(r){let cx=0,cz=0;const n=r.p.length/3-1;for(let i=0;i<n;i++){cx+=r.p[i*3]/n;cz+=r.p[i*3+2]/n}const y=r.p[1],B=new Bahan,R=5.6,H=[[R,0,'#e2333b'],[R,.45,'#f4f4f0'],[R-.6,.45,'#7f9a3c'],[1.6,1.5,'#7f9a3c'],[1.5,1.5,'#9aa0a8'],[1.1,5.2,'#9aa0a8'],[0,5.9,'#c9ced4']];for(let i=0;i<20;i++){const a=i*Math.PI/10,b=a+Math.PI/10;for(let q=0;q<H.length-1;q++){const[r0,h0]=H[q],[r1,h1]=H[q+1],k=K3(q==0?(i%2?'#e2333b':'#f4f4f0'):H[q+1][2]);B.q([cx+Math.cos(a)*r0,y+h0,cz+Math.sin(a)*r0],[cx+Math.cos(b)*r0,y+h0,cz+Math.sin(b)*r0],[cx+Math.cos(a)*r1,y+h1,cz+Math.sin(a)*r1],[cx+Math.cos(b)*r1,y+h1,cz+Math.sin(b)*r1],k)}}const m=B.jadi(S,beton,cx,cz,900);m.castShadow=true;W.lingkar(cx,cz,R,y+6)}}}
