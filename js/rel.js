// Rel kereta: letak, tinggi, dan titik potongnya dengan jalan. Dipakai medan, pagar, dan kereta.
const RG=new Map,RC=new Set,GS=24,CK=48;export let P=null,n=0,ds=4,L=0,sl=[];
export function muat(d){if(!d||P)return;P=d.p;n=P.length/3;ds=d.ds;L=n*ds;sl=d.sl;for(let i=0;i<n;i++){const k=Math.floor(P[i*3]/GS)*10007+Math.floor(P[i*3+2]/GS);RG.has(k)?RG.get(k).push(i):RG.set(k,[i]);const a=Math.floor(P[i*3]/CK),c=Math.floor(P[i*3+2]/CK);for(let u=-1;u<=1;u++)for(let v=-1;v<=1;v++)RC.add((a+u)*10007+c+v)}}
export const putar=s=>((s%L)+L)%L,selisih=(a,b)=>{let d=(a-b)%L;if(d>L/2)d-=L;if(d<=-L/2)d+=L;return d};
// titik di rel sejauh s meter dari awal: posisi, arah, dan kemiringan
export function di(s,o={}){const f=putar(s)/ds,i=Math.floor(f)%n,j=(i+1)%n,t=f-Math.floor(f),a=i*3,b=j*3,x=P[b]-P[a],y=P[b+1]-P[a+1],z=P[b+2]-P[a+2],l=Math.hypot(x,z)||1;o.x=P[a]+x*t;o.y=P[a+1]+y*t;o.z=P[a+2]+z*t;o.dx=x/l;o.dz=z/l;o.m=y/l;return o}
// rel terdekat dari titik ini. lat = geser ke samping, positif = kanan arah kereta
export function dekat(x,z,maks=12){if(!P||maks<=CK-ds&&!RC.has(Math.floor(x/CK)*10007+Math.floor(z/CK)))return null;const R=Math.ceil((maks+ds)/GS),a=Math.floor(x/GS),c=Math.floor(z/GS);let b=maks*maks,h=null;for(let i=-R;i<=R;i++)for(let j=-R;j<=R;j++){const Q=RG.get((a+i)*10007+c+j);if(Q)for(const k of Q){const e=((k+1)%n)*3,q=k*3,dx=P[e]-P[q],dz=P[e+2]-P[q+2],l=dx*dx+dz*dz||1,t=Math.max(0,Math.min(1,((x-P[q])*dx+(z-P[q+2])*dz)/l)),ex=x-P[q]-dx*t,ez=z-P[q+2]-dz*t,d=ex*ex+ez*ez;if(d<b){b=d;h={k,t,d,dx,dz,l,ex,ez}}}}
 if(!h)return null;const q=h.k*3,e=((h.k+1)%n)*3,l=Math.sqrt(h.l);return{d:Math.sqrt(h.d),s:(h.k+h.t)*ds,y:P[q+1]+(P[e+1]-P[q+1])*h.t,dx:h.dx/l,dz:h.dz/l,lat:(h.ex*-h.dz+h.ez*h.dx)/l}}
// letak titik potong, untuk membersihkan pagar dan tanjakan di sekitarnya
let TX=null;export function dekatSilang(x,z,R){if(!P)return false;TX||=sl.map(q=>di(q[0]));for(const q of TX)if((q.x-x)**2+(q.z-z)**2<R*R)return true;return false}
// tinggi gundukan kerikil di bawah rel
// untuk roda mobil, naiknya dibuat landai supaya mobil tidak terlempar waktu melintasi rel
export const LB=1.75,LK=2.95,TB=.14;export function gundukan(x,z,g,tanah){const q=dekat(x,z,LB+7);if(!q)return g;const a=q.y-TB;if(q.d<LB)return Math.max(g,a);const t=(q.d-LB)/7,b=Math.max(0,Math.min(.45,a-tanah(x+q.lat*q.dz,z-q.lat*q.dx)));return g+b*(1-t*t*(3-2*t))}
