// Bodykit: tiga gaya yang bisa dipasang di semua mobil biasa.
// Bentuknya dibuat sekali di ruang mobil dasar, lalu dilenturkan dengan rumus badan tiap mobil, jadi selalu menempel.
import * as T from 'three';
import {rakit} from './upgrade.js';
export const KIT=['Standar','Balap','Lebar','Reli'];
const std=(c,r,m,o={})=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:m,...o}),HP=Math.PI/2,sm=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)},bukit=t=>Math.abs(t)<1?(1-t*t)**2:0;
// bahu roda yang menggembung [depan, belakang], roda keluar [depan, belakang], lebar ban, roda miring ke dalam, tinggi badan (meter)
const GB=[[0,0],[.03,.055],[.085,.15],[.045,.06]],KELUAR=[[0,0],[.02,.05],[.10,.17],[.06,.08]],LBAN=[1,1.1,1.34,1.16],MIRING=[0,.012,.075,0],TINGGI=[0,-.012,-.03,.085];
export const ukuranKit=k=>({keluar:KELUAR[k],ban:LBAN[k],miring:MIRING[k],tinggi:TINGGI[k]});
export const punyaKit=D=>!(D.motor||D.kotak||D.sayap||D.laut||D.rangka);
export const bentukKit=(k,f)=>!k?f:(x,y,z)=>{const q=f(x,y,z),g=GB[k];q[0]+=Math.sign(x)*(g[0]*bukit((z-1.485)/.68)+g[1]*bukit((z+1.314)/.74))*sm(.12,.36,y)*(1-sm(.76,.97,y))*sm(.8,1.02,Math.abs(x));if(k==2)q[1]+=(.03*bukit((z-1.485)/.6)+.05*bukit((z+1.314)/.66))*sm(.58,.86,y)*(1-sm(.95,1.02,y))*sm(.72,.98,Math.abs(x));return q};
const B={};const bahanK=()=>B.kb?B:Object.assign(B,{kb:std('#15171c',.34,.3,{envMapIntensity:1.1}),ht:std('#0e0f12',.55,.1),pl:std('#2b2e35',.78,.02),pk:std('#c3cad3',.34,.72),mr:std('#e2222b',.34,.12),pt:std('#f6f8fb',.32,.08),ku:std('#ffc21a',.32,.12),cr:std('#e8edf2',.18,.95,{envMapIntensity:1.5}),ld:std('#ffffff',.3,0,{emissive:'#e8f4ff',emissiveIntensity:1.3}),lk:std('#ffe27a',.25,0,{emissive:'#ffb21e',emissiveIntensity:1.5}),tail:std('#600',.4,0,{emissive:'#ff1408',emissiveIntensity:1.4})});
// garis luar bemper depan dan belakang (setengah kanan, [x,z])
const DP=[[0,2.385],[.3,2.375],[.5,2.35],[.6,2.325],[.7,2.285],[.8,2.225],[.9,2.135],[1,1.985],[1.045,1.905]],BL=[[0,-1.935],[.5,-1.925],[.7,-1.89],[.8,-1.87],[.9,-1.845],[1,-1.80],[1.05,-1.745]];
const geser=(L,d,b=1)=>L.map((p,i)=>{const a=L[Math.max(0,i-1)],c=L[Math.min(L.length-1,i+1)],x=c[0]-a[0],z=c[1]-a[1],l=Math.hypot(x,z)||1,q=typeof d=='function'?d(i/(L.length-1)):d;return[p[0]-z*b/l*q,p[1]+x*b/l*q]});
const kerat=(L,d,q)=>new T.ExtrudeGeometry(new T.Shape(L.map(p=>new T.Vector2(...p))),{depth:Math.max(.001,d-2*q),bevelEnabled:q>0,bevelSize:q,bevelThickness:q,bevelSegments:2,curveSegments:1});
// pelat mendatar dari garis setengah kanan (dicerminkan), bilah = pelat kecil di kiri dan kanan, profil = penampang samping [z,y] yang ditarik ke kiri kanan
const pelat=(K,m,L,y0,y1,q=.008)=>K.tambah(m,kerat([...L,...L.slice().reverse().filter(p=>p[0]>.001).map(p=>[-p[0],p[1]])],y1-y0,q).rotateX(HP).translate(0,y1-q,0));
const bilah=(K,m,L,y0,y1,q=.006)=>{for(const s of[1,-1])K.tambah(m,kerat(s>0?L:L.map(p=>[-p[0],p[1]]).reverse(),y1-y0,q).rotateX(HP).translate(0,y1-q,0))};
const profil=(K,m,L,lb,x=0,q=.008)=>K.tambah(m,kerat(L,lb,q).translate(0,0,-lb/2+q).rotateY(-HP).translate(x,0,0));
const aksen=c=>{const h={};c.getHSL(h);return h.s>.35&&(h.h<.11||h.h>.88)&&h.l>.2?'pt':'mr'};
// ---------- bagian yang ikut melentur bersama badan ----------
// tiap gaya dipecah per bagian: depan, samping, belakang, dan ekornya. Urutan: 1 balap, 2 lebar, 3 reli, 4 jalanan, 5 drift
const DEPAN=[null,(K,o,U,A)=>{const{D,md}=o;
 pelat(K,U.kb,geser(DP,t=>.115+.055*t),.13,.158);pelat(K,A,geser(DP,t=>.135+.055*t),.118,.134,.004);pelat(K,U.ht,geser(DP,.022),.165,.275,.01);
 for(const s of[-1,1]){K.kotak(U.kb,.026,.17,.27,[s*1.2,.215,2.0],{q:.01});K.kotak(A,.03,.03,.2,[s*1.2,.285,2.0],{q:.008});K.kotak(U.ht,.24,.2,.05,[s*.83,.4,2.185],{ry:s*.62,q:.02});for(let i=0;i<3;i++)K.kotak(U.pk,.2,.014,.06,[s*.835,.345+i*.055,2.195],{ry:s*.62,q:.004})}
 if(!md.turbo){K.kotak(U.ht,1.04,.17,.05,[0,.385,2.385],{q:.02});for(let i=-4;i<=4;i++)K.kotak(U.pk,.014,.15,.06,[i*.112,.385,2.392],{q:.004})}
 // sirip kecil di sudut bemper
 bilah(K,U.kb,[[.9,2.135],[1.03,1.93],[1.2,1.9],[1.1,2.07]],.42,.44);bilah(K,U.kb,[[.95,2.08],[1.04,1.92],[1.175,1.9],[1.09,2.03]],.555,.575);
 // kisi-kisi di kap dan di atas spatbor
 if(!D.rod&&!D.scoop&&(md.mesin||1)<3)for(const s of[-1,1])for(let i=0;i<4;i++)K.kotak(U.ht,.34,.022,.05,[s*.37,.905-i*.027,1.4+i*.09],{rx:.34,q:.006});
 for(const s of[-1,1])for(let i=0;i<5;i++)K.kotak(U.ht,.17,.02,.034,[s*.93,.878,1.3+i*.075],{q:.005});},(K,o,U)=>{const{md,pc}=o;
 pelat(K,pc,geser(DP,t=>.05+.045*t),.175,.325,.028);pelat(K,U.kb,geser(DP,t=>.085+.06*t),.125,.178);for(const s of[-1,1]){K.kotak(U.ht,.3,.16,.05,[s*.8,.405,2.215],{ry:s*.56,q:.03});K.kotak(U.lk,.2,.03,.05,[s*.8,.375,2.235],{ry:s*.56,q:.01});K.kotak(U.kb,.03,.13,.2,[s*1.19,.2,1.97],{q:.01})}
 if(!md.turbo){K.kotak(U.ht,1.0,.17,.06,[0,.42,2.4],{q:.05});for(let i=0;i<3;i++)K.kotak(U.pk,.9,.01,.06,[0,.378+i*.042,2.406],{q:.004})}
 if(!o.D.rod&&!o.D.scoop&&(md.mesin||1)<3)for(const s of[-1,1])profil(K,U.kb,[[1.28,.93],[1.3,.965],[1.62,.875],[1.72,.81],[1.6,.835]],.2,s*.34,.01);},(K,o,U)=>{const{D}=o;
 // pelindung bawah, palang depan, dan lampu bulat
 profil(K,U.pk,[[2.2,.115],[2.44,.2],[2.5,.34],[2.475,.35],[2.41,.225],[2.18,.145]],1.06,0,.006);for(let i=-2;i<=2;i++)K.kotak(U.ht,.05,.02,.12,[i*.2,.262,2.475],{rx:1.1,q:.005});pelat(K,U.pl,geser(DP,t=>.05+.03*t),.17,.33,.024);
 K.pipa(U.ht,[[-.66,.24,2.36],[-.66,.46,2.52],[-.56,.72,2.5],[-.4,.79,2.46],[0,.8,2.46],[.4,.79,2.46],[.56,.72,2.5],[.66,.46,2.52],[.66,.24,2.36]],.036,34);K.pipa(U.ht,[[-.66,.47,2.52],[0,.49,2.56],[.66,.47,2.52]],.028,14);
 if(!D.reli)for(const x of[-.32,.32])o.lampu.push([x,.64,2.56,.13]);},
 /* jalanan: dagu sewarna badan, bibir hitam tipis, lubang udara di sudut dengan garis lampu */(K,o,U)=>{pelat(K,o.pc,geser(DP,t=>.035+.045*t),.165,.31,.03);pelat(K,U.kb,geser(DP,t=>.075+.055*t),.13,.158,.006);K.kotak(U.ht,1.02,.10,.05,[0,.365,2.392],{q:.02});for(let i=0;i<2;i++)K.kotak(U.pk,.94,.010,.06,[0,.348+i*.036,2.395],{q:.004});for(const s of[-1,1]){K.kotak(U.ht,.27,.17,.05,[s*.82,.395,2.205],{ry:s*.60,q:.03});K.kotak(U.ld,.19,.022,.05,[s*.825,.435,2.225],{ry:s*.60,q:.006});K.kotak(o.pc,.022,.12,.24,[s*1.165,.205,1.98],{q:.008})}},
 /* drift: mulut lebar terbuka, pendingin udara kelihatan, papan bawah dengan batang penyangga, kait derek */(K,o,U)=>{pelat(K,o.pc,geser(DP,t=>.075+.06*t),.17,.25,.026);pelat(K,U.kb,geser(DP,t=>.19+.05*t),.112,.13,.005);K.kotak(U.ht,1.28,.25,.05,[0,.385,2.372],{q:.03});if(!o.md.turbo){K.kotak(U.pk,1.0,.17,.05,[0,.385,2.388],{q:.012});for(let i=0;i<5;i++)K.kotak(U.ht,.98,.008,.054,[0,.318+i*.033,2.391],{q:.002});for(const s of[-1,1])K.kotak(U.cr,.09,.19,.07,[s*.55,.385,2.388],{q:.02})}for(const s of[-1,1]){K.pipa(U.pk,[[s*.46,.33,2.42],[s*.49,.23,2.49],[s*.52,.128,2.535]],.011,4);for(let i=0;i<3;i++)K.kotak(U.ht,.17,.026,.05,[s*.86,.34+i*.052,2.17],{ry:s*.66,rz:s*.25,q:.006});K.kotak(U.kb,.022,.15,.36,[s*1.20,.19,2.02],{q:.008})}K.cincin(U.mr,.058,.018,[.70,.29,2.40],{ry:HP,n:16})}];
const SAMPING=[null,(K,o,U,A)=>{
 // rok samping
 bilah(K,U.kb,[[1.02,1.0],[1.17,.93],[1.205,.5],[1.205,-.5],[1.19,-.84],[1.02,-.87]],.118,.146);for(const s of[-1,1]){K.kotak(A,.016,.022,1.62,[s*1.207,.132,.02],{q:.005});K.kotak(U.kb,.024,.2,.38,[s*1.196,.235,-.64],{q:.01});K.kotak(A,.028,.028,.3,[s*1.196,.318,-.62],{q:.008});K.kotak(U.ht,.03,.13,.34,[s*1.09,.47,-.72],{q:.02})}},(K,o,U)=>{const{pc}=o;
 // rok samping tebal yang menyambung spatbor depan ke belakang
 bilah(K,pc,[[1.0,1.02],[1.15,.98],[1.225,.7],[1.235,.2],[1.25,-.5],[1.29,-.84],[1.0,-.9]],.165,.29,.026);bilah(K,U.kb,[[1.0,1.02],[1.18,.98],[1.255,.7],[1.265,.2],[1.28,-.5],[1.31,-.84],[1.0,-.9]],.122,.166);for(const s of[-1,1])K.kotak(U.kb,.026,.16,.3,[s*1.285,.225,-.66],{q:.01});},(K,o,U)=>{const{D}=o;
 // pipa pelindung samping dan karpet lumpur
 for(const s of[-1,1]){K.pipa(U.ht,[[s*1.06,.2,.98],[s*1.2,.2,.84],[s*1.225,.2,.1],[s*1.225,.2,-.62],[s*1.08,.2,-.84]],.042,20);for(const z of[.55,-.3])K.kotak(U.ht,.16,.03,.06,[s*1.13,.2,z],{q:.008});if(!D.sumbu)for(const[z,x]of[[.985,1.0],[-1.785,1.04]]){K.kotak(U.mr,.32,.31,.022,[s*x,.215,z],{q:.008,rx:z<0?.12:.05});K.kotak(U.pt,.2,.05,.026,[s*x,.2,z-.004],{q:.006,rx:z<0?.12:.05})}}},
 /* jalanan: rok sewarna badan dengan garis hitam di bawahnya */(K,o,U)=>{bilah(K,o.pc,[[1.0,1.0],[1.13,.95],[1.165,.6],[1.165,-.5],[1.17,-.84],[1.0,-.88]],.165,.262,.022);bilah(K,U.kb,[[1.0,1.0],[1.15,.95],[1.195,.6],[1.195,-.5],[1.20,-.84],[1.0,-.88]],.135,.163,.005)},
 /* drift: papan datar lebar dengan batang penyangga dan sirip di ujung belakang */(K,o,U)=>{bilah(K,U.kb,[[1.0,1.02],[1.20,.97],[1.29,.6],[1.29,-.6],[1.31,-.86],[1.0,-.9]],.118,.138,.005);for(const s of[-1,1]){for(const z of[.62,.05,-.5])K.pipa(U.pk,[[s*1.09,.30,z],[s*1.17,.225,z],[s*1.245,.138,z]],.011,4);profil(K,U.mr,[[-.42,.138],[-.86,.138],[-.88,.36],[-.80,.36]],.022,s*1.285,.005)}}];
const BELAKANG=[null,(K,o,U,A)=>{
 // sirip angin bawah belakang
 pelat(K,U.kb,geser(BL,t=>.13-.07*t,-1),.128,.156);K.kotak(U.kb,1.5,.026,.3,[0,.325,-1.945],{rx:.36,q:.008});for(let i=-4;i<=4;i++)K.kotak(U.ht,.022,.2,.25,[i*.172,.245,-1.94],{q:.006});for(const s of[-1,1])K.kotak(A,.024,.21,.26,[s*.79,.245,-1.935],{q:.008});for(const s of[-1,1])K.kotak(U.ht,.24,.15,.04,[s*.83,.47,-1.878],{ry:-s*.16,q:.015});},(K,o,U)=>{const{pc}=o;
 // bemper belakang, knalpot ganda di tengah, dan ekor bebek
 pelat(K,pc,geser(BL,t=>.05+.07*t,-1),.19,.34,.028);pelat(K,U.kb,geser(BL,t=>.10+.06*t,-1),.128,.192);for(let i=-3;i<=3;i++)if(i)K.kotak(U.ht,.024,.14,.24,[i*.24,.2,-2.0],{q:.006});for(const s of[-1,1]){K.tabung(U.cr,.105,.1,.24,[s*.125,.265,-2.03],{rx:HP,n:18});K.tabung(U.ht,.085,.085,.02,[s*.125,.265,-2.148],{rx:HP,n:16})}},(K,o,U)=>{const{md}=o;
 // palang belakang dan kait derek
 pelat(K,U.pl,geser(BL,t=>.04+.04*t,-1),.19,.34,.024);K.pipa(U.ht,[[-.84,.26,-1.9],[-.8,.4,-2.08],[0,.42,-2.11],[.8,.4,-2.08],[.84,.26,-1.9]],.034,20);K.cincin(U.mr,.062,.02,[.56,.27,-2.1],{ry:HP,n:16});if((md.mesin||1)<3)K.kotak(U.ht,.46,.05,.3,[0,.945,1.36],{rx:.3,q:.02})},
 /* jalanan: bemper sewarna badan, tatakan hitam, dua pasang pipa bulat */(K,o,U)=>{pelat(K,o.pc,geser(BL,t=>.035+.05*t,-1),.215,.345,.028);K.kotak(U.ht,1.30,.13,.16,[0,.215,-1.955],{q:.03});for(let i=-2;i<=2;i++)K.kotak(U.kb,.022,.13,.24,[i*.17,.195,-1.985],{q:.005});for(const s of[-1,1])for(const x of[.56,.76]){K.tabung(U.cr,.075,.07,.20,[s*x,.27,-2.0],{rx:HP,n:16});K.tabung(U.ht,.058,.058,.02,[s*x,.27,-2.10],{rx:HP,n:14})}},
 /* drift: kisi terbuka, palang besi, satu knalpot besar, sirip panjang, kait derek */(K,o,U)=>{K.kotak(U.ht,1.52,.24,.05,[0,.35,-1.925],{q:.03});for(let i=0;i<4;i++)K.kotak(U.pl,1.46,.008,.056,[0,.27+i*.052,-1.93],{q:.002});K.pipa(U.pk,[[-.78,.30,-1.88],[-.70,.33,-2.03],[0,.34,-2.06],[.70,.33,-2.03],[.78,.30,-1.88]],.030,18);for(let i=-3;i<=3;i++)K.kotak(U.kb,.018,.18,.42,[i*.21,.165,-1.98],{rx:.14,q:.004});K.tabung(U.cr,.125,.105,.36,[.50,.37,-2.06],{rx:HP-.22,n:20});K.tabung(U.ht,.105,.105,.02,[.50,.408,-2.235],{rx:HP-.22,n:18});K.cincin(U.mr,.058,.018,[-.62,.23,-2.05],{ry:HP,n:16})}];
const EKOR=[null,/* leher angsa */(K,o,U,A)=>{const khusus=o.D.dino||o.D.hiu||o.D.roket;
 // sayap besar leher angsa
 if(!khusus){const W=[[-1.6,1.452],[-1.66,1.49],[-1.8,1.512],[-1.96,1.545],[-2.06,1.585],[-2.055,1.565],[-1.95,1.51],[-1.8,1.468],[-1.68,1.442]];profil(K,U.kb,W,2.12,0,.006);profil(K,A,[[-2.075,1.62],[-2.13,1.665],[-2.19,1.72],[-2.182,1.7],[-2.12,1.64]],2.08,0,.004);
  for(const s of[-1,1]){profil(K,U.kb,[[-1.52,1.38],[-1.56,1.6],[-1.72,1.68],[-2.24,1.76],[-2.26,1.5],[-2.1,1.38]],.03,s*1.07,.006);profil(K,A,[[-1.6,1.565],[-1.72,1.625],[-2.2,1.7],[-2.2,1.655],[-1.72,1.585]],.036,s*1.07,.004);profil(K,U.ht,[[-1.36,1.0],[-1.36,1.05],[-1.48,1.36],[-1.62,1.54],[-1.78,1.58],[-1.8,1.5],[-1.7,1.47],[-1.6,1.34],[-1.56,.98]],.034,s*.46,.006)}}},/* ekor bebek */(K,o,U)=>{const{pc}=o;
 profil(K,pc,[[-1.64,.965],[-1.74,.985],[-1.9,1.045],[-2.06,1.135],[-2.085,1.12],[-2.0,1.0],[-1.9,.9],[-1.72,.86]],1.86,0,.02);profil(K,U.kb,[[-2.03,1.115],[-2.1,1.16],[-2.115,1.145],[-2.06,1.09]],1.84,0,.004)}];
const atapReli=(K,o,U)=>{const{D}=o;
 // lampu di atap dan cerobong udara di samping kaca
 if(!D.buka){const y=1.2;K.kotak(U.ht,1.16,.05,.1,[0,y-.02,.24],{q:.02});for(const x of[-.42,-.14,.14,.42])o.lampu.push([x,y+.06,.27,.1])}
 K.pipa(U.pl,[[1.02,.8,1.02],[1.05,.9,.86],[1.0,1.02,.66],[.9,1.2,.42],[.89,1.3,.36]],.042,20);K.kotak(U.pl,.11,.11,.1,[.89,1.34,.38],{q:.03});K.kotak(U.ht,.08,.075,.02,[.89,1.345,.43],{q:.006});};
// bagian yang dipakai: pilihan sendiri menang, kalau tidak ada ikut paket bodykit
export const BAGIAN=['Standar','Balap','Lebar','Reli','Jalanan','Drift'],bagianKit=md=>{const k=md.kit||0;return{k,d:md.bdp||k,s:md.bsm||k,b:md.bbl||k,ada:!!(k||md.bdp||md.bsm||md.bbl||md.spoiler>3)}};
// ---------- pelebar spatbor: melingkar pas di sekeliling tiap roda ----------
// penampangnya melengkung dari badan ke bibir ban, makin tipis di kedua ujungnya
const SUDUT=[[-1.95,.73],[-1.87,.98],[-1.8,1.06],[-1.65,1.1],[1.75,1.1],[1.95,1.04],[2.1,.93],[2.25,.78],[2.4,.35]],sudut=z=>{if(z<=SUDUT[0][0])return SUDUT[0][1];for(let i=1;i<SUDUT.length;i++)if(z<=SUDUT[i][0]){const[a,b]=SUDUT[i-1],[c,d]=SUDUT[i];return b+(d-b)*(z-a)/(c-a)}return .35};
function sepatbor(K,o,k,yb){const U=bahanK(),{D,rd}=o;if(D.sumbu)return;const PI=Math.PI;for(const w of rd){const q=w.q.position,r=w.r,s=w.s,dp=w.depan,zw=dp?1.485:-1.314,cy=q.y-yb,kz=(o.f(1,.5,zw+.15)[2]-o.f(1,.5,zw-.15)[2])/.3,yt=o.f(s*1.05,.83,zw)[1],tutup=k==2;
  // permukaan samping badan di ketinggian y: dicari balik lewat rumus badannya
  const kulit=(y,dz)=>{let a=.05,b=.93;for(let i=0;i<13;i++){const m=(a+b)/2;o.f(1.05,m,zw)[1]<y?a=m:b=m}return Math.abs(o.f(s*Math.min(a<.76?1.1:1.1-.1*((a-.76)/.11)**1.6,sudut(zw+dz/kz)),a,zw+dz/kz)[0])};
  // lubang spatbor bisa lebih tinggi dari rodanya. Gaya lebar menutupnya, dua gaya lain mengikuti tepinya
  const r0=r*1.085,ay=tutup?r0:Math.max(r0,yt-cy),az=tutup?r0:Math.max(r0,.43*kz),A=(c,n)=>1/Math.hypot(c/az,n/ay),bt=tutup?yt+.03-cy-r0:0,LB=c=>Math.max((k==1?.13:k==2?.17:.2)*r,bt*(1-Math.abs(c)**2.2))*(1+(k==1?.2:.85*Math.min(1,kz**2/D.w))*Math.abs(c)**1.6),tp=n=>.22+.78*sm(-.05,.55,n),lb=(k==1?.045:k==2?(dp?.115:.13):.125)*Math.min(1.15,D.w),P=[];
  for(let i=0;i<=7;i++){const u=i/7*HP;P.push([Math.cos(u),Math.sin(u)])}P.push([-.03,.97],[-.03,-1]);
  const g=new T.LatheGeometry(P.map(p=>new T.Vector2(p[0]+2,p[1])),26,(s>0?PI:0)-.05,PI+.1).rotateZ(-s*HP),p=g.attributes.position;
  for(let i=0;i<p.count;i++){const y=p.getY(i),z=p.getZ(i),e=Math.hypot(y,z),c=z/e,n=y/e,u=e-2,h=p.getX(i)*s,R=A(c,n)+u*LB(c)*tp(n),x=kulit(cy+n*R,c*R)-.022+(h<0?-.08:h*lb*tp(n));p.setXYZ(i,s*x,cy+n*R,q.z+c*R)}g.computeVertexNormals();K.tambah(k==2?o.pc:k==3?U.pl:U.kb,g);
  // garis hitam di bibirnya dan baut-baut
  const bibir=(t,u,h)=>{const c=Math.cos(t),n=Math.sin(t),R=A(c,n)+u*LB(c)*tp(n);return[s*(kulit(cy+n*R,c*R)-.022+h*lb*tp(n)),cy+n*R,q.z+c*R]};
  if(k==2){const L=[];for(let i=0;i<=26;i++)L.push(bibir(-.05+(PI+.1)*i/26,-.02,1));K.pipa(U.kb,L,.012*D.w,30)}
  if(k>1)for(let i=0;i<6;i++)K.bola(k==2?U.pk:U.ht,.017,.017,.017,bibir(.42+(PI-.84)*i/5,.72,.7))}}
// lentur = pelentur geometri dari mobil.js, f = rumus badan yang sudah menggembung, tambah = memasang mesh ke badan
export function pasangKit(o){o.lampu=[];const{D,md,tipe,f,lentur,badan}=o,k=md.kit||0,yb=TINGGI[k]+(o.turun||0),K=rakit(),U0=bahanK(),A=U0[aksen(o.warna)],g=bagianKit(md),w=md.spoiler==5||k==1&&!(md.spoiler>0)?1:0,bb=k==2||md.spoiler==4;DEPAN[g.d]?.(K,o,U0,A);SAMPING[g.s]?.(K,o,U0,A);if(k==3)atapReli(K,o,U0);BELAKANG[g.b]?.(K,o,U0,A);if(w)EKOR[1](K,o,U0,A);if(bb)EKOR[2](K,o,U0);
 for(const[m,L]of K.M){const g=K.satu(L),n=g.attributes.position.count,i=new Uint32Array(n);for(let j=0;j<n;j++)i[j]=j;const e=new T.Mesh(lentur({p:g.attributes.position.array,n:g.attributes.normal.array,i},f),m);e.castShadow=true;badan.add(e)}
 const Q=rakit(),U=bahanK();if(k)sepatbor(Q,o,k,yb);for(const[x,y,z,r]of o.lampu){const p=f(x,y,z);p[1]+=r>.11?0:.03;Q.tabung(U.ht,r*1.12,r*.9,.11,p,{rx:HP,n:20});Q.cincin(U.cr,r*1.05,.011,[p[0],p[1],p[2]+.058],{n:22});Q.tabung(U.lk,r*.97,r*.97,.016,[p[0],p[1],p[2]+.058],{rx:HP,n:20})}Q.jadi(badan);
 // garis lampu rem di sayap atau ekor
 if(bb&&!D.dino&&!D.hiu&&!D.roket){const y=1.075,z=-2.083;{const p=f(0,y,z),q=f(.86,y,z),e=new T.Mesh(new T.BoxGeometry(Math.abs(q[0])*2,.022,.014),bahanK().tail);e.position.set(0,p[1],p[2]-.012);badan.add(e);o.rem.push(e)}}}
