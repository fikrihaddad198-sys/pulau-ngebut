// Fisika tambahan: suhu dan tekanan ban, gardan, kontrol stabilitas, peta ECU, bensin balapan, mode mesin, dan energi dari rem.
// Mode Anak cuma dapat gambarnya (warna ban), tidak ada pengaruh ke mobil.
import * as T from 'three';
import * as W from './dunia.js';
import * as MB from './mobil.js';
import * as SK from './sirkuit.js';
const clamp=T.MathUtils.clamp,lerp=T.MathUtils.lerp;
// ---------- suhu ban ----------
// tiap jenis ban: [suhu paling pas, toleransi, cepat panas]
export const SUHU=[[78,16,1.22],[86,17,1],[95,18,.88],[50,18,1.1]];
export const sh=[45,45,45,45];// kiri depan, kanan depan, kiri belakang, kanan belakang
export const setSuhu=v=>{for(let i=0;i<4;i++)sh[i]=v};
// suhu udara dan aspal: siang 32, malam 23, salju mendekati nol
export function udara(x=0,z=0){const k=W.kondisi,d=W.daerah(x,z);return 32-9*k.malam-(d==1?25:0)+(d==2?9:0)-9*k.hujan}
// o = {ban, basah, rem, gas, v}. n = pengali cepat panas
export function ban(dt,s,o){const Q=SUHU[o.ban]||SUHU[1],v=o.v,vk=v/((s.maks||50)*.8),ud=udara(s.p.x,s.p.z),lat=Math.min(1.5,Math.abs(s.yaw)*v/(s.c0||22)),sl=clamp((s.slip-1.7)*.17,0,1.3),kn=clamp(s.yaw*v*.03,-.75,.75),hs=Q[2]*(1-.12*(s.set?.tekan||0)),c=.034*(1+1.1*(o.basah||0))*(1+.35*Math.min(1,v/60)),dr=s.jenis=='salju'||s.jenis=='es'?.03:0,mt=s.udara>0||s.terbang||s.jenis=='laut';
 for(let i=0;i<4;i++){const dp=i<2,sisi=1+(i%2?kn:-kn);let h=mt?0:.46*vk+1.55*lat*lat*sisi+(dp?.12+(o.rem&&v>4?1.6*Math.min(1,vk*1.7):0)+(s.kn||0)*4:(o.gas?.3*Math.min(1,v/12):0)+sl*(o.anak?9:2.2)+(s.sel||0)*4);if(s.lc>0&&!dp)h+=9;sh[i]=clamp(sh[i]+(h*hs-(sh[i]-ud)*(c+dr))*dt,-5,175)}}
// 1 = pas, turun kalau dingin atau kepanasan. Selisihnya kecil supaya tetap enak dimainkan
const luar=(t,Q)=>clamp((Math.abs(t-Q[0])-Q[1])/36,0,1);
export function gripSuhu(b,basah=0){const Q=SUHU[b]||SUHU[1];let g=0;for(const t of sh)g+=1.012-(b!=3&&basah>.3?.035:.075)*Math.pow(luar(t,Q),1.25);return g/4}
// ban kepanasan lebih cepat habis
export const ausSuhu=(b,i)=>{const Q=SUHU[b]||SUHU[1],t=sh[i];return t>Q[0]+Q[1]?1+.45*luar(t,Q):1};
// -1 dingin .. 0 pas .. 1 kepanasan
export const rasaSuhu=(b,i)=>{const Q=SUHU[b]||SUHU[1],d=sh[i]-Q[0];return Math.abs(d)<=Q[1]?0:Math.sign(d)*Math.max(.25,luar(sh[i],Q))};
export const rata=()=>(sh[0]+sh[1]+sh[2]+sh[3])/4;
const WD=new T.Color('#4aa8ff'),WP=new T.Color('#3ddc78'),WH=new T.Color('#ff3b2a'),wk=new T.Color;
export const warnaSuhu=(b,i)=>{const r=rasaSuhu(b,i);return'#'+wk.copy(WP).lerp(r<0?WD:WH,Math.min(1,Math.abs(r)*1.5)).getHexString()};
// ---------- bensin balapan dan mode mesin ----------
// [nama, tenaga, top speed, boros]
export const MODE=[['Hemat',.93,.985,.66],['Normal',1,1,1],['Ngebut',1.055,1.012,1.45]];
export function mulaiBensin(b,o,rk){b.mm=1;/* racikan boros ikut memakan bensin balapan */b.rkB=1+((rk?.boros||1)-1)*.6;b.bbm=o.bbm??1?1:0;b.bbA=0;b.bbM=b.m;b.bbL=1;b.bbK=0}
// satu tangki cukup buat gas penuh sepanjang balapan di mode Normal. Mode Ngebut terus-terusan = habis sebelum finis
export function bensin(b,dt,m,gas){if(!b.bbm||b.beres||b.t<0||b.pt.st>1)return 0;const n=b.v*dt*(gas?1:.2)*MODE[b.mm][3]*(b.rkB||1)/(SK.ujung(b)*1.06*(b.a.tangki||1));m.bb=Math.max(0,m.bb-n);b.bbA+=n;return n}
// cukup atau tidak sampai finis dengan cara nyetir yang sekarang: plus = sisa, minus = kurang (bagian dari tangki)
export function sisaBensin(b,m){const jl=b.m-b.bbM,rs=Math.max(0,SK.ujung(b)-b.m);if(jl<b.J.L*.12)return null;return m.bb-b.bbA/jl*rs}
export function isiBensin(b){b.bbA=0;b.bbM=b.m;b.bbK=0}
export const tenagaMode=(b,m)=>!b?.bbm?1:m.bb<=0?.34:MODE[b.mm][1]*(1-.024*(m.bb-.5)),lajuMode=(b,m)=>!b?.bbm?1:m.bb<=0?.55:MODE[b.mm][2];
// energi rem: ngerem dari laju tinggi mengisi nitro
export function energi(dt,s,k,v){if(!k.mundur||v<9||s.udara>0||s.vMundur)return 0;const n=dt*.075*Math.min(1.2,v/32);s.nitro=Math.min(1,s.nitro+n);return n}
// ---------- angka mesin buat layar setelan ----------
export const MASSA=(D,t)=>D.ms||(D.motor?210:D.rangka?D.rangka=='gokart'?190:760:D.kotak?4200:t=='limo'?1900:D.w>2?2300:t=='mini'?920:1240);
export function dyno(t,md){const D=MB.TIPE[t],k=MB.kemampuan(t,md),s=MB.setelan(md),rg=MB.racikan(t,md).g,pt=MB.pangkat(md,D,rg),a=k.tenaga*k.rapat,ms=MASSA(D,t);let pw=0;for(let i=1;i<50;i++){const v=k.maks*i/50;pw=Math.max(pw,ms*a*(1-Math.pow(v/k.maks,pt))*v)}
 const hp=Math.round(pw/745.7*(D.kotak?.4:.82)/5)*5,rm=D.motor?11500:D.kotak?3200:D.listrik?16000:Math.round((5200+2400*D.nada)/100)*100,p=D.listrik?.3:clamp(.5+.075*s.ecu+.02*(md.turbo||0)+(D.motor?.12:.11*(D.nada-1))+.045*rg,.3,.82),tq=u=>u<p?1-.52*Math.pow((p-u)/p,1.7):1-(.62-.05*(md.turbo||0))*Math.pow((u-p)/(1-p+.12),1.8),U=[],n=26;let m=0,up=0;for(let i=0;i<=n;i++){const u=.12+.88*i/n,h=tq(u)*u;if(h>m){m=h;up=u}U.push([u,tq(u),h])}
 const nm=Math.round(hp*7127/(up*rm)/tq(up)/5)*5;return{hp,nm,rHp:Math.round(up*rm/100)*100,rNm:Math.round(p*rm/100)*100,U:U.map(([u,q,h])=>[u,q,h/m])}}
