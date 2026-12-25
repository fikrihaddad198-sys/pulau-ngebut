// Aturan balapan: cuaca dan jenis ban, pit stop, penalti, checkpoint, lalu lintas di lintasan, dan nebeng angin di belakang lawan.
// Dipakai dua mode. Mode Anak: tanpa penalti, pit-nya bergambar, dan lawan nungguin selama pit.
import * as T from 'three';
import * as W from './dunia.js';
import * as MB from './mobil.js';
import * as SK from './sirkuit.js';
import * as AR from './arena.js';
import * as TK from './tikungan.js';
const V=W.V,clamp=T.MathUtils.clamp,lerp=T.MathUtils.lerp,acak=(a,b)=>a+Math.random()*(b-a);let X;export const siap=k=>{X=k};
export let angkat=0;// mobil diangkat dongkrak waktu di pit
// ---------- ban: [nama, cengkraman kering, cengkraman basah, cepat aus] ----------
export const BAN=[['Lunak',1.05,.76,1.9],['Sedang',1,.8,1],['Keras',.968,.78,.5],['Hujan',.9,.965,1.15]],CUACA=['Cerah','Hujan','Berubah'];
export const gBan=(i,b)=>lerp(BAN[i][1],BAN[i][2],b),saranBan=b=>b.cu.basah>.45||b.cu.jalan?3:SK.ujung(b)>7000?2:1;
export const cepatAus=b=>BAN[b.ban][3]*(b.ban==3&&b.basah<.4?1.9:1)*(b.a.aus??(b.wajib?2.3:1));
// ---------- mulai ----------
// a.c = cuaca (0 cerah, 1 hujan, 2 berubah), a.p = wajib pit, a.r = rintangan dan chicane, a.l = lalu lintas
export function mulai(b,o){const a=b.a,an=a.anak,J=b.J;b.pen=0;b.dendaL=[];b.langgar=0;b.xpT=0;b.basah=a.c==1?1:0;b.cu={j:a.c||0,basah:b.basah,jalan:0,mulai:a.c==2?acak(.2,.34):9,hit:b.basah};b.ban=an?1:clamp(o.ban??1,0,3);b.wajib=!an&&a.p?1:0;b.pitAda=!b.wk&&!a.tanpaPit&&b.laps>1&&(an||a.p||a.c==2||b.laps>2);b.pt={st:0,n:0};b.neb=0;b.nebT=0;b.gh=0;b.sek=[];b.sekI=0;b.lintas=[];
 W.aturCuaca(a.c?b.basah:null);segarLaju(b);
 // giliran pit lawan: dibagi ke lap yang berbeda dan ke dua kotak, supaya tidak menumpuk
 if(b.wajib)b.L.forEach((l,i)=>{const n=Math.max(1,b.laps-1);l.pit={lap:1+i%n,bx:PB(Math.floor(i/n)),t:acak(2.9,4.2)}});for(const l of b.L)l.ban=a.c==1?3:1;
 const g=[];b.L.forEach((l,i)=>g.push([l.m,l.lane]));if(!b.wk)g.push([b.m,b.of,1]);b.ar=AR.pasang(X.S,J,b.arO={anak:an?1:0,slot:g,pit:b.pitAda,rt:a.r,basah:a.c?1:0,TK:TK.daftar(J),tanda:an?1:o.tanda,cp:b.a.cp??b.sekolah?.cp??1,sedikit:X.x().set.gambar<1?1:0,penonton:X.x().set.gambar<0?0:1});AR.aturBasah(b.basah);
 if(a.l&&!an)pasangLintas(b)}
const PB=i=>AR.PIT.kotak+11+11*(i%3);
export function selesai(b){W.aturCuaca(null);AR.lepas();angkat=0;for(const l of b.lintas||[])l.G.removeFromParent();const s=X.setir;s.gv=1;s.sel=s.kn=s.lcn=0}
// kecepatan ideal pemain dan lawan dihitung ulang tiap cengkraman lintasan berubah
export function segarLaju(b){const J=b.J,an=b.a.anak,kP=b.kemP,gp=gBan(b.ban,b.basah);b.cu.hit=b.basah;if(!an&&!(b.basah==0&&b.ban==1&&!b.pernah)){b.pernah=1;b.vP=SK.profil(J,{...kP,cengkram:kP.cengkram*gp},{rem:16*lerp(1,.9,b.basah),g:.98});SK.ubahPita(J,b.vP);TK.hitung(J,b.vP)}if(b.basah>0||b.vA0){b.vA0||=b.vA;const f=(i)=>SK.profil(J,{...b.kA,cengkram:b.kA.cengkram*gBan(i,b.basah)},{rem:21*lerp(1,.9,b.basah),g:1});b.vA=f(1);b.vH=f(3)}}
// ---------- lalu lintas: mobil biasa jalan pelan di lajur kiri ----------
const LT=[['taksi',-1],['truk',1],['bus',-1],['mini',8],['suv',9],['molen',4],['eskrim',-1]];
function pasangLintas(b){const n=clamp(Math.round(b.J.L/420),3,6);for(let i=0;i<n;i++){const[t,w]=LT[(i*3+b.laps)%LT.length],G=X.bikinLain(t,w),D=MB.TIPE[t],l={lin:1,G,tipe:t,hl:D.kotak?2.9:2.2,hw:D.kotak?1.25:1.02,m:120+i*(b.J.L-160)/n,v:12,cp:acak(11,16),of:0,sisi:i%3==2?-1:1,q:{},p:V(),a:0,st:0,dof:0,gR:0};SK.di(b.J,l.m,0,l.q);l.of=jalur(l);X.S.add(G);b.lintas.push(l)}}
const jalur=l=>l.sisi>0?l.q.hi-1.6:l.q.lo+1.6;
export function langkahLintas(b,dt,taruh,semua){for(const l of b.lintas){let vt=l.cp;for(const o of semua)if(o!==l){const d=o.m-l.m;if(d>0&&d<18&&Math.abs(o.of-l.of)<2.4)vt=Math.min(vt,Math.max(0,o.v-1))}l.v+=clamp(vt-l.v,-12*dt,5*dt);SK.di(b.J,l.m,0,l.q);l.dof=lerp(l.dof,clamp((jalur(l)-l.of)*1.4,-2.2,2.2),1-Math.exp(-dt*4));l.of=clamp(l.of+(l.dof+l.gR)*dt,l.q.lo-1,l.q.hi+1);l.gR*=Math.exp(-dt*3);l.m+=l.v*dt;/* sudah jauh ketinggalan: muncul lagi jauh di depan */if(l.m<b.m-130&&l.m<Math.min(...b.L.map(o=>o.m),b.m)-40){const m=b.m+acak(420,620);if(!semua.some(o=>o!==l&&Math.abs(o.m-m)<34)&&m<SK.ujung(b)+300){l.m=m;l.sisi=Math.random()<.7?1:-1;SK.di(b.J,m,0,l.q);l.of=jalur(l)}}taruh(l,dt)}}
// ---------- penalti ----------
export function denda(b,n,t){if(b.a.anak||b.wk||b.a.tanpaDenda||b.beres||!X.x().dw?.o.pen)return;b.pen+=n;b.dendaL.push([n,t]);X.tampilDenda(n,t)}
// keluar batas lintasan: tiga kali = penalti. Motong chicane langsung kena
export function batas(b,dt,bt,v){if(b.a.anak||b.a.tanpaDenda||b.t<1||b.beres||b.pt.st>1)return;if(b.lgr){if(bt<.15&&(b.lgT-=dt)<0)b.lgr=0;return}const ck=b.J.ck.find(c=>Math.abs(((b.s-c.s+b.J.L*1.5)%b.J.L)-b.J.L/2)<16);if(ck?bt>1.1:bt>1.5){b.lgW=(b.lgW||0)+dt;if(b.lgW>(ck?.04:.32)&&v>9){b.lgr=1;b.lgT=.8;b.lgW=0;if(ck){denda(b,5,'motong chicane');return}b.langgar++;if(X.x().dw?.o.pen&&!b.wk){if(b.langgar%3==0)denda(b,3,'keluar batas 3 kali');else X.kabarBalap('Batas lintasan '+b.langgar%3+'/3',2200,'hp')}}}else b.lgW=0}
// ---------- checkpoint ----------
export function checkpoint(b){const A=b.ar;if(!A||b.beres||b.wk&&!b.lapAda)return;const lp=b.wk?b.lapN+1:b.lapN,k=b.sekI;if(k<2&&b.m>=lp*b.J.L+A.cp[k]){const ts=b.t-b.lapMulai;b.sekI++;b.sek[k]=ts;X.checkpoint(k,ts)}}
// ---------- nebeng angin ----------
export function nebeng(b,dt,v,pas){const s=X.setir;if(b.slip>.3&&v>20&&!b.beres&&b.pt.st<2){b.neb+=dt;if(!b.nebS){b.nebS=1;X.A.S.angin?.(1)}b.nebJ=(b.nebJ||0)+dt;if(b.a.anak)s.bantu=1+.07*b.slip;if(b.neb>1.1&&!b.nebK){b.nebK=1;pas('nebeng');b.a.anak?.nebeng?.(b)}s.nitro=Math.min(1,s.nitro+dt*.05);if((b.nebT-=dt)<0){b.nebT=.045;const f=s.maju(),r=V(f.z,0,-f.x),d=Math.random()<.5?-1:1;X.semprot(s.p.clone().addScaledVector(f,3.2+Math.random()*1.5).addScaledVector(r,d*(1.05+Math.random()*.5)).add(V(0,.35+Math.random()*1.1,0)),1,'#ffffff',{s:.1,y:0,g:0,z:.2,b:-.4,umur:.34,a:.55*b.slip,keras:1,v:s.v.clone().multiplyScalar(.45)})}}
 else if(b.slip<.12){if(b.nebS&&b.a.anak)s.bantu=1;b.neb=0;b.nebK=0;b.nebS=0}}
// ---------- cuaca yang berubah di tengah balapan ----------
export function cuaca(b,dt){const c=b.cu;if(!c.j)return;if(c.j==2&&!c.jalan&&b.m>c.mulai*SK.ujung(b)){c.jalan=1;W.aturCuaca(1);X.kabarBalap(b.pitAda?'Hujan turun. Ban hujan ada di pit':'Hujan turun, jalannya licin',4200)}if(c.jalan){c.jt=(c.jt||0)+dt;if(c.jt>3)b.basah=Math.min(1,b.basah+dt/20)}AR.aturBasah(b.basah);if(Math.abs(b.basah-c.hit)>.16||b.basah==1&&c.hit!=1)segarLaju(b);
 // sebagian lawan masuk pit buat ganti ban hujan
 if(c.j==2&&b.basah>.4&&!c.lw&&b.pitAda){c.lw=1;b.L.forEach((l,i)=>{const ps=AR.letakPit(b.J),lp=Math.ceil((l.m-ps+160)/b.J.L);if((l.pit&&!l.pit.sd)||lp*b.J.L+ps+90>SK.ujung(b))return;if(i%3!=2)l.pit={lap:lp+(i%2&&(lp+1)*b.J.L+ps+90<SK.ujung(b)?1:0),bx:PB(i>>1),t:acak(2.9,4.2),hj:1}})}}
// kecepatan target lawan, sesuai ban yang dipasang
export const lajuLawan=(b,l,q)=>SK.laju(b.J,l.ban==3&&b.vH?b.vH:b.vA,q);
// ---------- pit ----------
export const G=9;
// lawan: pindah ke jalur pit, batas 65 km/jam, berhenti di kotaknya, lalu keluar lagi
export function pitLawan(b,l,dt,h){const p=l.pit;if(!p||p.sd)return h;const M=p.lap*b.J.L+AR.letakPit(b.J),d=l.m-M;if(d<-150)return h;if(d>AR.PIT.sampai){p.sd=1;l.aB=0;if(b.cu.j)l.ban=b.basah>.3||p.hj?3:1;return h}h.di=1;if(d>-95)h.oT=AR.latPit(b.J,d);if(d>AR.PIT.dari-8)h.vt=Math.min(h.vt,AR.PIT.laju);else h.vt=Math.min(h.vt,Math.sqrt(AR.PIT.laju**2+2*17*(AR.PIT.dari-8-d)));if(!p.go){const s=p.bx-d;/* kotaknya di sisi luar, jadi jalurnya tetap bisa dilewati */if(s<20)h.oT+=(b.J.pt||1)*2.3;if(s<26)h.vt=Math.min(h.vt,Math.max(0,s*1.5));if(s<.7){h.vt=0;l.v=0;p.t-=dt;if(p.t<=0)p.go=1}}return h}
// letak pit berikutnya di depan mobil (meter kumulatif), atau null kalau sudah tidak sempat
export const pitDepan=b=>{const J=b.J,p=AR.letakPit(J),M=Math.ceil((b.m-p+45)/J.L)*J.L+p;return M>260&&M+75<SK.ujung(b)?M:null};
export const bisaPit=b=>b.pitAda&&!b.beres&&b.pt.st<2&&b.t>4&&pitDepan(b)!=null;
export const perluPit=b=>b.wajib&&!b.pt.n||b.cu.j==2&&(b.basah>.3?b.ban!=3:0);
export function pesan(b,on){if(!bisaPit(b))return;b.pt.st=on??!b.pt.st?1:0;if(b.pt.st)b.pt.ban=saranBan(b)}
// pemain: begitu dipesan, mobil dibawa masuk sendiri. Hasil true = fisika biasa berhenti dulu
export function pitPemain(b,dt,t){const p=b.pt,s=X.setir,J=b.J,P=AR.PIT;if(p.st==1){if(!bisaPit(b)){p.st=0;return false}const M=pitDepan(b),d=b.m-M,v=b.v,jr=Math.max(0,(v*v-P.laju*P.laju)/(2*19))+22;if(d>P.dari-jr&&d<P.dari+10){p.st=2;p.M=M;p.m=b.m;p.o=b.of;p.v=Math.max(9,v);p.k=0;p.sp=0;s.dS=s.dG=0}else if(d>=P.dari+10)p.st=0;if(p.st!=2)return false}
 if(p.st<2)return false;const d=p.m-p.M,an=b.a.anak;let vt=d<P.dari?Math.sqrt(P.laju**2+2*17*(P.dari-d)):P.laju;if(p.st==2){const r=P.kotak-d;vt=Math.min(vt,Math.max(.6,r*1.7));if(r<.12){p.st=3;p.v=0;p.t=p.T=an?2.6:2.2+1.5*X.parah();p.jd=0;X.pitMulai(b)}}
 if(p.st==3){p.v=0;p.k=Math.min(1,p.k+dt*3.2);p.t-=dt;p.jd-=dt;const u=1-clamp(p.t/p.T,0,1);angkat=.34*clamp(Math.min(u*7,(1-u)*7+(p.t<=0?0:.0)),0,1);if(p.t>0&&p.jd<0){p.jd=.16;X.A.S.pit?.();const f=s.maju(),r=V(f.z,0,-f.x),a=Math.random()<.5?1:-1,c=Math.random()<.5?1:-1;X.semprot(s.p.clone().addScaledVector(f,a*(b.hl*.6)).addScaledVector(r,c*(b.hw+.1)).add(V(0,.55,0)),5,'#ffd84a',{s:2.6,y:2,g:-8,z:.2,umur:.35,a:1,keras:1})}
  if(p.t<=0){if(!p.sp){p.sp=1;angkat=0;X.pitSelesai(b);X.A.S.hijau()}p.tg=(p.tg||0)+dt;if(an||X.gas()||p.tg>2.2){p.st=4;p.tg=0;p.v=3}}}
 if(p.st==4){p.k=Math.max(0,p.k-dt*2.6);if(d>=P.sampai){p.st=0;p.n++;p.k=0;AR.aturKru(0,t);s.v.copy(s.maju()).multiplyScalar(p.v);s.gm=Math.max(1,Math.min(s.ng,2));return false}}
 if(p.st!=3)p.v+=clamp(vt-p.v,-24*dt,12*dt);p.m+=p.v*dt;const o1=d<P.sampai-26?AR.latPit(J,d):lerp(AR.latPit(J,d),0,.6);p.o+=clamp((o1-p.o)*2.6,-Math.max(1.2,p.v*.3),Math.max(1.2,p.v*.3))*dt;
 const q=SK.di(J,p.m,p.o),q2=SK.di(J,p.m+2.4,p.o+clamp((o1-p.o)*2.6,-p.v*.3,p.v*.3)*2.4/Math.max(4,p.v),{}),a=Math.atan2(q2.x-q.x,q2.z-q.z);let w=a-s.arah;w=Math.atan2(Math.sin(w),Math.cos(w));s.arah+=w*Math.min(1,dt*9);s.p.set(q.x,q.y,q.z);s.v.set(Math.sin(s.arah)*p.v,0,Math.cos(s.arah)*p.v);s.yaw=s.vy=s.slip=s.macet=s.udara=0;s.st=lerp(s.st,clamp(-w*3,-1,1),.2);s.jenis='aspal';s.gigi=1;s.gm=1;s.rpm=lerp(s.rpm,p.st==3?.12:.2+.4*p.v/P.laju,.1);s.n.lerp(V(0,1,0),.1).normalize();AR.aturKru(p.k,t,[b.hl*.62,b.hw]);return true}
