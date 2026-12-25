// Sirkuit Karang: sirkuit khusus balapan di atas laut. Ada tikungan mangkuk (miring 24 derajat), bukit dengan corkscrew (turunan kiri-kanan yang tidak kelihatan dari atas), dan area kerikil.
// Cuma digambar selama dipakai. Bentuknya dari data/sirkuit.json (bagian "karang"), dirancang dan dihitung garis balapnya sebelumnya.
import * as T from 'three';
import * as W from './dunia.js';
const clamp=T.MathUtils.clamp,lerp=T.MathUtils.lerp,V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
let D=null,G=null,buang=null,pakai=0;
const KB=.9,GS=24;// KB = lebar kerb. GS = ukuran petak pencarian
// bahu: kr = kerikil, rp = rumput, tb = tembok tepat di tepi. Lebarnya beda tiap sisi, tergantung tikungannya
function susun(d){const n=d.y.length,x=new Float32Array(n),z=new Float32Array(n),y=new Float32Array(n),b=new Float32Array(n),nx=new Float32Array(n),nz=new Float32Array(n),k=new Float32Array(n);let a=0,c=0;for(let i=0;i<n;i++){a+=d.p[i*2];c+=d.p[i*2+1];x[i]=a/100;z[i]=c/100;y[i]=d.y[i]/100;b[i]=d.b[i]/1000}
 for(let i=0;i<n;i++){const p=(i+n-1)%n,q=(i+1)%n,dx=x[q]-x[p],dz=z[q]-z[p],l=Math.hypot(dx,dz)||1;nx[i]=dz/l;nz[i]=-dx/l;const p2=(i+n-3)%n,q2=(i+3)%n,x1=x[i]-x[p2],z1=z[i]-z[p2],x2=x[q2]-x[i],z2=z[q2]-z[i];k[i]=2*(z1*x2-x1*z2)/(Math.hypot(x1,z1)*Math.hypot(x2,z2)*Math.hypot(x1+x2,z1+z2)||1)}
 // lebar bahu tiap sisi: [ke arah lat -, ke arah lat +]. Sisi luar tikungan lega dan berkerikil, kecuali mangkuk yang langsung tembok
 const S=[new Float32Array(n),new Float32Array(n)],J=[new Uint8Array(n),new Uint8Array(n)];for(let i=0;i<n;i++){let kk=0;for(let m=-9;m<=9;m++){const v=k[(i+m+n)%n];if(Math.abs(v)>Math.abs(kk))kk=v}const mk=Math.abs(b[i])>.27;for(const s of[0,1]){const luar=(kk>0)==(s==0),tj=Math.abs(kk)>1/130;S[s][i]=mk&&luar?1.6:tj&&luar?15:y[i]>12?5.5:7.5;J[s][i]=mk&&luar?2:tj&&luar&&!mk?1:0}}
 for(const s of[0,1])for(let r=0;r<5;r++){const o=S[s].slice();for(let i=0;i<n;i++)S[s][i]=(o[(i+n-1)%n]+2*o[i]+o[(i+1)%n])/4}
 // petak pencarian
 const PG=new Map;for(let i=0;i<n;i++){const j=(i+1)%n,kn=(Math.floor((x[i]+x[j])/2/GS))*10007+Math.floor((z[i]+z[j])/2/GS);PG.has(kn)?PG.get(kn).push(i):PG.set(kn,[i])}
 let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(let i=0;i<n;i++){x0=Math.min(x0,x[i]);x1=Math.max(x1,x[i]);z0=Math.min(z0,z[i]);z1=Math.max(z1,z[i])}
 return{n,x,z,y,b,nx,nz,k,S,J,PG,w:d.w,x0:x0-60,x1:x1+60,z0:z0-60,z1:z1+60}}
// ruas terdekat: letak menyamping (lat) dan tinggi jalannya
const Q={};function dekat(px,pz,maks){const o=D,R=Math.ceil(maks/GS)+0,a=Math.floor(px/GS),c=Math.floor(pz/GS);let b=maks*maks,h=-1,ht=0;for(let i=-R;i<=R;i++)for(let j=-R;j<=R;j++){const L=o.PG.get((a+i)*10007+c+j);if(L)for(const e of L){const f=(e+1)%o.n,ax=o.x[e],az=o.z[e],dx=o.x[f]-ax,dz=o.z[f]-az,l=dx*dx+dz*dz||1,t=clamp(((px-ax)*dx+(pz-az)*dz)/l,0,1),ex=ax+dx*t-px,ez=az+dz*t-pz,d=ex*ex+ez*ez;if(d<b){b=d;h=e;ht=t}}}
 if(h<0)return null;const f=(h+1)%o.n,t=ht;let nx=lerp(o.nx[h],o.nx[f],t),nz=lerp(o.nz[h],o.nz[f],t);const l=Math.hypot(nx,nz)||1;nx/=l;nz/=l;const cx=lerp(o.x[h],o.x[f],t),cz=lerp(o.z[h],o.z[f],t);Q.i=h;Q.t=t;Q.x=cx;Q.z=cz;Q.lat=(px-cx)*nx+(pz-cz)*nz;Q.y=lerp(o.y[h],o.y[f],t);Q.b=lerp(o.b[h],o.b[f],t);Q.d=Math.sqrt(b);Q.dx=-nz;Q.dz=nx;const s=Q.lat>0?1:0;Q.sb=lerp(o.S[s][h],o.S[s][f],t);Q.jb=o.J[s][h];return Q}
const tepi=(q,a)=>q.y+Math.sign(q.lat)*Math.min(a,D.w+KB)*q.b;// bahu datar, mulai dari tinggi tepi jalan
const LX={dalam:(x,z)=>x>D.x0&&x<D.x1&&z>D.z0&&z<D.z1,
 jalan(x,z,maks){const q=dekat(x,z,Math.max(maks,8));if(!q||q.d>maks)return null;return{r:0,k:0,t:q.t,d:Math.abs(q.lat)<q.d?q.d:Math.abs(q.lat),dx:q.dx,dz:q.dz,l:1,x:q.x,z:q.z,y:tepi(q,Math.abs(q.lat)),w:D.w}},
 lantai(x,z){const q=dekat(x,z,30);if(!q)return null;const a=Math.abs(q.lat);if(a>D.w+KB+q.sb+.6||q.d>a+1.5)return null;const j=a<=D.w+KB;return{y:tepi(q,a)+(j?.05:-.03),jenis:j?'aspal':q.jb==1?'pasir':q.jb==2?'aspal':'rumput',j:null}},
 tinggi(x,z){const q=LX.lantai(x,z);return q?q.y:null}};
// ---------- bentuk ----------
class Rupa{constructor(){this.p=[];this.c=[];this.n=[]}
 tri(a,b,c,w){const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=c[0]-a[0],vy=c[1]-a[1],vz=c[2]-a[2];let x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx;const l=Math.hypot(x,y,z)||1;x/=l;y/=l;z/=l;for(const q of[a,b,c]){this.p.push(q[0],q[1],q[2]);this.n.push(x,y,z);this.c.push(w[0],w[1],w[2])}}
 segi(a,b,c,d,w){w=wr(w);this.tri(a,b,c,w);this.tri(a,c,d,w)}
 kotak(o,X,Z,w,h,d,k,y0=0){const c=wr(k),P=(a,b,e)=>[o[0]+X[0]*a*w/2+Z[0]*e*d/2,o[1]+y0+b*h,o[2]+X[2]*a*w/2+Z[2]*e*d/2];const A=P(-1,0,1),B=P(1,0,1),C=P(1,1,1),E=P(-1,1,1),F=P(-1,0,-1),H=P(1,0,-1),I=P(1,1,-1),K=P(-1,1,-1);const kn=(X[2]*Z[0]-X[0]*Z[2])>0?1:0,s=(a,b,c1,d1)=>kn?this.segi(d1,c1,b,a,c):this.segi(a,b,c1,d1,c);s(A,B,C,E);s(H,F,K,I);s(B,H,I,C);s(F,A,E,K);s(E,C,I,K)}
 geo(g,m,k){const q=(g.index?g.toNonIndexed():g).clone().applyMatrix4(m),c=wr(k),p=q.attributes.position,n=q.attributes.normal;for(let i=0;i<p.count;i++){this.p.push(p.getX(i),p.getY(i),p.getZ(i));this.n.push(n.getX(i),n.getY(i),n.getZ(i));this.c.push(...c)}}
 jadi(m){if(!this.p.length)return null;const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(this.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(this.n,3));g.setAttribute('color',new T.Float32BufferAttribute(this.c,3));g.computeBoundingSphere();return new T.Mesh(g,m)}}
const WC=new Map,wr=k=>{if(Array.isArray(k))return k;let c=WC.get(k);if(!c){const q=new T.Color(k);WC.set(k,c=[q.r,q.g,q.b])}return c};
const acak=i=>{const s=Math.sin(i*127.1+311.7)*43758.5453;return s-Math.floor(s)},campur=(a,b,t)=>{const p=wr(a),q=wr(b);return[lerp(p[0],q[0],t),lerp(p[1],q[1],t),lerp(p[2],q[2],t)]};
const UJ=['#ff7a6b','#ffb03a','#ff5fa8','#8f6bff','#2fd0c0','#ffd34d'];
function karang(R,x,z,s,i){const w=UJ[i%UJ.length],m=new T.Matrix4,q=new T.Quaternion,j=i%3;if(j==0){const n=6;for(let a=0;a<n;a++){const u=a/n*6.283+acak(i+a),t=.35+.3*acak(i*7+a),h=s*(.7+.5*acak(i*3+a));q.setFromEuler(new T.Euler(Math.sin(u)*t,0,Math.cos(u)*t));m.compose(V(x+Math.cos(u)*-s*.12,-1.6,z+Math.sin(u)*s*.12),q,V(1,1,1));R.geo(new T.CylinderGeometry(s*.07,s*.12,h,7).translate(0,h/2,0),m,campur(w,'#ffffff',.08*a%.3));R.geo(new T.IcosahedronGeometry(s*.11,1).translate(0,h,0),m,campur(w,'#ffffff',.35))}}
 else if(j==1){m.compose(V(x,-.5,z),q,V(1,.72,1));R.geo(new T.IcosahedronGeometry(s*.62,2),m,w);m.compose(V(x+s*.6,-.8,z+s*.2),q,V(1,.8,1));R.geo(new T.IcosahedronGeometry(s*.36,2),m,campur(w,'#ffffff',.3))}
 else{const u=acak(i)*3;for(let a=0;a<3;a++){q.setFromEuler(new T.Euler(0,u+a*.7,(a-1)*.22));m.compose(V(x,-1.4,z),q,V(1,1,.12));R.geo(new T.SphereGeometry(s*.55,12,8).translate(0,s*.55,0),m,campur(w,'#ffffff',a*.16))}}}
function palem(R,x,y,z,i){const h=6.4+acak(i)*2.6,u=acak(i+9)*6.283,m=new T.Matrix4;let px=x,py=y-.4,pz=z;const n=5;for(let a=0;a<n;a++){const t=a/n,bx=Math.cos(u)*.34*t,bz=Math.sin(u)*.34*t,q=new T.Quaternion().setFromUnitVectors(V(0,1,0),V(bx,1,bz).normalize());m.compose(V(px,py,pz),q,V(1,1,1));R.geo(new T.CylinderGeometry(.2-.02*a,.24-.02*a,h/n+.08,6).translate(0,h/n/2,0),m,a%2?'#a9825a':'#9a7450');px+=bx*h/n;py+=h/n*.97;pz+=bz*h/n}
 for(let a=0;a<8;a++){const v=a/8*6.283+acak(i*5),c=Math.cos(v),s=Math.sin(v),L=3.1+acak(i*11+a)*.8,w=wr(a%2?'#3f9b45':'#57b552'),P=t=>{const r=L*t;return[px+c*r,py+.55*Math.sin(t*2.2)-1.9*t*t,pz+s*r]};for(let k=0;k<4;k++){const A=P(k/4),B=P((k+1)/4),e=[.0,.42,.46,.3,0],a0=e[k],a1=e[k+1],l=[-s*a0,0,c*a0],r=[-s*a1,0,c*a1];for(const d of[1,-1]){const x1=[A[0]+l[0]*d,A[1]-a0*.35,A[2]+l[2]*d],x2=[B[0]+r[0]*d,B[1]-a1*.35,B[2]+r[2]*d];d>0?R.segi(A,B,x2,x1,w):R.segi(x1,x2,B,A,w)}}}}
// tribun bertingkat: penontonnya kotak kecil warna-warni
function tribun(R,i,sd,n){const o=D,q=(j,l)=>{const a=(i+j+o.n)%o.n;return[o.x[a]+o.nx[a]*l*sd,o.y[a],o.z[a]+o.nz[a]*l*sd]},a=(i+Math.floor(n/2))%o.n,X=[-o.nz[a],0,o.nx[a]],Z=[-o.nx[a]*sd,0,-o.nz[a]*sd],c=q(Math.floor(n/2),0),L=n*5,BJ=['#e2333b','#1f7fe0','#ffc21a','#1fae55','#ff7eb0','#ffffff','#8f6bff'];const pt=(s,l,y=0)=>[c[0]+X[0]*s-Z[0]*l,c[1]+y,c[2]+X[2]*s-Z[2]*l];
 for(let r=0;r<6;r++){R.kotak(pt(0,18+r*1.6),X,Z,L,.9+r*.85,1.6,r%2?'#c9d1da':'#dde3ea',-.4);for(let s=-L/2+1;s<L/2-1;s+=1.05){const h=acak(r*97+s*13.7);if(h<.16)continue;const p=pt(s+(h-.5)*.4,18+r*1.6,.5+r*.85);R.kotak(p,X,Z,.52,.62,.4,BJ[Math.floor(h*97)%7],0);R.kotak(p,X,Z,.34,.34,.34,['#f1c9a5','#c98f62','#8d5a3a'][Math.floor(h*41)%3],.62)}}
 for(const s of[-L/2+.6,-L/6,L/6,L/2-.6])R.kotak(pt(s,27.6),X,Z,.4,10.6,.4,'#8b95a3',-.4);R.kotak(pt(0,22.4),X,Z,L+1.4,.35,12.4,'#1f7fe0',10);R.kotak(pt(0,16.4),X,Z,L+1.4,.9,.35,'#ffffff',9.5);return{p:pt(0,16.1,10.05),ry:Math.atan2(Z[0],Z[2]),L}}
function bangun(){const o=D,n=o.n,g=new T.Group,JL=44,w=o.w,PS='#e6d3a3',BT='#a89b88';const tk=(i,l)=>{i=(i+n)%n;const a=Math.min(Math.abs(l),w+KB)*Math.sign(l);return[o.x[i]+o.nx[i]*l,o.y[i]+a*o.b[i],o.z[i]+o.nz[i]*l]};
 for(let s=0;s<n;s+=JL){const e=Math.min(n,s+JL),P=[],U=[],N=[],R=new Rupa,C=new Rupa;
  for(let i=s;i<e;i++){const j=i+1,A=[-w,-w/2,0,w/2,w];
   for(let k=0;k<4;k++){const q=[tk(i,A[k]),tk(i,A[k+1]),tk(j,A[k+1]),tk(j,A[k])],nm=[[0,2,1],[0,3,2]];for(const t of nm)for(const v of t){P.push(q[v][0],q[v][1]+.05,q[v][2]);U.push(A[k+(v==1||v==2?1:0)]/11,(i+(v>1?1:0))*5/11)}}
   for(const sd of[-1,1]){const S=sd>0?1:0,F=(a,b,c,d,k,r=R)=>sd<0?r.segi(a,b,c,d,k):r.segi(d,c,b,a,k),kk=Math.abs(o.k[(i)%n])>1/170||Math.abs(o.k[(i+4)%n])>1/170||Math.abs(o.k[(i+n-4)%n])>1/170,dy=(p,h)=>[p[0],p[1]+h,p[2]];
    // garis putih tepi, kerb, bahu, lalu lereng ke laut
    F(dy(tk(i,sd*(w-.34)),.062),dy(tk(i,sd*(w-.14)),.062),dy(tk(j,sd*(w-.14)),.062),dy(tk(j,sd*(w-.34)),.062),'#f4f6f8',C);
    F(dy(tk(i,sd*w),.05),dy(tk(i,sd*(w+KB)),kk?.09:.03),dy(tk(j,sd*(w+KB)),kk?.09:.03),dy(tk(j,sd*w),.05),kk?i%2?'#e2333b':'#f7f7f7':'#5a6068');
    const bi=o.S[S][i%n],bj=o.S[S][j%n],t=o.J[S][i%n],a=w+KB,m=t==1?3:1,ks=k=>t==1?campur('#cbb68c','#b79f73',acak(i*31+k*7+S)):t==2?'#aeb6c0':campur('#79b755','#69a84a',acak(i*17+k*5+S));
    for(let k=0;k<m;k++){const u0=k/m,u1=(k+1)/m;F(dy(tk(i,sd*(a+bi*u0)),-.03),dy(tk(i,sd*(a+bi*u1)),-.03),dy(tk(j,sd*(a+bj*u1)),-.03),dy(tk(j,sd*(a+bj*u0)),-.03),ks(k))}
    const li=tk(i,sd*(a+bi)),lj=tk(j,sd*(a+bj)),ri=5+Math.max(0,li[1])*.62,rj=5+Math.max(0,lj[1])*.62,bw=(p,q,r)=>[p[0]+o.nx[q%n]*sd*r,-5,p[2]+o.nz[q%n]*sd*r];F(dy(li,-.03),bw(li,i,ri),bw(lj,j,rj),dy(lj,-.03),li[1]>9?campur(BT,'#8f8372',acak(i*3+S)):campur(PS,'#d8c28e',acak(i*3+S)));
    // tembok ban atau pagar di ujung bahu
    const h=t==2?1.15:.85,wn=Math.floor(i/3)%3,kc=t==2?i%2?'#f4f6f8':'#1f5fd0':wn==0?'#e2333b':wn==1?'#f4f6f8':'#1f7fe0',ii=tk(i,sd*(a+bi-.45)),ij=tk(j,sd*(a+bj-.45));F(dy(ij,h),dy(ij,-.05),dy(ii,-.05),dy(ii,h),kc);F(dy(ii,h),dy(li,h),dy(lj,h),dy(ij,h),campur(kc,'#7d8894',.45));F(dy(li,h),dy(li,-.4),dy(lj,-.4),dy(lj,h),'#5b6472')}}
  const q=new T.BufferGeometry;q.setAttribute('position',new T.Float32BufferAttribute(P,3));q.setAttribute('uv',new T.Float32BufferAttribute(U,2));q.computeVertexNormals();const a=new T.Mesh(q,aspal());a.receiveShadow=true;g.add(a);for(const[r,m,b]of[[R,W.M.polos,1],[C,cat(),0]]){const e=r.jadi(m);if(e){e.receiveShadow=!!b;if(!b)e.renderOrder=-3;g.add(e)}}}
 // hiasan
 const H=new Rupa;let kn=0;for(let i=0;i<150&&kn<30;i++){const x=lerp(D.x0+10,D.x1-10,acak(i*3+1)),z=lerp(D.z0+10,D.z1-10,acak(i*5+2)),q=dekat(x,z,52);if(q&&q.d<w+KB+22+q.y*.7)continue;karang(H,x,z,5+acak(i)*6,kn++)}
 for(let i=6,k=0;i<n;i+=11,k++){const sd=k%2?1:-1,S=sd>0?1:0;if(o.S[S][i]<5||o.J[S][i])continue;const p=tk(i,sd*(w+KB+o.S[S][i]-1.5));palem(H,p[0],p[1],p[2],i)}
 {const e=H.jadi(W.M.polos);e.castShadow=false;e.receiveShadow=false;g.add(e)}
 const TB=new Rupa,i0=n-14,t1=tribun(TB,i0,o.k[60]>0?-1:1,16),t2=tribun(TB,i0+22,o.k[60]>0?-1:1,14);{const e=TB.jadi(W.M.polos);e.receiveShadow=true;g.add(e)}
 for(const t of[t1,t2]){const m=new T.Mesh(new T.PlaneGeometry(26,2.6),papan());m.position.set(...t.p);m.rotation.y=t.ry;g.add(m)}
 // lampu jalan: menyala bersama lampu kota
 {const A=new Rupa,K=[],L=[],m=new T.Matrix4,q=new T.Quaternion,Y=V(0,1,0);for(let i=4,k=0;i<n;i+=12,k++){const sd=k%2?1:-1,S=sd>0?1:0,p=tk(i,sd*(w+KB+Math.min(1.4,o.S[S][i]*.5))),ry=Math.atan2(-o.nx[i]*sd,-o.nz[i]*sd);q.setFromAxisAngle(Y,ry);m.compose(V(p[0],p[1]-.2,p[2]),q,V(1,1,1));A.geo(new T.CylinderGeometry(.1,.16,8.4,7).translate(0,4.2,0),m,'#8f9aa8');A.geo(new T.CylinderGeometry(.07,.07,3,6).rotateX(1.32).translate(0,8.6,1.4),m,'#8f9aa8');K.push(new T.BoxGeometry(.42,.16,1.1).translate(0,8.95,2.8).applyMatrix4(m));const c=tk(i,sd*(w-3.4)),nr=V(-o.b[i]*o.nx[i],1,-o.b[i]*o.nz[i]).normalize();L.push(new T.CircleGeometry(8.5,18).applyMatrix4(m.compose(V(c[0],c[1]+.16,c[2]),new T.Quaternion().setFromUnitVectors(V(0,0,1),nr),V(1,1,1))))}
  g.add(A.jadi(W.M.polos));for(const[x,b]of[[K,W.M.kepala],[L,W.M.kolam]]){const P=[],U=[],ix=[];let b0=0;for(const e of x){P.push(...e.attributes.position.array);U.push(...e.attributes.uv.array);for(const v of e.index.array)ix.push(v+b0);b0+=e.attributes.position.count}const e=new T.BufferGeometry;e.setAttribute('position',new T.Float32BufferAttribute(P,3));e.setAttribute('uv',new T.Float32BufferAttribute(U,2));e.setIndex(ix);e.computeVertexNormals();g.add(new T.Mesh(e,b))}}
 g.updateMatrixWorld(true);g.traverse(e=>{e.matrixAutoUpdate=false});g.userData.beku=1;return g}
let mA=null,mC=null,mP=null;const cat=()=>mC||=new T.MeshLambertMaterial({vertexColors:true,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3});
// aspal sirkuit: lebih gelap dan lebih halus daripada jalan umum
function aspal(){if(mA)return mA;const e=document.createElement('canvas');e.width=e.height=256;const c=e.getContext('2d');c.fillStyle='#4a4e56';c.fillRect(0,0,256,256);for(let i=0;i<5200;i++){const v=48+acak(i)*62|0;c.fillStyle=`rgba(${v},${v},${v+6},.34)`;c.fillRect(acak(i+.3)*256,acak(i+.7)*256,2,2)}const t=new T.CanvasTexture(e);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;return mA=new T.MeshStandardMaterial({map:t,roughness:.84,envMapIntensity:.6})}
function papan(){if(mP)return mP;const e=document.createElement('canvas');e.width=1280;e.height=128;const x=e.getContext('2d');x.fillStyle='#0b3a6b';x.fillRect(0,0,1280,128);x.fillStyle='#ffc21a';x.fillRect(0,0,1280,10);x.fillRect(0,118,1280,10);x.fillStyle='#fff';x.font="84px 'Lilita One',sans-serif";x.textAlign='center';x.textBaseline='middle';x.fillText('SIRKUIT KARANG',640,68);const t=new T.CanvasTexture(e);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return mP=new T.MeshBasicMaterial({map:t})}
// ---------- pasang dan lepas ----------
export const perlu=J=>J?.id=='karang';
export function pasang(S,d){if(pakai++)return;D||=susun(d.t);W.aturLintasan(LX);if(!G)G=bangun();if(W.hemat)W.sederhana(G);S.add(G);const R=[],o=D,n=o.n;for(let i=0;i<n;i++)for(const s of[0,1]){const sd=s?1:-1,j=(i+1)%n,a=o.w+KB+o.S[s][i]-.45,b=o.w+KB+o.S[s][j]-.45,y=o.y[i]+sd*(o.w+KB)*o.b[i];R.push([o.x[i]+o.nx[i]*sd*a,o.z[i]+o.nz[i]*sd*a,o.x[j]+o.nx[j]*sd*b,o.z[j]+o.nz[j]*sd*b,y-2,y+1.5])}buang=W.pagarLepas(R)}
export function lepas(){if(!pakai||--pakai)return;G?.removeFromParent();buang?.();buang=null;W.aturLintasan(null)}
// aspal ikut basah dan ikut gelap waktu malam, sama seperti jalan lain
export function langkah(basah){if(!pakai||!mA)return;mA.roughness=lerp(.84,.24,basah);mA.color.setScalar(lerp(1,.68,basah))}
export const uji={get D(){return D},get G(){return G},dekat,LX};
