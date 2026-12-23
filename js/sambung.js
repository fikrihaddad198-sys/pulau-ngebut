// Menyambungkan dua sampai empat HP. Urutannya:
// 1. HP saling mencari lewat server penghubung. 2. Dicoba sambungan langsung antar-HP (WebRTC).
// 3. Kalau jaringannya tidak mengizinkan, misalnya salah satu HP jadi hotspot, datanya dititipkan lewat papan pesan umum.
// Yang dikirim cuma keadaan mobil: tidak ada nama, tidak ada obrolan.
const NS='pulau-ngebut-1',MAKS=4,now=()=>performance.now(),acak=n=>{const h='abcdefghjkmnpqrstuvwxyz23456789',b=crypto.getRandomValues(new Uint8Array(n));return[...b].map(v=>h[v%h.length]).join('')};
const ES={iceServers:[{urls:['stun:stun.l.google.com:19302','stun:stun.cloudflare.com:3478']},{urls:['turn:eu-0.turn.peerjs.com:3478','turn:us-0.turn.peerjs.com:3478'],username:'peerjs',credential:'peerjsp'}]};
const JALUR={peer:'wss://0.peerjs.com/peerjs',mqtt:['wss://broker.emqx.io:8084/mqtt','wss://broker.hivemq.com:8884/mqtt','wss://mqtt.eclipseprojects.io/mqtt']};
// ---------- penghubung 1: PeerServer. Tiap HP menempati satu nomor kursi di kamar yang sama ----------
class Kursi{constructor(url,K){Object.assign(this,{url,K});this.k=0;this.ok=false;this.mati=false;this.coba=0;this.masuk()}
 id(k){return`${NS}-${this.K.kode}-${k}`}
 masuk(){if(this.mati)return;this.ok=false;const k=this.k,w=this.w=new WebSocket(`${this.url}?key=peerjs&id=${this.id(k)}&token=${acak(10)}&version=1.5.5`);const lama=setTimeout(()=>w.close(),9000);
  w.onmessage=e=>{let m;try{m=JSON.parse(e.data)}catch(_){return}if(m.type=='OPEN'){clearTimeout(lama);this.ok=true;this.coba=0;clearInterval(this.hb);this.hb=setInterval(()=>w.readyState==1&&w.send('{"type":"HEARTBEAT"}'),5000);this.K.terbuka()}
   else if(m.type=='ID-TAKEN'){w.onclose=null;w.close();clearTimeout(lama);this.k=(k+1)%MAKS;setTimeout(()=>this.masuk(),this.k?60:1500)}
   else if(m.payload&&(m.type=='OFFER'||m.type=='ANSWER'||m.type=='CANDIDATE'))this.K.masuk(m.payload)};
  w.onclose=()=>{clearTimeout(lama);clearInterval(this.hb);this.ok=false;if(!this.mati)setTimeout(()=>this.masuk(),Math.min(12000,1200*2**this.coba++))}}
 kirim(m){if(!this.ok||this.w.readyState!=1)return;for(let k=0;k<MAKS;k++)if(k!=this.k)this.w.send(JSON.stringify({type:m.s?m.s.type=='offer'?'OFFER':'ANSWER':'CANDIDATE',dst:this.id(k),payload:m}))}
 tutup(){this.mati=true;clearInterval(this.hb);if(this.w){this.w.onclose=null;this.w.close()}}}
// ---------- penghubung 2: papan pesan MQTT umum, buat saling mencari dan buat menitipkan data. Isinya disandikan dengan kunci dari kode kamar ----------
const tx=new TextEncoder,rx=new TextDecoder,str=s=>{const b=tx.encode(s);return[b.length>>8,b.length&255,...b]},paket=(h,isi)=>{let n=isi.length;const l=[];do{let d=n%128;n=n>>7;if(n)d|=128;l.push(d)}while(n);return new Uint8Array([h,...l,...isi])};
class Papan{constructor(url,topik,kunci,K){Object.assign(this,{url,topik,kunci,K});this.mati=false;this.ok=false;this.coba=0;this.tulis=this.baca=Promise.resolve();this.sb=0;this.masuk()}
 async sandi(b){const iv=crypto.getRandomValues(new Uint8Array(12)),s=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},this.kunci,b)),o=new Uint8Array(12+s.length);o.set(iv);o.set(s,12);return o}
 async masuk(){if(this.mati)return;
  // surat wasiat: kalau HP ini mendadak putus, papan yang mengabari temannya
  const ws=await this.sandi(tx.encode(JSON.stringify({x:1,d:this.K.sid,n:acak(6)})));if(this.mati)return;let w;try{w=this.w=new WebSocket(this.url,'mqtt')}catch(_){return}w.binaryType='arraybuffer';const lama=setTimeout(()=>w.close(),9000);w.onopen=()=>w.send(paket(16,[...str('MQTT'),4,6,0,30,...str('pn'+acak(12)),...str(this.topik),ws.length>>8,ws.length&255,...ws]));
  // satu paket bisa datang terpotong-potong, jadi dikumpulkan dulu
  let sisa=new Uint8Array(0);w.onmessage=e=>{const b=new Uint8Array(sisa.length+e.data.byteLength);b.set(sisa);b.set(new Uint8Array(e.data),sisa.length);let i=0;for(;;){let j=i+1,n=0,g=0,d=128;while(j<b.length&&d&128){d=b[j++];n+=(d&127)<<g;g+=7}if(d&128||j+n>b.length)break;this.olah(w,b[i]>>4,b.slice(j,j+n),lama);i=j+n}sisa=b.slice(i)};
  w.onclose=()=>{clearTimeout(lama);clearInterval(this.hb);if(this.ok){this.ok=false;this.K.o.status?.()}if(!this.mati)setTimeout(()=>this.masuk(),Math.min(20000,2000*2**this.coba++))}}
 olah(w,j,p,lama){if(j==2&&p[1]==0)w.send(paket(130,[0,1,...str(this.topik),0]));else if(j==9){clearTimeout(lama);this.ok=true;this.coba=0;clearInterval(this.hb);this.hb=setInterval(()=>w.readyState==1&&w.send(new Uint8Array([192,0])),12000);this.K.terbuka()}
  else if(j==3){const q=p.slice(2+(p[0]<<8|p[1]));if(q.length>9000)return;this.baca=this.baca.then(async()=>{const s=new Uint8Array(await crypto.subtle.decrypt({name:'AES-GCM',iv:q.slice(0,12)},this.kunci,q.slice(12)));s[0]==1?this.K.biner(this,s):this.K.masuk(JSON.parse(rx.decode(s)),this)}).catch(()=>{})}}
 taruh(b){return this.tulis=this.tulis.then(async()=>{if(!this.ok)return;const s=await this.sandi(b);if(this.ok&&this.w.readyState==1)this.w.send(paket(48,[...str(this.topik),...s]))}).catch(()=>{})}
 kirim(m){if(this.ok)this.taruh(tx.encode(JSON.stringify(m)))}
 // keadaan mobil: kalau jaringannya lagi macet, yang lama dilewati saja
 kirimBiner(b){if(!this.ok||this.sb>1||this.w.bufferedAmount>1500)return;this.sb++;this.taruh(b).then(()=>this.sb--)}
 tutup(){this.mati=true;clearInterval(this.hb);if(this.w){this.w.onclose=null;this.w.close()}this.ok=false}}
const kunciDari=async kode=>{const b=await crypto.subtle.importKey('raw',tx.encode(NS+kode),'PBKDF2',false,['deriveKey']);return crypto.subtle.deriveKey({name:'PBKDF2',salt:tx.encode('bintang-pulau'),iterations:120000,hash:'SHA-256'},b,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])},hash=async s=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',tx.encode(s)))].slice(0,10).map(v=>v.toString(16).padStart(2,'0')).join('');
// ---------- kamar ----------
// o: datang(sid), pergi(sid,diam), pesan(sid,obj), keadaan(sid,ArrayBuffer), status()
// P = teman yang (sedang) disambung, T = semua HP yang pernah kelihatan di kamar ini beserta papan tempat dia terlihat
export class Kamar{constructor(kode,o,jalur=JALUR){Object.assign(this,{kode,o,jalur});this.sid=acak(9);this.P=new Map;this.T=new Map;this.lihat=new Set;this.mati=false;this.L=[];this.B=[];this.tb=this.kr=0;this.mulai=this.ramai=now();if(jalur.peer)this.L.push(this.ks=new Kursi(jalur.peer,this));this.cad=setTimeout(()=>{if(!this.banyak())this.bukaPapan()},jalur.tunda??1500);this.tk=setInterval(()=>this.detak(),1000);addEventListener('pagehide',this.ph=()=>this.tutup(true))}
 async bukaPapan(){if(this.bp||this.mati||!crypto.subtle)return;this.bp=1;const k=await kunciDari(this.kode),t='pulau-ngebut/1/'+await hash(NS+'|'+this.kode);if(this.mati)return;for(const u of this.jalur.mqtt||[]){const b=new Papan(u,t,k,this);this.L.push(b);this.B.push(b)}}
 terbuka(){this.o.status?.();this.halo()}
 banyak(){let n=0;for(const p of this.P.values())if(p.siap)n++;return n}
 tersambung(){return this.L.some(l=>l.ok)}
 info(){let g=0,i=0,l=0;for(const p of this.P.values())if(p.siap)p.langsung?g++:i++;for(const[a,q]of this.T)if(now()-q.tl<9000&&!this.P.get(a)?.siap)l++;return{server:!!this.ks?.ok,papan:this.B.filter(b=>b.ok).length,dari:this.B.length,lihat:l,langsung:g,titip:i}}
 siar(m,L=this.L){m.d=this.sid;m.n=acak(6);for(const l of L)l.kirim(m)}
 halo(){if(!this.mati)this.siar({h:1,p:[...this.P.keys()]})}
 // papan tercepat yang juga dibuka temannya
 pilih(a){const q=this.T.get(a);if(!q)return null;if(q.cepat?.ok&&q.papan.has(q.cepat))return q.cepat;let b=null,u=0;for(const[k,v]of q.papan)if(k.ok&&v>u){b=k;u=v}return b}
 detak(){const t=now();for(const[a,p]of this.P){if(!p.siap){if(t-p.t0>11000)this.buang(a)}else if(p.langsung){if(p.putus&&t-p.putus>2500){if(this.pilih(a))this.gagalLangsung(p);else if(t-p.putus>6500)this.buang(a)}}else if(t-p.tt>9000)this.buang(a)}
  for(const[a,q]of this.T){if(t-q.tl>45000){this.T.delete(a);continue}if(this.P.get(a)?.siap||t-q.tl>6000)continue;const u=t-q.t0;if(u>1200)this.bukaPapan();if(u>(this.jalur.titip??2600)&&this.pilih(a))this.siar({k:a,t:1},this.B)}
  if(!this.halT||t-this.halT>(this.banyak()?8000:t-this.ramai<60000?1200:4500)){this.halT=t;this.halo()}}
 kenal(a,b,baru){let q=this.T.get(a);if(!q||now()-q.tl>20000)this.T.set(a,q={t0:now(),papan:new Map});q.tl=now();if(b){q.papan.set(b,q.tl);if(baru)q.cepat=b;const p=this.P.get(a);if(p)p.tt=q.tl}return q}
 biner(b,s){const a=rx.decode(s.slice(1,10));if(this.mati||a==this.sid||s.length>210)return;const p=this.P.get(a);if(!p?.siap)return;this.kenal(a,b);this.o.keadaan(a,s.slice(10).buffer)}
 masuk(m,b){if(this.mati||!m||typeof m!='object'||typeof m.d!='string'||m.d.length>12||m.d==this.sid)return;const a=m.d,baru=!this.lihat.has(m.n),awal=b&&!this.lihat.has('b'+m.n);if(m.n){this.lihat.add(m.n);if(b)this.lihat.add('b'+m.n);if(this.lihat.size>900)this.lihat=new Set([...this.lihat].slice(-400))}
  if(m.x){if(b){this.T.get(a)?.papan.delete(b);setTimeout(()=>{const p=this.P.get(a);if(p?.siap&&!p.langsung&&!this.T.get(a)?.papan.size)this.buang(a)},1500)}return}
  const q=this.kenal(a,b,awal);if(!baru||m.k&&m.k!=this.sid)return;let p=this.P.get(a);
  if(m.h){if(p?.siap){/* daftar kenalannya tidak memuat HP ini: dia sudah lupa, misalnya habis pindah aplikasi. Sambung ulang */if(!Array.isArray(m.p)||m.p.includes(this.sid)||now()-p.sejak<5000)return;this.buang(a,true);q.t0=now();p=null}if(this.P.size>=MAKS-1&&!p)return;if(this.sid<a){if(!p)this.sambung(a,true)}else if(!m.b)this.siar({h:1,b:1,k:a,p:[...this.P.keys()]});return}
  // t: minta dititipkan (1) dan jawabannya (2). m: pesan titipan
  if(m.t){if(!b||p?.langsung&&now()-p.tl<3000)return;this.jadiTitip(a);if(m.t==1)this.siar({k:a,t:2},this.B);return}
  if(m.m){if(typeof m.m!='object')return;if(!p?.siap)this.jadiTitip(a);if(this.P.get(a)?.siap)this.o.pesan(a,m.m);return}
  if(m.s&&m.s.type=='offer'){if(p?.siap&&!p.putus)return;if(p)this.buang(a,true);if(this.P.size>=MAKS-1)return;p=this.sambung(a,false);const pc=p.pc;pc.setRemoteDescription(m.s).then(()=>{p.rd=1;this.tuang(p);return pc.createAnswer()}).then(s=>pc.setLocalDescription(s)).then(()=>this.siar({k:a,s:pc.localDescription.toJSON?.()||pc.localDescription})).catch(()=>this.gagalLangsung(p));return}
  if(!p?.pc)return;if(m.s&&m.s.type=='answer'){if(p.pc.signalingState=='have-local-offer')p.pc.setRemoteDescription(m.s).then(()=>{p.rd=1;this.tuang(p)}).catch(()=>this.gagalLangsung(p))}else if(Array.isArray(m.c)){p.tn.push(...m.c.slice(0,30));if(p.rd)this.tuang(p)}}
 tuang(p){for(const c of p.tn.splice(0))p.pc?.addIceCandidate(c).catch(()=>{})}
 baru(a){const t=now(),p={sid:a,pc:null,siap:false,langsung:false,t0:t,tl:t,tt:t,tn:[],kc:[],antre:[],rd:0,putus:0};this.P.set(a,p);return p}
 resmi(p){p.siap=true;p.sejak=now();this.o.datang(p.sid);for(const m of p.antre.splice(0))this.o.pesan(p.sid,m);this.o.status?.()}
 jadiTitip(a){let p=this.P.get(a);if(p?.siap&&!p.langsung)return;if(!p){if(this.P.size>=MAKS-1)return;p=this.baru(a)}p.langsung=false;p.tt=now();p.siap?this.o.status?.():this.resmi(p)}
 // sambungan langsung tidak jadi: pindah ke titipan kalau bisa, kalau tidak ya dilepas
 gagalLangsung(p){const a=p.sid;if(this.P.get(a)!==p)return;if(p.siap&&(!p.langsung||this.pilih(a))){this.lepasPc(p);p.langsung=false;p.putus=0;p.tt=Math.max(p.tt,now()-4000);this.o.status?.()}else this.buang(a)}
 lepasPc(p){clearTimeout(p.kt);const c=p.pc;p.pc=null;if(p.r)p.r.onclose=null;p.r=p.k=null;if(c){c.onconnectionstatechange=c.onicecandidate=null;try{c.close()}catch(_){}}}
 sambung(a,tawar){const pc=new RTCPeerConnection(this.jalur.buntu?{iceServers:[],iceTransportPolicy:'relay'}:ES),p=this.baru(a);p.pc=pc;pc.onicecandidate=e=>{if(!e.candidate)return;p.kc.push(e.candidate.toJSON());clearTimeout(p.kt);p.kt=setTimeout(()=>this.siar({k:a,c:p.kc.splice(0)}),p.kc.length>6?0:120)};
  pc.onconnectionstatechange=()=>{if(p.pc!==pc)return;const s=pc.connectionState;if(s=='connected')p.putus=0;else if(s=='disconnected'){p.putus||=now();this.bukaPapan()}else if(s=='failed'||s=='closed')this.gagalLangsung(p)};
  const cek=()=>{if(p.pc!==pc||this.P.get(a)!==p||p.langsung||p.k?.readyState!='open'||p.r?.readyState!='open')return;p.langsung=true;p.tl=now();p.siap?this.o.status?.():this.resmi(p)},ch=c=>{c.binaryType='arraybuffer';if(c.label=='k'){p.k=c;c.onmessage=e=>{p.tl=now();if(p.siap&&e.data instanceof ArrayBuffer&&e.data.byteLength<200)this.o.keadaan(a,e.data)}}else{p.r=c;c.onmessage=e=>{p.tl=now();if(typeof e.data!='string'||e.data.length>6000)return;let m;try{m=JSON.parse(e.data)}catch(_){return}/* pesan bisa sampai sebelum kedua jalurnya terbuka di sisi ini: ditampung dulu */if(m&&typeof m=='object')p.siap?this.o.pesan(a,m):p.antre.length<20&&p.antre.push(m)};c.onclose=()=>{if(p.pc===pc)this.gagalLangsung(p)}}c.onopen=cek;cek()};
  if(tawar){ch(pc.createDataChannel('r'));ch(pc.createDataChannel('k',{ordered:false,maxRetransmits:0}));pc.createOffer().then(s=>pc.setLocalDescription(s)).then(()=>this.siar({k:a,s:pc.localDescription.toJSON?.()||pc.localDescription})).catch(()=>this.gagalLangsung(p))}else pc.ondatachannel=e=>ch(e.channel);return p}
 buang(a,diam){const p=this.P.get(a);if(!p)return;this.P.delete(a);this.lepasPc(p);this.halT=0;this.ramai=now();if(p.siap)this.o.pergi(a,!!diam)}
 // kirim: pesan penting, pasti sampai dan berurutan. kirimKeadaan: boleh hilang, yang penting cepat
 kirim(m,ke){let s;for(const[a,p]of this.P)if(p.siap&&(!ke||ke==a)){if(p.langsung&&p.r?.readyState=='open')p.r.send(s||=JSON.stringify(m));else this.pilih(a)?.kirim({k:a,d:this.sid,n:acak(6),m})}}
 kirimKeadaan(b){const t=now(),S=new Set;for(const[a,p]of this.P)if(p.siap){if(p.langsung&&p.k?.readyState=='open'){if(p.k.bufferedAmount<2000)p.k.send(b)}else{const q=this.pilih(a);if(q)S.add(q)}}this.kr=Math.min(200,this.kr+t-this.tb);this.tb=t;if(!S.size||this.kr<95)return;this.kr%=95;const u=new Uint8Array(10+b.byteLength);u[0]=1;u.set(tx.encode(this.sid),1);u.set(new Uint8Array(b),10);for(const q of S)q.kirimBiner(u)}
 tutup(cepat){if(this.mati)return;for(const[a,p]of this.P)if(p.siap)this.kirim({j:'dadah'},a);this.mati=true;clearTimeout(this.cad);clearInterval(this.tk);removeEventListener('pagehide',this.ph);const f=()=>{for(const l of this.L)l.tutup();for(const p of this.P.values())this.lepasPc(p);this.P.clear()};if(cepat)for(const l of this.L)l.tutup();else setTimeout(f,250)}}
