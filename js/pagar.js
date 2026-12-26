// Pagar pinggir jalan: sambung terus di sisi luar belokan, putus-putus di jalan lurus, penuh di jalan tol.
import * as T from 'three';
import * as W from './dunia.js';
import * as RL from './rel.js';
const TINGGI=.86;export const ruas=[];// untuk tes: jalan, sisi, simpul awal dan akhir
export function pasangPagar(S){const mat=W.M.pagar=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),D=W.D,k3=c=>{const k=new T.Color(c);return[k.r,k.g,k.b]},AB=k3('#c4ccd5'),AG=k3('#8d98a6'),MR=k3('#e2333b'),PT=k3('#f6f7f9'),TG=k3('#6f7a88'),KU=k3('#ffb400'),nr=a=>Math.atan2(Math.sin(a),Math.cos(a));
 const mulut=[];for(const d of W.decks)if(!d.jb)for(const e of[0,d.n-1])mulut.push([d.a[e*6],d.a[e*6+2]]);const G=D.gunung;mulut.push([G.lift[0],G.lift[1]],[G.akhir[0],G.akhir[1]]);const pin=G.pin.reduce((a,p)=>[a[0]+p[0]/G.pin.length,a[1]+p[1]/G.pin.length],[0,0]);
 W.roads.forEach((r,ri)=>{if(r.t==1||r.c)return;const p=r.p,n=p.length/3,X=i=>p[i*3],Y=i=>p[i*3+1],Z=i=>p[i*3+2],hd=i=>{const a=Math.max(0,i-1),b=Math.min(n-1,i+1);return Math.atan2(X(b)-X(a),Z(b)-Z(a))},H=Array.from({length:n},(_,i)=>hd(i)),L=[0];for(let i=1;i<n;i++)L[i]=L[i-1]+Math.hypot(X(i)-X(i-1),Z(i)-Z(i-1));
  // lengkung jalan di tiap titik: positif = belok ke arah sisi +1
  const Q=H.map((_,i)=>{const a=Math.max(0,i-4),b=Math.min(n-1,i+4);return nr(H[b]-H[a])/Math.max(1,L[b]-L[a])});
  for(const sd of[1,-1]){const mau=new Uint8Array(n),tj=new Uint8Array(n);
   for(let i=0;i<n;i++){const q=Q[i]*sd;if(r.tol)mau[i]=1;else if(q<-1/125){for(let j=Math.max(0,i-4);j<=Math.min(n-1,i+4);j++){mau[j]=1;if(q<-1/70)tj[j]=1}}}
   if(!r.tol)for(let i=0;i<n;i++)if(!mau[i]&&Math.abs(Q[i])<1/125&&(L[i]+(sd>0?0:46))%92<48)mau[i]=1;
   // Gunung Liuk: di sisi yang tanahnya turun, pagarnya sambung terus, jadi mobil yang melebar tidak jatuh ke bawah
   const jr=new Uint8Array(n);if(!r.tol&&!r.pz&&W.daerah(X(n>>1),Z(n>>1))==7)for(let i=0;i<n;i++)for(const o of[3,7,12]){const w=W.lebar(ri,i)+o;if(W.tanah(X(i)+Math.cos(H[i])*sd*w,Z(i)-Math.sin(H[i])*sd*w)<Y(i)-1.2){for(let j=Math.max(0,i-2);j<=Math.min(n-1,i+2);j++)jr[j]=mau[j]=1;break}}
   for(let i=0;i<n;i++){if(!mau[i])continue;const w=W.lebar(ri,i)+.9,x=X(i)+Math.cos(H[i])*sd*w,z=Z(i)-Math.sin(H[i])*sd*w;let k=i<8||i>n-9||r.js&&(r.js[i]||r.js[i-1])||r.tw?.some(q=>i>=q[0]-3&&i<=q[1]+3);
    if(!k)for(const s of W.simpang){const d=Math.hypot(s.x-x,s.z-z),b=W.roads[s.b[0]].tol==2;if(d<(b?W.lebar(...s.a)+16:34)){if(r.tol==2&&b){const o=W.roads[s.a[0]].p,m=s.a[1]?s.a[1]-4:4,ox=o[m*3]-s.x,oz=o[m*3+2]-s.z;if(ox*Math.cos(H[i])*sd-oz*Math.sin(H[i])*sd<0)continue}k=1;break}}
    if(!k)for(const m of mulut)if(Math.hypot(m[0]-x,m[1]-z)<42){k=1;break}
    if(!k&&(Math.hypot(pin[0]-x,pin[1]-z)<60||RL.dekat(x,z,12)&&!jr[i]))k=1;
    if(!k)for(const l of W.LM)if(Math.hypot(l.x-x,l.z-z)<l.r+24){k=1;break}
    if(!k)for(const q of D.pom){const ax=X(i)-q[0],az=Z(i)-q[2];if(Math.abs(ax*q[4]-az*q[3])<37&&Math.abs(ax*q[3]+az*q[4])<14&&Math.cos(H[i])*sd*q[3]-Math.sin(H[i])*sd*q[4]>0){k=1;break}}
    if(!k){const j=W.jalanDekat(x,z,{maks:26});if(j&&(j.r!=ri&&j.d<j.w+2.5||j.r==ri&&Math.abs(j.k-i)>12&&j.d<j.w+2))k=1}
    if(!k&&!r.tol){const y=W.tanah(x,z);if(y<Y(i)-1.6&&!jr[i]||y>Y(i)+1)k=1;else W.tabrak(x,y+.8,z,.35,(a,b,c,o)=>{if(!o.pg)k=1})}
    if(k)mau[i]=0}
   // rapikan: lubang satu dua titik ditutup, potongan pendek dibuang
   for(let i=2;i<n-2;i++)if(!mau[i]&&mau[i-1]&&(mau[i+1]||mau[i+2])&&tj[i-1])mau[i]=1;for(let i=0;i<n;){if(!mau[i]){i++;continue}let j=i;while(j<n&&mau[j])j++;if(j-i<5)mau.fill(0,i,j);else ruas.push({r:ri,sd,a:i,b:j-1});i=j}
   // gambar per potongan sekitar 220 meter
   for(let c=0;c<n;c+=48){const ps=[],cc=[],q4=(a,b,c2,d,k)=>{for(const v of[a,b,c2,b,d,c2]){ps.push(...v);cc.push(...k)}};
    for(let i=c;i<Math.min(n-1,c+48);i++){if(!mau[i])continue;const T0=j=>{const u=!mau[j-1]||!mau[j+1]?.55:0,w=W.lebar(ri,j)+.9+u,x=X(j)+Math.cos(H[j])*sd*w,z=Z(j)-Math.sin(H[j])*sd*w,y=Math.max(W.tanah(x,z),Y(j)-.5);return{x,y,z,nx:-Math.cos(H[j])*sd,nz:Math.sin(H[j])*sd}},A=T0(i),V=(P,o,h)=>[P.x+P.nx*o,P.y+h,P.z+P.nz*o];
     const s=.055,tx=Math.sin(H[i])*s,tz=Math.cos(H[i])*s,b=(o,m,h)=>[A.x+A.nx*o+tx*m,A.y+h,A.z+A.nz*o+tz*m];q4(b(.03,-1,-.3),b(.03,1,-.3),b(.03,-1,TINGGI-.04),b(.03,1,TINGGI-.04),TG);q4(b(-.1,-1,-.3),b(-.1,1,-.3),b(-.1,-1,TINGGI-.04),b(-.1,1,TINGGI-.04),TG);q4(b(.03,1,-.3),b(-.1,1,-.3),b(.03,1,TINGGI-.04),b(-.1,1,TINGGI-.04),TG);q4(b(.03,-1,-.3),b(-.1,-1,-.3),b(.03,-1,TINGGI-.04),b(-.1,-1,TINGGI-.04),TG);
     if(i%2==0&&!tj[i])q4(b(.13,-1.4,.56),b(.13,1.4,.56),b(.13,-1.4,.70),b(.13,1.4,.70),KU);
     if(!mau[i+1])continue;const C=T0(i+1),M=tj[i]?(i>>1)%2?PT:MR:AB,G2=tj[i]?M:AG,pr=[[.04,.40],[.12,.49],[.05,.60],[.12,.73],[.04,TINGGI]];for(let e=0;e<4;e++)q4(V(A,...pr[e]),V(C,...pr[e]),V(A,...pr[e+1]),V(C,...pr[e+1]),e==1||e==2?G2:M);
     W.pagar(A.x,A.z,C.x,C.z,Math.min(A.y,C.y),1.55)}
    if(!ps.length)continue;const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(ps,3));g.setAttribute('color',new T.Float32BufferAttribute(cc,3));g.computeVertexNormals();const m=new T.Mesh(g,mat);m.receiveShadow=true;const e=Math.min(n-1,c+24);S.add(m);W.inst.push({o:m,x:X(e),z:Z(e),d:r.tol?760:520})}}})}
