// Cahaya: teknik gambar yang berlaku untuk seluruh dunia. ACES filmic, kabut volumetrik, cahaya tepi (fresnel), cahaya tembus (subsurface),
// kaustik air, noise prosedural, normal map dan roughness map tanah, dan bayangan lembut.
// Semuanya ditempelkan ke potongan shader bawaan three.js, jadi tiap bahan ikut tanpa diubah satu-satu.
// EF = tingkatnya: 0 mati, 1 ringan, 2 sedang, 3 bagus (ditambah bloom), 4 paling bagus (ditambah ambient occlusion, sinar kabut, dan pantulan air).
import * as T from 'three';
const clamp=T.MathUtils.clamp,lerp=T.MathUtils.lerp,ss=T.MathUtils.smoothstep;
// angka yang dipakai bersama semua bahan. Isinya Float32Array supaya tidak ikut digandakan tiap bahan
// 0 arah matahari + waktu | 1 bayangan awan: geser x z, kuat, skala | 2 warna cahaya tepi + kuat ke arah matahari | 3 kabut: tinggi dasar, 1/tebal, pekat, gumpalan
// 4 warna kabut kena matahari + kuat | 5 kaustik, basah, malam, tembus cahaya | 6 lembut bayangan, normal tanah, cadangan, rincian tanah nyala/mati | 7 nyala, tanda nyala di alfa
// 8 9 10 bayangan jauh: baris matriks dunia ke petanya | 11 bayangan jauh nyala, lebar tekselnya, pantulan bergerak nyala | 12 riak air: pojok jendela, 1/lebar, nyala | 13 perpaduan dua kubus pantulan | 14 mobil x z, tinggi tanahnya, kuat angin | 15 jendela bekas ban: pojok, 1/lebar, nyala | 16 jendela 3D dimatikan, cadangan | 17 cadangan
export const PU=new Float32Array(72);PU.set([0,1,0,0, 0,0,0,.0012, 0,0,0,0, 0,.05,0,0, 1,.9,.7,0, 0,0,0,0, 1,1,0,1, 1,0,0,0]);
let EF=0,mati=false;try{mati=localStorage.getItem('pn-cahaya')=='0'}catch(e){}
// efek yang dimatikan sendiri oleh pemain di Pengaturan > Gambar. Kuncinya sama dengan EFEK di main.js, isinya true kalau mati
export const MATI={};
export const tingkat=()=>EF,dimatikan=()=>mati;
// ---------- noise prosedural: satu gambar 256x256 yang bisa disambung. R awan, G garis kaustik, B A arah miring permukaan ----------
function buatNoise(){const N=256,sd=(s=>()=>(s=(s*16807)%2147483647)/2147483647)(91),kisi=f=>{const g=Float32Array.from({length:f*f},sd);return(x,y)=>{x*=f;y*=f;const i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j,a=u*u*u*(u*(u*6-15)+10),b=v*v*v*(v*(v*6-15)+10),h=(p,q)=>g[((q%f+f)%f)*f+((p%f+f)%f)];return(h(i,j)*(1-a)+h(i+1,j)*a)*(1-b)+(h(i,j+1)*(1-a)+h(i+1,j+1)*a)*b}},fbm=F=>{const L=F.map(kisi);return(x,y)=>{let v=0,a=.5,s=0;for(const f of L){v+=a*f(x,y);s+=a;a*=.52}return v/s}},A=fbm([4,8,16,32,64]),B=fbm([8,16,32,64,128]);
 const a=new Float32Array(N*N),b=new Float32Array(N*N);let a0=9,a1=-9;for(let y=0;y<N;y++)for(let x=0;x<N;x++){const i=y*N+x;a[i]=A(x/N,y/N);b[i]=B(x/N,y/N);a0=Math.min(a0,a[i]);a1=Math.max(a1,a[i])}
 const M=9,tk=Array.from({length:M*M},()=>[sd(),sd()]),d=new Uint8Array(N*N*4);for(let y=0;y<N;y++)for(let x=0;x<N;x++){const i=y*N+x,u=x/N*M,v=y/N*M,p=Math.floor(u),q=Math.floor(v);let f1=9,f2=9;for(let m=-1;m<=1;m++)for(let n=-1;n<=1;n++){const t=tk[((q+m+M)%M)*M+(p+n+M)%M],e=Math.hypot(p+n+t[0]-u,q+m+t[1]-v);if(e<f1){f2=f1;f1=e}else if(e<f2)f2=e}
  const X=b[y*N+(x+1)%N]-b[y*N+(x+N-1)%N],Z=b[((y+1)%N)*N+x]-b[((y+N-1)%N)*N+x];d[i*4]=(a[i]-a0)/(a1-a0)*255;d[i*4+1]=Math.exp(-(f2-f1)*9)*255;d[i*4+2]=clamp(128-X*1500,0,255);d[i*4+3]=clamp(128-Z*1500,0,255)}
 const t=new T.DataTexture(d,N,N);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapNearestFilter;t.generateMipmaps=true;t.needsUpdate=true;/* supaya tidak digandakan tiap bahan */t.isTexture=false;return t}
export const NOISE=buatNoise();
// pantulan bergerak: dunia di sekeliling mobil digambar ke kubus kecil, satu sisi tiap bingkai (efek.js)
// Kubusnya tiga: satu sedang digambar pelan-pelan, dua lainnya dilihat dan dipadukan. Jadi keenam sisinya selalu dari tempat yang sama dan tidak ada garis sambungan di bodi
export const KUBUS=[0,1,2].map(()=>{const k=new T.WebGLCubeRenderTarget(128,{generateMipmaps:false,minFilter:T.LinearFilter,magFilter:T.LinearFilter});k.texture.colorSpace=T.SRGBColorSpace;k.texture.internalFormat='RGBA8';k.isXRRenderTarget=true;return k});
export const PETAJ=new T.WebGLRenderTarget(1024,1024,{minFilter:T.NearestFilter,magFilter:T.NearestFilter});PETAJ.texture.isTexture=false;
export const LIHATQ=new T.CubeTexture,LIHATQ2=new T.CubeTexture;LIHATQ.isTexture=LIHATQ2.isTexture=false;
for(const k in T.ShaderLib){const u=T.ShaderLib[k].uniforms;if(u){u.pnU={value:PU};u.pnT={value:NOISE};u.pnQ={value:LIHATQ};u.pnQ2={value:LIHATQ2};u.pnSj={value:PETAJ.texture}}}
export const pasangUniform=u=>{u.pnU={value:PU};u.pnT={value:NOISE};return u};
// ---------- tekstur hasil foto (photoscan, CC0) ----------
// R terang gelap, G B arah permukaan. Baru diunduh waktu mutunya Bagus ke atas
const netral=()=>{const t=new T.DataTexture(new Uint8Array([128,128,128,255]),1,1);t.needsUpdate=true;return t},FT={rumput:{value:null},pasir:{value:null},batu:{value:null},daun:{value:null}};for(const k in FT)FT[k].value=netral();let fotoM=0;
export function muatFoto(){if(fotoM)return;fotoM=1;const l=new T.TextureLoader;for(const k in FT)l.load('data/foto/'+k+'.jpg',t=>{t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;FT[k].value=t},undefined,()=>{})}
export const FOTO=FT;
// ---------- potongan shader ----------
const C=T.ShaderChunk,ASLI={};
const ubah=(k,L,g)=>{const a=ASLI[k]??=C[k];let s=a;if(g!==undefined)s=g;else for(const[p,q]of L){if(!s.includes(p))throw new Error('potongan shader berubah: '+k);s=s.replace(p,()=>q)}C[k]=s};
const DEK=`#ifndef PN_DEK
#define PN_DEK
uniform vec4 pnU[18];
uniform sampler2D pnT;
#if PN_EF>3
uniform samplerCube pnQ,pnQ2;
/* warnanya sudah warna layar, dikembalikan dulu ke terang aslinya */vec3 pnKb(vec3 r){vec3 c=mix(textureCube(pnQ,r).rgb,textureCube(pnQ2,r).rgb,pnU[13].x);c*=c;return c*1.15/(1.5-max(c.r,max(c.g,c.b)));}
#endif
#if PN_EF>2
uniform sampler2D pnSj;
#endif
float pnGn=0.;
#if PN_EF>2&&defined(PN_SERPIH)
/* tetes air di cat: butiran di bagian yang menghadap ke atas, mengalir turun di bagian samping */
float pnTetes(vec3 p,float t,float k){vec3 a=abs(cross(dFdx(p),dFdy(p)));bool sm=a.y<max(a.x,a.z);vec2 u=!sm?p.xz:a.x>a.z?p.zy:p.xy;float h=0.;for(int i=0;i<2;i++){float s=i<1?17.:33.;vec2 q=u*s;if(sm)q.y+=t*(.6+2.*fract(sin(floor(q.x)*91.7)*43.3))*(i<1?1.:.45);vec2 c=floor(q);vec3 r=fract(sin(vec3(dot(c,vec2(12.71,31.17)),dot(c,vec2(26.95,18.33)),dot(c,vec2(11.35,27.19))))*4375.5453);if(r.z<k*.55){vec2 d=fract(q)-.5-(r.xy-.5)*.5;if(sm)d.y*=.62;float l=length(d)/(.13+.17*r.x);h+=max(0.,1.-l*l)*.075/s;}}return h;}
vec3 pnBump(vec3 P,vec3 n,float h){vec3 x=dFdx(P),y=dFdy(P),a=cross(y,n),b=cross(n,x);float d=dot(x,a);vec3 g=sign(d)*(dFdx(h)*a+dFdy(h)*b);return normalize(abs(d)*n-g);}
#endif
#if PN_EF>2
/* cincin tetes hujan di genangan dan di laut */vec2 pnCincin(vec2 p,float t){vec2 g=vec2(0.);for(int k=0;k<2;k++){vec2 q=p*(k<1?1.5:2.3)+float(k)*7.3,c=floor(q);float a=fract(sin(dot(c,vec2(12.9898,78.233)))*43758.5453),b=fract(a*57.31),ph=fract(t*(.8+.5*a)+b);vec2 d=fract(q)-.5-(vec2(a,b)-.5)*.4;float l=length(d),r=ph*.40;g+=d/max(l,.02)*sin((l-r)*52.)*smoothstep(.09,.0,abs(l-r))*(1.-ph)*(1.-ph);}return g;}
#endif
float pnE=0.;
float pnKaus(vec2 p,float t){return min(texture2D(pnT,p*.082+vec2(t*.019,t*.011)).g,texture2D(pnT,p.yx*.071-vec2(t*.015,-t*.02)).g);}
#endif
`;
// di mutu Ringan dan Sedang kabutnya dihitung per titik (jauh lebih ringan). Laut tetap per piksel karena segitiganya raksasa
const KBV=`#ifdef USE_FOG
#ifdef PN_KBT
{float L=length(mvPosition.xyz);vec3 w=mvPosition.xyz*mat3(viewMatrix);float q=clamp(w.y*pnU[3].y,-30.,30.),e=abs(q)>.002?(1.-exp(-q))/q:1.,u=pnU[3].z*exp(-max(cameraPosition.y-pnU[3].x,-12.)*pnU[3].y)*e*L,m=max(dot(w/max(L,.01),pnU[0].xyz),0.);m*=m;vFogP=vec3(-mvPosition.z,.9*(1.-exp(-u)),m*m*m*pnU[4].w);}
#else
vFogP=mvPosition.xyz;
#endif
#endif`,KBD=`#if PN_EF<3&&!defined(PN_LAUT)
#define PN_KBT
#endif
`;
const KBT=`#ifdef USE_FOG
{
#ifdef PN_KBT
float pnD=vFogP.x;
#else
float pnD=-vFogP.z;
#endif
#ifdef FOG_EXP2
float fogFactor=1.-exp(-fogDensity*fogDensity*pnD*pnD);
#else
float fogFactor=smoothstep(fogNear,fogFar,pnD);
#endif
vec3 pnC=fogColor;
// kabut volumetrik: makin rendah makin pekat, dijumlah sepanjang garis pandang, dan menyala ke arah matahari
#ifdef PN_KBT
fogFactor=1.-(1.-fogFactor)*(1.-vFogP.y);pnC=mix(pnC,pnU[4].rgb,vFogP.z);
#else
if(pnU[3].z>0.){float L=length(vFogP);vec3 w=vFogP*mat3(viewMatrix);float q=clamp(w.y*pnU[3].y,-30.,30.),e=abs(q)>.002?(1.-exp(-q))/q:1.,u=pnU[3].z*exp(-max(cameraPosition.y-pnU[3].x,-12.)*pnU[3].y)*e*L;
#if PN_EF>2
vec2 pq=cameraPosition.xz+w.xz*min(1.,90./L);u*=mix(1.,texture2D(pnT,pq*.0052+pnU[0].w*vec2(.0045,.0021)).r*2.1,pnU[3].w);
#endif
fogFactor=1.-(1.-fogFactor)*(1.-.9*(1.-exp(-u)));float m=max(dot(w/L,pnU[0].xyz),0.);m*=m;pnC=mix(pnC,pnU[4].rgb,m*m*m*pnU[4].w);}
#endif
gl_FragColor.rgb=mix(gl_FragColor.rgb,pnC,fogFactor);
#if PN_EF>1&&defined(OPAQUE)
gl_FragColor.a=mix(gl_FragColor.a,1.,fogFactor);
#endif
}
#endif`;
// angin: batang dan daun bergoyang di titik sudutnya, jadi hampir tidak ada bebannya. 1 pohon, 2 rumput dan bunga (rebah menjauhi mobil), 3 pohon jauh yang berupa gambar
const ANGIN=`
#if defined(PN_ANGIN)&&defined(USE_INSTANCING)
{vec3 ak=instanceMatrix[3].xyz;float t=pnU[0].w,wa=pnU[14].w*(.75+.45*sin(t*.31+dot(ak.xz,vec2(.011,.017))));
#if PN_ANGIN==2
float h=max(0.,transformed.y);h*=h;vec3 l=vec3(.8*(sin(t*2.0+dot(ak.xz,vec2(.33,.21)))+.45*sin(t*4.7+ak.x*1.3))+.5,0.,.35*cos(t*1.7+ak.z*.4))*wa*.42;vec2 d=ak.xz-pnU[14].xy;float q=dot(d,d);if(q<9.&&abs(ak.y-pnU[14].z)<2.){float k=1.-q/9.;l=mix(l,vec3(d.x,0.,d.y)/max(.3,sqrt(q))*2.3,k*k);transformed.y*=1.-.55*k*k;}
vec3 e=l*mat3(instanceMatrix);transformed+=e/max(.05,dot(instanceMatrix[1].xyz,instanceMatrix[1].xyz))*h;
#else
float h=max(0.,transformed.y-1.5),k=h*h*.0024*wa,ph=dot(ak.xz,vec2(.061,.047));transformed.x+=k*(sin(t*1.15+ph)+.45*sin(t*2.7+ph*2.1));
#if PN_ANGIN==1
transformed.z+=k*.7*(cos(t*.93+ph*1.3)+.4*sin(t*3.1+ph));transformed+=vec3(sin(t*5.3+position.y*3.+position.x*5.),0.,cos(t*4.7+position.z*6.+position.y*2.))*.034*wa*smoothstep(.5,3.,h);
#endif
#endif
}
#endif
`;
const BYG=n=>`
// bayangan bertingkat (cascaded): di luar kotak bayangan yang tajam, dibaca dari peta kedua yang jauh lebih luas
float pnJh(vec3 w){vec4 q=vec4(w,1.);vec3 c=vec3(dot(pnU[8],q),dot(pnU[9],q),dot(pnU[10],q));vec2 e=min(c.xy,1.-c.xy);float k=smoothstep(0.,.07,min(e.x,e.y))*pnU[11].x;if(k<=0.||c.z>1.)return 1.;float t=pnU[11].y;vec2 p=c.xy/t-.5,f=fract(p);p=(floor(p)+.5)*t;
vec4 s=vec4(step(c.z,unpackRGBAToDepth(texture2D(pnSj,p))),step(c.z,unpackRGBAToDepth(texture2D(pnSj,p+vec2(t,0.)))),step(c.z,unpackRGBAToDepth(texture2D(pnSj,p+vec2(0.,t)))),step(c.z,unpackRGBAToDepth(texture2D(pnSj,p+t))));return mix(1.,mix(mix(s.x,s.y,f.x),mix(s.z,s.w,f.x),f.y),k);}
// bayangan lembut: titik contohnya melingkar dan diputar tiap piksel, pinggirnya makin kabur kalau bendanya makin jauh dari lantainya
float pnByg(sampler2D m,vec2 z,vec3 c){float a=6.2832*fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584)))),b=0.,n=0.;mat2 r=mat2(cos(a),sin(a),-sin(a),cos(a));vec2 k=vec2(1./116.);
for(int i=0;i<4;i++){float t=float(i)*1.5708;float d=unpackRGBAToDepth(texture2D(m,c.xy+r*vec2(cos(t),sin(t))*(i<2?.55:.28)*k));if(d<c.z){b+=d;n+=1.;}}
if(n<.5)return 1.;vec2 e=min(c.xy,1.-c.xy);float tp=smoothstep(0.,.045,min(e.x,e.y)),jr=(c.z-b/n)*400.*.06;if(n>3.5&&jr<.30)return 1.-tp;
float j=clamp(jr,.10,.62)*pnU[6].x;float s=0.;for(int i=0;i<${n};i++){float f=float(i),q=sqrt((f+.5)/${n}.),t=f*2.39996;s+=step(c.z,unpackRGBAToDepth(texture2D(m,c.xy+r*vec2(cos(t),sin(t))*q*j*k)));}
return mix(1.,s/${n}.,tp);}
`;
function susun(){const e='#define PN_EF '+EF+'\n';ubah('common',0,e+ASLI_('common'));if(!EF){for(const k of['begin_vertex','dithering_pars_fragment','fog_pars_vertex','fog_vertex','fog_pars_fragment','fog_fragment','lights_fragment_begin','lights_fragment_end','opaque_fragment','emissivemap_fragment','normal_fragment_begin','normal_fragment_maps','roughnessmap_fragment','shadowmap_pars_fragment'])C[k]=ASLI_(k);return}
 ubah('dithering_pars_fragment',0,DEK+ASLI_('dithering_pars_fragment'));
 ubah('fog_pars_vertex',0,KBD+'#if defined(PN_KBT)&&defined(USE_FOG)||defined(PN_ANGIN)\nuniform vec4 pnU[18];\n#endif\n#ifdef USE_FOG\nvarying vec3 vFogP;\n#endif\n');ubah('begin_vertex',0,ASLI_('begin_vertex')+ANGIN);ubah('fog_vertex',0,KBV);
 ubah('fog_pars_fragment',0,DEK+KBD+ASLI_('fog_pars_fragment').replace('varying float vFogDepth;','varying vec3 vFogP;'));ubah('fog_fragment',0,KBT);
 // posisi dunia tiap piksel, lalu normal dan warna tanah atau aspal
 ubah('normal_fragment_begin',0,'#define PN_W\nvec3 pnW=cameraPosition-vViewPosition*mat3(viewMatrix);\n'+ASLI_('normal_fragment_begin'));
 ubah('normal_fragment_maps',0,ASLI_('normal_fragment_maps')+`
#if PN_EF>1&&defined(PN_TANAH)
if(pnU[6].w>.5){float d=vViewPosition.z,j=1.-smoothstep(18.,120.,d),h=1.-smoothstep(90.,420.,d);vec4 a=texture2D(pnT,pnW.xz*.093),b=texture2D(pnT,pnW.zx*.017+.31);vec2 g=((a.ba-.5)*1.5*j+(b.ba-.5)*1.3*h)*pnU[6].y;normal=normalize(normal+viewMatrix[0].xyz*g.x+viewMatrix[2].xyz*g.y);
#if PN_EF>2
diffuseColor.rgb*=mix(1.,.72+.56*texture2D(pnT,pnW.xz*.0031+.17).r,.75);
#else
diffuseColor.rgb*=.84+.32*b.r;
#endif
diffuseColor.rgb*=1.+(.40*a.r-.20)*j*.8;}
#endif
#if PN_EF>1&&defined(PN_ASPAL)
if(pnU[6].w>.5){float d=vViewPosition.z,j=1.-smoothstep(9.,60.,d);vec4 b=texture2D(pnT,pnW.zx*.041+.2);
#if PN_EF>2
vec3 fp=texture2D(pnFp,pnW.xz*.62).rgb;vec4 a=vec4(fp.r,0.,(fp.gb-.5)*1.25+.5);
#else
vec4 a=texture2D(pnT,pnW.xz*.47);
#endif
float r=pnU[5].y;/* genangan air waktu hujan */float gn=r*smoothstep(.60,.70,b.r+.12*a.r-.06)*smoothstep(.97,.995,dot(normal,viewMatrix[1].xyz));
vec2 g=(a.ba-.5)*.62*j*(1.-gn)*(1.-.75*r)*pnU[6].y;if(gn>.01){float t=pnU[0].w;vec2 q=(texture2D(pnT,pnW.xz*.21+vec2(t*.05,-t*.04)).ba+texture2D(pnT,pnW.zx*.17-vec2(t*.045,t*.03)).ba-1.)*.03*j;
#if PN_EF>2
q=q*.4+pnCincin(pnW.xz,t)*.16*(1.-smoothstep(8.,30.,d));
#endif
g+=q*gn;}
normal=normalize(normal+viewMatrix[0].xyz*g.x+viewMatrix[2].xyz*g.y);roughnessFactor=clamp(roughnessFactor*mix(1.,.74+.5*b.r+.2*(a.r-.5)*j,.9),.05,1.);roughnessFactor=mix(roughnessFactor,.045,gn);pnGn=gn;diffuseColor.rgb*=vec3(1.07,1.,.90)*mix(1.,.80+.40*b.r,.7)*mix(1.,.5,gn);}
#endif`);
 ubah('emissivemap_fragment',0,ASLI_('emissivemap_fragment')+'\npnE=min(1.,dot(totalEmissiveRadiance,vec3(.34))*pnU[7].x);\n');
 ubah('lights_fragment_begin',[['vec3 geometryPosition = - vViewPosition;',`#ifndef PN_W
vec3 pnW=cameraPosition-vViewPosition*mat3(viewMatrix);
#endif
float pnS=1.,pnA=1.;
#if PN_EF>1
if(pnU[1].z>0.)pnA=1.-pnU[1].z*smoothstep(.45,.68,texture2D(pnT,(pnW.xz-pnU[0].xz/max(.2,pnU[0].y)*pnW.y)*pnU[1].w+pnU[1].xy).r);
if(pnW.y<-.03&&pnU[5].x>0.)pnA*=.8+pnU[5].x*3.4*pnKaus(pnW.xz,pnU[0].w)*exp(pnW.y*.22);
#endif
vec3 geometryPosition = - vViewPosition;`],['getDirectionalLightInfo( directionalLight, directLight );','getDirectionalLightInfo( directionalLight, directLight );directLight.color*=pnA;'],
  ['directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;','pnS=(directLight.visible&&receiveShadow)?getShadow(directionalShadowMap[ i ],directionalLightShadow.shadowMapSize,directionalLightShadow.shadowIntensity,directionalLightShadow.shadowBias,directionalLightShadow.shadowRadius,vDirectionalShadowCoord[ i ]):1.;\n#if PN_EF>2\nif(receiveShadow&&pnU[11].x>0.){vec3 qj=vDirectionalShadowCoord[ i ].xyz/vDirectionalShadowCoord[ i ].w;vec2 ej=min(qj.xy,1.-qj.xy);float wj=smoothstep(0.,.045,min(ej.x,ej.y));if(wj<1.)pnS*=mix(pnJh(pnW+geometryNormal*mat3(viewMatrix)*.55),1.,wj);}\n#endif\ndirectLight.color*=pnS;']]);
 ubah('lights_fragment_end',0,ASLI_('lights_fragment_end')+`
#ifdef PN_RIM
{vec3 v=geometryViewDir*mat3(viewMatrix),n=geometryNormal*mat3(viewMatrix);float f=1.-saturate(dot(n,v)),b=saturate(dot(v,-pnU[0].xyz));f*=f*f;reflectedLight.indirectDiffuse+=pnU[2].rgb*f*(.3+.7*saturate(n.y*.7+.45))*(1.+pnU[2].w*b*b)*mix(vec3(.55),material.diffuseColor,.6)*float(PN_RIM);}
#endif
#if defined(PN_ASPAL)&&PN_EF>3
if(pnGn>.02&&pnU[11].z>0.){vec3 n=geometryNormal,v=geometryViewDir;float f=.03+.97*pow(1.-saturate(dot(n,v)),4.);vec3 r=reflect(-v,n)*mat3(viewMatrix);r.y=abs(r.y)+.10;reflectedLight.indirectSpecular=mix(reflectedLight.indirectSpecular,pnKb(r)*f*1.15,pnGn*pnU[11].z*.62);}
#endif
#if defined(PN_CAT)&&PN_EF>2
{/* cat mobil: serpihan logam (flake) di dalam cat, lalu lapisan pernis bening di atasnya. ck.x cat, ck.y kaca */vec2 ck=PN_CAT;float kw=max(ck.x,ck.y);if(kw>.01){vec3 n=geometryNormal,v=geometryViewDir;
#ifdef PN_SERPIH
if(pnU[5].y>.05&&length(vViewPosition)<22.)n=pnBump(-vViewPosition,n,pnTetes(vO,pnU[0].w,pnU[5].y)*(1.-pnKt));
#endif
float nv=saturate(dot(n,v)),F=(.04+.96*pow(1.-nv,5.))*kw;
#if NUM_DIR_LIGHTS>0
vec3 l=directionalLights[0].direction,h=normalize(l+v);vec3 sl=directionalLights[0].color*pnS*pnA*step(0.,dot(n,l));
#ifdef PN_SERPIH
if(ck.x>.01){/* ukuran serpihnya mengikuti jarak, jadi selalu sebesar satu dua piksel */float w=max(length(fwidth(vO)),.0008),lg=log2(w*.62),e=floor(lg);vec3 fl=vec3(0.);for(int i=0;i<2;i++){float z=exp2(e+float(i));vec3 c=floor(vO/z);vec3 q=fract(sin(vec3(dot(c,vec3(12.71,31.17,7.47)),dot(c,vec3(26.95,18.33,24.61)),dot(c,vec3(11.35,27.19,12.46))))*4375.8545);vec3 fn=normalize(n+(q-.5)*.95);float a=saturate(dot(fn,h)),b=saturate(dot(fn,normalize(v+viewMatrix[1].xyz)));fl+=((pow(a,150.)*1.8+pow(a,22.)*.09)*sl+pow(b,80.)*.34*pnU[2].rgb)*(i<1?1.-fract(lg):fract(lg))*step(.42,q.x);}
reflectedLight.directSpecular+=fl*mix(vec3(1.),material.diffuseColor/max(.08,max(material.diffuseColor.r,max(material.diffuseColor.g,material.diffuseColor.b))),.72)*ck.x*(1.-pnKt);}
#endif
float nh=saturate(dot(n,h));reflectedLight.directSpecular+=sl*(pow(nh,1400.)*7.+pow(nh,180.)*.22)*kw*(1.-pnKt);
#endif
vec3 pk=vec3(0.);
#if defined(USE_ENVMAP)&&defined(ENVMAP_TYPE_CUBE_UV)
/* langitnya cuma setengah bola. Pantulan yang mengarah ke bawah harusnya kena aspal, jadi digelapkan */vec3 rk=reflect(-v,n)*mat3(viewMatrix);pk=getIBLRadiance(v,n,.05)*mix(.10,1.,smoothstep(-.10,.07,rk.y));
#endif
#if PN_EF>3
if(pnU[11].z>0.)pk=mix(pk,pnKb(reflect(-v,n)*mat3(viewMatrix)),pnU[11].z);
#endif
F*=1.-pnKt;reflectedLight.indirectDiffuse*=1.-F;reflectedLight.directDiffuse*=1.-F;reflectedLight.indirectSpecular=reflectedLight.indirectSpecular*(1.-F-.35*kw*(1.-pnKt))+pk*(F+.018*kw*(1.-pnKt));}}
#endif
#if defined(PN_LAUT)&&NUM_DIR_LIGHTS>0&&PN_EF>1
{vec3 l=directionalLights[0].direction,v=geometryViewDir*mat3(viewMatrix),n=geometryNormal*mat3(viewMatrix);float b=saturate(dot(v,-normalize(vec3(pnU[0].x,.12,pnU[0].z)))),k=saturate((1.-n.y)*9.);reflectedLight.directDiffuse+=directionalLights[0].color*pnA*pnU[5].w*vec3(.02,.34,.30)*(b*b*b*k*.9+k*.10);}
#endif
#if defined(PN_SSS)&&NUM_DIR_LIGHTS>0
{vec3 l=directionalLights[0].direction;float b=saturate(dot(geometryViewDir,-normalize(l+geometryNormal*.4))),w=saturate(dot(geometryNormal,l)*-.6+.4);reflectedLight.directDiffuse+=directionalLights[0].color*pnA*pnU[5].w*float(PN_SSS)*(b*b*b*1.5+w*.35)*mix(.35,1.,pnS)*RECIPROCAL_PI*material.diffuseColor*min(vec3(1.),material.diffuseColor*1.9+.12)*vec3(PN_SSSW);}
#endif`);
 // tanda benda yang menyala ditaruh di saluran alfa: 1 = biasa, makin kecil makin menyala. Dipakai bloom
 ubah('opaque_fragment',0,ASLI_('opaque_fragment')+`
#ifdef PN_NYALA
pnE=float(PN_NYALA)*mix(.35,1.,pnU[5].z)*pnU[7].x;
#endif
#if defined(OPAQUE)&&PN_EF>1
gl_FragColor.a=1.-min(1.,pnE)*pnU[7].y;
#endif`);
 {const a=ASLI_('shadowmap_pars_fragment'),i=a.indexOf('#elif defined( SHADOWMAP_TYPE_PCF_SOFT )'),j=a.indexOf('#elif defined( SHADOWMAP_TYPE_VSM )'),g=a.indexOf('float getShadow(');if(i<0||j<0||g<0)throw new Error('potongan shader berubah: bayangan');ubah('shadowmap_pars_fragment',0,EF<3?a:a.slice(0,g)+BYG(8)+'\n\t'+a.slice(g,i)+'#elif defined( SHADOWMAP_TYPE_PCF_SOFT )\n\t\t\tshadow=pnByg(shadowMap,shadowMapSize,shadowCoord.xyz);\n\t\t'+a.slice(j))}}
const ASLI_=k=>ASLI[k]??=C[k];
// ACES filmic bawaan menggeser kuning jadi kehijauan dan memudarkan warna. Hasilnya dicampur dengan versi yang menjaga warna aslinya, supaya tetap ceria
ubah('tonemapping_pars_fragment',[['color *= toneMappingExposure / 0.6;','color=max(vec3(0.),mix(vec3(dot(color,vec3(.2126,.7152,.0722))),color,1.22))*toneMappingExposure/.6;float pnl=max(1e-4,dot(color,vec3(.2126,.7152,.0722)));vec3 pnb=color*(RRTAndODTFit(vec3(pnl)).x/pnl);'],['color = ACESOutputMat * color;\n\treturn saturate( color );','color = ACESOutputMat * color;\n\treturn saturate(mix(color,pnb,.5));']]);
// tingkatnya ikut jadi kunci program, supaya bahan disusun ulang waktu tingkatnya diganti
T.Material.prototype.customProgramCacheKey=function(){return EF+this.onBeforeCompile.toString()};
export const kunci=k=>k+'e'+EF;
export function aturTingkat(n){n=mati?0:clamp(n|0,0,5);if(n===EF&&susun.sudah)return false;EF=n;susun.sudah=1;susun();return true}
export function matikan(){mati=true;try{localStorage.setItem('pn-cahaya','0')}catch(e){}return aturTingkat(0)}
// ---------- penanda bahan ----------
export const def=(m,o)=>{m.defines={...(m.defines||{}),...o};m.needsUpdate=true;return m},f2=v=>v.toFixed(2);
const isiFoto=(m,L,cari)=>{const f=m.onBeforeCompile;m.onBeforeCompile=function(s,r){f.call(m,s,r);for(const[u,k]of L)s.uniforms[u]=FT[k];s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\n#if PN_EF>2\n'+L.map(([u])=>'uniform sampler2D '+u+';').join('')+'\n#endif\n');cari?.(s)};return m};
// bingkai sebelumnya, dibaca pantulan layar. Diisi efek.js
export const LAYAR={w:{value:null},d:{value:null},m:{value:new T.Matrix4},n:{value:new T.Vector4}};
const SSR=`
#if PN_EF>4
uniform sampler2D pnLw,pnLd;uniform mat4 pnLm;uniform vec4 pnLn;
/* pantulan layar: garis pantulnya ditelusuri di gambar bingkai sebelumnya sampai kena benda. ks = kekasaran, makin kasar dan makin jauh makin kabur */
vec4 pnSsr(vec3 p,vec3 r,float ks){float t=.10+.012*length(p-cameraPosition),dt=t*1.5,j=fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584)))),t0=0.,ada=0.;t+=dt*j*.8;vec2 u=vec2(0.);
for(int i=0;i<22;i++){vec4 q=pnLm*vec4(p+r*t,1.);if(q.w<.1)break;u=q.xy/q.w*.5+.5;if(u.x<0.||u.x>1.||u.y<0.||u.y>1.)break;float d=q.w-pnLn.x/(textureLod(pnLd,u,0.).r+pnLn.y);if(d>0.&&d<dt*1.5+.3){ada=1.;break;}t0=t;dt*=1.24;t+=dt;}
if(ada<.5)return vec4(0.);float a=t0,b=t;for(int i=0;i<4;i++){float m=(a+b)*.5;vec4 q=pnLm*vec4(p+r*m,1.);u=q.xy/q.w*.5+.5;if(q.w>pnLn.x/(textureLod(pnLd,u,0.).r+pnLn.y))b=m;else a=m;}
vec2 e=min(u,1.-u);float w=smoothstep(0.,.10,e.x)*smoothstep(0.,.07,e.y),s=ks*min(.030,.003+b*.0014);vec3 c=vec3(0.);for(int i=0;i<6;i++){float f=float(i),n=(f+j)*2.39996;c+=textureLod(pnLw,clamp(u+vec2(cos(n)*.6,sin(n)*1.5)*s*sqrt(f/6.),.002,.998),0.).rgb;}return vec4(c/6.,w);}
#endif
void main() {`,SSRA=`#include <dithering_fragment>
#if PN_EF>4
if(pnLn.z>0.){vec3 v=normalize(vViewPosition),n=normalize(mix(viewMatrix[1].xyz,normal,.30+.70*pnGn));float nv=saturate(dot(n,v)),ba=pnU[5].y,F=pow(1.-nv,5.),k=mix(mix(F*.24,.05+.80*F,ba),.06+.94*F,pnGn);if(k>.014&&dot(normal,viewMatrix[1].xyz)>.8){vec3 r=reflect(-v,n)*mat3(viewMatrix);/* aspal kering kasar: arah pantulnya diacak sedikit, jadi tepinya lembut */float kr=(1.-ba)*(1.-pnGn);r+=(fract(sin(vec3(dot(gl_FragCoord.xy,vec2(12.9898,78.233)),dot(gl_FragCoord.xy,vec2(39.346,11.135)),dot(gl_FragCoord.xy,vec2(73.156,52.235))))*43758.5453)-.5)*vec3(.20,.13,.20)*kr;r=normalize(r);r.y=max(r.y,.012);vec4 h=pnSsr(pnW,r,mix(1.,.05,max(pnGn,ba*.55)));gl_FragColor.rgb=mix(gl_FragColor.rgb,h.rgb,k*h.a*pnLn.z);}}
#endif`;
const RUANG=`
/* ruangan di balik jendela (interior mapping): tiap jendela punya kamar sendiri. Garis pandang diteruskan masuk sampai kena dinding, lantai, atau langit-langit, jadi isinya bergeser waktu mobil lewat */
float pnRg=0.;vec3 pnRc=vec3(1.);
#if PN_EF>3&&defined(USE_NORMALMAP)&&defined(PN_RUANG)
{float jr=length(vViewPosition),kr=(1.-smoothstep(62.,100.,jr))*(1.-pnU[16].x);if(kr>.01&&textureGrad(normalMap,pnPu,pnDx,pnDy).a<.36){vec3 P=-vViewPosition,E=P/jr,a=dFdx(P),b=dFdy(P),N=normalize(cross(a,b)),a2=cross(b,N),b2=cross(N,a);float dt=dot(a,a2);if(abs(dt)>1e-12&&-dot(E,N)>.05){vec3 gu=(a2*pnDx.x+b2*pnDy.x)/dt,gv=(a2*pnDx.y+b2*pnDy.y)/dt;float lu=length(gu),lv=length(gv);vec2 nc=vec2(PN_RUANG),q=pnPu*nc,id=floor(q),W=1./(nc*vec2(lu,lv));vec2 l=(q-id)*W;vec3 rd=vec3(dot(E,gu)/lu,dot(E,gv)/lv,-dot(E,N));float D=min(4.2,W.x*1.25);
vec2 t2=mix(l,W-l,step(0.,rd.xy))/max(abs(rd.xy),vec2(1e-4));float tz=D/rd.z,t=min(tz,min(t2.x,t2.y));vec3 h=vec3(l,0.)+rd*t,r=fract(sin(vec3(dot(id,vec2(127.1,311.7)),dot(id,vec2(269.5,183.3)),dot(id,vec2(71.7,419.2))))*43758.5453);
vec3 dd=mix(vec3(.93,.86,.74),.62+.38*cos(6.2832*(r.x+vec3(0.,.33,.67))),.55),c=dd*.84;vec2 n=h.xy/W;
if(t==tz){c=dd;/* lukisan dan lemari di dinding belakang */vec2 e=abs(n-vec2(.5+(r.y-.5)*.36,.64));if(e.x<.15&&e.y<.13)c=e.x<.125&&e.y<.105?mix(vec3(.25,.55,.80),vec3(.95,.75,.35),step(.5,r.z)*smoothstep(.55,.72,n.y)+.2*r.x):vec3(.30,.20,.13);if(n.y<.40&&abs(n.x-.22-.56*r.z)<.20)c=mix(vec3(.45,.28,.16),vec3(.75,.30,.28),step(.5,r.y))*(.86+.14*step(.5,fract(n.y*7.)));}
else if(t==t2.y){c=rd.y<0.?mix(vec3(.55,.37,.22),vec3(.45,.47,.52),step(.6,r.y))*(.86+.14*step(.5,fract(h.z*2.6))):vec3(.92);}
/* perabot di tengah ruangan: bidang tegak di separuh kedalaman */float tm=D*.52/rd.z;if(tm<t){vec2 f=(l+rd.xy*tm)/W,g=f-vec2(.28+.44*r.x,0.);vec3 w=.5+.5*cos(6.2832*(r.z+vec3(.1,.4,.6)));if(f.y<.30&&abs(g.x)<.23)c=w*(f.y>.17&&abs(g.x)<.17?.62:.85);/* sofa */else if(r.y>.62){vec2 u=g-vec2(.33-.66*step(.5,r.x),.0);if(abs(u.x)<.045&&f.y<.20)c=vec3(.72,.40,.25);else if(length((u-vec2(0.,.33))*vec2(1.,.75))<.115)c=vec3(.20,.52,.22);}/* tanaman */t=tm;}
/* gorden di sisi jendela */if(r.y<.55){float x=abs(fract(q.x)-.5),y=fract(q.x*22.);if(x>PN_GORDEN){c=(.55+.45*cos(6.2832*(r.y*1.8+vec3(0.,.3,.6))))*(.70+.30*abs(y*2.-1.));t=0.;}}
pnRg=kr;pnRc=c;/* siang: makin dalam makin gelap */float z=rd.z*t;diffuseColor.rgb=mix(diffuseColor.rgb,c*(.10+.50*exp(-z*.42))+vec3(.035,.055,.075)*(.6+.8*smoothstep(.3,.7,fract((q.x+q.y*.5)*.5))),.88*kr);}}}
#endif
`;
export const tepi=(m,k=1)=>def(m,{PN_RIM:f2(k)}),/* cat dan kaca mobil: v = (cat, kaca), ada serpihan logam kalau vO tersedia */cat=(m,v,serpih,kotor='0.')=>def(m,{PN_CAT:v,pnKt:kotor,...(serpih?{PN_SERPIH:''}:{})}),angin=(m,k)=>def(m,{PN_ANGIN:k}),tembus=(m,k=1,w='1.,1.,1.')=>def(m,{PN_SSS:f2(k),PN_SSSW:w}),aspalkan=m=>isiFoto(def(m,{PN_ASPAL:''}),[['pnFp','pasir']],s=>{Object.assign(s.uniforms,{pnLw:LAYAR.w,pnLd:LAYAR.d,pnLm:LAYAR.m,pnLn:LAYAR.n});s.fragmentShader=s.fragmentShader.replace('void main() {',SSR).replace('#include <dithering_fragment>',SSRA)}),
JEJAK={value:null},// jenis tanah ditebak dari warnanya: rumput, pasir, kelopak dan daun jatuh, batu di lereng
tanahkan=m=>isiFoto(def(m,{PN_TANAH:''}),[['pnFr','rumput'],['pnFp','pasir'],['pnFb','batu'],['pnFd','daun']],s=>{s.uniforms.pnJj=JEJAK;s.vertexShader=s.vertexShader.replace('void main() {',`
#if PN_EF>2
varying vec4 vJt;varying float vTr;
#endif
void main() {`).replace('#include <color_vertex>',`#include <color_vertex>
#if PN_EF>2
{vec3 c=color.rgb;float g=max(c.g,.002),r=smoothstep(1.12,1.55,g/max(c.r,.8*c.b)),b=smoothstep(.93,.80,normal.y),d=smoothstep(1.35,1.6,c.r/g)*smoothstep(.72,.9,c.b/g),s=smoothstep(.62,.8,min(c.r,min(c.g,c.b)));vJt=vec4(r,1.-s*.55,b,d)*vec4(1.-b,1.,1.,(1.-b)*(1.-r));float mx=max(c.r,max(c.g,c.b)),mn=min(c.r,min(c.g,c.b));vTr=smoothstep(.71,.742,mn/max(mx,.01))*smoothstep(.54,.60,mx)*smoothstep(.74,.68,mx)*smoothstep(.93,.97,normal.y);/* trotoar cuma di kota, di tengah pulau */vec2 wk=(modelMatrix*vec4(position,1.)).xz;vTr*=step(dot(wk,wk),1.6e5);vJt*=1.-vTr;}
#endif`);s.fragmentShader=s.fragmentShader.replace('void main() {',`
#if PN_EF>2
varying vec4 vJt;varying float vTr;uniform sampler2D pnJj;
vec3 pnFoto(sampler2D t,vec2 p,vec2 x,vec2 y){return textureGrad(t,p,x,y).rgb-.5;}
#endif
void main() {`).replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
#if PN_EF>2
{float d=vViewPosition.z,j=1.-smoothstep(26.,120.,d);if(j>.01){vec2 p=pnW.xz,x=dFdx(p),y=dFdy(p);float wp=max(0.,1.-vJt.x-vJt.z-vJt.w-vTr);vec3 f=vec3(0.);
/* goresan kuas di tekstur lama dipudarkan, diganti butiran foto */
#ifdef USE_MAP
diffuseColor.rgb*=mix(1.,.78/max(.3,sampledDiffuseColor.g),j);
#endif
if(vJt.x>.03){vec3 q=pnFoto(pnFr,p*.17,x*.17,y*.17);f+=q*vJt.x;diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.g*vec3(1.08,.80,.46),.62*vJt.x*j*smoothstep(-.02,-.26,q.r));}
if(wp>.03)f+=pnFoto(pnFp,p*.30,x*.30,y*.30)*wp*vJt.y;if(vJt.w>.03)f+=pnFoto(pnFd,p*.24,x*.24,y*.24)*vJt.w;
if(vJt.z>.03){vec3 q=abs(normal*mat3(viewMatrix));vec2 u=q.x>q.z?pnW.zy:pnW.xy,ux=dFdx(u),uy=dFdy(u);f+=pnFoto(pnFb,u*.085,ux*.085,uy*.085)*1.25*vJt.z;}
if(vTr>.03){/* trotoar: ubin beton disusun selang-seling, butirannya dari foto */vec2 q=p*vec2(.62,1.1),w=(abs(x)+abs(y))*vec2(.62,1.1)*.8+.014;q.x+=.5*mod(floor(q.y),2.);vec2 e=.5-abs(fract(q)-.5);float l=max((1.-smoothstep(.006,.010+w.x,e.x))*(1.-smoothstep(.12,.40,w.x)),(1.-smoothstep(.010,.018+w.y,e.y))*(1.-smoothstep(.12,.40,w.y)));float h=fract(sin(dot(floor(q),vec2(12.99,78.23)))*43758.5);f+=(pnFoto(pnFp,p*.45,x*.45,y*.45)*.55+vec3((h-.5)*.16*(1.-smoothstep(.2,.5,w.x)),0.,0.)-vec3(l*.42,0.,0.))*vTr;}
diffuseColor.rgb*=max(0.,1.+f.r*1.30*j);normal=normalize(normal+(viewMatrix[0].xyz*f.g+viewMatrix[2].xyz*f.b)*1.5*j*pnU[6].y);
/* bekas ban: tenggelam di salju dan pasir, rebah di rumput */if(pnU[15].w>0.&&d<48.){vec2 q=abs(p-pnU[15].xy);float m=max(q.x,q.y)*pnU[15].z*2.,k=(1.-smoothstep(.86,.98,m))*(1.-smoothstep(30.,48.,d))*pnU[15].w*(wp+.42*vJt.x);if(k>.01){vec2 u=p*pnU[15].z,v=(pnW-cameraPosition).xz/max(.8,cameraPosition.y-pnW.y);vec2 xx=x*pnU[15].z,yy=y*pnU[15].z;float c0=textureGrad(pnJj,u,xx,yy).r;/* sedikit parallax: dasar alurnya kelihatan lebih rendah */u+=v*c0*.055*pnU[15].z*wp;const float e=1.5/1024.;vec4 c=textureGrad(pnJj,u,xx,yy),x1=textureGrad(pnJj,u+vec2(e,0.),xx,yy),x0=textureGrad(pnJj,u-vec2(e,0.),xx,yy),z1=textureGrad(pnJj,u+vec2(0.,e),xx,yy),z0=textureGrad(pnJj,u-vec2(0.,e),xx,yy);vec2 g=vec2(x1.g-x0.g,z1.g-z0.g)*.55-vec2(x1.r-x0.r,z1.r-z0.r);normal=normalize(normal-(viewMatrix[0].xyz*g.x+viewMatrix[2].xyz*g.y)*k*1.15);float s=smoothstep(.62,.8,min(diffuseColor.r,min(diffuseColor.g,diffuseColor.b)));diffuseColor.rgb*=1.-k*c.r*mix(vec3(.46,.48,.48),vec3(.50,.38,.20),s);diffuseColor.rgb*=1.+k*c.g*.16;}}}}
#endif`)}),// tembok gedung timbul (parallax occlusion mapping): garis pandang ditelusuri masuk ke tembok sampai kena, jadi jendelanya benar-benar masuk dan kusennya menonjol
timbul=(m,d,ru)=>{def(m,{PN_TIMBUL:d.toFixed(2),...(ru?{PN_RUANG:ru[0],PN_GORDEN:ru[1]}:{})});const f=m.onBeforeCompile;m.onBeforeCompile=function(s,r){f.call(m,s,r);s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',`
#if PN_EF>2&&defined(USE_NORMALMAP)
vec2 pnPu=vMapUv,pnDx=dFdx(vMapUv),pnDy=dFdy(vMapUv);{float jr=length(vViewPosition),kd=PN_TIMBUL*(1.-smoothstep(38.,64.,jr))*(1.-pnU[16].x);if(kd>.01){vec3 P=-vViewPosition,E=P/jr,a=dFdx(P),b=dFdy(P),N=normalize(cross(a,b)),a2=cross(b,N),b2=cross(N,a);float dt=dot(a,a2);if(abs(dt)>1e-12){vec3 gu=(a2*pnDx.x+b2*pnDy.x)/dt,gv=(a2*pnDx.y+b2*pnDy.y)/dt;vec2 K=vec2(dot(gu,E),dot(gv,E))/max(.34,-dot(E,N))*kd;
float l1=length(pnDx),l2=length(pnDy),ld=log2(max(min(l1,l2),max(l1,l2)*.3)*512.+1e-6);float L=.93,st=.075,ht=0.;vec2 u=pnPu;for(int i=0;i<10;i++){L-=st;u=vMapUv+K*(.60-L);ht=textureLod(normalMap,u,ld).a;if(ht>=L)break;}
float lo=L,hi=L+st;for(int i=0;i<3;i++){float md=(lo+hi)*.5;if(textureLod(normalMap,vMapUv+K*(.60-md),ld).a>=md)lo=md;else hi=md;}pnPu=vMapUv+K*(.60-lo);
#if NUM_DIR_LIGHTS>0
/* kusen dan ambang jendela menjatuhkan bayangan kecil */vec3 ls=directionalLights[0].direction;float nl=dot(ls,N);if(nl>.06&&jr<36.){vec2 Q=vec2(dot(gu,ls),dot(gv,ls))/max(.3,nl)*kd;float g=0.;for(int i=1;i<4;i++){float t=float(i)*.10;g=max(g,smoothstep(.0,.05,textureLod(normalMap,pnPu+Q*t,ld).a-lo-t-.01));}diffuseColor.rgb*=1.-.42*g*(1.-smoothstep(24.,36.,jr));}
#endif
}}}
#define vMapUv pnPu
#define vRoughnessMapUv pnPu
#define vEmissiveMapUv pnPu
#undef texture2D
#define texture2D(a,b) textureGrad(a,b,pnDx,pnDy)
#endif
#include <map_fragment>
${RUANG}`).replace('#include <normal_fragment_maps>',`
#if PN_EF>2&&defined(USE_NORMALMAP)
#define vNormalMapUv pnPu
#endif
#include <normal_fragment_maps>`).replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
/* malam: jendela yang lampunya nyala memperlihatkan isi kamarnya */totalEmissiveRadiance*=mix(vec3(1.),pnRc*1.35,pnRg);
#if PN_EF>2&&defined(USE_NORMALMAP)
#undef texture2D
#define texture2D texture
#undef vNormalMapUv
#endif`)};return m},
nyalakan=(m,k=1)=>def(m,{PN_NYALA:f2(k)}),samakan=(k,m)=>{if(m.defines)k.defines={...(k.defines||{}),...m.defines};return k};
// ---------- nilai per bingkai ----------
const c1=new T.Color,c2=new T.Color,SKY1=new T.Color('#a9d4ff'),SKY2=new T.Color('#ffb48a'),SKY3=new T.Color('#7f9dff'),K1=new T.Color('#fff4da'),K2=new T.Color('#ffb36e'),K3=new T.Color('#93a9e6');
// o = keadaan langit dari dunia.js: arah matahari, malam, senja, hujan, salju, jam
export function perbarui(t,o){const P=PU,m=o.malam,s=o.senja,h=o.hujan,pagi=ss(o.jam,.13,.2)*(1-ss(o.jam,.27,.36)),dg=ss(o.surya.y,.05,.3);P[0]=o.surya.x;P[1]=o.surya.y;P[2]=o.surya.z;P[3]=t%4096;
 P[4]=t*.0011%1;P[5]=t*.0005%1;P[6]=.40*(1-m)*(1-h)*(1-.5*s);P[7]=.00135;if(!rinci)P[6]=0;
 c1.copy(SKY1).lerp(SKY2,s).lerp(SKY3,m);const rk=lerp(.62,.40,m)*(1-.35*h);P[8]=c1.r*rk;P[9]=c1.g*rk;P[10]=c1.b*rk;P[11]=2.2*(1-m)*(1-h)*dg;
 // tebal kabut: pagi paling tebal dan menempel di tanah, siang tipis
 P[12]+=(o.y-P[12])*Math.min(1,o.dt*.8);P[13]=1/lerp(lerp(24,8,pagi),30,h);P[14]=(.0006+.0085*pagi*(1-h)+.0011*s*(1-pagi)+.0010*m+.0015*h+.0005*o.salju);P[15]=.55*(1-h);
 c2.copy(K1).lerp(K2,Math.max(s,pagi*.55)).lerp(K3,m);c2.getRGB(TMP,T.SRGBColorSpace);P[16]=TMP.r;P[17]=TMP.g;P[18]=TMP.b;P[19]=(.45+.35*Math.max(s,pagi))*(1-.7*m)*(1-.85*h);
 P[20]=(1-m*.75)*(1-h*.6);P[21]=h;P[22]=m;P[23]=.95;P[24]=1;P[25]=1;/* hujan: anginnya lebih kencang */P[56]=o.x??0;P[57]=o.z??0;P[58]=o.y;P[59]=lerp(1,1.9,h);P[27]=rinci?1:0;P[28]=1}
const TMP={r:0,g:0,b:0};
// rincian tanah, kaustik, dan bayangan awan bisa dimatikan tanpa menyusun ulang bahan. Dipakai mutu Otomatis waktu turun ke Ringan
let rinci=true;export const aturRinci=b=>{rinci=b};
// ruangan lain (garasi, Jalan Pelangi, kokpit): tanpa awan, kabut, kaustik, dan basah
export function polos(rim=.5){const P=PU;P[6]=0;P[14]=0;P[20]=P[21]=0;P[8]=P[9]=P[10]=rim;P[11]=0;P[23]=0;P[44]=P[46]=0}
