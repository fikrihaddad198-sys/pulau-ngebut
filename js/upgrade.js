// Bentuk yang berubah tiap kali sebuah bagian di-upgrade: mesin level 2-5, turbo, tapak ban, klakson, dan duri di salju.
import * as T from 'three';
import {mergeGeometries} from './../lib/BufferGeometryUtils.js';
import {RoundedBoxGeometry} from './../lib/RoundedBoxGeometry.js';
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),std=(c,r,m,o={})=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:m,...o}),HP=Math.PI/2;
// kumpulkan potongan, lalu gabung per bahan supaya gambarnya tetap ringan
export function rakit(){const M=new Map,tb=(m,g,o={})=>{if(g.index)g=g.toNonIndexed();for(const k in g.attributes)if(k!='position'&&k!='normal'&&k!='uv')g.deleteAttribute(k);if(o.rx)g.rotateX(o.rx);if(o.ry)g.rotateY(o.ry);if(o.rz)g.rotateZ(o.rz);if(o.p)g.translate(...o.p);M.has(m)?M.get(m).push(g):M.set(m,[g])},K={M,tambah:tb,satu:L=>L.length>1?mergeGeometries(L):L[0],
 kotak:(m,a,b,c,p,o={})=>tb(m,(o.q??.025)<=.01||Math.min(a,b,c)<.035?new T.BoxGeometry(a,b,c):new RoundedBoxGeometry(a,b,c,1,Math.min(o.q??.025,a/2.1,b/2.1,c/2.1)),{...o,p}),
 tabung:(m,r1,r2,h,p,o={})=>tb(m,new T.CylinderGeometry(r1,r2,h,o.n||16,1,!!o.buka),{...o,p}),
 cincin:(m,R,r,p,o={})=>tb(m,new T.TorusGeometry(R,r,o.k||8,o.n||20,o.a||6.2832),{...o,p}),
 bola:(m,x,y,z,p,o={})=>tb(m,new T.SphereGeometry(1,16,12).scale(x,y,z),{...o,p}),
 kerucut:(m,r,h,p,o={})=>tb(m,new T.ConeGeometry(r,h,o.n||10),{...o,p}),
 pipa:(m,P,r,n=12)=>tb(m,new T.TubeGeometry(new T.CatmullRomCurve3(P.map(q=>V(...q))),n,r,8)),
 jadi:P=>{const o=[];for(const[m,L]of M){const e=new T.Mesh(mergeGeometries(L),m);e.castShadow=true;P.add(e);o.push(e)}return o}};K.uj=[];return K}
const BR={};const bahanU=H=>BR.cr?BR:Object.assign(BR,{cr:H.chrome,d:H.d,em:H.gold,pr:std('#aeb7c2',.32,.75),ab:std('#4a515c',.5,.5),api:std('#ff8a2a',.4,0,{emissive:'#ff5a00',emissiveIntensity:2.2}),biru:std('#38b6ff',.3,.2,{emissive:'#1590ff',emissiveIntensity:1.3}),mr:std('#e2262e',.35,.25),ku:std('#ffc21a',.35,.2),pt:std('#f7f8fa',.4,0),ht:std('#15171b',.5,.1),pk:std('#ff8fb4',.5,0),hj:std('#2f9e44',.45,.1),kr:std('#f6ead2',.5,0),kn:std('#d8b04a',.25,.85)});
const lerpN=(a,b,t)=>a+(b-a)*t;
const AKSEN=(U,l)=>[U.pr,U.pr,U.pr,U.mr,U.biru,U.em][l];
// ujung knalpot: pipa, bibir, dan lubangnya (menyala di level tinggi)
function knalpot(K,U,x,y,z,r,pj,l){K.uj.push([x,y,z-pj/2-.01,r,0]);K.tabung(l>=5?U.em:U.cr,r*1.08,r,pj,[x,y,z],{rx:HP});K.cincin(l>=5?U.em:U.cr,r*1.02,r*.2,[x,y,z-pj/2]);K.tabung(l>=4?U.api:U.ht,r*.84,r*.84,.02,[x,y,z-pj/2-.004],{rx:HP})}
// mesin V8 yang kelihatan. l=4: corong hisap, l=5: blower besar dan pipa ke atas
function mesinV8(K,U,x,y,z,k,l){const a=AKSEN(U,l),p=(q,w,e)=>[x+q*k,y+w*k,z+e*k];K.kotak(U.ab,.74*k,.3*k,.86*k,p(0,-.02,0),{q:.05});for(const s of[-1,1]){K.kotak(a,.24*k,.13*k,.82*k,p(s*.33,.16,0),{rz:-s*.5,q:.04});for(let i=0;i<4;i++)K.tabung(U.cr,.035*k,.035*k,.1*k,p(s*.38,.25,.3-i*.2),{rz:-s*.5,n:8})}
 if(l==4)for(const s of[-1,1])for(let i=0;i<4;i++){const q=p(s*.13,.3,.3-i*.2);K.tabung(U.cr,.085*k,.05*k,.22*k,q,{n:14});K.tabung(U.ht,.068*k,.068*k,.012,[q[0],q[1]+.112*k,q[2]],{n:12})}
 if(l>=5){K.kotak(U.cr,.46*k,.24*k,.72*k,p(0,.3,0),{q:.07});for(let i=0;i<6;i++)K.kotak(U.pr,.49*k,.26*k,.03*k,p(0,.3,.3-i*.12),{q:.01});K.tabung(U.cr,.17*k,.17*k,.07*k,p(0,.28,.42),{rx:HP});K.tabung(U.ht,.1*k,.1*k,.08*k,p(0,.28,.425),{rx:HP});K.kotak(U.ku,.62*k,.34*k,.4*k,p(0,.58,.04),{q:.1});for(const s of[-1,1])K.tabung(U.ht,.12*k,.12*k,.02,p(s*.15,.59,.245),{rx:HP});
  for(const s of[-1,1])for(let i=0;i<4;i++)K.pipa(U.cr,[p(s*.42,.06,.32-i*.2),p(s*.66,.1,.26-i*.2),p(s*.76,.34,.16-i*.2),p(s*.8,.56,.02-i*.2)],.05*k,10)}}
// turbo: rumah keong, kipas biru, dan pipanya
function keong(K,U,x,y,z,k,s){K.cincin(U.cr,.15*k,.075*k,[x,y,z],{ry:HP});K.tabung(U.ht,.12*k,.12*k,.1*k,[x,y,z],{rz:HP});K.tabung(U.biru,.075*k,.05*k,.05*k,[x+s*.07*k,y,z],{rz:HP});for(let i=0;i<6;i++)K.kotak(U.pr,.03*k,.19*k,.025*k,[x+s*.055*k,y,z],{rx:i*Math.PI/6,q:.004});K.pipa(U.cr,[[x,y+.15*k,z],[x,y+.13*k,z-.24*k],[x,y-.02*k,z-.44*k],[x-s*.02*k,y-.2*k,z-.6*k]],.066*k,12)}
// ---------- mainan klakson: bebek, sapi, kereta, terompet, badut ----------
function klakson(K,U,n,x,y,z,k){const p=(q,w,e)=>[x+q*k,y+w*k,z+e*k];
 if(n==1){K.bola(U.ku,.2*k,.15*k,.27*k,p(0,.15,0));K.bola(U.ku,.14*k,.14*k,.14*k,p(0,.37,.14));K.bola(U.api,.09*k,.03*k,.09*k,p(0,.35,.29));K.kerucut(U.ku,.09*k,.2*k,p(0,.22,-.28),{rx:-.9});for(const s of[-1,1]){K.bola(U.ht,.022*k,.028*k,.02*k,p(s*.08,.41,.25));K.bola(U.ku,.05*k,.09*k,.16*k,p(s*.18,.17,-.03))}}
 if(n==2){K.bola(U.pt,.2*k,.19*k,.22*k,p(0,.24,0));K.bola(U.pk,.15*k,.1*k,.1*k,p(0,.16,.18));K.bola(U.ht,.1*k,.09*k,.06*k,p(.09,.33,.14));for(const s of[-1,1]){K.bola(U.ht,.028*k,.034*k,.02*k,p(s*.08,.28,.205));K.bola(U.ht,.022*k,.02*k,.02*k,p(s*.05,.17,.275));K.bola(s>0?U.ht:U.pt,.11*k,.05*k,.05*k,p(s*.25,.28,-.02),{});K.pipa(U.kr,[p(s*.1,.4,0),p(s*.2,.46,0),p(s*.2,.58,.02)],.03*k,6)}}
 if(n==3){K.kotak(U.mr,.32*k,.1*k,.74*k,p(0,.12,0));K.tabung(U.hj,.13*k,.13*k,.42*k,p(0,.29,.12),{rx:HP});K.kotak(U.mr,.3*k,.34*k,.24*k,p(0,.33,-.24));K.kotak(U.ku,.36*k,.05*k,.32*k,p(0,.52,-.24));K.tabung(U.ht,.07*k,.045*k,.2*k,p(0,.48,.22));K.tabung(U.ku,.05*k,.05*k,.03,p(0,.29,.34),{rx:HP});for(const s of[-1,1])for(const e of[-.24,.02,.26])K.tabung(U.ht,.085*k,.085*k,.05*k,p(s*.16,.08,e),{rz:HP})}
 if(n==4){K.kerucut(U.kn,.2*k,.3*k,p(0,.26,.34),{rx:-HP,n:20});K.tabung(U.ht,.16*k,.16*k,.015,p(0,.26,.492),{rx:HP,n:20});K.tabung(U.kn,.04*k,.04*k,.72*k,p(0,.26,-.1),{rx:HP,n:12});K.cincin(U.kn,.12*k,.032*k,p(0,.17,-.08),{ry:HP});for(let i=0;i<3;i++)K.tabung(U.kn,.024*k,.024*k,.12*k,p(0,.35,-.18+i*.1),{n:8});K.tabung(U.kn,.03*k,.05*k,.08*k,p(0,.04,-.05))}
 if(n==5){K.kerucut(U.biru,.17*k,.42*k,p(0,.33,0),{n:20});K.cincin(U.ku,.17*k,.045*k,p(0,.12,0),{rx:HP});K.bola(U.pk,.07*k,.07*k,.07*k,p(0,.57,0));for(let i=0;i<5;i++){const a=i*2.4;K.bola(U.ku,.035*k,.035*k,.035*k,p(Math.sin(a)*(.13-i*.018),.2+i*.06,Math.cos(a)*(.13-i*.018)))}for(const s of[-1,1])K.bola(U.api,.11*k,.1*k,.11*k,p(s*.2,.08,0))}}
// ---------- mobil biasa ----------
function mobil(o){const{D,md,H,pc,rd,tipe,atap}=o,kt=md.kit&&!D.sayap&&!D.laut?md.kit:0,U=bahanU(H),K=rakit(),l=md.mesin||1,f=(x,y,z)=>D.f(x,y,z),dp=!!(D.dino||D.hiu||D.roket||D.laut||D.rak||tipe=='otot'),kw=Math.min(1.18,Math.max(.92,Math.abs(f(1,0.6,-1)[0]))),ek=(x,y)=>f(x,y,-1.93);
 // knalpot
 const r=[0,.07,.085,.08,.1,.115][l],X=l>=3?[.36,.62]:[.5];const kn=md.knal||0,L2=Math.max(2,l);if(!kn){if(l>1||md.turbo)for(const x of X)for(const s of[-1,1]){const p=ek(s*x,l>=4?.41:.33);knalpot(K,U,p[0],p[1],p[2]-.07,r*kw,.26,l)}}
 else if(kn==1)for(const s of[-1,1]){const p=ek(s*.52,.34);knalpot(K,U,p[0],p[1],p[2]-.10,.125*kw,.36,L2);K.cincin(AKSEN(U,L2),.125*kw,.016,[p[0],p[1],p[2]-.17])}
 else if(kn==2)for(const x of[.36,.62])for(const s of[-1,1]){const p=ek(s*x,.34);knalpot(K,U,p[0],p[1],p[2]-.09,.092*kw,.32,L2)}
 else if(kn==3){const p=ek(0,.38);K.kotak(U.ht,.62*kw,.32,.12,[0,p[1],p[2]-.03],{q:.05});for(const s of[-1,1])knalpot(K,U,s*.14*kw,p[1],p[2]-.13,.115*kw,.26,L2);K.kotak(AKSEN(U,L2),.66*kw,.03,.1,[0,p[1]+.17,p[2]-.04],{q:.01})}
 else if(kn==4)for(const s of[-1,1]){const a=f(s*1.08,.2,.1),x=a[0]+s*.03,y=Math.max(.17,a[1]-.02),z0=f(0,.2,.72)[2],z1=f(0,.2,-.62)[2];for(const d of[0,.105])K.tabung(l>=5?U.em:U.cr,.05,.05,z0-z1,[x,y+d,(z0+z1)/2],{rx:HP,n:12});K.kotak(U.ht,.05,.15,(z0-z1)*.72,[x+s*.035,y+.05,(z0+z1)/2],{q:.012});for(let i=0;i<6;i++)K.kotak(AKSEN(U,L2),.056,.09,.035,[x+s*.037,y+.05,lerpN(z1+.2,z0-.2,i/5)],{q:.005});K.tabung(U.ht,.042,.042,.012,[x,y,z1-.006],{rx:HP,n:12});K.tabung(U.ht,.042,.042,.012,[x,y+.105,z1-.006],{rx:HP,n:12});K.uj.push([x,y+.05,z1-.02,.075,0])}
 else{const p=ek(-.50,.42);knalpot(K,U,p[0],p[1],p[2]-.16,.20*kw,.52,Math.max(4,l));for(const d of[-.05,-.2,-.36])K.cincin(U.em,.205*kw,.020,[p[0],p[1],p[2]+d]);K.kotak(U.ht,.1,.16,.2,[p[0],p[1]+.2*kw,p[2]+.02],{q:.02})}
 // kisi-kisi di kaca belakang (atau di moncong)
 if(l==2&&!D.tenda||l==3){if(dp)for(let i=0;i<4;i++){const p=f(0,.83-i*.028,1.72+i*.12);K.kotak(i%2?AKSEN(U,l):U.ht,.62*kw,.03,.07,[p[0],p[1]+.02,p[2]],{rx:.42})}else for(let i=0;i<5;i++){const z=-.66-i*.2,y=1.135-Math.max(0,-z-.5)*.115,p=f(0,y,z);K.kotak(i%2?AKSEN(U,l):U.ht,(1.16-i*.03)*kw,.045,.12,[0,p[1]+.045,p[2]],{rx:-.28})}}
 // corong udara di atap
 if(l==3){const p=dp||D.taksi||D.pol/* atapnya dipakai papan taksi atau lampu sirene */?f(0,.86,1.62):f(0,1.15,-.12);K.kotak(pc,.56*kw,.2,.78,[0,p[1]+.08,p[2]],{q:.07});K.kotak(U.ht,.44*kw,.12,.03,[0,p[1]+.1,p[2]+.385],{q:.01});K.kotak(U.mr,.58*kw,.03,.05,[0,p[1]+.185,p[2]+.36],{q:.01})}
 // mesin menyembul
 if(l>=4){const p=dp?f(0,.9,1.28):f(0,1.07,-1.12);mesinV8(K,U,0,p[1]+(dp?.04:.0),p[2],(l>=5?.98:.92)*kw,l)}
 // sayap bawah belakang, bibir depan, pelebar roda, dan rok samping
 if(l>=4&&!kt){const p=ek(0,.2);if(!md.bbl)K.kotak(U.ht,1.34*kw,.04,.42,[0,p[1]-.04,p[2]+.06]);for(let i=-3;i<=3&&!md.bbl;i++)K.kotak(i%3?U.ht:AKSEN(U,l),.035,.12,.4,[i*.2*kw,p[1]-.01,p[2]-.02],{q:.01});for(const w of rd){const q=w.q.position;K.cincin(l>=5?U.em:U.ht,w.r*1.2,.05,[q.x+w.s*.13*D.w,q.y,q.z],{ry:HP,a:Math.PI,n:22})}if(!md.bsm)for(const s of[-1,1]){const a=f(s*1.1,.17,.1);K.kotak(AKSEN(U,l),.07,.07,1.55*Math.abs(f(0,.2,1)[2]-f(0,.2,0)[2]),[a[0],a[1],a[2]],{q:.02})}}
 if(l>=3&&!kt&&!md.bdp){const p=f(0,.15,2.3);K.kotak(U.ht,1.75*kw,.04,.36,[0,p[1],p[2]],{q:.015});K.kotak(AKSEN(U,l),1.77*kw,.025,.05,[0,p[1]+.02,p[2]+.17],{q:.01})}
 // turbo: dua keong di pundak belakang dan pendingin udara di depan
 if(md.turbo){const c=D.sayap?.42:.74;for(const s of[-1,1]){const p=f(s*c,1.03,-1.22);keong(K,U,p[0]*(D.sayap?1:.98),p[1]+.15,p[2],1.05*kw,s)}const p=f(0,.36,2.42);K.kotak(U.ht,1.06*kw,.26,.07,[0,p[1],p[2]-.02]);for(let i=0;i<9;i++)K.kotak(U.pr,.03,.22,.09,[(i-4)*.115*kw,p[1],p[2]-.005],{q:.005});K.kotak(U.biru,.92*kw,.03,.1,[0,p[1],p[2]],{q:.005})}
 if(md.klakson){const n=md.klakson;if(n==5){const p=f(0,.52,2.42);K.bola(U.mr,.17,.17,.17,[0,p[1],p[2]+.05])}if(D.roket){const p=f(0,.8,1.75);klakson(K,U,n,0,p[1],p[2],.8)}else if(D.buka){const p=f(0,.98,-1.45);klakson(K,U,n,D.laut?.62:0,p[1],p[2]+(D.laut?.75:0),.95)}else klakson(K,U,n,D.dino||D.hiu?.42:0,atap-.01+(D.rak||D.tenda&&l<3?.3:0)+(D.taksi||D.pol?0:0),D.rak?-.55:D.taksi||D.pol||D.reli||D.sumbu?-.42:l==3&&!dp?.16:-.12,1.05)}
 K.jadi(o.badan);return K.uj}
// ---------- truk, bus, dan kawan-kawan ----------
function besar(o){const{D,md,H,atap,belakang:b,pj,badan}=o,U=bahanU(H),K=rakit(),l=md.mesin||1,k=D.kotak,trk=/truk|molen|sampah/.test(k),a=AKSEN(U,l),zc=trk?pj-2.35:b+.42,ya=trk?Math.min(atap,2.95):atap;
 // cerobong asap
 if(l>1||md.turbo){const S=l<=2?[1]:[1,-1],D2=l>=5?[0,.34]:[0];for(const s of S)for(const d of D2){const x=s*(trk?1.13:1.02),r=l>=4?.12:.095,h=ya+.55-1,z=zc+d;K.tabung(l>=5?U.em:U.cr,r,r,h,[x,1+h/2,z]);K.tabung(U.cr,r*1.5,r,.26,[x,ya+.64,z]);K.tabung(l>=4?U.api:U.ht,r*1.28,r*1.28,.015,[x,ya+.772,z]);K.uj.push([x,ya+.78,z,r*1.2,1]);for(let i=0;i<3;i++)K.cincin(a,r*1.12,.022,[x,1.35+i*.28,z],{rx:HP})}}
 // knalpot bawah
 if(l>=3)for(const x of l>=4?[.42,.72]:[.58])for(const s of[-1,1])knalpot(K,U,s*x,.42,b-.08,l>=4?.125:.11,.34,l);
 // palang depan dan lampu atap
 if(l>=4){K.pipa(U.cr,[[-1.02,.5,pj+.06],[-.98,1.12,pj+.2],[0,1.2,pj+.26],[.98,1.12,pj+.2],[1.02,.5,pj+.06]],.055,20);K.pipa(U.cr,[[-.98,.78,pj+.17],[0,.82,pj+.26],[.98,.78,pj+.17]],.045,14);for(const s of[-1,1])K.pipa(U.cr,[[s*.4,.5,pj+.12],[s*.4,1.17,pj+.24]],.04,6);const[zl,yl]=k=='bus'?[pj-1.55,atap]:k=='eskrim'||k=='ambulans'?[pj-2.0,atap]:k=='damkar'?[pj-.75,2.84]:[pj-.62,ya];K.kotak(U.ht,1.7,.08,.12,[0,yl+.05,zl]);for(let i=0;i<5;i++){K.tabung(U.cr,.13,.13,.12,[(i-2)*.36,yl+.18,zl+.02],{rx:HP});K.tabung(U.ku,.11,.11,.02,[(i-2)*.36,yl+.18,zl+.085],{rx:HP})}}
 // pipa samping dan sayap atap
 if(l>=5){for(const s of[-1,1])for(const y of[.5,.68])K.tabung(U.em,.055,.055,(pj-b)*.5,[s*1.24,y,(pj+b)/2],{rx:HP});if(!trk&&k!='eskrim'){for(const s of[-1,1])K.kotak(U.ht,.06,.34,.3,[s*.8,atap+.15,b+.3]);K.kotak(U.em,2.15,.06,.5,[0,atap+.33,b+.22],{rx:-.12})}}
 if(md.turbo){const y=trk?1.35:atap+.24;for(const s of[-1,1])keong(K,U,s*(trk?1.2:.62),y,trk?pj-2.75:b+1.25,1.45,s);K.kotak(U.ht,1.3,.34,.07,[0,.84,pj+.02]);for(let i=0;i<9;i++)K.kotak(U.pr,.035,.29,.09,[(i-4)*.14,.84,pj+.035],{q:.005});K.kotak(U.biru,1.16,.035,.1,[0,.84,pj+.04],{q:.005})}
 if(md.klakson){if(md.klakson==5)K.bola(U.mr,.24,.24,.24,[0,1.25,pj+.06]);const zk=k=='bus'?pj-2.15:k=='eskrim'||k=='ambulans'?pj-2.6:k=='damkar'?pj-1.35:pj-1.2;klakson(K,U,md.klakson,k=='eskrim'?.62:0,k=='damkar'?2.8:ya,zk,1.35)}
 K.jadi(badan);return K.uj}
// ---------- motor ----------
function motor(o){const{D,md,H,belakang:b,pj,badan,atap}=o,U=bahanU(H),K=rakit(),l=md.mesin||1,k=D.motor,a=AKSEN(U,l),hv={bebek:.5,matik:.52,mosport:.62,moge:.42}[k],x0=k=='moge'?.36:.24;
 // knalpot samping
 if(l>1||md.turbo)for(const s of l<=2?[1]:[1,-1]){const y=hv,r=l>=4?.082:.068,z0=b+.42;K.tabung(l>=5?U.em:U.cr,r,r*.86,.52,[s*x0,y,z0],{rx:HP-.22});K.pipa(U.cr,[[s*.12,.34,.16],[s*x0,.3,.02],[s*x0,y-.13,z0+.34]],.034,10);K.tabung(l>=4?U.api:U.ht,r*.74,r*.74,.012,[s*x0,y+.058,z0-.262],{rx:HP-.22});K.cincin(a,r*1.06,.014,[s*x0,y+.02,z0-.12],{rx:-.22});K.uj.push([s*x0,y+.06,z0-.275,r,0])}
 // blok mesin bersirip dan pelindung
 if(l>=3){K.kotak(U.ab,.3,.2,.32,[0,.40,.02],{q:.04});for(let i=0;i<4;i++)K.kotak(a,.35,.018,.36,[0,.34+i*.045,.02],{q:.006})}
 if(l>=4){for(const s of[-1,1]){K.pipa(U.cr,[[s*.1,.26,.34],[s*.3,.36,.3],[s*.31,.56,.24],[s*.12,.62,.2]],.022,10);const y=k=='mosport'?.98:k=='moge'?.80:.88;K.tabung(U.cr,.055,.05,.3,[s*.075,y-.12,b+.16],{rx:HP-.3});K.tabung(U.api,.044,.044,.012,[s*.075,y-.078,b+.014],{rx:HP-.3})}K.kotak(a,.34,.13,.52,[0,.25,.05],{q:.05})}
 if(l>=5){K.tabung(U.biru,.062,.062,.34,[-.2,.66,-.06],{rx:HP});K.bola(U.biru,.062,.062,.05,[-.2,.66,.11]);K.tabung(U.em,.026,.026,.07,[-.2,.66,.175],{rx:HP});for(const s of[-1,1]){K.kotak(U.em,.26,.018,.16,[s*.26,.62,pj-.52],{rz:s*.22,q:.006});K.kotak(U.em,.018,.11,.16,[s*.385,.64,pj-.52],{q:.006})}}
 if(md.turbo)for(const s of l>=3?[1,-1]:[1])keong(K,U,s*.27,.52,.3,.62,s);
 if(md.klakson){if(md.klakson==5)K.bola(U.mr,.07,.07,.07,[0,.78,pj-.32]);klakson(K,U,md.klakson,0,{bebek:.86,matik:.9,mosport:1.02,moge:.86}[k],b+.18,.6)}
 K.jadi(badan);return K.uj}
// ---------- tapak ban dan duri ----------
// g = kelompok roda yang berputar, r = jari-jari, w = setengah lebar, H = bahan
export function tapak(g,r,w,ban,H){const U=bahanU(H),K=rakit();if(ban==1){for(let i=0;i<13;i++)for(const s of[-1,1]){const a=(i+(s>0?.5:0))/13*6.2832;K.kotak(H.tire,w*.92,.075*r/.38,.1*r/.38,[s*w*.5,Math.cos(a)*(r+.02),Math.sin(a)*(r+.02)],{q:.008,rx:a})}}
 if(ban==2){for(let i=0;i<20;i++){const a=i/20*6.2832;K.kotak(H.tire,w*1.86,.03*r/.38,.045*r/.38,[0,Math.cos(a)*(r+.008),Math.sin(a)*(r+.008)],{q:.006,rx:a})}for(const s of[-1,1])K.cincin(U.pt,r*.86,.022*r/.38,[s*w*1.0,0,0],{ry:HP,n:28})}return K.jadi(g)}
// geser = roda ikut keluar sedikit dari badan supaya durinya kelihatan dari belakang (meter)
export function pasangDuri(rd,H,geser=0){const x0=rd.map(w=>w.q.position.x),y0=rd.map(w=>w.q.position.y);const U=bahanU(H),L=[];for(const w of rd){const t=w.tap;if(!t)continue;const K=rakit(),[r,h]=t,k=Math.max(.75,Math.min(1.5,r/.38)),n=h>.1?14:18,br=h>.1?[-.86,0,.86]:[-.3,.3];br.forEach((b,j)=>{for(let i=0;i<n;i++){const a=(i+(j%2)*.5)/n*6.2832,l=.21*k*(h>.1?1:.55);K.kerucut(U.pr,.047*k*(h>.1?1:.62),l,[b*h,Math.cos(a)*(r+l*.36),Math.sin(a)*(r+l*.36)],{rx:a,rz:0,n:6})}});const g=new T.Group;K.jadi(g);g.visible=false;w.sp.add(g);L.push(g)}
 let u=0;return v=>{u=v;for(const g of L){g.visible=v>.04;const s=.66+.34*v;g.scale.set(1,s,s)}if(geser)rd.forEach((w,i)=>{w.q.position.x=x0[i]+Math.sign(x0[i])*geser*v;w.q.position.y=y0[i]+.05*v})}}
export function pasangUpgrade(o){const m=o.md;if((m.mesin||1)<2&&!m.turbo&&!m.klakson&&!m.knal)return;if(o.D.rangka)return o.D.rangka=='formula'?[[0,.5,-2.42,.085,0]]:[[.6,.34,-1.33,.05,0]];return(o.D.motor?motor:o.D.kotak?besar:mobil)(o)}
