// Mobil yang bukan dari model dasar: formula beroda terbuka dan gokart, dibangun dari penampang yang ditarik memanjang.
import * as T from 'three';
import {RoundedBoxGeometry} from './../lib/RoundedBoxGeometry.js';
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
// penampang: [z, lebar, tinggi, y tengah, x tengah, kotak (2 = elips, 5 = hampir kotak)]. n = jumlah titik keliling
export function tarik(P,n=16,tutup=true){const p=[],ix=[],m=P.length;for(const[z,w,h,y,x=0,k=3]of P)for(let i=0;i<n;i++){const a=i/n*6.28318,c=Math.cos(a),s=Math.sin(a);p.push(x+w/2*Math.sign(c)*Math.pow(Math.abs(c),2/k),y+h/2*Math.sign(s)*Math.pow(Math.abs(s),2/k),z)}
 for(let j=0;j<m-1;j++)for(let i=0;i<n;i++){const a=j*n+i,b=j*n+(i+1)%n,c=a+n,d=b+n;P[0][0]>P[m-1][0]?ix.push(a,b,c,b,d,c):ix.push(a,c,b,b,c,d)}
 const g0=new T.BufferGeometry;if(tutup)for(const[j,arah]of[[0,1],[m-1,-1]]){const o=p.length/3,[z,,,y,x=0]=P[j];p.push(x,y,z);for(let i=0;i<n;i++){const q=(j*n+i)*3;p.push(p[q],p[q+1],p[q+2])}const maju=(P[0][0]>P[m-1][0]?1:-1)*arah;for(let i=0;i<n;i++){const a=o+1+i,b=o+1+(i+1)%n;maju>0?ix.push(o,a,b):ix.push(o,b,a)}}
 g0.setAttribute('position',new T.BufferAttribute(new Float32Array(p),3));g0.setIndex(ix);g0.computeVertexNormals();return g0}
// k = {D, badan, warna, G, rd, add, box, tube, H, md, ringkas, roda, l, cat, std}
export function badanRangka(k){return(k.D.rangka=='gokart'?gokart:formula)(k)}
const pasangRoda=(k,L)=>{const{G,rd,roda,l,md}=k;for(const[x,z,E,dpn]of L)for(const s of[1,-1]){const w=roda(E,md,l),q=new T.Group,sp=new T.Group;w.rotation.y=s<0?Math.PI:0;sp.add(w);q.add(sp);q.position.set(s*x,w.userData.r,z);G.add(q);rd.push({q,sp,r:w.userData.r,depan:dpn,s,y:w.userData.r,tap:w.userData.tap})}};
function helm(k,x,y,z,r,c){const{add,std,H}=k,a=add(new T.SphereGeometry(r,k.ringkas?12:22,k.ringkas?9:16),std(c,.25,.1));a.position.set(x,y,z);const b=add(new T.SphereGeometry(r*1.03,k.ringkas?10:20,8,-.95,1.9,1.18,.62).rotateY(Math.PI/2*0-Math.PI/2+1.5708),H.d);b.material=std('#101820',.08,.3);b.position.set(x,y,z);b.rotation.y=Math.PI/2;return a}
function formula(k){const{D,badan,warna,add,box,tube,H,md,ringkas,cat,std}=k,pc=cat(warna,D,md),d=H.d,pt=std('#f3f6fa',.3,.1),n=ringkas?10:20;
 // badan utama: moncong lancip sampai buntut
 add(tarik([[2.66,.13,.07,.27],[2.45,.2,.12,.3],[1.9,.3,.2,.37],[1.2,.42,.32,.46],[.55,.58,.43,.51,0,3.6],[-.1,.68,.46,.52,0,4],[-.75,.72,.5,.54,0,4],[-1.35,.56,.46,.54,0,3.4],[-1.95,.34,.32,.48],[-2.3,.2,.2,.42]],n),pc);
 // penutup mesin dan corong udara di belakang kepala
 add(tarik([[-.42,.3,.3,.95,0,2.6],[-.62,.34,.4,.9,0,2.6],[-1.05,.28,.42,.82],[-1.6,.17,.34,.72],[-2.15,.07,.2,.6]],ringkas?8:14),pc);const c=add(new T.SphereGeometry(.11,12,8),d);c.scale.set(1.05,1.05,.3);c.position.set(0,1.0,-.41);box(.02,.34,.86,0,1.02,-1.42,pc,.008);
 // kotak samping
 for(const s of[-1,1]){add(tarik([[.42,.3,.3,.46,s*.58,3.6],[.3,.46,.38,.46,s*.62,4],[-.3,.5,.38,.44,s*.62,4],[-1,.4,.32,.38,s*.52,3.4],[-1.7,.16,.2,.32,s*.34]],ringkas?8:14),pc);const m=box(.36,.24,.03,s*.61,.49,.425,d,.012);m.rotation.y=s*.12;box(.02,.1,.5,s*.875,.47,-.1,pt,.008)}
 box(1.42,.035,2.9,0,.115,-.55,d,.012);
 // sayap depan
 box(1.9,.03,.34,0,.13,2.62,pt,.012);const f1=box(1.84,.025,.2,0,.19,2.46,pc,.01);f1.rotation.x=-.28;const f2=box(1.8,.022,.15,0,.245,2.34,pc,.01);f2.rotation.x=-.5;for(const s of[-1,1]){box(.028,.2,.52,s*.94,.2,2.52,pc,.01);box(.05,.13,.06,s*.1,.22,2.5,pt,.01)}
 // sayap belakang
 const y=.98+(md.spoiler>1?.12:0);box(1.44,.035,.32,0,y,-2.2,pc,.012);const g=box(1.44,.03,.2,0,y+.13,-2.36,pt,.012);g.rotation.x=-.55;box(1.3,.03,.18,0,.62,-2.28,d,.01);for(const s of[-1,1]){box(.03,.62,.6,s*.73,y-.12,-2.24,pc,.012);box(.03,.5,.16,s*.09,y-.27,-2.1,d,.01)}
 // kokpit, halo, dan pembalapnya
 const kk=add(new T.SphereGeometry(1,16,10),std('#14181e',.8,0));kk.scale.set(.27,.05,.5);kk.position.set(0,.76,.02);helm(k,0,.93,-.12,.165,md.warna==2?'#e3131f':'#ffd21f');box(.4,.16,.24,0,.77,-.14,std('#20262e',.7,0),.06);
 tube([[-.3,.79,-.46],[-.33,.99,-.2],[-.27,1.06,.12],[0,1.07,.34],[.27,1.06,.12],[.33,.99,-.2],[.3,.79,-.46]],.03,d);tube([[0,1.07,.33],[0,.9,.52],[0,.73,.62]],.026,d);for(const s of[-1,1]){box(.15,.075,.07,s*.5,.8,.42,pc,.02);tube([[s*.3,.72,.4],[s*.44,.79,.42]],.012,d)}
 // lengan suspensi
 for(const s of[-1,1])for(const[z,x0,y0]of[[1.72,.16,.42],[-1.55,.2,.46]])for(const[dz,dy]of[[.2,.08],[-.22,.08],[.02,-.1]])tube([[s*x0,y0+dy*.6,z+dz],[s*.68,.36+dy,z]],.016,d);
 pasangRoda(k,[[.8,1.72,{w:.92,tw:1.5},true],[.79,-1.55,{w:.98,tw:2},false]]);
 const rl=box(.12,.16,.05,0,.44,-2.36,H.tail,.015);return{atap:1.1,belakang:-2.45,pj:2.72,lebar:.96,rem:[rl]}}
function gokart(k){const{D,badan,warna,add,box,tube,H,md,ringkas,cat,std}=k,pc=cat(warna,D,md),d=H.d,cr=H.chrome,pt=std('#f3f6fa',.35,.05),hi=std('#20262e',.7,.05),n=ringkas?10:18;
 box(.78,.035,1.75,0,.15,0,d,.012);for(const s of[-1,1])tube([[s*.42,.17,1.05],[s*.44,.17,.2],[s*.5,.17,-.5],[s*.44,.17,-1.1]],.028,cr);
 // bemper depan, papan nomor, kotak samping, dan bemper belakang
 add(tarik([[1.42,.9,.12,.25,0,3],[1.3,1.12,.25,.27,0,3.6],[1.02,1.02,.24,.28,0,3.6],[.86,.7,.14,.26,0,3]],n),pc);add(tarik([[1.12,.34,.05,.38,0,3],[.9,.42,.24,.48,0,3.4],[.62,.4,.34,.58,0,3.4],[.5,.32,.2,.6,0,3]],n),pc);const pn=box(.3,.02,.26,0,.6,.9,pt,.01);pn.rotation.x=.62;
 for(const s of[-1,1])add(tarik([[.55,.2,.12,.27,s*.6,3],[.42,.3,.27,.29,s*.62,4],[-.42,.3,.27,.29,s*.62,4],[-.6,.2,.12,.27,s*.6,3]],n),pc);add(tarik([[-1.16,1.3,.16,.3,0,3.6],[-1.3,1.24,.18,.3,0,3.6],[-1.38,1.1,.08,.3,0,3]],n),pc);
 // kursi, mesin, knalpot
 add(tarik([[.02,.44,.08,.24,0,3],[-.2,.5,.2,.28,0,3],[-.46,.5,.6,.5,0,3],[-.62,.4,.66,.62,0,3]],n),hi);box(.3,.3,.36,.42,.36,-.72,std('#8d97a3',.4,.6),.04);for(let i=0;i<(ringkas?2:4);i++)box(.33,.02,.38,.42,.29+i*.055,-.72,cr,.005);tube([[.42,.5,-.6],[.62,.46,-.72],[.62,.36,-1],[.6,.34,-1.3]],.045,cr);
 // setir dan pengemudi
 const st=add(new T.TorusGeometry(.14,.022,8,20),d);st.position.set(0,.68,.3);st.rotation.x=-.95;tube([[0,.66,.29],[0,.42,.55]],.018,cr);const bj=std(md.warna==9?'#1f8fff':'#f3f6fa',.65,0),cl=std('#2b3a55',.75,0);
 add(tarik([[-.1,.3,.2,.36,0,3],[-.24,.38,.3,.46,0,3],[-.36,.4,.5,.62,0,3],[-.46,.3,.4,.72,0,3]],n),bj);helm(k,0,1.08,-.24,.2,'#'+new T.Color(warna).lerp(new T.Color('#fff'),.12).getHexString());for(const s of[-1,1]){tube([[s*.19,.84,-.3],[s*.27,.68,-.05],[s*.13,.68,.27]],.06,bj);tube([[s*.13,.36,-.12],[s*.2,.5,.3],[s*.2,.3,.72]],.075,cl);const t=add(new T.SphereGeometry(.055,10,8),hi);t.position.set(s*.13,.68,.28);box(.1,.08,.2,s*.2,.27,.8,hi,.03)}
 pasangRoda(k,[[.62,.78,{w:.62,tw:1.15},true],[.64,-.82,{w:.62,tw:1.6},false]]);
 const rem=[];for(const s of[-1,1])rem.push(box(.16,.07,.03,s*.46,.31,-1.385,H.tail,.012));return{atap:1.3,belakang:-1.4,pj:1.45,lebar:.74,rem}}
