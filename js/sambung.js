// Menyambungkan dua sampai empat HP secara langsung (WebRTC). Server gratis cuma dipakai untuk saling menemukan,
// setelah itu datanya lewat langsung antar-HP. Yang dikirim cuma keadaan mobil: tidak ada nama, tidak ada obrolan.
const NS='pulau-ngebut-1',MAKS=4,acak=n=>{const h='abcdefghjkmnpqrstuvwxyz23456789',b=crypto.getRandomValues(new Uint8Array(n));return[...b].map(v=>h[v%h.length]).join('')};
const ES={iceServers:[{urls:['stun:stun.l.google.com:19302','stun:stun.cloudflare.com:3478']},{urls:['turn:eu-0.turn.peerjs.com:3478','turn:us-0.turn.peerjs.com:3478'],username:'peerjs',credential:'peerjsp'}]};
const JALUR={peer:'wss://0.peerjs.com/peerjs',mqtt:['wss://broker.emqx.io:8084/mqtt','wss://broker.hivemq.com:8884/mqtt']};
// ---------- penghubung 1: PeerServer. Tiap HP menempati satu nomor kursi di kamar yang sama ----------
class Kursi{constructor(url,kode,sid,terima,buka){Object.assign(this,{url,kode,sid,terima,buka});this.k=0;this.ok=false;this.mati=false;this.coba=0;this.masuk()}
 id(k){return`${NS}-${this.kode}-${k}`}
 masuk(){if(this.mati)return;this.ok=false;const k=this.k,w=this.w=new WebSocket(`${this.url}?key=peerjs&id=${this.id(k)}&token=${acak(10)}&version=1.5.5`);const lama=setTimeout(()=>w.close(),9000);
  w.onmessage=e=>{let m;try{m=JSON.parse(e.data)}catch(_){return}if(m.type=='OPEN'){clearTimeout(lama);this.ok=true;this.coba=0;clearInterval(this.hb);this.hb=setInterval(()=>w.readyState==1&&w.send('{"type":"HEARTBEAT"}'),5000);this.buka()}
   else if(m.type=='ID-TAKEN'){w.onclose=null;w.close();clearTimeout(lama);this.k=(k+1)%MAKS;setTimeout(()=>this.masuk(),this.k?60:1500)}
   else if(m.payload&&(m.type=='OFFER'||m.type=='ANSWER'||m.type=='CANDIDATE'))this.terima(m.payload)};
  w.onclose=()=>{clearTimeout(lama);clearInterval(this.hb);this.ok=false;if(!this.mati)setTimeout(()=>this.masuk(),Math.min(12000,1200*2**this.coba++))}}
 kirim(m){if(!this.ok||this.w.readyState!=1)return;for(let k=0;k<MAKS;k++)if(k!=this.k)this.w.send(JSON.stringify({type:m.s?m.s.type=='offer'?'OFFER':'ANSWER':'CANDIDATE',dst:this.id(k),payload:m}))}
 tutup(){this.mati=true;clearInterval(this.hb);if(this.w){this.w.onclose=null;this.w.close()}}}
// ---------- penghubung 2, cadangan: papan pesan MQTT umum. Isinya disandikan dengan kunci dari kode kamar ----------
const tx=new TextEncoder,rx=new TextDecoder,str=s=>{const b=tx.encode(s);return[b.length>>8,b.length&255,...b]},paket=(h,isi)=>{let n=isi.length;const l=[];do{let d=n%128;n=n>>7;if(n)d|=128;l.push(d)}while(n);return new Uint8Array([h,...l,...isi])};
class Papan{constructor(url,topik,kunci,terima,buka){Object.assign(this,{url,topik,kunci,terima,buka});this.mati=false;this.ok=false;this.coba=0;this.masuk()}
 masuk(){if(this.mati)return;let w;try{w=this.w=new WebSocket(this.url,'mqtt')}catch(_){return}w.binaryType='arraybuffer';w.onopen=()=>w.send(paket(16,[...str('MQTT'),4,2,0,40,...str('pn'+acak(12))]));
  // satu paket bisa datang terpotong-potong, jadi dikumpulkan dulu
  let sisa=new Uint8Array(0);w.onmessage=e=>{const b=new Uint8Array(sisa.length+e.data.byteLength);b.set(sisa);b.set(new Uint8Array(e.data),sisa.length);let i=0;for(;;){let j=i+1,n=0,g=0,d=128;while(j<b.length&&d&128){d=b[j++];n+=(d&127)<<g;g+=7}if(d&128||j+n>b.length)break;this.olah(w,b[i]>>4,b.slice(j,j+n));i=j+n}sisa=b.slice(i)};
  w.onclose=()=>{clearInterval(this.hb);this.ok=false;if(!this.mati)setTimeout(()=>this.masuk(),Math.min(20000,2500*2**this.coba++))}}
 async olah(w,j,p){if(j==2&&p[1]==0)w.send(paket(130,[0,1,...str(this.topik),0]));else if(j==9){this.ok=true;this.coba=0;clearInterval(this.hb);this.hb=setInterval(()=>w.readyState==1&&w.send(new Uint8Array([192,0])),20000);this.buka()}else if(j==3){const q=p.slice(2+(p[0]<<8|p[1]));try{const s=await crypto.subtle.decrypt({name:'AES-GCM',iv:q.slice(0,12)},this.kunci,q.slice(12));this.terima(JSON.parse(rx.decode(s)))}catch(_){}}}
 async kirim(m){if(!this.ok)return;const iv=crypto.getRandomValues(new Uint8Array(12)),s=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},this.kunci,tx.encode(JSON.stringify(m))));if(this.w.readyState==1)this.w.send(paket(48,[...str(this.topik),...iv,...s]))}
 tutup(){this.mati=true;clearInterval(this.hb);if(this.w){this.w.onclose=null;this.w.close()}}}
const kunciDari=async kode=>{const b=await crypto.subtle.importKey('raw',tx.encode(NS+kode),'PBKDF2',false,['deriveKey']);return crypto.subtle.deriveKey({name:'PBKDF2',salt:tx.encode('bintang-pulau'),iterations:120000,hash:'SHA-256'},b,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])},hash=async s=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',tx.encode(s)))].slice(0,10).map(v=>v.toString(16).padStart(2,'0')).join('');
// ---------- kamar ----------
// o: datang(sid), pergi(sid), pesan(sid,obj), keadaan(sid,ArrayBuffer), status(teks)
export class Kamar{constructor(kode,o,jalur=JALUR){this.kode=kode;this.o=o;this.sid=acak(9);this.P=new Map;this.lihat=new Set;this.mati=false;this.L=[];this.mulai=this.ramai=performance.now();const buka=()=>{o.status?.();this.halo()},terima=m=>this.masuk(m);if(jalur.peer)this.L.push(new Kursi(jalur.peer,kode,this.sid,terima,buka));
  this.cad=setTimeout(async()=>{if(this.mati||this.banyak()||!crypto.subtle)return;const k=await kunciDari(kode),t='pulau-ngebut/1/'+await hash(NS+'|'+kode);if(this.mati)return;for(const u of jalur.mqtt||[])this.L.push(new Papan(u,t,k,terima,buka))},jalur.tunda??5000);
  this.tk=setInterval(()=>this.detak(),1500);addEventListener('pagehide',this.ph=()=>this.tutup())}
 banyak(){let n=0;for(const p of this.P.values())if(p.siap)n++;return n}
 tersambung(){return this.L.some(l=>l.ok)}
 siar(m){m.d=this.sid;m.n=acak(6);for(const l of this.L)l.kirim(m)}
 halo(){if(!this.mati&&this.banyak()<MAKS-1)this.siar({h:1,p:[...this.P.keys()]})}
 detak(){const t=performance.now();for(const[sid,p]of this.P){if(!p.siap&&t-p.t0>11000)this.buang(sid);else if(p.siap&&p.putus&&t-p.putus>6500)this.buang(sid)}if(!this.halT||t-this.halT>(this.banyak()?9000:t-this.ramai<40000?1200:4800)){this.halT=t;this.halo()}}
 masuk(m){if(this.mati||!m||typeof m!='object'||typeof m.d!='string'||m.d.length>12||m.d==this.sid)return;if(m.n){if(this.lihat.has(m.n))return;this.lihat.add(m.n);if(this.lihat.size>400)this.lihat=new Set([...this.lihat].slice(-150))}if(m.k&&m.k!=this.sid)return;const a=m.d;let p=this.P.get(a);
  if(m.h){if(p&&p.siap){if(!Array.isArray(m.p)||m.p.includes(this.sid)||performance.now()-p.sejak<4000)return;this.buang(a,true);p=null}if(this.P.size>=MAKS-1&&!p)return;if(this.sid<a){if(!p)this.sambung(a,true)}else if(!m.b)this.siar({h:1,b:1,k:a});return}
  if(m.s&&m.s.type=='offer'){if(p&&p.siap&&!p.putus)return;if(p)this.buang(a,true);if(this.P.size>=MAKS-1)return;p=this.sambung(a,false);p.pc.setRemoteDescription(m.s).then(()=>{p.rd=1;this.tuang(p);return p.pc.createAnswer()}).then(s=>p.pc.setLocalDescription(s)).then(()=>this.siar({k:a,s:p.pc.localDescription.toJSON?.()||p.pc.localDescription})).catch(()=>this.buang(a));return}
  if(!p)return;if(m.s&&m.s.type=='answer'){if(p.pc.signalingState=='have-local-offer')p.pc.setRemoteDescription(m.s).then(()=>{p.rd=1;this.tuang(p)}).catch(()=>this.buang(a))}else if(Array.isArray(m.c)){p.tn.push(...m.c.slice(0,30));if(p.rd)this.tuang(p)}}
 tuang(p){for(const c of p.tn.splice(0))p.pc.addIceCandidate(c).catch(()=>{})}
 sambung(a,tawar){const pc=new RTCPeerConnection(ES),p={sid:a,pc,siap:false,t0:performance.now(),tn:[],kc:[],antre:[],rd:0,putus:0};this.P.set(a,p);pc.onicecandidate=e=>{if(!e.candidate)return;p.kc.push(e.candidate.toJSON());clearTimeout(p.kt);p.kt=setTimeout(()=>this.siar({k:a,c:p.kc.splice(0)}),p.kc.length>6?0:120)};
  pc.onconnectionstatechange=()=>{const s=pc.connectionState;if(s=='connected')p.putus=0;else if(s=='disconnected')p.putus||=performance.now();else if(s=='failed'||s=='closed')this.buang(a)};
  const ch=c=>{c.binaryType='arraybuffer';if(c.label=='k'){p.k=c;c.onmessage=e=>{if(e.data instanceof ArrayBuffer&&e.data.byteLength<200)this.o.keadaan(a,e.data)}}else{p.r=c;c.onmessage=e=>{if(typeof e.data!='string'||e.data.length>6000)return;let m;try{m=JSON.parse(e.data)}catch(_){return}if(m&&typeof m=='object')p.siap?this.o.pesan(a,m):p.antre.length<20&&p.antre.push(m)};c.onclose=()=>this.buang(a)}const cek=()=>{if(!p.siap&&p.k?.readyState=='open'&&p.r?.readyState=='open'&&this.P.get(a)===p){p.siap=true;p.sejak=performance.now();this.o.datang(a);for(const m of p.antre.splice(0))this.o.pesan(a,m)}};c.onopen=cek;cek()};
  if(tawar){ch(pc.createDataChannel('r'));ch(pc.createDataChannel('k',{ordered:false,maxRetransmits:0}));pc.createOffer().then(s=>pc.setLocalDescription(s)).then(()=>this.siar({k:a,s:pc.localDescription.toJSON?.()||pc.localDescription})).catch(()=>this.buang(a))}else pc.ondatachannel=e=>ch(e.channel);return p}
 buang(a,diam){const p=this.P.get(a);if(!p)return;this.P.delete(a);clearTimeout(p.kt);p.pc.onconnectionstatechange=p.pc.onicecandidate=null;if(p.r)p.r.onclose=null;try{p.pc.close()}catch(_){}if(p.siap&&!diam)this.o.pergi(a);else if(p.siap)this.o.pergi(a,true);this.halT=0;this.ramai=performance.now()}
 // kirim: penting = pasti sampai dan berurutan; keadaan = boleh hilang, yang penting cepat
 kirim(m,ke){const s=JSON.stringify(m);for(const[a,p]of this.P)if(p.siap&&(!ke||ke==a)&&p.r.readyState=='open')p.r.send(s)}
 kirimKeadaan(b){for(const p of this.P.values())if(p.siap&&p.k.readyState=='open'&&p.k.bufferedAmount<2000)p.k.send(b)}
 tutup(){if(this.mati)return;this.mati=true;clearTimeout(this.cad);clearInterval(this.tk);removeEventListener('pagehide',this.ph);for(const a of[...this.P.keys()]){const p=this.P.get(a);if(p.r?.readyState=='open')try{p.r.send('{"j":"dadah"}')}catch(_){}}for(const l of this.L)l.tutup();setTimeout(()=>{for(const a of[...this.P.keys()]){const p=this.P.get(a);this.P.delete(a);if(p.r)p.r.onclose=null;p.pc.close()}},120)}}
