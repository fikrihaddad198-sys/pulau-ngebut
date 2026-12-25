// Bentuk untuk Jalan Pelangi: lingkaran, kotak, segitiga, bintang, hati.
// Gerbangnya sendiri yang berbentuk begitu, jadi mobilnya benar-benar melompat lewat lubang berbentuk lingkaran, bintang, dan seterusnya.
import * as T from 'three';
// kunci, contoh benda yang disebut suaranya, tinggi lompatan mobil waktu lewat
export const BT=[['lingkaran','kayak roda',.55],['kotak','kayak kado',.5],['segitiga','kayak atap rumah',.42],['bintang','kayak di langit',1.2],['hati','tandanya sayang',1.05]],LOMPAT=Object.fromEntries(BT.map(b=>[b[0],b[2]]));
const V2=(x,y)=>new T.Vector2(x,y),PI=Math.PI;
// titik sudut tiap bentuk (meter), dasarnya di permukaan jalan. r = jari-jari pembulatan sudut
const SUDUT={kotak:[[[-2.38,.02],[-2.38,4.78],[2.38,4.78],[2.38,.02]],.55],segitiga:[[[-2.86,.02],[0,5.05],[2.86,.02]],.5],bintang:[Array.from({length:10},(_,i)=>{const a=PI/2-i*PI/5,r=i%2?1.7:3.04;return[r*Math.cos(a),2.5+r*Math.sin(a)]}),i=>i%2?.3:.5]};
// garis tertutup yang sudutnya dibulatkan, dibagi rata menurut panjangnya
function garis(k,n=120){let P=[];if(k=='lingkaran')for(let i=0;i<72;i++){const a=i/72*2*PI-PI/2;P.push(V2(-2.5*Math.cos(a),2.44+2.5*Math.sin(a)))}
 else if(k=='hati')for(let i=0;i<90;i++){const a=i/90*2*PI+PI;P.push(V2(.172*16*Math.sin(a)**3,2.98+.172*(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a))))}
 else{const[S,r]=SUDUT[k],m=S.length;for(let i=0;i<m;i++){const a=V2(...S[(i+m-1)%m]),b=V2(...S[i]),c=V2(...S[(i+1)%m]),u=a.clone().sub(b).normalize(),w=c.clone().sub(b).normalize(),rr=typeof r=='function'?r(i):r,p=b.clone().addScaledVector(u,rr),q=b.clone().addScaledVector(w,rr);for(let j=0;j<=7;j++){const t=j/7;P.push(V2((1-t)**2*p.x+2*t*(1-t)*b.x+t*t*q.x,(1-t)**2*p.y+2*t*(1-t)*b.y+t*t*q.y))}}}
 const L=[0];for(let i=0;i<P.length;i++)L.push(L[i]+P[i].distanceTo(P[(i+1)%P.length]));const tot=L[P.length],o=[];let j=0;for(let i=0;i<n;i++){const d=i/n*tot;while(L[j+1]<d)j++;o.push(P[j].clone().lerp(P[(j+1)%P.length],(d-L[j])/((L[j+1]-L[j])||1)))}
 /* lekukan hati dihaluskan sedikit, supaya balonnya tidak melipat */if(k=='hati')for(let u=0;u<Math.round(n*n/1200);u++){const q=o.map(p=>p.clone());for(let i=0;i<n;i++)o[i].set((q[(i+n-1)%n].x+2*q[i].x+q[(i+1)%n].x)/4,(q[(i+n-1)%n].y+2*q[i].y+q[(i+1)%n].y)/4)}return o}
class Tutup extends T.Curve{constructor(p){super();this.p=p}getPoint(t,o=new T.Vector3){const n=this.p.length,d=((t%1)+1)%1*n,i=Math.floor(d)%n,a=this.p[i],b=this.p[(i+1)%n],k=d-Math.floor(d);return o.set(a.x+(b.x-a.x)*k,a.y+(b.y-a.y)*k,0)}getPointAt(t,o){return this.getPoint(t,o)}getTangentAt(t,o=new T.Vector3){const a=this.getPoint(t-.006),b=this.getPoint(t+.006);return o.copy(b.sub(a).normalize())}}
// garis tepi: segitiga yang terlipat di sudut tajam dibuang, supaya tidak jadi bercak hitam
function tepi(c,n,tb,P){const g=new T.TubeGeometry(c,n,tb,9,true),p=g.attributes.position,J=new Float32Array(p.count);for(let i=0;i<p.count;i++){let d=9;const x=p.getX(i),y=p.getY(i),z=p.getZ(i);for(let j=0;j<P.length;j++){const a=P[j],b=P[(j+1)%P.length],ux=b.x-a.x,uy=b.y-a.y,t=Math.max(0,Math.min(1,((x-a.x)*ux+(y-a.y)*uy)/(ux*ux+uy*uy||1)));d=Math.min(d,Math.hypot(x-a.x-ux*t,y-a.y-uy*t,z))}J[i]=d}const I=[],ix=g.index.array;for(let i=0;i<ix.length;i+=3)if(Math.min(J[ix[i]],J[ix[i+1]],J[ix[i+2]])>tb*.94)I.push(ix[i],ix[i+1],ix[i+2]);g.setIndex(I);return g}
const SB={};
// {bdn: badan balon, tpi: garis tepi gelap, tir: tirai tipis di dalamnya}
export function rangka(k,tebal,arsir){if(SB[k])return SB[k];const P=garis(k),c=new Tutup(P),n=k=='bintang'?200:140;return SB[k]={bdn:arsir(new T.TubeGeometry(c,n,tebal,11,true)),tpi:tepi(c,n,tebal+.07,P),tir:new T.ShapeGeometry(new T.Shape(P)),P}}
// gambar kecil untuk rapor dan balon petunjuk
export const svgBentuk=(k,w='#ffb01f')=>{const P=garis(k,60),x=v=>(16+v.x*4.9).toFixed(1),y=v=>(29-v.y*4.9-(k=='hati'?.3:0)).toFixed(1);return`<svg viewBox="0 0 32 32"><path fill="${w}" stroke="#fff" stroke-width="2" stroke-linejoin="round" d="M${P.map(p=>x(p)+' '+y(p)).join('L')}z"/></svg>`};
