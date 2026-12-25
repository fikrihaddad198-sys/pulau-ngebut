// Start sendiri, start curian, dan safety car. Khusus mode Dewasa.
// Start: bawaannya mobil ditahan sampai GAS. Kalau "Start otomatis" dimatikan, mobil tidak ditahan: gas dan rem ditahan bareng, remnya dilepas waktu GAS. Bergerak duluan = penalti 5 detik.
// Safety car: ada mobil mutar di balapan panjang, mobil kuning memimpin barisan. Laju semua mobil dibatasi supaya tidak ada yang nyalip, lalu balapan lanjut.
import * as T from 'three';
import * as SK from './sirkuit.js';
import * as AT from './aturan.js';
const clamp=T.MathUtils.clamp,acak=(a,b)=>a+Math.random()*(b-a);let X;export const siap=k=>{X=k};
export const MULAI=-.45,DENDA=5;// MULAI = saat tulisan GAS muncul
// ---------- start ----------
export const sendiri=b=>!!b&&!b.a.anak&&!b.wk&&!b.a.md&&!b.a.nonton&&!b.sekolah&&!b.a.tanpaDenda&&b.o.mulai===0&&!!X.x().dw?.o.pen;
// tombol selama hitungan mundur. Mobil yang tenaganya kecil tidak punya launch control, jadi gas + rem = diam
export const kendali=(b,k)=>{if(!sendiri(b)){const g=k.gas&&X.setir.kuat?1:0;return{gas:g,mundur:g,nitro:0,belok:0}}const r=k.mundur||k.rt,g=k.gas&&(!r||X.setir.kuat)?1:0;return{gas:g,mundur:g&&r?1:0,nitro:0,belok:0}};
export function mulai(b){b.sc=null;b.scN=0;b.curi=0;b.rk=null;b.mA=b.m;b.ss=sendiri(b);for(const l of b.L){l.curi=0;l.pen=0;l.batas=null}
 if(b.a.anak||b.wk||b.a.md||b.a.nonton||b.sekolah)return;
 // sesekali ada lawan yang kepancing jalan duluan
 if(X.x().dw?.o.pen&&!b.a.tanpaDenda&&b.L.length>2&&Math.random()<.13){const l=b.L[Math.floor(Math.random()*b.L.length)];l.curi=acak(.3,.75);l.siap=-9}
 if(b.ss)X.kabar(X.setir.kuat?'Tahan GAS dan REM, lepas REM pas GAS':'Jangan gas sebelum tulisan GAS',3000)}
// lawan yang jalan duluan sudah boleh bergerak?
export const duluan=(b,l)=>l.curi>0&&b.t>MULAI-l.curi;
export function hitungan(b,t0){for(const l of b.L)if(l.curi>0&&!l.pen&&b.t>MULAI-l.curi+.25){l.pen=DENDA;b.kbC=l.nm}
 if(b.kbC&&b.t>.8){X.kabar(b.kbC+' start curian, kena +'+DENDA+' detik',3000);b.kbC=null}
 if(!b.ss)return;const g=b.m-b.mA;if(b.t<MULAI){if(!b.curi&&g>.4){b.curi=1;X.A.S.gagal();AT.denda(b,DENDA,'start curian')}}else if(b.rk==null&&g>.35){b.rk=Math.max(0,b.t-MULAI);if(!b.curi){if(b.rk<.42)X.pas('start');X.kabar('Reaksi '+b.rk.toFixed(2).replace('.',',')+' detik',1900)}}}
// ---------- safety car ----------
export const layak=b=>!!b.o.sc&&!b.a.anak&&!b.wk&&!b.a.nonton&&!b.sekolah&&(!b.a.md||b.a.mk=='tahan')&&!b.J.ujung&&b.L.length>=3&&!b.lintas.length&&SK.ujung(b)>=5200;
export const jalan=b=>!!b.sc&&b.sc.fs!='pergi';
const JR=9.5,DP=11;// jarak antar mobil di barisan, dan jarak ke safety car
function buat(){const G=X.bikinLain('sport',2),y=G.userData.atap||1.2,D=new T.Mesh(new T.BoxGeometry(1.06,.07,.3),new T.MeshStandardMaterial({color:'#14181d',roughness:.6}));D.position.set(0,y+.05,-.12);G.add(D);const L=[-1,1].map(s=>{const m=new T.Mesh(new T.BoxGeometry(.45,.14,.25),new T.MeshBasicMaterial({color:'#ffae00'}));m.position.set(s*.28,y+.15,-.12);G.add(m);return m});G.visible=false;return{G,L}}
export function siapkan(b){if(b.tt?.ins&&layak(b)){b.scM=buat();X.S.add(b.scM.G)}}
// batas laju pemain dipasang tepat sebelum mobilnya dihitung, karena bengkel juga mengatur batas yang sama
export const batasi=b=>{if(jalan(b)&&b.sc.bp<900)X.setir.batasV=b.sc.bp};
export function selesai(b){if(b?.scM){b.scM.G.removeFromParent();b.scM=null}if(b)b.sc=null;X.setir.batasV=999}
function keluar(b){const ld=Math.max(b.m,...b.L.filter(l=>l.fin==null).map(l=>l.m)),q=SK.di(b.J,ld+85,0,{});b.sc={fs:'kumpul',st:0,t:0,m:ld+85,mv:0,v:19,of:q.hi+6,q,G:b.scM.G,p:new T.Vector3,a:Math.atan2(q.dx,q.dz),hl:2.2,hw:1.02,dof:0,gR:0,kT:0,kd:0};b.scM.G.visible=true;X.A.S.hijau?.()}
// satu langkah. taruh = menaruh mobil di lintasan, dipakai juga untuk lawan
export function langkah(b,dt,taruh){const sc=b.sc,I=b.tt?.ins,uj=SK.ujung(b);
 if(!sc){if(b.scM&&!b.scN&&I?.l&&I.t>1.1&&!b.beres&&b.m<uj*.68){b.scN=1;if(b.paksaSC||Math.random()<.6)keluar(b)}return}
 const J=b.J;sc.t+=dt;SK.di(J,sc.m,sc.of,sc.q);const aman=SK.laju(J,b.vA,sc.q),cp=J.tol?.[sc.q.i]?29:23,lepas=()=>{for(const l of b.L)l.batas=null;sc.bp=999};
 if(b.beres&&sc.fs!='pergi'){lepas();sc.fs='pergi';sc.kd=0}
 // lampu di atap kedip bergantian, mati waktu mau masuk
 const kp=sc.fs=='kumpul'?Math.floor(sc.t*3.2)%2:2;b.scM.L.forEach((m,i)=>m.material.color.set(kp==2?'#4a3300':kp==i?'#ffb400':'#6b4a00'));
 if(sc.fs=='pergi'){sc.kd+=dt;sc.v+=clamp(Math.min(aman*.95,46)-sc.v,-14*dt,7*dt);sc.of+=(sc.q.hi+7-sc.of)*(1-Math.exp(-dt*1.1));sc.m+=sc.v*dt;taruh(sc,dt);if(sc.kd>3.2){sc.G.visible=false;b.sc=null}return}
 // barisan: urut dari yang terdepan. Yang ketinggalan satu putaran ikut pelan saja
 const A=[...b.L.filter(l=>l.fin==null&&!(l.pit&&l.pit.go!=null&&!l.pit.sd)),...(b.pt.st>1?[]:[b])].sort((p,q)=>q.m-p.m),m1=A.length?A[0].m:sc.m,Q=A.filter(c=>c.m>m1-.5*J.L),dp=sc.fs=='siap'?sc.mv:sc.m;let rapat=true;
 for(const l of b.L)l.batas=l.fin==null&&!Q.includes(l)?sc.v:null;
 Q.forEach((c,i)=>{const e=dp-DP-JR*i-c.m,b1=clamp((sc.fs=='siap'?sc.v2:sc.v)+e*.42,3,(sc.fs=='siap'?sc.v2:sc.v)+17);if(c===b)sc.bp=b1;else c.batas=b1;if(Math.abs(e)>(c===b?26:15))rapat=false});if(b.pt.st>1)sc.bp=999;
 if(sc.fs=='kumpul'){/* belum ada yang nyusul: ditungguin */const jauh=sc.m-m1;let vs=Math.min(aman*.78,cp);if(jauh>48)vs=Math.min(vs,14);sc.v+=clamp(vs-sc.v,-9*dt,5*dt);sc.of+=(0-sc.of)*(1-Math.exp(-dt*1.5));if((sc.kT-=dt)<0){sc.kT=2.2;X.kabar('Safety car. Ikutin, jangan nyalip',2700,'kuning')}if(sc.t>7&&rapat||sc.t>27){sc.fs='siap';sc.kd=0;sc.mv=sc.m;sc.v2=sc.v;X.kabar('Safety car masuk. Siap-siap',3300,'kuning')}}
 else{sc.kd+=dt;const q2=SK.di(J,sc.mv,0,{});sc.v2+=clamp(Math.min(SK.laju(J,b.vA,q2)*.78,cp)-sc.v2,-9*dt,5*dt);sc.mv+=sc.v2*dt;sc.v+=clamp(Math.min(aman*.95,46)-sc.v,-14*dt,8*dt);if(sc.kd>3.4){lepas();sc.fs='pergi';sc.kd=0;X.A.S.hijau?.()}}
 sc.m+=sc.v*dt;taruh(sc,dt)}
export const uji={keluar};
